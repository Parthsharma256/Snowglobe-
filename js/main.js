import { cw, ch, st, initstars, syncflakecount, resetsnowpile, savestate, loadfromhashorstore } from './state.js';
import { drawframe } from './render.js';
import { playbeep, stopcarol, stepcarol, resetcarol } from './audio.js';
import { updatesim, loadstarter, loadchaos, dropitem, removenearest, setstatus, triggerShake, tapeglass, triggerFlip, syncuichips, copyshareurl, exportpostcard } from './sim.js';

const globecvs = document.getElementById('globecvs');
const globectx = globecvs.getContext('2d');
globectx.imageSmoothingEnabled = false;

function canvaspt(ev){
  const r = globecvs.getBoundingClientRect();
  return {
    x: (ev.clientX - r.left) * (cw / r.width),
    y: (ev.clientY - r.top) * (ch / r.height)
  };
}

let pointerdown = false;
let lastpx = 0;
let lastpy = 0;
let dragdist = 0;

globecvs.addEventListener('pointerdown', ev=>{
  if(ev.button === 2) return;
  pointerdown = true;
  dragdist = 0;
  lastpx = ev.clientX;
  lastpy = ev.clientY;
  globecvs.setPointerCapture(ev.pointerId);
});

globecvs.addEventListener('pointermove', ev=>{
  if(!pointerdown) return;
  const dx = ev.clientX - lastpx;
  const dy = ev.clientY - lastpy;
  const step = Math.hypot(dx, dy);
  dragdist += step;
  lastpx = ev.clientX;
  lastpy = ev.clientY;
  if(dragdist > 28 && step > 9){
    triggerShake(Math.min(7, step * 0.18));
  }
});

globecvs.addEventListener('pointerup', ev=>{
  if(!pointerdown) return;
  pointerdown = false;
  if(dragdist < 14){
    const pt = canvaspt(ev);
    dropitem(pt.x, pt.y);
  }
});

globecvs.addEventListener('contextmenu', ev=>{
  ev.preventDefault();
  const pt = canvaspt(ev);
  removenearest(pt.x, pt.y);
});

document.querySelectorAll('#toolgrid .toolbtn').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    st.curtool = btn.dataset.tool;
    document.querySelectorAll('#toolgrid .toolbtn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    playbeep(520, 0.04, 'square', 0.03);
    setstatus('using ' + st.curtool);
  });
});

document.getElementById('slsnow').addEventListener('input', ev=>{
  st.targetflakes = parseInt(ev.target.value, 10);
  document.getElementById('lblsnow').textContent = st.targetflakes;
  savestate();
});

document.getElementById('slwind').addEventListener('input', ev=>{
  st.windval = parseInt(ev.target.value, 10);
  document.getElementById('lblwind').textContent = st.windval;
  savestate();
});

document.querySelectorAll('#skychips .pxchip').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    st.skymode = btn.dataset.sky;
    syncuichips();
    playbeep(420, 0.05, 'triangle', 0.04);
    setstatus('sky set to ' + st.skymode);
    savestate();
  });
});

document.querySelectorAll('#flakemode .pxchip').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    st.flaketype = btn.dataset.flake;
    syncuichips();
    playbeep(380, 0.05, 'square', 0.04);
    setstatus(st.flaketype === 'coal' ? 'coal rain lol' : 'set to ' + st.flaketype);
    savestate();
  });
});

document.querySelectorAll('#carolchips .pxchip').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    st.carolmode = btn.dataset.carol;
    resetcarol();
    syncuichips();
    if(st.carolmode === 'off'){
      stopcarol();
      setstatus('music off');
    }else{
      stepcarol();
      setstatus('playing ' + btn.textContent.toLowerCase());
    }
  });
});

document.getElementById('plaqueinput').addEventListener('input', ev=>{
  st.plaquetext = ev.target.value;
  savestate();
});

document.getElementById('btnshake').addEventListener('click', ()=>triggerShake(13));
document.getElementById('btnflip').addEventListener('click', triggerFlip);
document.getElementById('btntape').addEventListener('click', tapeglass);
document.getElementById('btnshare').addEventListener('click', copyshareurl);
document.getElementById('btnpostcard').addEventListener('click', ()=>exportpostcard(globecvs));

document.getElementById('btnmute').addEventListener('click', ev=>{
  st.sfxon = !st.sfxon;
  ev.target.textContent = st.sfxon ? 'SFX:ON' : 'SFX:OFF';
  if(!st.sfxon) stopcarol();
  else if(st.carolmode !== 'off') stepcarol();
});

function closeallmenus(){
  document.querySelectorAll('.dropdown').forEach(d=>d.classList.remove('open'));
  document.querySelectorAll('.menubtn').forEach(b=>b.classList.remove('open'));
}

document.querySelectorAll('.menubtn[data-menu]').forEach(btn=>{
  btn.addEventListener('click', ev=>{
    ev.stopPropagation();
    const id = btn.dataset.menu;
    const dd = document.getElementById(id);
    const wasopen = dd.classList.contains('open');
    closeallmenus();
    if(!wasopen){
      dd.classList.add('open');
      btn.classList.add('open');
    }
  });
});
document.addEventListener('click', closeallmenus);

