import { st } from './state.js';

let audctx = null;
let caroltimer = null;
let carolstep = 0;

const carols = {
  jingle: [
    [659,1],[659,1],[659,2],[659,1],[659,1],[659,2],
    [659,1],[784,1],[523,1.5],[587,0.5],[659,3],[0,1],
    [698,1],[698,1],[698,1.5],[698,0.5],[698,1],[659,1],[659,1],[659,1],
    [659,1],[587,1],[587,1],[659,1],[587,2],[784,2]
  ],
  carol: [
    [659,1],[587,0.5],[659,0.5],[523,1],[659,1],[587,0.5],[659,0.5],[523,1],
    [784,1],[698,0.5],[784,0.5],[659,1],[784,1],[698,0.5],[784,0.5],[659,1],
    [880,1],[784,0.5],[880,0.5],[698,1],[659,1],[587,0.5],[659,0.5],[523,1]
  ],
  wish: [
    [392,1],[523,1],[523,0.5],[587,0.5],[523,0.5],[494,0.5],[440,1],[440,1],
    [440,1],[587,1],[587,0.5],[659,0.5],[587,0.5],[523,0.5],[494,1],[392,1],
    [392,1],[659,1],[659,0.5],[698,0.5],[659,0.5],[587,0.5],[523,1],[440,1],
    [392,0.5],[392,0.5],[440,1],[587,1],[494,1],[523,2]
  ]
};

function ensureaudio(){
  if(!audctx){
    const ac = window.AudioContext || window.webkitAudioContext;
    if(ac) audctx = new ac();
  }
  if(audctx && audctx.state === 'suspended') audctx.resume();
}

export function playbeep(freq, dur, type, vol){
  if(!st.sfxon) return;
  try{
    ensureaudio();
    if(!audctx) return;
    const osc = audctx.createOscillator();
    const gain = audctx.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freq, audctx.currentTime);
    gain.gain.setValueAtTime(vol || 0.045, audctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0008, audctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(audctx.destination);
    osc.start();
    osc.stop(audctx.currentTime + dur);
  }catch(e){}
}

export function playshakerattle(){
  if(!st.sfxon) return;
  try{
    ensureaudio();
    if(!audctx) return;
    const len = Math.floor(audctx.sampleRate * 0.14);
    const buf = audctx.createBuffer(1, len, audctx.sampleRate);
    const data = buf.getChannelData(0);
    for(let i=0;i<len;i++) data[i] = (Math.random()*2 - 1) * (1 - i/len);
    const src = audctx.createBufferSource();
    src.buffer = buf;
    const flt = audctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.value = 1700;
    const gain = audctx.createGain();
    gain.gain.value = 0.08;
    src.connect(flt);
    flt.connect(gain);
    gain.connect(audctx.destination);
    src.start();
  }catch(e){}
}

export function stopcarol(){
  if(caroltimer){
    clearTimeout(caroltimer);
    caroltimer = null;
  }
}

export function resetcarol(){
  carolstep = 0;
}

export function stepcarol(){
  stopcarol();
  if(st.carolmode === 'off' || !carols[st.carolmode]) return;
  const seq = carols[st.carolmode];
  const note = seq[carolstep % seq.length];
  carolstep = (carolstep + 1) % seq.length;
  if(note[0] > 0 && st.sfxon){
    const detune = (Math.random() - 0.5) * 4;
    playbeep(note[0] + detune, note[1]*0.25, 'triangle', 0.06);
  }
  caroltimer = setTimeout(stepcarol, note[1]*275);
}
