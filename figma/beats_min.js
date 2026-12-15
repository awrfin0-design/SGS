// SGS wireframes — builds two Figma pages of editable frames (no images).
const FONTS=["Regular","Medium","Semi Bold","Bold","Extra Bold"];
await Promise.all(FONTS.map(s=>figma.loadFontAsync({family:"Inter",style:s})));
const K=.04,G1=.95,G2=.86,G3=.62,G4=.38,DK=.1;
const C=v=>[{type:"SOLID",color:{r:v,g:v,b:v}}];
const FM=new Map();const F=(n,m="h")=>{FM.set(n,m);return n};
const AL=(dir,o={})=>{const f=figma.createAutoLayout(dir);f.fills=o.fill!=null?C(o.fill):[];f.itemSpacing=o.gap??16;
  if(o.p!=null){const[t,r,b,l]=Array.isArray(o.p)?(o.p.length==2?[o.p[0],o.p[1],o.p[0],o.p[1]]:o.p):[o.p,o.p,o.p,o.p];f.paddingTop=t;f.paddingRight=r;f.paddingBottom=b;f.paddingLeft=l}
  if(o.r)f.cornerRadius=o.r;if(o.stroke!=null){f.strokes=C(o.stroke);f.strokeWeight=o.sw||1.5;if(o.dash)f.dashPattern=[8,6]}
  if(o.name)f.name=o.name;if(o.align)f.counterAxisAlignItems=o.align;if(o.just)f.primaryAxisAlignItems=o.just;
  if(o.wrap){f.layoutWrap="WRAP";f.counterAxisSpacing=o.gap??16}if(o.clip!=null)f.clipsContent=o.clip;if(o.op)f.opacity=o.op;return f};
const put=(p,kids)=>{for(const k of kids.flat()){if(!k)continue;p.appendChild(k);const m=FM.get(k);if(m==="h"||m==="both")k.layoutSizingHorizontal="FILL";if(m==="v"||m==="both")k.layoutSizingVertical="FILL"}return p};
const T=(s,size=16,st="Regular",col=K,w,o={})=>{const t=figma.createText();t.fontName={family:"Inter",style:st};t.characters=s;t.fontSize=size;t.fills=C(col);
  if(o.ls)t.letterSpacing={unit:"PERCENT",value:o.ls};if(o.up)t.textCase="UPPER";if(o.center)t.textAlignHorizontal="CENTER";if(o.lh)t.lineHeight={unit:"PERCENT",value:o.lh};
  if(w){t.resize(w,t.height);t.textAutoResize="HEIGHT"}t.name=s.slice(0,40);return t};
const R=(w,h,col=G2,r=0,name="Block")=>{const x=figma.createRectangle();x.resize(w,h);x.fills=C(col);x.cornerRadius=r;x.name=name;return x};
const E=(d,col=G2,name="Circle")=>{const e=figma.createEllipse();e.resize(d,d);e.fills=C(col);e.name=name;return e};
const ring=(d,col)=>{const e=E(d,0,"Ring");e.fills=[];e.strokes=C(col);e.strokeWeight=1.5;return e};
const lines=(n=3,w=560,col=G2,h=10,name="Copy (placeholder lines)")=>{const f=AL("VERTICAL",{gap:12,name});for(let i=0;i<n;i++)f.appendChild(R(Math.round(w*[1,.92,.8,.96,.62,.88][i%6]),h,col,h/2,"Line"));return f};
const lbl=(s,col=G4)=>T(s,12,"Bold",col,0,{ls:12,up:1});
const H1=(s,col=K)=>T(s,72,"Extra Bold",col,0,{ls:-2});
const H2=(s,col=K)=>T(s,40,"Extra Bold",col,0,{ls:-1});
const H3=(s,col=K)=>T(s,22,"Bold",col);
const btn=(s,v="fill",sm)=>{const dark=v==="light"||v==="ghostL";const f=AL("HORIZONTAL",{p:sm?[10,18]:[14,24],r:999,gap:8,align:"CENTER",name:"Button / "+s,
  fill:v==="fill"?K:v==="light"?1:null,stroke:v==="ghost"?K:v==="ghostL"?1:null});
  if(v==="lock")f.opacity=.4,f.strokes=C(K),f.strokeWeight=1.5;put(f,[T(s,sm?13:15,"Semi Bold",v==="fill"?1:v==="light"?K:v==="ghostL"?1:K)]);if(v==="lock")put(f,[T("LOCKED",9,"Bold",K,0,{ls:10})]);return f};
