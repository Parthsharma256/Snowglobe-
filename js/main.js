import { cw, ch, st, initstars, syncflakecount } from './state.js';
import { drawframe } from './render.js';
import { updatesim, loadstarter, dropitem, removenearest, setstatus, triggerShake, tapeglass, triggerFlip } from './sim.js';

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
    setstatus('using ' + st.curtool);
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
  syncflakecount();
  renderloop();
};
