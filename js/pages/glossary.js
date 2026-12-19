// Terimler sözlüğü sayfası
import { GLOSSARY } from '../edu/glossary.js';
import { $, esc } from '../ui.js';

export async function render(el, [q0]) {
  const cats = [...new Set(GLOSSARY.map(g => g[2]))].sort((a, b) => a.localeCompare(b, 'tr'));
  const sorted = [...GLOSSARY].sort((a, b) => a[0].localeCompare(b[0], 'tr'));
  el.innerHTML = `<div class="card"><div class="row"><input id="q" placeholder="Terim ara… (örn. RSI, temettü, stop)" style="flex:1;font-size:15px" value="${esc(q0 || '')}"><select id="cat"><option value="">Tüm kategoriler</option>${cats.map(c => `<option>${esc(c)}</option>`).join('')}</select></div>
    <div class="letters mt" id="letters"></div><div class="xs m mt">${GLOSSARY.length} terim</div></div>
  <div class="card" id="list"></div>`;
  const norm = s => s.toLocaleLowerCase('tr');
  function draw() {
    const q = norm($('#q', el).value.trim()), c = $('#cat', el).value;
    const items = sorted.filter(g => (!c || g[2] === c) && (!q || norm(g[0]).includes(q) || norm(g[1]).includes(q) || norm(g[3]).includes(q)));
    const letters = [...new Set(items.map(g => g[0][0].toLocaleUpperCase('tr')))];
    $('#letters', el).innerHTML = letters.map(l => `<a href="javascript:void 0" data-l="${esc(l)}">${esc(l)}</a>`).join('');
    let lastL = '';
    $('#list', el).innerHTML = items.map(g => { const L = g[0][0].toLocaleUpperCase('tr'); const h = L !== lastL ? `<h2 id="L-${esc(L)}" style="margin-top:16px">${esc(L)}</h2>` : ''; lastL = L; return `${h}<div class="gl-term"><b>${esc(g[0])}</b><span class="en">${esc(g[1])}</span> <span class="pill">${esc(g[2])}</span><div class="m" style="margin-top:4px">${esc(g[3])}</div></div>`; }).join('') || '<div class="empty">Sonuç bulunamadı.</div>';
  }
  $('#q', el).oninput = draw; $('#cat', el).onchange = draw;
  $('#letters', el).onclick = e => { const l = e.target.dataset.l; if (l) document.getElementById('L-' + l)?.scrollIntoView({ behavior: 'smooth' }); };
  draw();
}
