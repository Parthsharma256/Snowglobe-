import { initstars, syncflakecount } from './state.js';
import { drawframe } from './render.js';
import { updatesim } from './sim.js';

const globecvs = document.getElementById('globecvs');
const globectx = globecvs.getContext('2d');
globectx.imageSmoothingEnabled = false;

function renderloop(){
  updatesim();
  drawframe(globectx);
  requestAnimationFrame(renderloop);
}

window.onload = function(){
  initstars();
  syncflakecount();
  renderloop();
};
