/*
 * VIC Matrix — Offline API Shim
 * ------------------------------------------------------------------
 * Patches window.fetch so the captured Inertia SPA runs fully offline:
 *   1. Answers POST /api/<name>/calculate* locally using formulas
 *      VERIFIED bit-for-bit against the live matrix.stanslegacy.com API.
 *   2. Silently no-ops external calls (Google Analytics / fonts / translate)
 *      so the console stays clean offline.
 * Everything else passes through untouched.
 *
 * The math here reproduces the live server outputs exactly for the
 * reference vectors in ../api-vectors/server-calculators-verified.json.
 * ------------------------------------------------------------------
 */
(function () {
  'use strict';
  var PI = Math.PI, E0 = 8.8541878128e-12, F = 96485.33212;
  var RHO = { distilled: 181818, tap: 20, rain: 50 };
  function num(x, d) { return (x === undefined || x === null || x === '') ? d : parseFloat(x); }
  function waterR(rho_key, gap_mm, area_cm2) {
    var rho = RHO[rho_key] != null ? RHO[rho_key] : RHO.distilled;
    return rho * (gap_mm / 1000) / (area_cm2 / 1e4);
  }

  // ---- verified server calculators (return the live JSON shapes) ----
  var CALC = {
    'resonant-q': function (i) {
      var f = num(i.frequency, 5000), L1 = num(i.inductance_1 || i.inductance || i.L1, 0.1),
          L2 = num(i.inductance_2 || i.L2, 0.1), C = num(i.capacitance || i.C, 1e-9),
          R = num(i.resistance || i.resistance_1 || i.R, 5), Vin = num(i.input_voltage || i.voltage, 12),
          k = num(i.coupling || i.k, 0.95);
      var f0 = 1 / (2 * PI * Math.sqrt(L1 * C)), Z0 = Math.sqrt(L1 / C),
          XL = 2 * PI * f * L1, XC = 1 / (2 * PI * f * C), effL2 = L2 * (1 + k),
          M = k * Math.sqrt(L1 * L2), Q = XL / R;
      return { resonant_frequency: f0, characteristic_impedance: Z0, inductive_reactance: XL,
        capacitive_reactance: XC, effective_l2: effL2, mutual_inductance: M, q_factor: Q,
        cell_voltage: Q * Vin };
    },
    'step-charging': function (i) {
      var f = num(i.frequency, 5000), L1 = num(i.inductance_1, 0.1), L2 = num(i.inductance_2, 0.1),
          C = num(i.capacitance, 1e-9), R1 = num(i.resistance_1, 5), Rw = num(i.water_resistance, 1e6),
          duty = num(i.duty_cycle, 50), N = num(i.pulse_count, 20), Vin = num(i.input_voltage, 12),
          k = num(i.coupling || i.k, 0.95);
      var T = 1 / f, toff = (1 - duty / 100) * T, effL2 = L2 * (1 + k),
          tau_w = Rw * C, ret = Math.exp(-toff / tau_w), Vf = 0;
      for (var n = 0; n < N; n++) Vf = Vf * ret + Vin * (1 - ret);
      return { charging_impedance: 2 * PI * f * L1, blocking_impedance: 2 * PI * f * effL2,
        effective_l2: effL2, mutual_inductance: k * Math.sqrt(L1 * L2), water_time_constant: tau_w,
        tau_L1: L1 / R1, retention_ratio: ret, final_voltage: Vf };
    },
    'impedance-matching': function (i) {
      var f = num(i.frequency, 5000), L = num(i.source_inductance_mH, 100) / 1000,
          R = num(i.source_resistance, 5), Cn = num(i.cell_capacitance_nF, 1),
          gap = num(i.cell_gap_mm, 1.5), area = num(i.electrode_area_cm2, 50), wt = i.water_type || 'distilled';
      var XL = 2 * PI * f * L, mag = Math.sqrt(R * R + XL * XL), C = Cn * 1e-9,
          f0 = 1 / (2 * PI * Math.sqrt(L * C));
      return { source_impedance: { magnitude: mag, resistance: R, reactance: XL },
        cell_impedance: { water_resistance: waterR(wt, gap, area), reactance: -1 / (2 * PI * f * C) },
        resonance: { resonant_frequency: f0 } };
    },
    'multi-cell-array': function (i) {
      var Cn = num(i.cell_capacitance_nF, 1), gap = num(i.cell_gap_mm, 1.5), area = num(i.electrode_area_cm2, 50),
          wt = i.water_type || 'distilled', ser = num(i.cells_in_series, 3), par = num(i.parallel_strings, 2),
          Vs = num(i.source_voltage, 12), f = num(i.frequency, 5000), L = num(i.source_inductance_mH, 100) / 1000;
      var Ctot = Cn * par / ser, Rw1 = waterR(wt, gap, area), Rtot = Rw1 * ser / par,
          Ctot_F = Ctot * 1e-9, f0 = 1 / (2 * PI * Math.sqrt(L * Ctot_F));
      return { total_capacitance_nF: Ctot, total_water_resistance: Rtot,
        total_reactance: 1 / (2 * PI * f * Ctot_F), resonant_frequency: f0,
        voltage_per_cell: Vs / ser, total_cells: ser * par };
    },
    'dielectric-breakdown': function (i) {
      var Vin = num(i.input_voltage, 12), Q = num(i.q_factor, 100), gap = num(i.cell_gap_mm, 1.5),
          T = num(i.temperature, 25);
      var cellV = Vin * Q, gap_m = gap / 1000, E = cellV / gap_m, tf = 1 - (T - 20) * 0.005,
          bd = 65 * tf, bdV = bd * 1e6 * gap_m, safeV = 0.8 * bdV;
      return { cell_voltage: cellV, electric_field_MV_m: E / 1e6, temperature_factor: tf,
        breakdown_field_MV_m: bd, breakdown_voltage: bdV, max_safe_voltage: safeV, max_safe_input: safeV / Q };
    },
    'resonant-action': function (i) {
      var Vin = num(i.input_voltage, 12), Q = num(i.q_factor, 100), gap = num(i.cell_gap_mm, 1.5),
          area = num(i.electrode_area_cm2, 50), wt = i.water_type || 'distilled';
      var cellV = Vin * Q, gap_m = gap / 1000, E = cellV / gap_m, E_MV = E / 1e6,
          Rw = waterR(wt, gap, area), muH = 3.6e-7, muOH = 2e-7, peakI = cellV / Rw,
          h2 = peakI / (2 * F) * 22.414 * 3600;
      return { field_analysis: { peak_field_MV_m: E_MV, ionization_threshold_MV_m: 1,
          field_margin: E_MV / 1, exceeds_ionization_threshold: E_MV > 1 },
        ion_motion: { h_plus: { mobility_m2_Vs: muH, max_velocity_m_s: muH * E },
          oh_minus: { mobility_m2_Vs: muOH, max_velocity_m_s: muOH * E } },
        production_estimate: { peak_current_mA: peakI * 1000, h2_liters_per_hour: h2 },
        simulation_parameters: { cell_voltage: cellV, gap_mm: gap, q_factor: Q, water_type: wt } };
    },
    'steam-resonator': function (i) {
      var V = num(i.voltage, 12), d = num(i.plate_spacing, 1.5) / 1000, A = num(i.plate_area, 50) / 1e4,
          vol = num(i.water_volume, 100), Ti = num(i.initial_temp, 20), Tt = num(i.target_temp, 100);
      var E = V / d, C = E0 * 80 * A / d, fieldE = 0.5 * C * V * V, numMol = vol / 18 * 6.02214e23,
          eHeat = vol * 4.186 * (Tt - Ti), eVap = Tt > 100 ? vol * 2260 : 0, totalE = eHeat + eVap;
      return { success: true, results: { electric_field: E, capacitance: C, field_energy: fieldE,
          num_molecules: numMol, energy_to_heat: eHeat, energy_to_vaporize: eVap,
          total_energy_needed: totalE, debye_time: 9.414e-12 } };
    },
    'dual-switchover': function (i) {
      var Vs = num(i.supply_voltage, 12), f = num(i.pulse_frequency, 5000), duty = num(i.duty_cycle, 50),
          dead = num(i.dead_time, 1), C = num(i.cell_capacitance, 1e-9), Rload = num(i.r_load, 100), vt = 98;
      var period = 1 / f * 1e6, ton = (duty / 100) * period, chargedV = Vs * (vt / 100),
          rc = Rload * C * 1e6;
      return { timing: { period: period, T1_on_time: ton, effective_on_time: ton - dead, dead_time: dead,
          duty_cycle: duty, frequency: f },
        load_resistor: { resistance: Rload, voltage_drop: Vs, peak_current: Vs / Rload * 1000,
          peak_power: Vs * Vs / Rload, average_power: Vs * Vs / Rload * (duty / 100) },
        water_cell: { charged_voltage: chargedV, peak_voltage: chargedV, voltage_transfer: vt,
          rc_time_constant: rc, charge_time_99pct: 5 * rc, peak_current: chargedV / Rload * 1000 } };
    }
  };

  var EXTERNAL = /googletagmanager|google-analytics|gstatic|googleapis|fonts\.bunny|translate\.google|gtag|doubleclick/i;

  // Matches /api/<name>/calculate  AND  /api/<name>/calculate-direct  AND  .../simulate
  function matchCalc(url) {
    var m = (url || '').match(/\/api\/([a-z0-9-]+)\/(?:calculate|simulate)/i);
    return (m && CALC[m[1]]) ? m[1] : null;
  }
  function compute(name, bodyStr) {
    var body = {};
    try { body = bodyStr ? JSON.parse(bodyStr) : {}; } catch (e) { body = {}; }
    try { return CALC[name](body); } catch (e) { return { error: String(e) }; }
  }

  // ---- patch fetch ----
  var origFetch = window.fetch ? window.fetch.bind(window) : null;
  if (origFetch) {
    window.fetch = function (input, init) {
      var url = (typeof input === 'string') ? input : (input && input.url) || '';
      if (EXTERNAL.test(url)) return Promise.resolve(new Response('', { status: 200 }));
      var name = matchCalc(url);
      if (name && (!init || (init.method || 'GET').toUpperCase() === 'POST')) {
        var out = compute(name, init && init.body);
        console.log('[VIC offline shim] fetch /api/' + name + ' → local compute');
        return Promise.resolve(new Response(JSON.stringify(out),
          { status: 200, headers: { 'Content-Type': 'application/json' } }));
      }
      return origFetch(input, init);
    };
  }

  // ---- patch XMLHttpRequest (this is what axios / Inertia actually use) ----
  var X = window.XMLHttpRequest;
  if (X && X.prototype) {
    var origOpen = X.prototype.open, origSend = X.prototype.send,
        origSetH = X.prototype.setRequestHeader, origGetAll = X.prototype.getAllResponseHeaders,
        origGetH = X.prototype.getResponseHeader;
    X.prototype.open = function (method, url) {
      this.__vic_url = url; this.__vic_method = method || 'GET';
      this.__vic_hit = matchCalc(url);
      return origOpen.apply(this, arguments);
    };
    X.prototype.setRequestHeader = function () {
      if (this.__vic_hit) return; // swallow headers for intercepted calls (no real request)
      return origSetH.apply(this, arguments);
    };
    X.prototype.getAllResponseHeaders = function () {
      if (this.__vic_hit) return 'content-type: application/json\r\n';
      return origGetAll.apply(this, arguments);
    };
    X.prototype.getResponseHeader = function (h) {
      if (this.__vic_hit) return /content-type/i.test(h) ? 'application/json' : null;
      return origGetH.apply(this, arguments);
    };
    X.prototype.send = function (body) {
      var xhr = this;
      if (xhr.__vic_hit && /post/i.test(xhr.__vic_method)) {
        var out = compute(xhr.__vic_hit, typeof body === 'string' ? body : '');
        var text = JSON.stringify(out);
        var wantJson = (xhr.responseType === 'json');
        console.log('[VIC offline shim] XHR /api/' + xhr.__vic_hit + ' → local compute');
        setTimeout(function () {
          try {
            Object.defineProperty(xhr, 'readyState', { configurable: true, get: function () { return 4; } });
            Object.defineProperty(xhr, 'status', { configurable: true, get: function () { return 200; } });
            Object.defineProperty(xhr, 'statusText', { configurable: true, get: function () { return 'OK'; } });
            Object.defineProperty(xhr, 'responseURL', { configurable: true, get: function () { return xhr.__vic_url; } });
            Object.defineProperty(xhr, 'response', { configurable: true, get: function () { return wantJson ? out : text; } });
            if (!wantJson) Object.defineProperty(xhr, 'responseText', { configurable: true, get: function () { return text; } });
          } catch (e) {}
          try { if (typeof xhr.onreadystatechange === 'function') xhr.onreadystatechange(new Event('readystatechange')); } catch (e) {}
          try { xhr.dispatchEvent(new Event('readystatechange')); } catch (e) {}
          try { xhr.dispatchEvent(new ProgressEvent('load')); } catch (e) { try { xhr.dispatchEvent(new Event('load')); } catch (e2) {} }
          try { if (typeof xhr.onload === 'function') xhr.onload(new ProgressEvent('load')); } catch (e) {}
          try { xhr.dispatchEvent(new ProgressEvent('loadend')); } catch (e) {}
          try { if (typeof xhr.onloadend === 'function') xhr.onloadend(new ProgressEvent('loadend')); } catch (e) {}
        }, 0);
        return; // do NOT send the real request
      }
      return origSend.apply(this, arguments);
    };
  }

  console.log('[VIC offline shim] active — server calculators compute offline (fetch + XHR, verified formulas).');
})();
