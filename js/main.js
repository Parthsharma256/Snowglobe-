import { cw, ch, st, initstars, syncflakecount } from './state.js';
import { drawframe } from './render.js';
import { playbeep, stopcarol, stepcarol, resetcarol } from './audio.js';
import { updatesim, loadstarter, dropitem, removenearest, setstatus, triggerShake, tapeglass, triggerFlip, syncuichips } from './sim.js';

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
});

document.getElementById('slwind').addEventListener('input', ev=>{
  st.windval = parseInt(ev.target.value, 10);
  document.getElementById('lblwind').textContent = st.windval;
});

document.querySelectorAll('#skychips .pxchip').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    st.skymode = btn.dataset.sky;
    syncuichips();
    playbeep(420, 0.05, 'triangle', 0.04);
    setstatus('sky set to ' + st.skymode);
  });
});

document.querySelectorAll('#flakemode .pxchip').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    st.flaketype = btn.dataset.flake;
    syncuichips();
    playbeep(380, 0.05, 'square', 0.04);
    setstatus(st.flaketype === 'coal' ? 'coal rain lol' : 'set to ' + st.flaketype);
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

document.getElementById('btnshake').addEventListener('click', ()=>triggerShake(13));
document.getElementById('btnflip').addEventListener('click', triggerFlip);
document.getElementById('btntape').addEventListener('click', tapeglass);

function renderloop(){
  updatesim();
  drawframe(globectx);
  requestAnimationFrame(renderloop);
}

window.onload = function(){
  initstars();
  loadstarter();
  syncuichips();
  syncflakecount();
  renderloop();
};