const img=(w,h,name="Image",dark,r=12)=>{const f=AL("VERTICAL",{fill:dark?.2:G2,r,name,just:"CENTER",align:"CENTER",clip:true});f.resize(w,h);f.layoutSizingHorizontal="FIXED";f.layoutSizingVertical="FIXED";
  put(f,[T(name==="Image"?"IMAGE":name.toUpperCase(),11,"Bold",dark?.45:G3,0,{ls:14})]);return f};
const fimg=(h,name,dark,r)=>F(img(200,h,name,dark,r));
const row=(kids,o={})=>put(AL("HORIZONTAL",{gap:o.gap??24,align:o.align||"MIN",just:o.just,name:o.name||"Row",wrap:o.wrap}),kids);
const col=(kids,o={})=>put(AL("VERTICAL",{gap:o.gap??20,align:o.align,name:o.name||"Column",p:o.p,fill:o.fill,r:o.r,stroke:o.stroke}),kids);
const grid=(n,items,gap=24)=>{const out=[];for(let i=0;i<items.length;i+=n){const r=row(items.slice(i,i+n).map(x=>F(x)),{gap,name:"Grid row"});for(let k=items.slice(i,i+n).length;k<n;k++){const sp=AL("VERTICAL",{name:"Spacer"});r.appendChild(sp);sp.layoutSizingHorizontal="FILL"}out.push(F(r))}return col(out,{gap,name:"Grid"})};
const sec=(name,bg,kids,o={})=>F(put(AL("VERTICAL",{fill:bg,p:o.p||[96,120],gap:o.gap??36,name,align:o.align}),kids));
const head=(title,right,dark)=>F(row([F(H2(title,dark?1:K),"h"),right].filter(Boolean),{align:"CENTER",name:"Section head"}));
const crumbs=(parts,dark)=>T(["Home",...parts].join("  /  "),12,"Bold",dark?.7:G4,0,{ls:10,up:1});
const pill=(s,dark)=>put(AL("HORIZONTAL",{p:[7,12],r:999,fill:dark?.22:G1,name:"Pill / "+s}),[T(s,12,"Bold",dark?1:K)]);
const icon=(s,dark,d=46)=>{const f=AL("VERTICAL",{r:999,stroke:dark?1:K,just:"CENTER",align:"CENTER",name:"Icon / "+s});f.resize(d,d);f.layoutSizingHorizontal="FIXED";f.layoutSizingVertical="FIXED";put(f,[T(s,9,"Bold",dark?1:K,0,{ls:6,up:1})]);return f};
const field=(label,kind="input",req)=>{const box=AL("HORIZONTAL",{p:[0,16],r:10,stroke:G3,fill:1,align:"CENTER",name:"Field / "+label,dash:kind==="file"});
  box.resize(300,kind==="textarea"?120:kind==="file"?64:48);box.layoutSizingVertical="FIXED";
  if(kind==="select")put(box,[F(AL("HORIZONTAL",{name:"Value"})),T("↓",14,"Bold",G4)]);
  if(kind==="file")put(box,[T("↑  Upload  ·  PDF, DOC, JPG",13,"Medium",G4)]);
  const f=col([T(label+(req?" *":""),13,"Semi Bold"),F(box)],{gap:8,name:"Form field / "+label});return F(f)};
