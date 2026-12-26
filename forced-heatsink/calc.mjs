// Forced-convection plate-fin heatsink + fan P-Q operating point. SI internally.
export const CFM = 0.0004719474432;
export const R_AIR = 287.058;

export function atmosphere(altitudeM, tempC) {
  const z = Math.max(0, Math.min(11000, altitudeM));
  const p = 101325 * (1 - 0.0065 * z / 288.15) ** 5.255;
  const T = tempC + 273.15;
  const rho = p / (R_AIR * T);
  const mu = 1.716e-5 * (T / 273.15) ** 1.5 * (273.15 + 111) / (T + 111);
  const k = 0.0241 * (T / 273.15) ** 0.9;
  const cp = 1006;
  return {p, T, rho, mu, k, cp, nu: mu / rho, Pr: mu * cp / k, rho0: 101325 / (R_AIR * T)};
}

export function parseCurve(text) {
  const rows = text.trim().split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const pts = [];
  for (let i = 0; i < rows.length; i++) {
    const cols = rows[i].split(/[,，;\t\s]+/).filter(Boolean);
    const nums = cols.map(Number);
    if (i === 0 && nums.some(n => !Number.isFinite(n))) continue;
    if (cols.length !== 2 || nums.some(n => !Number.isFinite(n) || n < 0)) {
      throw Error(`風扇曲線第 ${i + 1} 列需為兩個非負數：CFM、Pa。`);
    }
    pts.push({q: nums[0], p: nums[1]});
  }
  if (pts.length < 2) throw Error('風扇曲線至少需要兩個資料點。');
  pts.sort((a, b) => a.q - b.q);
  if (pts.some((p, i) => i && p.q === pts[i - 1].q)) throw Error('風扇曲線有重複風量。');
  if (pts[0].q !== 0) throw Error('風扇曲線需包含零風量點。');
  if (pts.at(-1).p !== 0) throw Error('風扇曲線需包含自由送風（靜壓 0）端點。');
  return pts;
}

export function interpolate(pts, q) {
  if (q < pts[0].q - 1e-12 || q > pts.at(-1).q + 1e-12) return null;
  if (q <= pts[0].q) return pts[0].p;
  for (let i = 1; i < pts.length; i++) {
    if (q <= pts[i].q) {
      const a = pts[i - 1], b = pts[i];
      return a.p + (b.p - a.p) * (q - a.q) / (b.q - a.q);
    }
  }
  return pts.at(-1).p;
}

export function scaleFan(pts, {count = 1, arrangement = 'parallel', densityRatio = 1} = {}) {
  const n = count;
  return pts.map(({q, p}) => ({
    q: arrangement === 'parallel' ? q * n : q,
    p: (arrangement === 'series' ? p * n : p) * densityRatio
  }));
}

function rectFactors(aspect) {
  const a = Math.min(aspect, 1 / aspect);
  const po = 96 * (1 - 1.3553 * a + 1.9467 * a ** 2 - 1.7012 * a ** 3 + 0.9564 * a ** 4 - 0.2537 * a ** 5);
  const nu = 7.541 * (1 - 2.610 * a + 4.970 * a ** 2 - 5.119 * a ** 3 + 2.702 * a ** 4 - 0.548 * a ** 5);
  return {po, nu};
}

export function channelState(geom, air, qChannel) {
  const {L, finH, gap, nFin, tFin, kFin, minorK} = geom;
  const nCh = nFin - 1;
  const area = nCh * gap * finH;
  const Dh = 2 * gap * finH / (gap + finH);
  if (!(area > 0) || !(Dh > 0) || !(gap > 0)) throw Error('鰭片間距必須大於 0，請減少片數或厚度。');
  if (qChannel <= 0) return {area, Dh, v: 0, re: 0, nu: 0, h: 0, dp: 0, eta: 1, aEff: nCh * L * (gap + 2 * finH)};
  const v = qChannel / area;
  const re = air.rho * v * Dh / air.mu;
  const {po, nu: nuLam} = rectFactors(Math.min(gap, finH) / Math.max(gap, finH));
  const blend = Math.max(0, Math.min(1, (re - 2300) / 1700));
  const fTurb = blend ? (0.79 * Math.log(re) - 1.64) ** -2 : 0;
  const f = (1 - blend) * po / Math.max(re, 1e-9) + blend * fTurb;
  const nuTurb = blend ? (fTurb / 8) * (re - 1000) * air.Pr / (1 + 12.7 * Math.sqrt(fTurb / 8) * (air.Pr ** (2 / 3) - 1)) : 0;
  const nu = (1 - blend) * nuLam + blend * nuTurb;
  const h = nu * air.k / Dh;
  const m = Math.sqrt(2 * h / (kFin * tFin));
  const mH = m * finH;
  const eta = mH < 1e-9 ? 1 : Math.tanh(mH) / mH;
  const aEff = nCh * L * (gap + 2 * eta * finH);
  const dp = (f * L / Dh + minorK) * air.rho * v * v / 2;
  return {area, Dh, v, re, nu, h, dp, eta, aEff, f, nCh};
}

