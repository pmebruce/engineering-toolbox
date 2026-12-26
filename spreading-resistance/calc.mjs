// 3D spreading resistance: Fourier series on a rectangular plate (Lee / Muzychka family).
const MATERIALS = {
  al6063: 201, al6061: 167, copper: 391, graphite: 400, vapor: 5000, custom: null
};
export {MATERIALS};

function sourceSize(p) {
  if (p.shape === 'circle') {
    const side = p.radius * Math.sqrt(Math.PI);
    return {a: side, b: side, area: Math.PI * p.radius ** 2};
  }
  return {a: p.a, b: p.b, area: p.a * p.b};
}

function coeff(m, length, src, origin) {
  if (m === 0) return src / length;
  const x1 = origin, x2 = origin + src;
  return (Math.sin(m * Math.PI * x2 / length) - Math.sin(m * Math.PI * x1 / length)) / (m * Math.PI);
}

function modalFactor(gamma, t, k, h) {
  if (gamma < 1e-14) return 1 / h + t / k;
  const Bi = h / (k * gamma);
  const th = Math.tanh(gamma * t);
  return (th + Bi) / (k * gamma * (1 + Bi * th));
}

export function spreading(p) {
  const src = sourceSize(p);
  if (src.a > p.c + 1e-12 || src.b > p.d + 1e-12) throw Error('熱源尺寸不可大於擴散板。');
  if (!(p.t > 0) || !(p.k > 0) || !(p.h > 0) || !(p.Q >= 0)) throw Error('厚度、導熱係數與底面 h 必須為正值。');
  const {c, d, t, k, h, Q} = p;
  const ox = (c - src.a) / 2, oy = (d - src.b) / 2;
  const Aplate = c * d, Asrc = src.area;
  const R1d = t / (k * Aplate);
  const Rconv = 1 / (h * Aplate);
  const N = p.modes ?? 40;
  let extraAvg = 0, extraMax = 0;
  for (let m = 0; m <= N; m++) {
    const cx = coeff(m, c, src.a, ox);
    const lx = m * Math.PI / c;
    for (let n = 0; n <= N; n++) {
      if (m === 0 && n === 0) continue;
      const cy = coeff(n, d, src.b, oy);
      const ly = n * Math.PI / d;
      const gamma = Math.hypot(lx, ly);
      const amp = (Q / Asrc) * cx * cy * (m ? 2 : 1) * (n ? 2 : 1);
      // Average source temperature uses the same Fourier coefficients again.
      const mean = cx * cy * c * d / Asrc;
      const zFactor = modalFactor(gamma, t, k, h);
      extraAvg += amp * mean * zFactor;
      const peak = Math.cos(m * Math.PI * (ox + src.a / 2) / c) * Math.cos(n * Math.PI * (oy + src.b / 2) / d);
      extraMax += amp * peak * zFactor;
    }
  }
  const Ravg = R1d + extraAvg / Q;
  const Rmax = R1d + extraMax / Q;
  const RsAvg = extraAvg / Q;
  const RsMax = extraMax / Q;
  const TbaseAvg = Q * (R1d + Rconv); // relative rise of average plate, including 1D + convection referenced later
  return {
    src, Asrc, Aplate, R1d, Rconv, RsAvg, RsMax, Ravg, Rmax,
    dTavg: Q * Ravg, dTmax: Q * Rmax,
    Tavg: p.Tref + Q * (Ravg + Rconv),
    Tmax: p.Tref + Q * (Rmax + Rconv),
    Tbase: p.Tref + Q * (R1d + Rconv),
    eps: Math.sqrt(Asrc / Aplate)
  };
}

export function thicknessScan(p, tMin, tMax, n = 36) {
  const rows = [];
  for (let i = 0; i < n; i++) {
    const t = tMin + (tMax - tMin) * i / (n - 1);
    const r = spreading({...p, t});
    rows.push({t, dTmax: r.dTmax + p.Q * r.Rconv, dTavg: r.dTavg + p.Q * r.Rconv, RsMax: r.RsMax, R1d: r.R1d});
  }
  let best = rows[0];
  for (const row of rows) if (row.dTmax < best.dTmax) best = row;
  return {rows, best};
}

export function calculate(input) {
  const k = input.material === 'custom' ? input.k : MATERIALS[input.material];
  if (!(k > 0)) throw Error('請選擇材料或填入有效導熱係數。');
  const h = input.hMode === 'rsink' ? 1 / (input.Rsink * input.c * input.d) : input.h;
  const p = {...input, k, h, Tref: input.Tref};
  const r = spreading(p);
  const scan = thicknessScan(p, Math.max(0.0003, input.t * 0.15), Math.max(input.t * 3, 0.012));
  return {...r, k, h, scan};
}