const two=(a,b)=>F(row([F(a),F(b)],{gap:16,name:"Field pair"}));
const check=(s,dark)=>row([R(20,20,dark?.2:1,4,"Checkbox"),T(s,14,"Medium",dark?1:K)],{gap:12,align:"CENTER",name:"Checkbox / "+s});
const robot=()=>F(put(AL("HORIZONTAL",{p:[14,16],r:10,stroke:G2,fill:G1,align:"CENTER",gap:12,name:"Spam check"}),[R(22,22,1,4,"Checkbox"),F(T("I'm not a robot",14,"Medium")),T("reCAPTCHA",10,"Bold",G3,0,{ls:8})]));
const form=(name,kids)=>F(col(kids,{gap:18,p:32,fill:1,r:16,stroke:G2,name:"Form / "+name}));
const acc=(n,titles)=>{const f=AL("VERTICAL",{gap:0,name:"Accordion"});for(let i=0;i<n;i++){const it=AL("HORIZONTAL",{p:[22,0],align:"CENTER",name:"Accordion item"});it.strokes=C(G2);it.strokeTopWeight=1;it.strokeBottomWeight=i==n-1?1:0;it.strokeLeftWeight=0;it.strokeRightWeight=0;
  put(it,[F(titles&&titles[i]?T(titles[i],18,"Bold"):lines(1,420,G3,12),"h"),T("+",24,"Medium")]);f.appendChild(it);it.layoutSizingHorizontal="FILL"}return F(f)};
const card=(h,kids,o={})=>{const c=AL("VERTICAL",{gap:0,r:12,stroke:G2,fill:1,clip:true,name:o.name||"Card"});put(c,[fimg(h,o.imgName||"Image",0,0),F(col(kids,{gap:14,p:22,name:"Card body"}))]);return c};
const ctaBand=(btns,name="CTA band")=>sec(name,DK,[row(btns,{gap:14,just:"CENTER"})],{p:[120,120],align:"CENTER"});
const dashed=(s)=>sec(s,null,[F(put(AL("VERTICAL",{p:40,r:16,stroke:G3,dash:1,align:"CENTER",name:"Hidden slot"}),[T(s,16,"Bold",G3,0,{ls:6,up:1})]))],{p:[40,120]});

const NAV=[["Plan",[["Schedule / Calendar",0],["Getting There & Location",0],["Seating / Tickets",0],["Dining",0],["FAQs",0]]],
 ["Explore",[["Performances",0],["Get Involved",1],["Partners & Supporters",1],["Gallery",0]]],
 ["About",[["About",1],["East Goshen",1],["Vision & Mission",1],["Our Team",1],["Contact Us",1],["Press",0],["Privacy Policy",1]]]];
const header=(dark=true,transparent)=>{const f=AL("HORIZONTAL",{fill:transparent?null:(dark?K:1),p:[18,120],gap:30,align:"CENTER",name:"Header (sticky)"});const fg=dark?1:K;
  put(f,[ring(44,fg),T("HOME",13,"Bold",fg,0,{ls:10}),T("PLAN  ↓",13,"Bold",fg,0,{ls:10}),T("EXPLORE  ↓",13,"Bold",fg,0,{ls:10}),T("ABOUT  ↓",13,"Bold",fg,0,{ls:10}),F(AL("HORIZONTAL",{name:"Spacer"})),btn("Buy Tickets",dark?"light":"fill",1)]);
  f.children[2].opacity=.55;return F(f)};
