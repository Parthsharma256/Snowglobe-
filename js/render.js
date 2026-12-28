import { cw, ch, gcx, gcy, grad, groundy, bayer4, skypals, st, groundprofile } from './state.js';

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

function drawpxcirclefill(ctx, cx, cy, rad, col){
  ctx.fillStyle = col;
  const r2 = rad*rad;
  for(let dy=-rad; dy<=rad; dy++){
    for(let dx=-rad; dx<=rad; dx++){
      if(dx*dx + dy*dy <= r2) ctx.fillRect(cx + dx, cy + dy, 1, 1);
    }
  }
}

function drawditherglow(ctx, cx, cy, rad, col){
  ctx.fillStyle = col;
  const r2 = rad*rad;
  for(let dy=-rad; dy<=rad; dy++){
    for(let dx=-rad; dx<=rad; dx++){
      const d2 = dx*dx + dy*dy;
      if(d2 <= r2){
        const px = cx + dx;
        const py = cy + dy;
        if(d2 < r2*0.35){
          if(((px + py) & 1) === 0) ctx.fillRect(px, py, 1, 1);
        }else{
          if(((px & 1) === 0) && ((py & 1) === 0)) ctx.fillRect(px, py, 1, 1);
        }
      }
    }
  }
}

function drawdithersky(ctx){
  const pal = skypals[st.skymode];
  const step = 2;
  for(let y = gcy - grad; y < groundy + 12; y += step){
    const t = Math.max(0, Math.min(1, (y - (gcy - grad)) / (grad*1.6)));
    for(let x = gcx - grad; x < gcx + grad; x += step){
      const dx = x - gcx;
      const dy = y - gcy;
      if(dx*dx + dy*dy > grad*grad) continue;
      const bv = bayer4[(y>>1)&3][(x>>1)&3] / 16;
      const mix = t + (bv - 0.5)*0.15;
      const m = Math.max(0, Math.min(1, mix));
      let r = pal.top[0] + (pal.bot[0] - pal.top[0])*m;
      let g = pal.top[1] + (pal.bot[1] - pal.top[1])*m;
      let b = pal.top[2] + (pal.bot[2] - pal.top[2])*m;
      if(st.skymode === 'aurora' && y < gcy + 14){
        const wave = Math.sin(x*0.055 + st.tick*0.025)*14 + Math.cos(x*0.03 - st.tick*0.015)*10;
        const dist = Math.abs(y - (gcy - 28 + wave));
        if(dist < 18){
          const a = (1 - dist/18) * (bv > 0.25 ? 0.68 : 0.32);
          r = r*(1-a) + 52*a;
          g = g*(1-a) + 230*a;
          b = b*(1-a) + 168*a;
        }
      }
      ctx.fillStyle = 'rgb(' + (r|0) + ',' + (g|0) + ',' + (b|0) + ')';
      ctx.fillRect(x, y, step, step);
    }
  }
  if(pal.star){
    for(let i=0;i<st.stars.length;i++){
      const s = st.stars[i];
      const tw = Math.sin(st.tick*0.07 + s.p);
      if(tw > -0.35){
        ctx.fillStyle = tw > 0.5 ? '#fff8cc' : '#b7c7e8';
        ctx.fillRect(s.x, s.y, s.big ? 2 : 1, 1);
        if(s.big && tw > 0.3) ctx.fillRect(s.x, s.y-1, 1, 3);
      }
    }
    const mx = gcx + 35;
    const my = gcy - 42;
    drawpxcirclefill(ctx, mx, my, 9, '#fff2b2');
    drawpxcirclefill(ctx, mx - 4, my - 2, 8, 'rgb(' + pal.top[0] + ',' + pal.top[1] + ',' + pal.top[2] + ')');
    if(st.moonblink > 0){
      ctx.fillStyle = '#111111';
      ctx.fillRect(mx + 2, my - 1, 3, 1);
    }else if(st.tick % 240 < 8){
      ctx.fillStyle = '#111111';
      ctx.fillRect(mx + 3, my - 2, 1, 2);
    }
  }else{
    drawpxcirclefill(ctx, gcx + 35, gcy - 42, 7, '#ffe27a');
    drawpxcirclefill(ctx, gcx + 35, gcy - 42, 4, '#fff6cc');
  }
}

function drawpxtri(ctx, x0, y0, x1, y1, x2, y2, col){
  ctx.fillStyle = col;
  const miny = Math.min(y0, y1, y2);
  const maxy = Math.max(y0, y1, y2);
  for(let y=miny; y<=maxy; y++){
    const t = (y - y1) / Math.max(1, (y0 - y1));
    const lx = Math.round(x1 + (x0 - x1)*t);
    const rx = Math.round(x1 + (x2 - x1)*t);
    ctx.fillRect(Math.min(lx, rx), y, Math.abs(rx - lx) + 1, 1);
  }
}

function drawmountains(ctx){
  const col1 = st.skymode === 'day' ? '#7a9ec2' : '#263a66';
  const col2 = st.skymode === 'day' ? '#9ab8d6' : '#354f82';
  const cap = st.skymode === 'day' ? '#ffffff' : '#c9d7ee';
  drawpxtri(ctx, 52, 138, 82, 99, 114, 138, col1);
  drawpxtri(ctx, 73, 112, 82, 99, 91, 112, cap);
  drawpxtri(ctx, 106, 138, 145, 92, 186, 138, col1);
  drawpxtri(ctx, 134, 107, 145, 92, 156, 107, cap);
  drawpxtri(ctx, 76, 140, 114, 107, 150, 140, col2);
  drawpxtri(ctx, 105, 117, 114, 107, 123, 117, cap);
}

function drawground(ctx){
  for(let x = gcx - grad; x < gcx + grad; x++){
    const gy = Math.floor(groundprofile(x) - st.snowpile[x]);
    for(let y = gy; y < gcy + grad; y++){
      const dx = x - gcx;
      const dy = y - gcy;
      if(dx*dx + dy*dy > grad*grad) continue;
      if(y === gy){
        ctx.fillStyle = '#ffffff';
      }else if(y < gy + 8){
        ctx.fillStyle = '#eef4fa';
      }else if(y < gy + 20){
        ctx.fillStyle = ((x+y)&1) ? '#dce7f3' : '#e6eff8';
      }else{
        ctx.fillStyle = '#c4d5e8';
      }
      ctx.fillRect(x, y, 1, 1);
    }
  }
  ctx.fillStyle = '#b82e24';
  ctx.fillRect(gcx - 42, groundy + 16, 2, 5);
  ctx.fillRect(gcx - 40, groundy + 15, 2, 1);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(gcx - 42, groundy + 17, 2, 1);
  ctx.fillRect(gcx - 42, groundy + 19, 2, 1);
}

export function drawframe(ctx){
  ctx.fillStyle = '#d8d3c5';
  ctx.fillRect(0, 0, cw, ch);
  ctx.save();
  ctx.beginPath();
  ctx.arc(gcx, gcy, grad, 0, Math.PI*2);
  ctx.clip();
  drawdithersky(ctx);
  drawmountains(ctx);
  drawground(ctx);
  for(let i=0;i<st.snowflakes.length;i++){
    const f = st.snowflakes[i];
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(f.x), Math.round(f.y), f.sz, f.sz);
  }
  ctx.restore();
  drawpxring(ctx, gcx, gcy, grad + 1, '#111111');
  drawbase(ctx);
  if(st.tick % 12 === 0){
    document.getElementById('statcount').textContent = st.snowflakes.length + ' ' + st.flaketype.toUpperCase();
  }
}
