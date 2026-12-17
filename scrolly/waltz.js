/* SGS theme (kept under the old name SGSWaltz): an ORIGINAL slow, cinematic string piece in D minor, in the spirit of modern-classical
   string writing (long sustained chords, a low cello line, a lone violin melody, sparse piano, a long hall reverb).
   Synthesized live with soft sine/triangle voices: no recordings, no saw waves, no detune, so no buzz.
   SGSWaltz(ctx, destination, {level}) -> {start, stop, out} */
(function(g){
g.SGSWaltz=function(A,dest,opts){
  opts=opts||{};const beat=60/54,hz=m=>440*Math.pow(2,(m-69)/12),barLen=beat*4;
  const out=A.createGain();out.gain.value=opts.level==null?1:opts.level;
  const lp=A.createBiquadFilter();lp.type="lowpass";lp.frequency.value=2600;lp.Q.value=.3;
  const dry=A.createGain();dry.gain.value=.6;const wet=A.createGain();wet.gain.value=.62;
  const rev=A.createConvolver();{const len=Math.floor(A.sampleRate*5),ir=A.createBuffer(2,len,A.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++){const k=i/len;d[i]=(Math.random()*2-1)*Math.pow(1-k,2.6)*(k<.015?k/.015:1)}}rev.buffer=ir}
  out.connect(lp);lp.connect(dry).connect(dest);lp.connect(rev);rev.connect(wet).connect(dest);
  /* a bowed-string voice: sine + a little triangle, slow swell in, slow fade out, a hint of air in the top */
  function bow(t,m,dur,v,att,rel,bright){const f=hz(m),o=A.createOscillator(),o2=A.createOscillator(),G=A.createGain(),fl=A.createBiquadFilter(),g2=A.createGain();
    o.type="sine";o2.type="triangle";o.frequency.value=f;o2.frequency.value=f;g2.gain.value=.34;fl.type="lowpass";fl.frequency.value=bright||1500;fl.Q.value=.2;
    G.gain.setValueAtTime(0,t);G.gain.linearRampToValueAtTime(v,t+att);G.gain.setValueAtTime(v,t+Math.max(att,dur-rel*.4));G.gain.linearRampToValueAtTime(0,t+dur+rel);
    o.connect(G);o2.connect(g2).connect(G);G.connect(fl).connect(out);o.start(t);o2.start(t);o.stop(t+dur+rel+.1);o2.stop(t+dur+rel+.1)}
  function piano(t,m,v){const f=hz(m),G=A.createGain(),a=A.createOscillator(),b=A.createOscillator(),gb=A.createGain(),tail=3.2;
    a.type="sine";b.type="triangle";a.frequency.value=f;b.frequency.value=f*2;gb.gain.value=.14;
    G.gain.setValueAtTime(0,t);G.gain.linearRampToValueAtTime(v,t+.012);G.gain.exponentialRampToValueAtTime(Math.max(.0002,v*.3),t+.7);G.gain.exponentialRampToValueAtTime(.0001,t+tail);
    a.connect(G);b.connect(gb).connect(G);G.connect(out);a.start(t);b.start(t);a.stop(t+tail+.05);b.stop(t+tail+.05)}
  /* chord: bass note, four string voices, a pair of piano tones */
  const CH={Dm:[38,[57,62,65,69],[74,77]],Bb:[34,[58,62,65,70],[74,77]],Gm:[43,[58,62,67,70],[74,79]],A:[33,[57,61,64,69],[73,76]],F:[41,[57,60,65,69],[72,77]]};
  /* 16 bars: the second eight repeats the shape, the melody opens up */
  const SONG=[["Dm",[[74,0,2.6],[77,2.6,1.4]]],["Bb",[[77,0,3],[74,3,1]]],["Gm",[[74,0,2],[70,2,2]]],["A",[[73,0,2],[76,2,2]]],
              ["Dm",[[74,0,3],[69,3,1]]],["Bb",[[70,0,2],[74,2,2]]],["F",[[72,0,2],[69,2,2]]],["A",[[73,0,4]]],
              ["Dm",[[81,0,2.6],[79,2.6,1.4]]],["Bb",[[77,0,3],[79,3,1]]],["Gm",[[82,0,2],[79,2,2]]],["A",[[81,0,2],[76,2,2]]],
              ["Dm",[[77,0,3],[74,3,1]]],["Bb",[[74,0,2],[70,2,2]]],["F",[[72,0,2],[77,2,2]]],["A",[[73,0,4]]]];
  let bar=0,timer=null,on=false,nextT=0;
  function playBar(i,t){const [name,mel]=SONG[i],[bass,vox,pn]=CH[name];
    bow(t,bass,barLen,.07,1.6,2.2,520);                       /* cello, low and warm */
    vox.forEach((m,k)=>bow(t+k*.05,m,barLen+.4,.026-k*.002,1.5,2.4,1400)); /* sustained strings, overlapping the next chord */
    pn.forEach((m,k)=>piano(t+beat*(1+k*1.5),m,.032));          /* two quiet piano tones */
    if(i%4===0)piano(t,bass+24,.04);
    mel.forEach(([m,b,d])=>bow(t+b*beat,m,d*beat-.1,.05,.7,1.5,2300))} /* lone violin, no vibrato */
  function sched(){if(!on)return;while(nextT<A.currentTime+barLen*1.3){playBar(bar%16,nextT);bar++;nextT+=barLen}timer=setTimeout(sched,barLen*450)}
  return{start(){if(on)return;on=true;nextT=A.currentTime+.2;sched()},stop(){on=false;clearTimeout(timer)},out};
};})(typeof window!=="undefined"?window:globalThis);