const logo=(f,cx,cy,r,mode,ink)=>{const grp=[];for(let i=0;i<8;i++){const e=E(r*2,ink,"Logo fragment "+(i+1));e.arcData={startingAngle:i*Math.PI/4+.06,endingAngle:(i+1)*Math.PI/4-.06,innerRadius:.75};
  if(mode==="scatter"){const a=[[200,180],[1180,240],[320,560],[1050,620],[700,140],[560,700],[1260,480],[150,380]][i];e.resize(r*1.2,r*1.2);e.x=a[0];e.y=a[1];e.rotation=i*37}else{e.x=cx-r;e.y=cy-r}f.appendChild(e);grp.push(e)}
 if(mode!=="scatter"){const o=ring(r*2.3,ink);o.x=cx-r*1.15;o.y=cy-r*1.15;o.name="Logo outline";f.appendChild(o);const d=E(r*.34,ink,"Logo dot");d.x=cx-r*.17;d.y=cy-r*.17;f.appendChild(d)}};
const shape=(f,x,y,w,h,o={})=>{const s=figma.createFrame();s.resize(w,h);s.x=x-w/2;s.y=y-h/2;s.fills=C(o.g??.92);s.name=o.name||"Panel cutout";s.cornerRadius=o.r??14;
 if(o.arch){s.topLeftRadius=s.topRightRadius=w/2}s.effects=[{type:"DROP_SHADOW",color:{r:0,g:0,b:0,a:.22},offset:{x:0,y:10},radius:26,spread:0,visible:true,blendMode:"NORMAL"}];s.opacity=o.op??1;f.appendChild(s);return s};
const at=(f,n,x,y)=>{f.appendChild(n);n.x=x;n.y=y;return n};
const NIGHTS=[["Mon", "July 12", "Story A", "Family"], ["Tue", "July 13", "Story B", "Adult"], ["Wed", "July 14", "Story C", "Family"], ["Thu", "July 15", "Story D", "Adult"], ["Fri", "July 16", "Story E", "Family"], ["Sat", "July 17", "Story F", "Adult"], ["Sun", "July 18", "Story A", "Family"]];const PAL=[["#ffcf9e", "#ff8a6b", "#fff3c4", "#e0705c", "#c4524a", "#8f3a3d", "#2a0f12", "Coral dawn"], ["#120b3a", "#4b2a8c", "#e9e4ff", "#3a2478", "#2a1a5c", "#160d36", "#f1ecff", "Violet night"], ["#e3f0c9", "#a9cf8f", "#fffbe0", "#7fae6c", "#5d8f54", "#3b6440", "#14280f", "Sage meadow"], ["#2a0508", "#7a1020", "#ffd2c2", "#5a0d18", "#430a12", "#24050a", "#ffe9e4", "Crimson"], ["#ffe28a", "#ffb03b", "#fff7d6", "#e8902e", "#c86f22", "#8a4614", "#2b1704", "Golden hour"], ["#03161c", "#0e4a55", "#d6fbff", "#0c3a43", "#082a31", "#03161b", "#e4fbff", "Midnight teal"], ["#f3dcf4", "#d7a3d9", "#fff4fb", "#b981bc", "#93629a", "#634168", "#2a102c", "Lavender dusk"]];
// ===== update: new PDF beats + full-bleed night slides; remove Classic page
const pg1=figma.currentPage;const removed=[];
for(const n of [...pg1.children]){if(/^Beat \d\d — /.test(n.name)||n.name==="Beat spec"||(n.type==="TEXT"&&n.characters.startsWith("Homepage — scrollytelling"))){removed.push(n.id);n.remove()}}
const cls=figma.root.children.find(p=>p.name==="Classic Wireframes");let classicRemoved=false;if(cls&&cls!==pg1){cls.remove();classicRemoved=true}
// nav: East Goshen -> About on existing frames
const renamed=[];
for(const t of pg1.findAllWithCriteria({types:["TEXT"]})){let a=t.parent,inNav=false;while(a&&a.type!=="PAGE"){if(/^(Header|Mega menu|Mobile|Footer)/.test(a.name)){inNav=true;break}a=a.parent}
 if(t.characters==="EAST GOSHEN  ↓"){t.characters="ABOUT  ↓";renamed.push(t.id)}
 else if(inNav&&t.characters==="East Goshen"){t.characters="About";renamed.push(t.id)}
 else if(t.characters.includes("Home  /  East Goshen  /")){t.characters=t.characters.replace("East Goshen  /","About  /");renamed.push(t.id)}}
