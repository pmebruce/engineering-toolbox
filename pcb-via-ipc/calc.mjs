// PCB thermal via array + IPC-2152 / IPC-2221 trace temperature rise.
export const CU_K = 391;
export const CU_RHO20 = 1.724e-8;
export const FILL = {
  air: 0.026, solder: 50, epoxy: 0.25, copper: 391
};
export const OZ = {'0.5': 17.5e-6, '1': 35e-6, '2': 70e-6, '3': 105e-6};

export function viaResistance({thickness, drill, plate, fill, kCu = CU_K}) {
  const t = thickness, dDrill = drill, tp = plate;
  const rOuter = dDrill / 2;
  const rInner = rOuter - tp;
  if (!(rInner > 0)) throw Error('鍍銅厚度過大，成品內徑必須大於 0。');
  const aCu = Math.PI * (rOuter ** 2 - rInner ** 2);
  const aFill = Math.PI * rInner ** 2;
  const kFill = FILL[fill];
  if (kFill == null) throw Error('未知的填孔材料。');
  const g = (kCu * aCu + kFill * aFill) / t;
  return {rInner, aCu, aFill, kFill, R: 1 / g, g};
}

export function viaArray(p) {
  const one = viaResistance(p);
  const N = p.rows && p.cols ? p.rows * p.cols : p.N;
  if (!Number.isInteger(N) || N < 1) throw Error('通孔數量需為正整數。');
  const Rarr = one.R / N;
  const dT = p.Q * Rarr;
  const warnings = [];
  if (p.fill === 'air' && p.viaInPad) warnings.push('未填孔的 via-in-pad 容易發生焊錫虹吸，建議填孔或改到焊盤外側。');
  if (p.plate < 20e-6) warnings.push('孔壁鍍銅薄於 20 µm，熱阻對電鍍品質很敏感。');
  if (p.pitch && p.pitch < 2.2 * p.drill) warnings.push('孔距小於約 2.2 倍孔徑，相鄰孔的熱擴散區重疊，並聯假設偏樂觀。');
  const spreadHint = p.padArea ? one.R / N > 0.35 * p.thickness / (CU_K * p.padArea) : false;
  if (spreadHint) warnings.push('陣列熱阻仍高，熱點可能受焊盤／銅箔面內擴散限制，而不只是穿孔熱阻。');
  if (N >= 4 && p.Q * Rarr < 0.5 && p.fill === 'air') warnings.push('未填孔陣列溫升已低，繼續加密孔數的收益有限。');
  return {...one, N, Rarr, dT, warnings};
}

export function copperRho(tempC) {
  return CU_RHO20 * (1 + 0.00393 * (tempC - 20));
}

export function traceSection(widthM, oz) {
  const t = OZ[String(oz)];
  if (!t) throw Error('銅厚僅支援 0.5 / 1 / 2 / 3 oz。');
  return {t, area: widthM * t, areaMil2: widthM / 2.54e-5 * (t / 2.54e-5)};
}

// IPC-2221: I = k ΔT^0.44 A^0.725, A in mil². Conservative closed form.
export function ipc2221Rise(current, areaMil2, internal) {
  const k = internal ? 0.024 : 0.048;
  if (!(areaMil2 > 0) || !(current >= 0)) throw Error('電流與截面積必須有效。');
  if (current === 0) return 0;
  return (current / (k * areaMil2 ** 0.725)) ** (1 / 0.44);
}

// IPC-2152 is chart-based. This uses a documented still-air correction on IPC-2221
// current capacity: external ≈ 1.55×, internal ≈ 1.35× for 1 oz class boards.
export function ipc2152Factor(internal, oz) {
  const base = internal ? 1.35 : 1.55;
  const ozAdj = {0.5: 0.96, 1: 1, 2: 1.04, 3: 1.06}[Number(oz)] ?? 1;
  return base * ozAdj;
}

export function ipc2152Rise(current, areaMil2, internal, oz) {
  return ipc2221Rise(current / ipc2152Factor(internal, oz), areaMil2, internal);
}

export function minWidthForRise(current, oz, internal, targetDT, lengthM, tempAmb) {
  const t = OZ[String(oz)];
  let lo = 0.05e-3, hi = 80e-3;
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    const {areaMil2} = traceSection(mid, oz);
    if (ipc2152Rise(current, areaMil2, internal, oz) > targetDT) lo = mid; else hi = mid;
  }
  const width = (lo + hi) / 2;
  return {...traceElectrical({width, oz, current, length: lengthM, temp: tempAmb + targetDT}), width, dT: targetDT};
}

export function traceElectrical({width, oz, current, length, temp}) {
  const {t, area, areaMil2} = traceSection(width, oz);
  const rho = copperRho(temp);
  const RperM = rho / area;
  const R = RperM * length;
  const vDrop = current * R;
  const power = current * current * R;
  return {t, area, areaMil2, rho, RperM, R, vDrop, power};
}

export function traceRise(p) {
  let temp = p.Tamb + 10;
  let elec, dT2221, dT2152;
  for (let i = 0; i < 12; i++) {
    elec = traceElectrical({...p, temp});
    dT2221 = ipc2221Rise(p.current, elec.areaMil2, p.internal);
    dT2152 = ipc2152Rise(p.current, elec.areaMil2, p.internal, p.oz);
    temp = p.Tamb + dT2152;
  }
  const reverse = minWidthForRise(p.current, p.oz, p.internal, p.targetDT, p.length, p.Tamb);
  return {...elec, dT2221, dT2152, Ttrace: p.Tamb + dT2152, reverse, factor: ipc2152Factor(p.internal, p.oz)};
}

export function calculate(p) {
  return {via: viaArray(p.via), trace: traceRise(p.trace)};
}
