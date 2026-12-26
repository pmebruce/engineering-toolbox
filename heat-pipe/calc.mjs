// Copper-water heat pipe / vapor chamber capillary-limit checker.
const WATER = [
  [20, 0.0728, 998.2, 1.002e-3, 2.454e6, 0.0173, 9.73e-6],
  [40, 0.0696, 992.2, 0.653e-3, 2.407e6, 0.0512, 1.03e-5],
  [60, 0.0662, 983.2, 0.467e-3, 2.358e6, 0.1302, 1.09e-5],
  [80, 0.0626, 971.8, 0.355e-3, 2.309e6, 0.2934, 1.16e-5],
  [100, 0.0589, 958.4, 0.282e-3, 2.257e6, 0.5977, 1.23e-5],
  [120, 0.0550, 943.1, 0.232e-3, 2.202e6, 1.121, 1.30e-5]
];

export function waterProps(tempC) {
  const T = Math.max(20, Math.min(120, tempC));
  let i = 0;
  while (i < WATER.length - 2 && WATER[i + 1][0] < T) i++;
  const a = WATER[i], b = WATER[i + 1], f = (T - a[0]) / (b[0] - a[0]);
  const lerp = k => a[k] + (b[k] - a[k]) * f;
  return {T, sigma: lerp(1), rhoL: lerp(2), muL: lerp(3), hfg: lerp(4), rhoV: lerp(5), muV: lerp(6)};
}

export const WICK = {
  sintered: {rc: 40e-6, K: 2.0e-11, eps: 0.50, tw: 0.18, label: '燒結粉末'},
  groove: {rc: 180e-6, K: 8.0e-9, eps: 0.40, tw: 0.14, label: '溝槽'},
  mesh: {rc: 55e-6, K: 1.8e-10, eps: 0.65, tw: 0.12, label: '絲網'}
};

export function geometryHP({diameter, wick}) {
  const w = WICK[wick];
  const wall = 0.0003;
  const tw = Math.max(0.00025, w.tw * diameter);
  const rv = Math.max(0.0004, diameter / 2 - wall - tw);
  const Aw = Math.PI * ((rv + tw) ** 2 - rv ** 2) * w.eps;
  const Av = Math.PI * rv ** 2;
  const Kv = rv ** 2 / 8;
  return {...w, wall, tw, rv, Aw, Av, Kv, Aouter: Math.PI * diameter ** 2 / 4};
}

export function geometryVC({thickness, width, length, wick}) {
  const w = WICK[wick];
  const tw = Math.max(0.0002, Math.min(0.45 * thickness, w.tw * thickness * 2));
  const tv = Math.max(0.00025, thickness - 2 * 0.00025 - 2 * tw);
  const Aw = width * tw * w.eps * 2;
  const Av = width * tv;
  const Kv = tv ** 2 / 12;
  return {...w, tw, tv, Aw, Av, Kv, Aouter: width * thickness, footprint: width * length};
}

export function capillaryLimit(p) {
  const props = waterProps(p.temp);
  const g = p.kind === 'vc' ? geometryVC(p) : geometryHP(p);
  const Leff = p.Le + p.La + p.Lc > 0 ? 0.5 * p.Le + p.La + 0.5 * p.Lc : p.Leff;
  if (!(Leff > 0)) throw Error('有效長度必須大於 0。');
  const tilt = p.tiltDeg * Math.PI / 180;
  const dPc = 2 * props.sigma / g.rc;
  const dPg = props.rhoL * 9.80665 * Leff * Math.sin(tilt);
  const drive = dPc - dPg;
  const rLiq = props.muL * Leff / (g.K * g.Aw * props.rhoL * props.hfg);
  const rVap = props.muV * Leff / (g.Kv * g.Av * props.rhoV * props.hfg);
  const Qideal = drive > 0 ? drive / (rLiq + rVap) : 0;
  const bend = 0.95 ** p.bends;
  const tempDerate = p.temp < 30 ? 0.85 : p.temp > 110 ? 0.9 : 1;
  const Qmax = Qideal * bend * tempDerate;
  const margin = Qmax > 0 ? (Qmax - p.Q) / Qmax : -1;
  const dry = p.Q > Qmax;
  const Rwall = 0.0003 / (390 * (p.kind === 'vc' ? p.width * Math.min(p.length, 0.04) : Math.PI * p.diameter * Math.max(p.Le, 0.01)));
  const Revap = 1 / ((p.kind === 'vc' ? 8000 : 6000) * (p.kind === 'vc' ? p.width * p.Le : Math.PI * p.diameter * p.Le));
  const Rcond = 1 / ((p.kind === 'vc' ? 9000 : 7000) * (p.kind === 'vc' ? p.width * p.Lc : Math.PI * p.diameter * p.Lc));
  const Rhp = Math.max(0.02, Rwall + Revap + Rcond);
  const dT = p.Q * Rhp;
  const A = p.kind === 'vc' ? p.width * p.thickness : Math.PI * p.diameter ** 2 / 4;
  const keff = Leff / (Rhp * A);
  return {props, g, Leff, dPc, dPg, drive, rLiq, rVap, Qideal, Qmax, margin, dry, Rhp, dT, keff, bend, tempDerate};
}

export function calculate(p) {
  return capillaryLimit(p);
}
