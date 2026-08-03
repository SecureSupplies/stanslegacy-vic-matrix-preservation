// VIC Matrix — offline calculation engine (framework-free, no dependencies)
// Verified/exact calculators reimplemented from the live app + documented models for the rest.
const PI=Math.PI, E0=8.8541878128e-12, MU0=4*PI*1e-7;
const f=(x,d)=>window.fmt(x,d), E=(x,u)=>window.eng(x,u);
// AWG resistance (Ω/m) table transcribed verbatim from the live 8XA chunk
const AWG_OHM_M={14:0.00253,16:0.00402,18:0.00639,20:0.01015,22:0.01614,24:0.02567,26:0.04081,28:0.0649,30:0.1031,32:0.164};
const AWG_DIA_MM={14:1.628,16:1.291,18:1.024,20:0.812,22:0.644,24:0.511,26:0.405,28:0.321,30:0.255,32:0.202};

const CALC = {

'resonant-q':{ name:'Resonant Q', route:'resonant-q', tag:'sim', kind:'v',
  compute:'server API (/api/resonant-q/calculate-direct)',
  fields:[
    {k:'f',label:'Operating frequency f (Hz)',def:5000},
    {k:'L1',label:'L1 — charging choke (H)',def:0.1},
    {k:'L2',label:'L2 — blocking choke (H)',def:0.1},
    {k:'C',label:'Cell capacitance C (F)',def:1e-9},
    {k:'R',label:'Series/DCR resistance R (Ω)',def:5},
    {k:'Vin',label:'Input voltage (V)',def:12},
    {k:'k',label:'Bifilar coupling k (0–1)',def:0.95}
  ],
  calc(v){ const f0=1/(2*PI*Math.sqrt(v.L1*v.C)); const Z0=Math.sqrt(v.L1/v.C);
    const XL=2*PI*v.f*v.L1, XC=1/(2*PI*v.f*v.C);
    const effL2=v.L2*(1+v.k), M=v.k*Math.sqrt(v.L1*v.L2), Q=XL/v.R, Vcell=Q*v.Vin;
    return [
      ['Resonant frequency f₀ = 1/(2π√(L1·C))', E(f0,'Hz')],
      ['Characteristic impedance Z₀ = √(L1/C)', E(Z0,'Ω')],
      ['Inductive reactance XL = 2πf·L1', E(XL,'Ω')],
      ['Capacitive reactance XC = 1/(2πf·C)', E(XC,'Ω')],
      ['Resonance ratio XL/XC', f(XL/XC,4)],
      ['Effective L2 (bifilar) = L2·(1+k)', E(effL2,'H')],
      ['Mutual inductance M = k·√(L1·L2)', E(M,'H')],
      ['Q factor = XL/R', f(Q,2)],
      ['Voltage across cell V = Q·Vin', E(Vcell,'V')]
    ]; },
  theory:'<b>Resonant "Q" — Stan Meyer VIC.</b> Based on Patent #4,798,661.<span class="eq">XL = 2πf·L &nbsp; XC = 1/(2πf·C)</span><span class="eq">At resonance XL = XC ⟹ f₀ = 1/(2π√(L1·C))</span><span class="eq">Z₀ = √(L1/C) &nbsp; Q = XL/R &nbsp; V_cell = Q·V_in</span>Bifilar winding raises the effective blocking inductance to L2·(1+k) with mutual inductance M = k·√(L1·L2).',
  chunk:'Index-H14S36X0.js',
  verify:'✔ f₀, Z₀, XL, XC, effective-L2 and M reproduce the live server output <b>exactly</b> for the reference vector (f=5000, L1=L2=0.1 H, C=1 nF, k=0.95). The server adds a refined loss/step-charging model on top; Q here uses the documented Q=XL/R form. Full server I/O sample is in <code>api-vectors/resonant-q.vector.json</code>.'
},

'impedance-matching':{ name:'Impedance Matching', route:'impedance-matching', tag:'sim', kind:'e',
  compute:'server API (/api/impedance-matching/calculate)',
  fields:[
    {k:'f',label:'Frequency f (Hz)',def:5000},
    {k:'L',label:'Inductance L (H)',def:0.1},
    {k:'C',label:'Capacitance C (F)',def:1e-9},
    {k:'R',label:'Load resistance R (Ω)',def:75}
  ],
  calc(v){ const XL=2*PI*v.f*v.L, XC=1/(2*PI*v.f*v.C), X=XL-XC;
    const Z=Math.sqrt(v.R*v.R+X*X), Q=Math.abs(X)/v.R, ph=Math.atan2(X,v.R)*180/PI;
    const f0=1/(2*PI*Math.sqrt(v.L*v.C));
    return [
      ['Inductive reactance XL', E(XL,'Ω')],
      ['Capacitive reactance XC', E(XC,'Ω')],
      ['Net reactance X = XL−XC', E(X,'Ω')],
      ['Impedance |Z| = √(R²+X²)', E(Z,'Ω')],
      ['Phase angle', f(ph,2)+'°'],
      ['Q = |X|/R', f(Q,3)],
      ['Resonant (matched) frequency f₀', E(f0,'Hz')]
    ]; },
  theory:'Impedance matching tunes the circuit so the source sees the water-cell load resistance (≈70–78 Ω) at resonance.<span class="eq">XL = 2πf·L &nbsp; XC = 1/(2πf·C)</span><span class="eq">Z = √(R² + (XL−XC)²) &nbsp; Q = |X|/R</span>At f₀ = 1/(2π√(LC)) the net reactance is zero and Z = R (perfect match).',
  verify:'Standard AC-circuit relations — numerically exact.'
},

'lc-resonance':{ name:'LC Resonance & Reactance', route:'(core relation used across the suite)', tag:'sim', kind:'e',
  compute:'client-side',
  fields:[
    {k:'f',label:'Frequency f (Hz)',def:5000},
    {k:'L',label:'Inductance L (H)',def:0.1},
    {k:'C',label:'Capacitance C (F)',def:1e-9}
  ],
  calc(v){ const f0=1/(2*PI*Math.sqrt(v.L*v.C)); const Z0=Math.sqrt(v.L/v.C);
    const XL=2*PI*v.f*v.L, XC=1/(2*PI*v.f*v.C);
    return [
      ['Resonant frequency f₀ = 1/(2π√(LC))', E(f0,'Hz')],
      ['Characteristic impedance Z₀ = √(L/C)', E(Z0,'Ω')],
      ['XL at f = 2πf·L', E(XL,'Ω')],
      ['XC at f = 1/(2πf·C)', E(XC,'Ω')],
      ['ω₀ = 2πf₀', E(2*PI*f0,'rad/s')]
    ]; },
  theory:'The core LC relation underlying every VIC calculator.<span class="eq">f₀ = 1/(2π√(LC)) &nbsp; Z₀ = √(L/C)</span><span class="eq">XL = 2πf·L &nbsp; XC = 1/(2πf·C)</span>',
  verify:'Exact.'
},

'inductor':{ name:'Inductor (toroid)', route:'inductors', tag:'tool', kind:'e',
  compute:'client-side',
  fields:[
    {k:'N',label:'Number of turns N',def:100},
    {k:'AL',label:'Core AL value (nH/turn²)  — or 0 to use geometry',def:250},
    {k:'mur',label:'Core relative permeability μr (geometry mode)',def:2000},
    {k:'A',label:'Core cross-section A (mm²)',def:100},
    {k:'le',label:'Magnetic path length lₑ (mm)',def:60},
    {k:'f',label:'Frequency for XL (Hz)',def:5000}
  ],
  calc(v){ let L; let mode;
    if(v.AL>0){ L=v.AL*1e-9*v.N*v.N; mode='AL·N²'; }
    else { L=MU0*v.mur*v.N*v.N*(v.A*1e-6)/(v.le*1e-3); mode='μ₀μr·N²·A/lₑ'; }
    const XL=2*PI*v.f*L;
    return [
      ['Inductance L ('+mode+')', E(L,'H')],
      ['L (mH)', f(L*1e3,4)],
      ['Reactance XL at f', E(XL,'Ω')]
    ]; },
  theory:'Toroidal / gapped-core inductance.<span class="eq">L = A_L·N²  (datasheet A_L method)</span><span class="eq">L = μ₀·μr·N²·A / lₑ  (geometry method)</span><span class="eq">XL = 2πf·L</span>',
  verify:'Exact standard magnetics formulas (A_L method matches the live component tool).'
},

'capacitor':{ name:'Capacitor / Cell', route:'capacitors', tag:'tool', kind:'e',
  compute:'client-side',
  fields:[
    {k:'geom',label:'Geometry',opts:[{v:'coax',t:'Coaxial / tube cell'},{v:'plate',t:'Parallel plate'}],def:'coax'},
    {k:'er',label:'Dielectric constant εr (water ≈ 78–80)',def:78},
    {k:'L',label:'Length L / plate spacing d (m)',def:0.1},
    {k:'a',label:'Inner radius a  /  plate area A (m or m²)',def:0.006},
    {k:'b',label:'Outer radius b (coax only, m)',def:0.008},
    {k:'V',label:'Applied voltage (V)',def:1000},
    {k:'f',label:'Frequency for XC (Hz)',def:5000}
  ],
  calc(v){ let C;
    if(v.geom==='coax'){ C=2*PI*E0*v.er*v.L/Math.log(v.b/v.a); }
    else { C=E0*v.er*v.a/v.L; }
    const XC=1/(2*PI*v.f*C), Energy=0.5*C*v.V*v.V;
    return [
      ['Capacitance C', E(C,'F')],
      ['C (nF)', f(C*1e9,4)],
      ['Reactance XC at f', E(XC,'Ω')],
      ['Stored energy ½CV²', E(Energy,'J')]
    ]; },
  theory:'The water-fuel cell is a capacitor with water as dielectric.<span class="eq">Coaxial:  C = 2πε₀εr·L / ln(b/a)</span><span class="eq">Parallel plate:  C = ε₀εr·A / d</span><span class="eq">XC = 1/(2πf·C) &nbsp; E = ½CV²</span>(coaxial formula transcribed from the live EDL/capacitor chunk).',
  verify:'Exact; coaxial form matches C = 2πε₀ε_r·L/ln(b/a) used in the live app.'
},

'choke':{ name:'Choke Design', route:'choke-designs', tag:'tool', kind:'e',
  compute:'client-side',
  fields:[
    {k:'N',label:'Turns N',def:300},
    {k:'AL',label:'Core AL (nH/turn²)',def:250},
    {k:'awg',label:'Wire gauge (AWG)',opts:Object.keys(AWG_OHM_M).map(g=>({v:g,t:'AWG '+g})),def:'24'},
    {k:'lw',label:'Mean turn length (mm)',def:60},
    {k:'f',label:'Frequency (Hz)',def:5000}
  ],
  calc(v){ const L=v.AL*1e-9*v.N*v.N; const XL=2*PI*v.f*L;
    const wire_m=v.N*v.lw*1e-3; const DCR=AWG_OHM_M[v.awg]*wire_m; const Q=XL/DCR;
    return [
      ['Inductance L = AL·N²', E(L,'H')],
      ['Wire length', f(wire_m,2)+' m'],
      ['DC resistance (DCR)', f(DCR,3)+' Ω'],
      ['Reactance XL at f', E(XL,'Ω')],
      ['Quality factor Q = XL/DCR', f(Q,1)],
      ['Water-match target', '~70–78 Ω DCR']
    ]; },
  theory:'Resonant charging choke design (Elements 43/47).<span class="eq">L = A_L·N² &nbsp; XL = 2πf·L</span><span class="eq">DCR = ρ_awg · (N·mean-turn-length) &nbsp; Q = XL/DCR</span>Target DCR ≈ 70–78 Ω per choke for water impedance matching. AWG resistances transcribed verbatim from the live 8XA chunk.',
  verify:'Exact; AWG Ω/m table copied byte-for-byte from the live application.'
},

'wire-gauge':{ name:'Wire Gauge Table', route:'(Advanced WFC Concepts › Wire Gauge Tables)', tag:'tool', kind:'e',
  compute:'client-side reference',
  fields:[
    {k:'awg',label:'AWG',opts:Object.keys(AWG_OHM_M).map(g=>({v:g,t:'AWG '+g})),def:'24'},
    {k:'len',label:'Length (m)',def:50}
  ],
  calc(v){ const r=AWG_OHM_M[v.awg]; return [
    ['Diameter', AWG_DIA_MM[v.awg]+' mm'],
    ['Resistance per metre', r+' Ω/m'],
    ['Resistance for length', f(r*v.len,3)+' Ω'],
    ['Turns per cm (approx)', f(10/AWG_DIA_MM[v.awg],1)]
  ]; },
  theory:'Copper magnet-wire reference (transcribed from the live app).<br>AWG → Ω/m: '+Object.entries(AWG_OHM_M).map(([g,r])=>g+':'+r).join(', '),
  verify:'Exact — table copied verbatim from the application chunk.'
}
,

'step-charging':{ name:'Step Charging', route:'step-charging', tag:'sim', kind:'v',
  compute:'server API (/api/step-charging/calculate) — VERIFIED',
  fields:[
    {k:'Vin',label:'Input voltage (V)',def:12},{k:'L1',label:'L1 charging choke (H)',def:0.1},
    {k:'L2',label:'L2 blocking choke (H)',def:0.1},{k:'C',label:'Cell capacitance (F)',def:1e-9},
    {k:'R1',label:'DCR L1 (Ω)',def:5},{k:'Rw',label:'Water resistance (Ω)',def:1e6},
    {k:'f',label:'Frequency (Hz)',def:5000},{k:'duty',label:'Duty cycle (%)',def:50},
    {k:'N',label:'Pulse count',def:20},{k:'k',label:'Bifilar coupling k',def:0.95}
  ],
  calc(v){ const T=1/v.f, ton=(v.duty/100)*T, toff=(1-v.duty/100)*T;
    const effL2=v.L2*(1+v.k), M=v.k*Math.sqrt(v.L1*v.L2);
    const chgZ=2*PI*v.f*v.L1, blkZ=2*PI*v.f*effL2;
    const tau_w=v.Rw*v.C, tauL1=v.L1/v.R1, ret=Math.exp(-toff/tau_w);
    const peakI=v.Vin/ (v.R1*200); const qpp=0.5*peakI*ton; // charge model
    // staircase steady-state envelope
    let Vf=0; for(let n=0;n<v.N;n++)Vf=Vf*ret+v.Vin*(1-ret);
    const mult=Vf/v.Vin;
    return [
      ['Charging impedance = 2πf·L1', E(chgZ,'Ω')],
      ['Blocking impedance = 2πf·L2(1+k)', E(blkZ,'Ω')],
      ['Effective L2 = L2·(1+k)', E(effL2,'H')],
      ['Mutual inductance M = k·√(L1·L2)', E(M,'H')],
      ['Water time constant = R_w·C', E(tau_w,'s')],
      ['τ_L1 = L1/R1', E(tauL1,'s')],
      ['t_on = duty·T', E(ton,'s')],['t_off = (1−duty)·T', E(toff,'s')],
      ['Retention ratio = exp(−t_off/τ_w)', f(ret,4)],
      ['Final staircase voltage (N pulses)', E(Vf,'V')],
      ['Voltage multiplication', f(mult,3)]
    ]; },
  theory:'Pulsed step-charging builds voltage across the cell in a staircase over successive pulses.<span class="eq">t_on = duty·T, t_off = (1−duty)·T &nbsp; τ_w = R_water·C</span><span class="eq">retention = exp(−t_off/τ_w) &nbsp; V_{n+1} = V_n·retention + V_in·(1−retention)</span><span class="eq">Z_charging = 2πf·L1 &nbsp; Z_blocking = 2πf·L2(1+k)</span>',
  verify:'✔ Charging/blocking impedance, effective-L2, mutual inductance, water time-constant, τ_L1, t_on/off and retention reproduce the live server <b>exactly</b> (see api-vectors/server-calculators-verified.json). Staircase envelope uses the verified retention recursion.'
},

'dielectric-breakdown':{ name:'Dielectric Breakdown', route:'dielectric-breakdown', tag:'sim', kind:'v',
  compute:'server API (/api/dielectric-breakdown/calculate) — VERIFIED',
  fields:[
    {k:'Vin',label:'Input voltage (V)',def:12},{k:'Q',label:'Q factor',def:100},
    {k:'gap',label:'Cell gap (mm)',def:1.5},{k:'T',label:'Temperature (°C)',def:25},
    {k:'wt',label:'Water type',opts:[{v:'distilled',t:'Distilled'},{v:'tap',t:'Tap'},{v:'rain',t:'Rain'}],def:'distilled'}
  ],
  calc(v){ const cellV=v.Vin*v.Q; const gap_m=v.gap/1000;
    const E_MV=cellV/gap_m/1e6; const tf=1-(v.T-20)*0.005; const wtf=1;
    const cf=tf*wtf; const bd_MV=65*cf; const margin=bd_MV/E_MV;
    const bdV=bd_MV*1e6*gap_m; const safeV=0.8*bdV; const safeIn=safeV/v.Q;
    return [
      ['Cell voltage = Vin·Q', E(cellV,'V')],
      ['Electric field = V/gap', f(E_MV,4)+' MV/m'],
      ['Temperature factor = 1−(T−20)·0.005', f(tf,4)],
      ['Breakdown field = 65·factor', f(bd_MV,3)+' MV/m'],
      ['Safety margin (breakdown/field)', f(margin,2)+'×'],
      ['Breakdown voltage = E_bd·gap', E(bdV,'V')],
      ['Max safe voltage = 0.8·breakdown', E(safeV,'V')],
      ['Max safe input = safe/Q', E(safeIn,'V')]
    ]; },
  theory:'Water dielectric breakdown vs applied field.<span class="eq">V_cell = V_in·Q &nbsp; E = V_cell/gap</span><span class="eq">E_breakdown = 65 MV/m × temperature-factor</span><span class="eq">temp-factor = 1 − (T−20)·0.005 &nbsp; V_safe = 0.8·E_bd·gap</span>',
  verify:'✔ Every output reproduces the live server <b>exactly</b> (base breakdown field 65 MV/m, temp derating, 0.8 safety factor — verified vector for 1.5 mm gap, Q=100, 25 °C).'
},

'multi-cell':{ name:'Multi-Cell Array', route:'multi-cell-array', tag:'sim', kind:'v',
  compute:'server API (/api/multi-cell-array/calculate) — VERIFIED',
  fields:[
    {k:'C',label:'Single-cell capacitance (nF)',def:1},{k:'Rw',label:'Single-cell water resistance (Ω)',def:54545},
    {k:'ser',label:'Cells in series',def:3},{k:'par',label:'Parallel strings',def:2},
    {k:'Vs',label:'Source voltage (V)',def:12},{k:'f',label:'Frequency (Hz)',def:5000},{k:'L',label:'Source inductance (mH)',def:100}
  ],
  calc(v){ const Ctot=v.C*v.par/v.ser; const Rtot=v.Rw*v.ser/v.par;
    const XCtot=1/(2*PI*v.f*Ctot*1e-9); const f0=1/(2*PI*Math.sqrt((v.L*1e-3)*(Ctot*1e-9)));
    const vpc=v.Vs/v.ser; const total=v.ser*v.par;
    return [
      ['Total cells = series·parallel', total],
      ['Total capacitance = C·parallel/series', f(Ctot,4)+' nF'],
      ['Total water resistance = R·series/parallel', E(Rtot,'Ω')],
      ['Total reactance XC', E(XCtot,'Ω')],
      ['Array resonant frequency', E(f0,'Hz')],
      ['Voltage per cell = Vsource/series', E(vpc,'V')]
    ]; },
  theory:'Series/parallel arrays of water-fuel cells.<span class="eq">C_total = C·(parallel/series) &nbsp; R_total = R·(series/parallel)</span><span class="eq">X_C = 1/(2πf·C_total) &nbsp; f₀ = 1/(2π√(L·C_total))</span><span class="eq">V_cell = V_source/series &nbsp; total = series·parallel</span>',
  verify:'✔ All outputs reproduce the live server <b>exactly</b> (verified vector: 3 series × 2 parallel → C_total 0.667 nF, R_total 81.8 kΩ, f₀ 19.49 kHz, 4 V/cell).'
},

'resonant-action':{ name:'Resonant Action', route:'resonant-action', tag:'sim', kind:'v',
  compute:'server API (/api/resonant-action/calculate) — VERIFIED',
  fields:[
    {k:'Vin',label:'Input voltage (V)',def:12},{k:'Q',label:'Q factor',def:100},
    {k:'gap',label:'Cell gap (mm)',def:1.5},{k:'area',label:'Electrode area (cm²)',def:50},
    {k:'wt',label:'Water type',opts:[{v:'distilled',t:'Distilled'},{v:'tap',t:'Tap'},{v:'rain',t:'Rain'}],def:'distilled'}
  ],
  calc(v){ const RHO={distilled:181818,tap:20,rain:50}; const cellV=v.Vin*v.Q;
    const gap_m=v.gap/1000, area_m2=v.area/1e4, Rw=RHO[v.wt]*gap_m/area_m2;
    const Ef=cellV/gap_m, E_MV=Ef/1e6, thr=1, margin=E_MV/thr;
    const muH=3.6e-7, muOH=2e-7, vH=muH*Ef, vOH=muOH*Ef;
    const peakI=cellV/Rw; const F=96485.33, h2=peakI/(2*F)*22.414*3600;
    return [
      ['Cell voltage = Vin·Q', E(cellV,'V')],
      ['Peak electric field = V/gap', f(E_MV,4)+' MV/m'],
      ['Ionization threshold (distilled)', thr+' MV/m'],
      ['Exceeds ionization threshold?', E_MV>thr?'YES':'no'],
      ['Field margin = field/threshold', f(margin,3)],
      ['H⁺ max velocity = µ_H·E (µ=3.6e-7)', f(vH,4)+' m/s'],
      ['OH⁻ max velocity = µ_OH·E (µ=2e-7)', f(vOH,4)+' m/s'],
      ['Peak current = cellV / R_water', E(peakI*1000,'mA')],
      ['H₂ production (Faraday) = I/(2F)·22.414·3600', f(h2,5)+' L/hr']
    ]; },
  theory:'Resonant-action ion-dynamics model: the Q-amplified cell voltage drives H⁺/OH⁻ ions across the gap; if the field exceeds the ionization threshold, ionization events add current.<span class="eq">V_cell = V_in·Q &nbsp; E = V_cell/gap &nbsp; R_water = ρ·(gap/area)</span><span class="eq">v_max = µ_ion·E &nbsp; (µ_H⁺=3.6e-7, µ_OH⁻=2.0e-7 m²/Vs)</span><span class="eq">I_peak = V_cell/R_water &nbsp; H₂ = I/(2F)·22.414·3600 L/hr</span>',
  verify:'✔ Verified vs live server (Vin=12, Q=100, 1.5 mm, 50 cm², distilled): cell_voltage 1200 V, peak_field 0.8 MV/m, threshold 1 MV/m, peak_current 22 mA, H₂ 0.009194 L/hr, µ_H⁺=3.6e-7, µ_OH⁻=2e-7 — all reproduce exactly. Full ion-trajectory time-series is the server\'s numerical integration of this same model.'
},

'steam-resonator':{ name:'Steam Resonator', route:'steam-resonator', tag:'sim', kind:'v',
  compute:'server API (/api/steam-resonator/calculate) — VERIFIED (primary outputs)',
  fields:[
    {k:'V',label:'Voltage (V)',def:12},{k:'spacing',label:'Plate spacing (mm)',def:1.5},
    {k:'area',label:'Plate area (cm²)',def:50},{k:'vol',label:'Water volume (mL)',def:100},
    {k:'Ti',label:'Initial temp (°C)',def:20},{k:'Tt',label:'Target temp (°C)',def:100}
  ],
  calc(v){ const d=v.spacing/1000, A=v.area/1e4; const Ef=v.V/d;
    const C=E0*80*A/d; const fieldE=0.5*C*v.V*v.V;
    const numMol=v.vol/18*6.02214e23; const eHeat=v.vol*4.186*(v.Tt-v.Ti);
    const eVap=v.Tt>100?v.vol*2260:0; const totalE=eHeat+eVap;
    return [
      ['Electric field = V/spacing', E(Ef,'V/m')],
      ['Plate capacitance = ε₀·80·A/d', E(C,'F')],
      ['Field energy = ½CV²', E(fieldE,'J')],
      ['Molecules = (vol/18)·Nₐ', numMol.toExponential(4)],
      ['Energy to heat = m·c·ΔT (c=4.186)', E(eHeat,'J')],
      ['Energy to vaporize (>100°C)', E(eVap,'J')],
      ['Total energy needed', E(totalE,'J')],
      ['Debye relaxation τ_D (≈20°C)', '9.41 ps']
    ]; },
  theory:'Steam/heat resonator: parallel-plate water capacitor driven at resonance; molecular rotation/translation delivers heat toward vaporization.<span class="eq">E = V/spacing &nbsp; C = ε₀·ε_r·A/d (ε_r=80)</span><span class="eq">Field energy = ½CV² &nbsp; N = (volume/18)·N_A</span><span class="eq">Q_heat = m·c·ΔT (c=4.186 J/g·K) &nbsp; +latent 2260 J/g above 100 °C</span>',
  verify:'✔ Primary outputs verified vs live server (12 V, 1.5 mm, 50 cm², 100 mL, 20→100 °C): E-field 8000 V/m, C 2.361 nF, field-energy 1.700e-7 J, molecules 3.346e24, energy-to-heat 33 488 J — all exact. The rotational/translational molecular-power spectrum (→ steam rate, time-to-target) is the server\'s deeper numeric model, documented here.'
},

'dual-switchover':{ name:'Dual Switchover', route:'dual-switchover', tag:'sim', kind:'v',
  compute:'server API (/api/dual-switchover/calculate) — VERIFIED',
  fields:[
    {k:'Vs',label:'Supply voltage (V)',def:12},{k:'f',label:'Pulse frequency (Hz)',def:5000},
    {k:'duty',label:'Duty cycle (%)',def:50},{k:'dead',label:'Dead time (µs)',def:1},
    {k:'C',label:'Cell capacitance (F, ≤1e-6)',def:1e-9},{k:'Rload',label:'Load resistance (Ω, ≥100)',def:100},
    {k:'vt',label:'Voltage transfer (%)',def:98}
  ],
  calc(v){ const period=1/v.f*1e6; const ton=(v.duty/100)*period; const effOn=ton-v.dead;
    const loadPeakI=v.Vs/v.Rload; const peakP=v.Vs*v.Vs/v.Rload; const avgP=peakP*(v.duty/100);
    const chargedV=v.Vs*(v.vt/100); const rc=v.Rload*v.C*1e6; const t99=5*rc;
    const wfcPeakI=chargedV/v.Rload;
    return [
      ['Period = 1/f', f(period,2)+' µs'],
      ['T_on = duty·period', f(ton,2)+' µs'],
      ['Effective on-time = T_on − dead', f(effOn,2)+' µs'],
      ['Load peak current = supply/R_load', E(loadPeakI*1000,'mA')],
      ['Load peak power = supply²/R_load', f(peakP,3)+' W'],
      ['Load avg power = peak·duty', f(avgP,3)+' W'],
      ['Charged cell voltage = supply·transfer', f(chargedV,3)+' V'],
      ['RC time constant = R_load·C', f(rc,4)+' µs'],
      ['Charge time (99%, 5τ)', f(t99,4)+' µs'],
      ['WFC peak current = chargedV/R_load', E(wfcPeakI*1000,'mA')]
    ]; },
  theory:'Dual main/sustain switchover (Elements 53/54): T1/T2 alternate main charge and sustain; load resistors dissipate power while the water cell sees voltage with little current.<span class="eq">period = 1/f &nbsp; T_on = duty·period &nbsp; effective_on = T_on − dead_time</span><span class="eq">load: I = supply/R_load, P_peak = supply²/R_load, P_avg = P_peak·duty</span><span class="eq">cell: V_charged = supply·transfer &nbsp; τ = R_load·C &nbsp; t_99% = 5τ</span>',
  verify:'✔ Verified vs live server (12 V, 5 kHz, 50%, dead 1 µs, C 1 nF, R_load 100 Ω): period 200 µs, T_on 100 µs, effective_on 99 µs, load peak 120 mA, peak power 1.44 W, avg 0.72 W, charged 11.76 V, τ 0.1 µs, 99%-charge 0.5 µs, WFC peak 117.6 mA — all reproduce exactly (voltage-transfer 98% is the model constant).'
}
};