for(const m of pg1.findAll(n=>n.name==="Mega menu / East Goshen"))m.name="Mega menu / About";
const hx=h=>({r:parseInt(h.slice(1,3),16)/255,g:parseInt(h.slice(3,5),16)/255,b:parseInt(h.slice(5,7),16)/255});
const PF=h=>[{type:"SOLID",color:hx(h)}];
const TC=(s,size,st,hex,w,o)=>{const t=T(s,size,st,K,w,o);t.fills=PF(hex);return t};
const hillC=(k,hex,shift,W=1440)=>{const v=figma.createVector();const base=[600,690,780][k],a=[52,40,30][k],f=[.004,.006,.009][k];let d=`M 0 900 L 0 ${base}`;
 for(let x=0;x<=W;x+=30)d+=` L ${x} ${(base+Math.sin((x+shift)*f+k*2)*a+Math.sin((x+shift)*f*2.7)*a*.35).toFixed(1)}`;d+=` L ${W} 900 Z`;
 v.vectorPaths=[{windingRule:"NONZERO",data:d}];v.fills=PF(hex);v.name="Hill cutout "+(k+1);return v};
const NB=[["teaser","Brand teaser","Text only. Black curtains closed; logo fragments drift in the dark. Copy: “Something is stirring . . .”",0,"on","on"],
["coming","Coming July 2027","Curtains part, hills rise, sun comes up; logo fragments lock into the ring. Copy + newsletter prompt + Join button.",0,"on","on"],
["dates","Dates / Times / Location","Logo docks into the header. Seven disc cutouts, one per night (Family / Adult), with times and address banner.",1,"off","hidden"],
["tickets","Buy Tickets","Discs merge into one ticket cutout with notches + stub. Buy Tickets + Prices; 50 free resident tickets/night.",1,"off","hidden"],
["video","Video","Ticket unfolds into a 16:9 video frame with play button. Added after launch.",1,"off","hidden"],
["plays","Plays carousel","Full-bleed slides, one per night; neighbours peek at the edges. Each night has its own palette and atmosphere (see row above).",0,"off","on"],
["newsletter","Newsletter","Envelope cutout with email signup.",0,"on","on"],
["explore","Explore / Announcements","Dusk. Nine arched window cutouts; Performances, Food & Beverage, Gallery, Press locked until live.",0,"on","on"],
["social","Social feed","Night. Six square cutouts for an Instagram/Facebook/YouTube/TikTok feed.",1,"off","hidden"]];
const LV={teaser:.03,coming:.62,dates:.86,tickets:.8,video:.55,plays:.74,newsletter:.5,explore:.27,social:.09};
const created=[];
const beat2=(b,i)=>{const[id,name,,hid]=b,l=LV[id],dark=l<.5,fg=dark?1:K;const f=figma.createFrame();f.name=`Beat ${String(i+1).padStart(2,"0")} — ${name}${hid?" (Hidden)":""}`;f.resize(1440,900);f.fills=C(.05+.88*l);f.clipsContent=true;
 if(id!=="teaser"){const s=E(id==="social"?90:140,dark?.82:Math.min(1,.05+.88*l+.06),id==="social"?"Moon":"Sun");s.x=1000-i*20;s.y=[0,0,170,190,300,230,330,560,250][i]-70;f.appendChild(s);
  [0,1,2].forEach(k=>{const v=hillC(k,"#000000",i*90*(k+1));const g=Math.max(0,.05+.88*l-(.12+.13*k)*(.4+.6*l));v.fills=C(g);f.appendChild(v)})}
 const mid=(n,y)=>{f.appendChild(n);n.x=720-n.width/2;n.y=y;return n};
 if(id==="teaser"){logo(f,0,0,50,"scatter",.92);[0,1440-560].forEach((x,k)=>{const c=R(560,900,.02,0,k?"Curtain right":"Curtain left");c.x=x;f.appendChild(c)});mid(TC("Something is stirring . . .",48,"Regular","#ffffff"),560)}
 if(id==="coming"){logo(f,720,330,95,"ring",.1);mid(col([T("Performances Coming in July 2027",44,"Extra Bold",K),T("Sign up for our newsletter to ensure you don’t miss any announcements regarding schedule & purchasing tickets.",19,"Regular",K,760,{center:1}),btn("Join the newsletter")],{gap:16,align:"CENTER"}),520)}
 if(id==="dates"){mid(col([H2("July 12–18, 2027"),T("Doors 5:00 / 5:30 pm · Opening Acts 7:30 pm · Headline Show 8–10:30 pm",18,"Medium",K),T("East Goshen Park Amphitheatre · 1661 Paoli Pike, West Chester, PA 19380",16,"Regular",G4)],{gap:10,align:"CENTER"}),180);
  NIGHTS.forEach((n,k)=>{const x=720+(k-3)*170;const d=shape(f,x,520,130,130,{r:65,g:.96,name:"Disc cutout / "+n[0]});at(f,col([T(n[0].toUpperCase(),12,"Bold",K,0,{ls:10}),T(n[1].split(" ")[1],32,"Extra Bold",K),T(n[3],11,"Medium",G4)],{gap:2,align:"CENTER"}),x-28,468)});
  mid(row([btn("Schedule","ghost"),btn("Getting There","ghost"),pill("Rain dates July 19–25")],{gap:12,align:"CENTER"}),690)}
 if(id==="tickets"){shape(f,720,500,620,290,{g:.96,r:18,name:"Ticket cutout"});[[410,500],[1030,500]].forEach(([x,y])=>{const n=E(46,.05+.88*l,"Notch");n.x=x-23;n.y=y-23;f.appendChild(n)});const ln=R(2,250,G3,0,"Stub line");ln.x=870;ln.y=375;f.appendChild(ln);
  at(f,col([H2("Tickets"),T("50 free tickets every night for East Goshen residents.",16,"Regular",K,400),row([btn("Buy Tickets"),btn("Prices","ghost")],{gap:10})],{gap:14}),450,400)}
 if(id==="video"){const v=shape(f,720,440,880,495,{g:.13,r:14,name:"Video frame"});const pb=E(90,.92,"Play button");pb.x=675;pb.y=395;f.appendChild(pb);mid(pill("Video · added after launch"),760)}
 if(id==="plays"){const p=PAL[0];f.fills=PF(p[1]);[0,1].forEach(k=>{const s=R(55,900,0,0,k?"Next night peek":"Previous night peek");s.fills=PF(k?PAL[1][1]:PAL[6][1]);s.opacity=.75;s.x=k?1385:0;f.appendChild(s)});
  const card=figma.createFrame();card.name="Active night slide";card.resize(1330,900);card.x=55;card.fills=[{type:"GRADIENT_LINEAR",gradientTransform:[[0,1,0],[-1,0,1]],gradientStops:[{position:0,color:{...hx(p[0]),a:1}},{position:1,color:{...hx(p[1]),a:1}}]}];f.appendChild(card);
  const t=TC("Full slide: see “Plays carousel — nights” row",22,"Bold",p[6]);card.appendChild(t);t.x=560;t.y=430}
 if(id==="newsletter"){shape(f,720,470,600,360,{g:.96,r:10,name:"Envelope cutout"});const fl=figma.createVector();fl.vectorPaths=[{windingRule:"NONE",data:"M 426 296 L 720 470 L 1014 296"}];fl.strokes=C(.4);fl.strokeWeight=2.5;fl.fills=[];fl.name="Envelope flap";f.appendChild(fl);
  mid(col([H2("Join the Newsletter"),row([put(AL("HORIZONTAL",{p:[14,20],r:999,stroke:K,fill:1,name:"Email input"}),[T("Email address",14,"Regular",G4)]),btn("Subscribe")],{gap:10})],{gap:16,align:"CENTER"}),470)}
 if(id==="explore"){mid(H2("Explore",1),130);const EX=[["Performances",0],["Food & Beverage",0],["Get Involved",1],["Vision & Mission",1],["Our Team",1],["Partners & Supporters",1],["East Goshen",1],["Gallery",0],["Press",0]];
  EX.forEach(([s,lv],k)=>{const x=720+[-2,-1,0,1,2,-1.5,-.5,.5,1.5][k]*250,y=k<5?360:650;const a=shape(f,x,y,210,250,{arch:1,g:lv?.93:.42,name:"Window cutout / "+s+(lv?"":" (locked)")});at(f,T(s+(lv?"":" · LOCKED"),15,"Bold",K,180),x-90,y+70)})}
 if(id==="social"){mid(col([H2("Follow along",1),row(["Instagram","Facebook","YouTube","TikTok"].map(s=>btn(s,"ghostL",1)),{gap:8})],{gap:14,align:"CENTER"}),120);
  for(let k=0;k<6;k++)shape(f,720+(k%3-1)*240,k<3?400:640,210,210,{r:12,g:.32,name:"Feed post cutout "+(k+1)})}
 if(hid){const h=pill("HIDDEN AT LAUNCH",dark);f.appendChild(h);h.x=1440-h.width-40;h.y=110}
 const h=header(dark,true);f.appendChild(h);h.x=0;h.y=0;h.resize(1440,h.height);h.layoutSizingHorizontal="FIXED";if(i>=2){const r0=h.children[0];r0.fills=C(fg);r0.name="Logo (docked)"}
 return f};
