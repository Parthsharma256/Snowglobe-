import { cw, ch, gcx, gcy, grad, st } from './state.js';

export function drawpxring(ctx, cx, cy, rad, col){
  ctx.fillStyle = col;
  const ro = (rad + 1.5)*(rad + 1.5);
  const ri = (rad - 1.5)*(rad - 1.5);
  for(let dy=-rad-2; dy<=rad+2; dy++){
    for(let dx=-rad-2; dx<=rad+2; dx++){
      const d2 = dx*dx + dy*dy;
      if(d2 <= ro && d2 >= ri) ctx.fillRect(cx + dx, cy + dy, 1, 1);
    }
  }
}

export function drawbase(ctx){
  const bx = gcx;
  const by = 172;
  ctx.fillStyle = '#111111';
  ctx.fillRect(bx - 56, by - 4, 112, 34);
  ctx.fillRect(bx - 62, by + 22, 124, 10);
  ctx.fillStyle = '#6b4129';
  ctx.fillRect(bx - 54, by - 2, 108, 30);
  ctx.fillStyle = '#825236';
  ctx.fillRect(bx - 52, by, 104, 4);
  ctx.fillStyle = '#4e2d1b';
  ctx.fillRect(bx - 60, by + 24, 120, 6);
  ctx.fillStyle = '#111111';
  ctx.fillRect(bx - 42, by + 6, 84, 16);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(bx - 40, by + 8, 80, 12);
  ctx.fillStyle = '#f3cc73';
  ctx.fillRect(bx - 39, by + 9, 78, 2);
  ctx.fillStyle = '#33200a';
  ctx.fillRect(bx - 38, by + 13, 2, 2);
  ctx.fillRect(bx + 36, by + 13, 2, 2);
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#1c1206';
  ctx.fillText((st.plaquetext || "NORTH POLE").toUpperCase().slice(0,15), bx, by + 15);
}

export function drawframe(ctx){
  st.tick++;
  ctx.fillStyle = '#d8d3c5';
  ctx.fillRect(0, 0, cw, ch);
  ctx.fillStyle = '#141e3c';
  ctx.beginPath();
  ctx.arc(gcx, gcy, grad, 0, Math.PI*2);
  ctx.fill();
  drawpxring(ctx, gcx, gcy, grad + 1, '#111111');
  drawbase(ctx);
}