document.getElementById('actpreset').addEventListener('click', loadstarter);
document.getElementById('actchaos').addEventListener('click', loadchaos);
document.getElementById('actcopyurl').addEventListener('click', copyshareurl);
document.getElementById('actpostcard').addEventListener('click', ()=>exportpostcard(globecvs));
document.getElementById('acttape').addEventListener('click', tapeglass);
document.getElementById('actclear').addEventListener('click', ()=>{
  st.placeditems = [];
  resetsnowpile();
  playbeep(160, 0.14, 'sawtooth', 0.05);
  setstatus('cleared everything!', true);
  savestate();
});
document.getElementById('actshake').addEventListener('click', ()=>triggerShake(14));
document.getElementById('actflip').addEventListener('click', triggerFlip);
document.getElementById('actundo').addEventListener('click', ()=>{
  if(st.placeditems.length){
    const popped = st.placeditems.pop();
    playbeep(240, 0.07, 'square', 0.04);
    setstatus('undid ' + popped.type);
    savestate();
  }
});

function focuswin(el){
  st.topz++;
  el.style.zIndex = st.topz;
  document.querySelectorAll('.win').forEach(w=>w.classList.toggle('inactive', w !== el));
}

function openwin(id){
  const el = document.getElementById(id);
  el.classList.remove('hidden');
  focuswin(el);
}

document.getElementById('showtools').addEventListener('click', ()=>openwin('wintools'));
document.getElementById('showcontrols').addEventListener('click', ()=>openwin('wincontrols'));
document.getElementById('showreadme').addEventListener('click', ()=>openwin('winreadme'));
document.getElementById('btnabout').addEventListener('click', ()=>openwin('winreadme'));
document.getElementById('iconreadme').addEventListener('click', ()=>openwin('winreadme'));
document.getElementById('iconpreset').addEventListener('click', loadchaos);
document.getElementById('icontrash').addEventListener('click', ()=>{
  st.placeditems = [];
  resetsnowpile();
  playbeep(140, 0.16, 'sawtooth', 0.05);
  setstatus('trashed it!', true);
  savestate();
});

function tidydesktop(){
  const pos = {
    wintools:[14,41],
    winglobe:[204,19],
    wincontrols:[718,53],
    winreadme:[728,432]
  };
  Object.keys(pos).forEach(id=>{
    const el = document.getElementById(id);
    el.classList.remove('hidden');
    el.style.left = pos[id][0] + 'px';
    el.style.top = pos[id][1] + 'px';
  });
  focuswin(document.getElementById('winglobe'));
}
document.getElementById('resetwins').addEventListener('click', tidydesktop);
document.getElementById('btnminiglobe').addEventListener('click', tidydesktop);

document.querySelectorAll('.closebox[data-close]').forEach(btn=>{
  btn.addEventListener('click', ev=>{
    ev.stopPropagation();
    document.getElementById(btn.dataset.close).classList.add('hidden');
    playbeep(300, 0.04, 'square', 0.03);
  });
});

let dragwin = null;
let dragox = 0;
let dragoy = 0;

document.querySelectorAll('.win').forEach(w=>{
  w.addEventListener('pointerdown', ()=>focuswin(w));
});

document.querySelectorAll('.titlebar[data-drag]').forEach(bar=>{
  bar.addEventListener('pointerdown', ev=>{
    if(window.innerWidth <= 960 || ev.target.closest('.closebox')) return;
    dragwin = document.getElementById(bar.dataset.drag);
    focuswin(dragwin);
    const rect = dragwin.getBoundingClientRect();
    dragox = ev.clientX - rect.left;
    dragoy = ev.clientY - rect.top;
    bar.setPointerCapture(ev.pointerId);
  });
  bar.addEventListener('pointermove', ev=>{
    if(!dragwin) return;
    const rawx = Math.max(0, Math.min(window.innerWidth - 100, ev.clientX - dragox));
    const rawy = Math.max(0, Math.min(window.innerHeight - 60, ev.clientY - dragoy - 26));
    dragwin.style.left = (Math.round(rawx / 2) * 2) + 'px';
    dragwin.style.top = (Math.round(rawy / 2) * 2) + 'px';
  });
  bar.addEventListener('pointerup', ()=>{ dragwin = null; });
});

document.addEventListener('keydown', ev=>{
  if(document.activeElement && document.activeElement.tagName === 'INPUT') return;
  if(ev.code === 'Space'){
    ev.preventDefault();
    triggerShake(13);
  }else if(ev.key === 'f' || ev.key === 'F'){
    triggerFlip();
  }else if(ev.key === 't' || ev.key === 'T'){
    tapeglass();
  }else if(ev.key === 'z' || ev.key === 'Z'){
    if(st.placeditems.length){
      st.placeditems.pop();
      savestate();
      setstatus('undid that');
    }
  }else if(ev.key === 'p' || ev.key === 'P'){
    exportpostcard(globecvs);
  }
});

function updateclock(){
  const d = new Date();
  let h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, '0');
  const ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  document.getElementById('clocktag').textContent = h + ':' + m + ' ' + ap;
}

function renderloop(){
  updatesim();
  drawframe(globectx);
  requestAnimationFrame(renderloop);
}

window.onload = function(){
  initstars();
  if(!loadfromhashorstore()) loadstarter();
  syncuichips();
  syncflakecount();
  updateclock();
  setInterval(updateclock, 15000);
  renderloop();
};