const night=(n,k)=>{const[d,dt,story,aud]=n,p=PAL[k],ad=aud==="Adult";const f=figma.createFrame();f.name=`Night ${k+1} — ${d} ${dt} · ${p[7]}`;f.resize(1440,900);f.fills=PF(p[1]);f.clipsContent=true;
 [0,1].forEach(j=>{const s=R(55,900,0,0,j?"Next night peek":"Previous night peek");s.fills=PF(PAL[(k+(j?1:6))%7][1]);s.opacity=.7;s.x=j?1385:0;f.appendChild(s)});
 const c=figma.createFrame();c.name="Slide / "+d;c.resize(1330,900);c.x=55;c.clipsContent=true;c.fills=[{type:"GRADIENT_LINEAR",gradientTransform:[[0,1,0],[-1,0,1]],gradientStops:[{position:0,color:{...hx(p[0]),a:1}},{position:1,color:{...hx(p[1]),a:1}}]}];f.appendChild(c);
 if(ad)for(let s=0;s<36;s++){const e=E(2+s%3,0,"Star");e.fills=PF(p[2]);e.x=(s*97)%1330;e.y=(s*53)%420;e.opacity=.5+(s%3)*.2;c.appendChild(e)}
 const sun=E(ad?120:180,0,ad?"Moon":"Sun");sun.fills=PF(p[2]);sun.x=900-k*40;sun.y=150+(k%3)*40;c.appendChild(sun);
 [3,4,5].forEach((ci,j)=>c.appendChild(hillC(j,p[ci],k*70*(j+1),1330)));
 const tx=col([put(AL("HORIZONTAL",{p:[6,14],r:999,name:"Tag"}),[TC(ad?"ADULT · MATURE CONTENT":"FAMILY · GENERAL AUDIENCE",12,"Bold",p[6],0,{ls:12})]),
  TC(`${d.toUpperCase()} · ${dt.toUpperCase()}, 2027`,20,"Bold",p[6],0,{ls:14}),TC(ad?"Play Two":"Play One",140,"Extra Bold",p[6],0,{ls:-3}),
  TC(`Title TBA · pre-show storyteller ${story} · ${p[7]}`,18,"Regular",p[6]),
  row([["5:00 / 5:30","Doors & Foodie Village"],["7:30","Opening act · "+story],["8:00–10:30",ad?"Play Two":"Play One"]].map(([a,b])=>col([TC(a,24,"Bold",p[6]),TC(b,14,"Regular",p[6])],{gap:2})),{gap:32,name:"Run sheet"})],{gap:12,name:"Night copy"});
 tx.children[0].strokes=PF(p[6]);tx.children[0].strokeWeight=1.5;
 const b=put(AL("HORIZONTAL",{p:[14,24],r:999,name:"Button / Buy Tickets"}),[TC("Buy Tickets",15,"Semi Bold",p[1])]);b.fills=PF(p[6]);
 tx.appendChild(row([b,TC("Performance details · LOCKED",14,"Regular",p[6])],{gap:16,align:"CENTER"}));c.appendChild(tx);tx.x=110;tx.y=900-tx.height-130;
 const top=row([TC("SEVEN NIGHTS, TWO PLAYS",14,"Bold",p[6],0,{ls:8}),...["All 7","Adult · 3","Family · 4"].map((s,j)=>{const q=put(AL("HORIZONTAL",{p:[7,14],r:999,name:"Filter / "+s}),[TC(s,13,"Semi Bold",j?p[6]:p[1])]);q.strokes=PF(p[6]);q.strokeWeight=1.5;if(!j)q.fills=PF(p[6]);return q})],{gap:12,align:"CENTER",name:"Filters"});f.appendChild(top);top.x=720-top.width/2;top.y=110;
 const bot=row([TC("‹",28,"Regular",p[6]),row(NIGHTS.map((_,j)=>{const e=E(j===k?12:9,0,"Dot");if(j===k)e.fills=PF(p[6]);else{e.fills=[];e.strokes=PF(p[6]);e.strokeWeight=1.5}return e}),{gap:9,align:"CENTER",name:"Dots"}),TC("›",28,"Regular",p[6])],{gap:20,align:"CENTER",name:"Carousel controls"});f.appendChild(bot);bot.x=720-bot.width/2;bot.y=830;
 const h=header(true,true);f.appendChild(h);h.x=0;h.y=0;h.resize(1440,h.height);h.layoutSizingHorizontal="FIXED";h.children[0].fills=C(1);
 return f};
let x=0;const place=(n,y)=>{pg1.appendChild(n);n.x=x;n.y=y;x+=n.width+160;created.push(n.id)};
const lab=(s,y)=>{const t=T(s,56,"Extra Bold");pg1.appendChild(t);t.x=0;t.y=y;created.push(t.id)};
lab("Homepage — scrollytelling beats (12/11/26 call · February order, reorderable)",-260);
NB.forEach((b,i)=>{const f=beat2(b,i);place(f,0);const s=col([T(`BEAT ${String(i+1).padStart(2,"0")} / 9${b[3]?" · HIDDEN AT LAUNCH":""}`,14,"Bold",G4,0,{ls:10}),T(b[1],28,"Extra Bold"),T(b[2],18,"Regular",K,1440),T(`January: ${b[4]} · February: ${b[5]}`,14,"Medium",G3)],{gap:10,name:"Beat spec"});pg1.appendChild(s);s.x=f.x;s.y=940;created.push(s.id)});
x=0;lab("Plays carousel — nights (full-bleed slides, one palette per night)",-1500);NIGHTS.forEach((n,k)=>place(night(n,k),-1360));
return {removed:removed.length,classicRemoved,renamed:renamed.length,created:created.length,createdIds:created.slice(0,40)};
