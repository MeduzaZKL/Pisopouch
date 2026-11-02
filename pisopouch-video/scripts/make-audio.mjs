// Original, deterministic synth score: no downloaded music or third-party samples.
import {writeFileSync} from 'node:fs';
const rate=22050, seconds=30, samples=new Float32Array(rate*seconds);
const frequency=(midi)=>440*2**((midi-69)/12);
const add=(time,duration,fn,gain=1)=>{for(let i=0;i<duration*rate;i++){const at=Math.round(time*rate)+i;if(at>=0&&at<samples.length)samples[at]+=fn(i/rate)*gain;}};
let seed=7; const noise=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2147483648-1;};
const note=(time,midi,duration,gain)=>add(time,duration,t=>{const env=(1-Math.exp(-t*200))*Math.exp(-t*7);const f=frequency(midi);return (Math.sin(2*Math.PI*f*t)+.2*Math.sin(4*Math.PI*f*t))*env;},gain);
for(let beat=0;beat<60;beat++){
 const time=beat*.5;
 add(time,.18,t=>Math.sin(2*Math.PI*(52*t+1.7*(1-Math.exp(-t*35))))*Math.exp(-t*28),.17);
 if(beat%2) add(time,.11,t=>noise()*Math.exp(-t*50),.055);
 add(time+.25,.045,t=>noise()*Math.exp(-t*100),.035);
 const root=[50,47,43,45][Math.floor(beat/8)%4];
 note(time,root-12,.42,.075);
 if(beat%2===0) note(time,root+24,.38,.06);
 if(beat%4===2) note(time+.25,root+31,.36,.045);
}
// Keypad, expense confirmation, alert and final call to action accents.
for(const frame of [148,158,168,178,212,360])note(frame/30,86,.10,.16);
for(const frame of [215,385,755,840]){note(frame/30,81,.45,.12);note(frame/30+.09,85,.45,.10);note(frame/30+.18,88,.5,.08);}
note(560/30,72,.30,.11);note(568/30,69,.3,.08);
for(const frame of [120,300,480,660])add(frame/30-.12,.26,t=>noise()*Math.sin(Math.PI*t/.26)**2,.025);
const wav=Buffer.alloc(44+samples.length*2);wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*2,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(samples.length*2,40);
for(let i=0;i<samples.length;i++){const t=i/rate;const fade=Math.min(1,t/.25,(seconds-t)/.8);wav.writeInt16LE(Math.round(Math.tanh(samples[i])*fade*32760),44+i*2);}
writeFileSync(new URL('../public/pisopouch-score.wav',import.meta.url),wav);