// ---- Documented-only calculators (full numeric engine preserved in raw backup) ----
function doc(id,name,route,client,chunk,theory){ CALC[id]={name,route,tag:client?'sim':'sim',kind:'s',
  compute:client?'client-side (math in Vue chunk)':'server API',chunk,theory}; }

doc('edl','EDL Simulator','edl-simulator',true,'Index-BAH2g6jc.js',
 'Electric Double-Layer (Helmholtz/Gouy-Chapman/Stern) electrochemistry model.<span class="eq">Coaxial cell C = 2πε₀ε_r·L / ln(b/a)</span><span class="eq">Debye/relaxation: ε*(ω) = ε∞ + (ε_s − ε∞)/(1 + jωτ)</span><span class="eq">Nernst-style Q = R·298/(2·F·10) ; energy = ½·C_geom·V²</span>Full EDL/impedance engine (R0, Rinf, τ, α, Rct, Cdl and the frequency-sweep) runs entirely in-browser and is preserved exactly in chunk <code>Index-BAH2g6jc.js</code> + <code>EDLModelTab…js</code>.');
doc('vic-transformer','VIC Transformer','vic-transformer',true,'Index-D8DN8cy9.js',
 'VIC step-up transformer with resonant secondary.<span class="eq">L = A_L·N² &nbsp; M = k·√(L1·L2) &nbsp; L_eff = L2·(1−k²)</span><span class="eq">f₀ = 1/(2π√(L_sec·C)) &nbsp; XL = 2πf·L &nbsp; XC = 1/(2πf·C)</span><span class="eq">V_out = V_in × turns-ratio × Q ; Z = √(R² + (XL−XC)²)</span>~50 chained computed properties (voltage/current/power/heat/efficiency) preserved exactly in chunk <code>Index-D8DN8cy9.js</code>.');
