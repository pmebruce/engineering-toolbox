import {plot} from '../plot.mjs';
import {viaArray, traceRise, ipc2152Rise, traceSection} from './calc.mjs';
const $ = id => document.getElementById(id);
const fmt = (n, d = 2) => Number.isFinite(n) ? n.toFixed(d) : '—';
let deferred;

function num(id, lo, hi) {
  const el = $(id), n = Number(el.value);
  if (!el.value.trim() || !Number.isFinite(n) || n < lo || n > hi) throw Error(`${el.closest('label').querySelector('span').textContent.trim()} 超出允許範圍。`);
  return n;
}

function read() {
  return {
    via: {
      thickness: num('thickness', 0.2, 6) / 1000,
      drill: num('drill', 0.15, 1.5) / 1000,
      plate: num('plate', 10, 80) * 1e-6,
      fill: $('fill').value,
      N: num('N', 1, 400),
      Q: num('Qvia', 0, 200),
      pitch: num('pitch', 0.3, 5) / 1000,
      padArea: num('pad', 1, 2500) * 1e-6,
      viaInPad: $('viaInPad').checked
    },
    trace: {
      current: num('current', 0, 100),
      oz: $('oz').value,
      width: num('width', 0.05, 50) / 1000,
      length: num('length', 1, 5000) / 1000,
      internal: $('layer').value === 'int',
      Tamb: num('Tamb', -20, 85),
      targetDT: num('targetDT', 1, 80)
    }
  };
}

function chart(trace) {
  const w=trace.width*1000;
  const lo=Math.min(.2,w*.6),hi=Math.max(3,w*1.2);
  const xs=[...new Set([...Array.from({length:81},(_,i)=>lo*(hi/lo)**(i/80)),w])].sort((a,b)=>a-b);
  const ys=xs.map(mm=>ipc2152Rise(trace.current,traceSection(mm/1000,trace.oz).areaMil2,trace.internal,trace.oz));
  return plot({title:'走線溫升對線寬',xlabel:'線寬 mm',ylabel:'溫升 K',xs,ys,
    ref:trace.targetDT,refName:'目標溫升',point:{x:w,y:trace.dT2152}});
}

function update() {
  try {
    const p = read();
    if (!Number.isInteger(p.via.N)) throw Error('通孔數量需為整數。');
    const via = viaArray(p.via);
    const trace = traceRise(p.trace);
    $('error').textContent = '';
    $('result').hidden = false;
    $('result').innerHTML = `<section class="result"><h2>熱通孔陣列溫升</h2><div class="big">${fmt(via.dT, 1)} <span class="unit">K</span></div><p class="sub">單孔 ${fmt(via.R, 1)} K/W · 陣列 ${fmt(via.Rarr, 2)} K/W · ${via.N} 孔</p><span class="status">走線 IPC-2152 溫升 ${fmt(trace.dT2152, 1)} K</span><div class="metrics"><div><span>走線溫度</span><b>${fmt(trace.Ttrace, 1)} °C</b></div><div><span>壓降</span><b>${fmt(trace.vDrop * 1000, 1)} mV</b></div><div><span>最小線寬</span><b>${fmt(trace.reverse.width * 1000, 2)} mm</b></div></div></section>`;
    $('chart').innerHTML = chart({...p.trace, dT2152: trace.dT2152});
    $('detail').innerHTML = `<table><thead><tr><th>項目</th><th>數值</th></tr></thead><tbody>
      <tr><td>成品內徑</td><td>${fmt(via.rInner * 2000, 3)} mm</td></tr>
      <tr><td>走線截面積</td><td>${fmt(trace.area * 1e6, 1)} mm² · ${fmt(trace.areaMil2, 1)} mil²</td></tr>
      <tr><td>單位長度電阻</td><td>${fmt(trace.RperM * 1000, 2)} mΩ/m</td></tr>
      <tr><td>走線損耗</td><td>${fmt(trace.power, 3)} W</td></tr>
      <tr><td>IPC-2221 溫升</td><td>${fmt(trace.dT2221, 2)} K</td></tr>
      <tr><td>IPC-2152 修正係數</td><td>${fmt(trace.factor, 2)}</td></tr>
    </tbody></table>`;
    $('warnings').innerHTML = (via.warnings.length ? via.warnings : ['通孔陣列與走線結果可分開判讀。等效板材 k 請回到 PCB 導熱係數計算。']).map(n => `<div class="note ${via.warnings.length ? 'warn' : ''}">${n}</div>`).join('');
  } catch (e) {
    $('error').textContent = e.message;
    $('result').hidden = true;
    $('chart').innerHTML = '';
    $('detail').innerHTML = '';
    $('warnings').innerHTML = '';
  }
}

$('form').addEventListener('submit', e => { e.preventDefault(); update(); });
$('form').addEventListener('input', update);
$('reset').addEventListener('click', () => { $('form').reset(); update(); });
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; });
$('install').addEventListener('click', async () => { if (deferred) { await deferred.prompt(); deferred = null; } else $('install-help').showModal(); });
$('close-help').addEventListener('click', () => $('install-help').close());
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js', {scope: './'}).catch(() => {});
update();