export function systemPressure(geom, air, qFan, bypass) {
  const qCh = qFan * (1 - bypass);
  return channelState(geom, air, qCh).dp;
}

export function solveOperatingPoint(fan, geom, air, bypass) {
  const qMax = fan.at(-1).q * CFM;
  const delta = q => {
    const pFan = interpolate(fan, q / CFM);
    if (pFan == null) return null;
    return pFan - systemPressure(geom, air, q, bypass);
  };
  if (delta(0) < 0) throw Error('零風量時風扇靜壓低於系統阻抗，無法形成工作點。');
  if (delta(qMax) > 0) throw Error('自由送風端系統壓降仍高於風扇靜壓，請檢查曲線或幾何。');
  let lo = 0, hi = qMax;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (delta(mid) > 0) lo = mid; else hi = mid;
  }
  const q = (lo + hi) / 2;
  const pFan = interpolate(fan, q / CFM);
  const pSys = systemPressure(geom, air, q, bypass);
  return {q, qCfm: q / CFM, p: (pFan + pSys) / 2, pFan, pSys};
}

export function thermalResult(geom, air, qChannel, Q, Tin) {
  const ch = channelState(geom, air, qChannel);
  const C = air.rho * qChannel * air.cp;
  if (!(C > 0) || !(ch.h > 0)) throw Error('過鰭風量必須大於 0 才能計算對流熱阻。');
  const ntu = ch.h * ch.aEff / C;
  const rsa = 1 / (C * (1 - Math.exp(-ntu)));
  const dTair = Q / C;
  return {...ch, C, ntu, rsa, Tb: Tin + Q * rsa, dTair, Tout: Tin + dTair};
}

export function calculate(input) {
  const air = atmosphere(input.altitude, input.Tin);
  const dens = air.rho / air.rho0;
  const fan0 = parseCurve(input.pq);
  const fan = scaleFan(fan0, {count: input.fanCount, arrangement: input.arrangement, densityRatio: dens});
  const gap = (input.baseW - input.nFin * input.tFin) / (input.nFin - 1);
  if (!(gap > 0)) throw Error('鰭片總厚度已超過基板寬度。');
  const geom = {
    L: input.L, finH: input.finH, gap, nFin: input.nFin, tFin: input.tFin,
    kFin: input.kFin, minorK: input.minorK
  };
  const op = solveOperatingPoint(fan, geom, air, input.bypass);
  const qCh = op.q * (1 - input.bypass);
  const th = thermalResult(geom, air, qCh, input.Q, input.Tin);
  const curve = [];
  const qHi = fan.at(-1).q;
  for (let i = 0; i <= 40; i++) {
    const qCfm = qHi * i / 40;
    const q = qCfm * CFM;
    curve.push({qCfm, pFan: interpolate(fan, qCfm), pSys: systemPressure(geom, air, q, input.bypass)});
  }
  return {air, dens, gap, geom, fan, op, th, curve, qCh, qBypass: op.q * input.bypass};
}

export const FAN_PRESETS = {
  '80mm': '0, 45\n8, 38\n16, 28\n24, 14\n32, 0',
  '92mm': '0, 55\n12, 46\n24, 34\n36, 16\n48, 0',
  '120mm': '0, 70\n15, 58\n30, 42\n45, 20\n60, 0'
};
