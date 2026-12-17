/* SGS waltz: an original, gentle 3/4 piano theme with a soft string bed, synthesized live (no recordings, no vibrato
   or detuned buzz). Used by the willow intro and the amphitheater. SGSWaltz(ctx, destination, {bpm, level}) -> {start, stop} */
(function(g){
g.SGSWaltz=function(A,dest,opts){
  opts=opts||{};const beat=60/(opts.bpm||72),hz=m=>440*Math.pow(2,(m-69)/12);
  const out=A.createGain();out.gain.value=opts.level==null?.9:opts.level;
  const lp=A.createBiquadFilter();lp.type="lowpass";lp.frequency.value=2800;lp.Q.value=.2;
  const dry=A.createGain();dry.gain.value=.78;const wet=A.createGain();wet.gain.value=.38;
  const rev=A.createConvolver();{const len=Math.floor(A.sampleRate*2.8),ir=A.createBuffer(2,len,A.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)}rev.buffer=ir}
  out.connect(lp);lp.connect(dry).connect(dest);lp.connect(rev);rev.connect(wet).connect(dest);
  function piano(t,m,dur,v){const f=hz(m),G=A.createGain(),a=A.createOscillator(),b=A.createOscillator(),c=A.createOscillator(),gb=A.createGain(),gc=A.createGain(),tail=Math.max(1.2,dur*1.7);
    a.type="sine";b.type="triangle";c.type="sine";a.frequency.value=f;b.frequency.value=f*2;c.frequency.value=f*3;gb.gain.value=.2;gc.gain.value=.05;
    G.gain.setValueAtTime(0,t);G.gain.linearRampToValueAtTime(v,t+.009);G.gain.exponentialRampToValueAtTime(Math.max(.0002,v*.32),t+.4);G.gain.exponentialRampToValueAtTime(.0001,t+tail);
    a.connect(G);b.connect(gb).connect(G);c.connect(gc).connect(G);G.connect(out);[a,b,c].forEach(o=>{o.start(t);o.stop(t+tail+.05)})}
  function strings(t,notes,dur){notes.forEach(m=>{const o=A.createOscillator(),G=A.createGain(),f=A.createBiquadFilter();o.type="triangle";o.frequency.value=hz(m-12);f.type="lowpass";f.frequency.value=800;
    G.gain.setValueAtTime(0,t);G.gain.linearRampToValueAtTime(.016,t+beat*.9);G.gain.setValueAtTime(.016,t+dur-beat*.8);G.gain.linearRampToValueAtTime(0,t+dur+.2);o.connect(f).connect(G).connect(out);o.start(t);o.stop(t+dur+.3)})}
  const CH={C:[48,[60,64,67]],Am:[45,[57,60,64]],F:[41,[57,60,65]],G:[43,[55,59,62]],Em:[40,[55,59,64]]};
  const SONG=[["C",[[64,0,1],[67,1,.5],[72,1.5,.5],[76,2,1]]],["Am",[[74,0,1.5],[72,1.5,.5],[69,2,1]]],["F",[[69,0,1],[72,1,.5],[77,1.5,.5],[76,2,1]]],["G",[[74,0,2],[71,2,1]]],
    ["C",[[64,0,1],[67,1,.5],[72,1.5,.5],[79,2,1]]],["Em",[[76,0,1.5],[74,1.5,.5],[71,2,1]]],["F",[[72,0,1],[69,1,1],[65,2,1]]],["G",[[67,0,1],[71,1,1],[72,2,1]]],
    ["Am",[[72,0,1.5],[76,1.5,.5],[81,2,1]]],["Am",[[79,0,1.5],[76,1.5,.5],[72,2,1]]],["F",[[69,0,1],[72,1,1],[77,2,1]]],["F",[[76,0,2],[74,2,1]]],
    ["C",[[72,0,1],[76,1,.5],[79,1.5,.5],[76,2,1]]],["G",[[74,0,1.5],[71,1.5,.5],[67,2,1]]],["G",[[69,0,1],[71,1,1],[74,2,1]]],["C",[[72,0,3]]]];
  let bar=0,timer=null,on=false,nextT=0;const barLen=beat*3;
  function playBar(i,t){const [name,mel]=SONG[i],[root,tones]=CH[name];strings(t,[root+12,...tones.slice(0,2)],barLen);
    piano(t,root,beat*2,.085);[1,2].forEach(k=>tones.forEach(m=>piano(t+k*beat+Math.random()*.012,m,beat*.8,.026+Math.random()*.008)));
    mel.forEach(([m,b,d])=>piano(t+b*beat+(Math.random()-.5)*.012,m,d*beat,.07+Math.random()*.02))}
  function sched(){if(!on)return;while(nextT<A.currentTime+barLen*1.3){playBar(bar%16,nextT);bar++;nextT+=barLen}timer=setTimeout(sched,barLen*450)}
  return{start(){if(on)return;on=true;nextT=A.currentTime+.2;sched()},stop(){on=false;clearTimeout(timer)},out};
};})(typeof window!=="undefined"?window:globalThis);