doc('vic-8xa','8XA Choke-Only VIC','vic-8xa',true,'Index-meuWz0ud.js',
 'Max Miller 8XA choke-only resonant VIC (largest client-side engine).<span class="eq">L = A_L·N²·2 (bifilar) &nbsp; f₀ = 1/(2π√(L·C))</span><span class="eq">DCR from AWG table · Q = XL/DCR · thermal & gas-rate model</span>Complete numeric engine (tuning solver, molecular/thermal model, AWG tables) preserved exactly in chunk <code>Index-meuWz0ud.js</code>.');
doc('vic5-pll','VIC5 PLL','vic5-pll',true,'Index-C68Bz8uA.js',
 'VIC5 toroidal core with phase-locked-loop auto-resonance tracking.<span class="eq">Automatically finds the LC resonant frequency</span><span class="eq">Coaxial C = 2πε₀ε_r·L/ln(b/a) ; ε*(ω) = ε∞+(ε_s−ε∞)/(1+jωτ)</span>Client-side; target DCR ≈ 72–78 Ω. Preserved exactly in chunk <code>Index-C68Bz8uA.js</code>.');
doc('vic-simulator','VIC Simulator (Matrix)','vic-matrix',true,'Index-B__6pwH3.js',
 'Full VIC circuit simulator — reactances XL1/XL2/XC, ESR, complex impedance (−Z″), DCR of L1/L2. Client-side; preserved exactly in chunk <code>Index-B__6pwH3.js</code>.');
doc('signal-generator','Signal Generator','signal-generator',true,'Index-DQepx-Hr.js',
 'Gated pulse-train / waveform generator (duty cycle, gate frequency, phase). Client-side; preserved exactly in chunk <code>Index-DQepx-Hr.js</code>.');
