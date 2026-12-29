import { cw, ch, st, initstars, syncflakecount } from './state.js';
import { drawframe } from './render.js';
import { updatesim, loadstarter, dropitem, removenearest, setstatus } from './sim.js';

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

globecvs.addEventListener('pointerdown', ev=>{
  if(ev.button === 2) return;
  const pt = canvaspt(ev);
  dropitem(pt.x, pt.y);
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
