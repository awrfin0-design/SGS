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
 ["East Goshen",[["About",1],["Vision & Mission",1],["Our Team",1],["Contact Us",1],["Press",0],["Privacy Policy",1]]]];
const header=(dark=true,transparent)=>{const f=AL("HORIZONTAL",{fill:transparent?null:(dark?K:1),p:[18,120],gap:30,align:"CENTER",name:"Header (sticky)"});const fg=dark?1:K;
  put(f,[ring(44,fg),T("HOME",13,"Bold",fg,0,{ls:10}),T("PLAN  ↓",13,"Bold",fg,0,{ls:10}),T("EXPLORE  ↓",13,"Bold",fg,0,{ls:10}),T("EAST GOSHEN  ↓",13,"Bold",fg,0,{ls:10}),F(AL("HORIZONTAL",{name:"Spacer"})),btn("Buy Tickets",dark?"light":"fill",1)]);
  f.children[2].opacity=.55;return F(f)};
const mega=(g)=>{const items=NAV.find(n=>n[0]===g)[1];return col([lbl(g,.6),...items.map(([s,live])=>row([T(s,20,"Semi Bold",live?1:.55),live?T("→",18,"Medium",1):T("LOCKED · COMING "+(s==="Gallery"||s==="Press"?"AFTER LAUNCH":"FEBRUARY"),10,"Bold",.55,0,{ls:8})],{gap:14,align:"CENTER",name:(live?"Menu link / ":"Menu link (locked) / ")+s}))],{gap:14,p:30,fill:K,r:12,name:"Mega menu / "+g})};
const footer=()=>{const top=row([F(col([H2("Newsletter",1),lines(2,420,.3),row([F(put(AL("HORIZONTAL",{p:[0,18],r:999,stroke:.6,align:"CENTER",name:"Email input"}),[T("Email address",14,"Regular",.6)])),btn("Sign up","light")],{gap:12,name:"Newsletter form"})],{gap:18})),btn("Buy Tickets","light")],{align:"MAX",name:"Footer top"});
  top.children[0].children[2].children[0].resize(320,48);
  const cols=NAV.map(([g,items])=>F(col([lbl(g,.6),...items.map(([s,live])=>T(s+(live?"":"  ·  locked"),15,"Medium",live?1:.45))],{gap:12,name:"Sitemap / "+g})));
  const mid=row([F(col([ring(52,1),row(["IG","FB","YT","TT"].map(s=>icon(s,1,40)),{gap:10,name:"Social icons"})],{gap:20,name:"Brand"})),...cols],{name:"Footer sitemap"});
  const bot=row([F(T("© 2027 SGS. All rights reserved.",13,"Medium",.6)),T("Privacy Policy",13,"Semi Bold",1),T("Terms of Service",13,"Semi Bold",1),T("Cookie Preferences",13,"Semi Bold",1)],{gap:24,align:"CENTER",name:"Legal bar"});
  return sec("Footer",K,[F(top),F(R(10,1,.25,0,"Divider")),F(mid),F(R(10,1,.25,0,"Divider")),F(bot)],{p:[72,120,40,120],gap:40})};
const pageF=(name,secs,{w=1440,hdr=true,foot=true}={})=>{const f=AL("VERTICAL",{gap:0,fill:1,name,clip:true});f.resize(w,100);f.counterAxisSizingMode="FIXED";f.primaryAxisSizingMode="AUTO";
  put(f,[hdr?header():null,...secs,foot?footer():null]);return f};
const titleSec=(t,parts,o={})=>sec("Page title",o.dark?K:G1,[row([F(col([crumbs(parts,o.dark),H1(t,o.dark?1:K),lines(2,520,o.dark?.3:G2)],{gap:22})),o.img===false?null:img(440,260,"Header image",o.dark)],{align:"CENTER"})],{p:[110,120,90,120]});
const splitHero=(t,parts,kids)=>F(row([F(col([crumbs(parts,1),H1(t,1),lines(3,460,.3),...kids],{gap:24,p:[100,60,100,120]})),F(img(200,640,"Hero image",1,0))],{gap:0,name:"Split hero"}),"h");
const fullHero=(t,parts,h=640)=>{const f=AL("VERTICAL",{fill:.18,p:[0,120,90,120],just:"MAX",gap:18,name:"Full-width hero (image/video)"});f.resize(1440,h);f.primaryAxisSizingMode="FIXED";put(f,[crumbs(parts,1),H1(t,1)]);return F(f)};
const subnav=(items)=>F(row(items.map(s=>T(s,14,"Bold",1,0,{ls:4})),{gap:36,name:"Sticky sub-navigation"}));
const subnavSec=(items)=>{const s=sec("Sticky sub-nav",DK,[subnav(items)],{p:[20,120]});return s};

// ---------------- pages
const P={};
P.getInvolved=()=>pageF("Get Involved",[
 splitHero("Get Involved",["Explore","Get Involved"],[row([btn("Vote","light"),btn("Audition","ghostL")],{gap:12})]),
 subnavSec(["VOTE","AUDITION","WORK","VOLUNTEER","DONATE","MEET-UPS","TICKETS"]),
 sec("Vote",1,[head("Vote for this year's productions"),grid(3,[0,1,2].map(i=>card(380,[row([R(22,22,1,11,"Radio"),pill("Production "+"ABC"[i])],{gap:12,align:"CENTER"}),lines(2,280),F(R(10,8,G1,4,"Results bar"))],{imgName:"Poster",name:"Vote card"}))),row([btn("Cast vote"),pill("Vote counted ✓")],{gap:14,align:"CENTER"})]),
 sec("Audition / Work / Volunteer",G1,[row(["Audition","Work","Volunteer"].map((s,i)=>put(AL("HORIZONTAL",{p:[12,22],r:999,fill:i?null:K,name:"Tab / "+s}),[T(s,15,"Semi Bold",i?K:1)])),{gap:6,name:"Tabs"}),
  F(row([F(col([fimg(380,"Image"),acc(3)],{gap:32})),form("Audition",[two(field("First name","input",1),field("Last name","input",1)),two(field("Email","input",1),field("Phone")),field("Role","select",1),field("Headshot","file"),field("Message","textarea"),field("Resume","file"),check("Sign me up for the newsletter"),robot(),btn("Submit")])],{gap:60}))]),
 sec("Donate",DK,[row([F(col([H2("Donate",1),lines(3,460,.3),btn("Donate  ↗","light")],{gap:24})),F(img(200,360,"Image",1))],{gap:80,align:"CENTER"})]),
 sec("Meet-ups",1,[row([F(col([H2("Meet-ups"),lines(3,380)])),F(col([0,1,2].map(()=>F(row([col([R(80,24,K,4,"Month"),R(80,46,G1,4,"Day")],{gap:0,name:"Date block"}),F(lines(2,380)),btn("Details","ghost",1)],{align:"CENTER",name:"Event row"}))),{gap:24}))],{gap:80})]),
 ctaBand([btn("Buy Tickets","light")],"Tickets")]);
P.partners=()=>{const tiers=[["EGT",3,1],["EGP",4,1],["FoEG",6,1],["Sponsors",8,1],["Grants",4,1],["Patrons",12,0],["Donors",15,0]];
 return pageF("Partners & Supporters",[fullHero("Partners & Supporters",["Explore","Partners & Supporters"],480),subnavSec(tiers.map(t=>t[0].toUpperCase())),
 ...tiers.map(([n,c,logos],i)=>sec(n,i%2?G1:1,[row([col([H2(n),lines(3,300)],{gap:18}),F(logos?grid(c>4?4:c,Array.from({length:c},()=>img(200,c<=3?150:110,"Logo"))):grid(3,Array.from({length:c},()=>lines(1,220,G3,12))))],{gap:60})],{p:[72,120]})),
 ctaBand([btn("Contact Us","light")])])};
P.about=()=>pageF("East Goshen (About)",[fullHero("East Goshen",["East Goshen"]),
 sec("East Goshen",1,[row([F(col([H2("East Goshen"),lines(5,520)],{gap:24})),F(img(200,560,"Image"))],{gap:80,align:"CENTER"})]),
 sec("Statistics",DK,[grid(4,[0,1,2,3].map(()=>col([R(140,48,1,8,"Number"),lines(1,160,.4)],{gap:14,p:26,stroke:.4,r:12,name:"Stat callout"})))],{p:[72,120]}),
 sec("See our Amphitheater (3D prototype)",K,[head("See our Amphitheater",row([btn("Orbit","light",1),btn("From a seat","ghostL",1),btn("Top","ghostL",1)],{gap:10,name:"View buttons"}),1),F(amp())]),
 sec("The park",G1,[row([F(img(200,420,"Image")),F(col([H2("The park"),lines(4,480),btn("Getting There","lock")],{gap:24}))],{gap:80,align:"CENTER"})]),
 sec("Voices (testimonial slider)",1,[head("Voices",row([icon("←"),icon("→")],{gap:10})),grid(3,[0,1,2].map(()=>col([T("“",48,"Extra Bold"),lines(3,300),row([E(46,G2,"Avatar"),lines(1,140,G3)],{gap:14,align:"CENTER"})],{gap:18,p:30,stroke:K,r:12,name:"Testimonial"})))]),
 sec("Links",G1,[grid(3,[["Vision & Mission",1],["Our Team",1],["Press",0]].map(([s,l])=>card(220,[H3(s),lines(2,260),btn(l?"Open":"Locked",l?"ghost":"lock",1)])))]),
 ctaBand([btn("Buy Tickets","light"),btn("Contact Us","ghostL")])]);
function amp(){const f=figma.createFrame();f.name="3D model (drag to rotate)";f.resize(1200,560);f.fills=C(.1);f.cornerRadius=12;
 const g=E(10,.24,"Ground");g.resize(1300,420);g.x=-50;g.y=230;f.appendChild(g);
 for(let i=6;i>=0;i--){const e=E(10,.82-i*.05,"Seating tier "+(i+1));e.resize(260+i*110,90+i*42);e.x=600-e.width/2;e.y=300-i*14;e.arcData={startingAngle:Math.PI,endingAngle:2*Math.PI,innerRadius:.86};e.y=360-e.height/2-i*16;f.appendChild(e)}
 const st=R(240,60,.95,6,"Stage");st.x=480;st.y=330;f.appendChild(st);const wall=R(260,90,.6,4,"Stage wall");wall.x=470;wall.y=250;f.appendChild(wall);
 for(let k=0;k<10;k++){const t=figma.createPolygon();t.pointCount=3;t.resize(60,90);t.fills=C(.3+k%3*.06);t.name="Tree";t.x=60+k*120+(k%2)*30;t.y=110+(k%3)*30;f.appendChild(t)}
 const h=T("DRAG TO ROTATE  ·  SCROLL TO ZOOM",11,"Bold",.6,0,{ls:12});h.x=24;h.y=528;f.appendChild(h);return f}
P.vision=()=>pageF("Vision & Mission",[fullHero("Vision & Mission",["East Goshen","Vision & Mission"]),
 sec("Vision",1,[row([F(img(200,520,"Image")),F(col([H2("Vision"),lines(5,480)],{gap:24}))],{gap:80,align:"CENTER"})]),
 sec("Statement",DK,[lines(3,820,.85,22,"Statement")],{align:"CENTER",p:[110,120]}),
 sec("Mission",G1,[row([F(col([H2("Mission"),lines(5,480)],{gap:24})),F(img(200,520,"Image"))],{gap:80,align:"CENTER"})]),
 sec("Values",1,[grid(3,[0,1,2].map(()=>card(240,[pill("Value"),lines(3,280)])))]),
 ctaBand([btn("Get Involved","light"),btn("Our Team","ghostL")])]);
const person=()=>{const c=col([F(img(200,280,"Headshot")),lines(1,200,K,14),lines(1,140,G3),T("+  Bio",14,"Bold")],{gap:14,name:"Team member"});return c};
P.team=()=>pageF("Our Team",[titleSec("Our Team",["East Goshen","Our Team"]),sec("Executive",1,[H2("Executive"),grid(4,[0,1,2,3].map(person))]),sec("Administration",G1,[H2("Administration"),grid(4,[0,1,2,3].map(person))]),
 ctaBand([btn("Work with us","light"),btn("Contact Us","ghostL")]),
 sec("Bio dialog (opens on click)",G2,[F(row([img(300,360,"Headshot"),F(col([lines(1,300,K,20),lines(1,180,G3),lines(6,560),btn("Email","ghost",1)],{gap:16})),T("×",22,"Bold")],{gap:40,name:"Bio dialog"}))],{p:[60,180]})]);
P.contact=()=>pageF("Contact Us",[titleSec("Contact Us",["East Goshen","Contact Us"]),
 sec("Contact",1,[row([F(form("Contact",[two(field("First name","input",1),field("Last name","input",1)),two(field("Email","input",1),field("Phone")),field("Topic","select",1),field("Subject","input",1),field("Message","textarea",1),check("Sign me up for the newsletter"),robot(),btn("Send")])),
  col([...["Email","Phone","Address"].map(s=>row([icon(s.slice(0,2),1),lines(1,200,.4)],{gap:16,align:"CENTER",name:"Contact row / "+s})),row(["IG","FB","YT","TT"].map(s=>icon(s,1,40)),{gap:10}),img(380,240,"Map",1)],{gap:22,p:28,fill:K,r:16,name:"Contact info"})],{gap:40})]),
 sec("Form routing (developer note)",G1,[H3("Form routing"),grid(2,["General","Tickets","Partnerships & sponsorship","Press & media","Get involved","Accessibility","Other"].map(s=>row([T(s,14,"Semi Bold"),F(T("→  inbox TBD",14,"Regular",G4))],{name:"Route / "+s})),12)],{p:[56,120]})]);
P.tickets=()=>pageF("Seating / Tickets",[fullHero("Seating / Tickets",["Plan","Seating / Tickets"],480),
 sec("Seating",1,[row([F(col([R(500,46,K,23,"Stage"),R(400,70,.23,30,"Zone / Premium"),R(460,90,.54,30,"Zone / Reserved"),R(500,110,.82,30,"Zone / Lawn")],{gap:10,p:26,stroke:K,r:12,align:"CENTER",name:"Seating chart"})),F(col([H2("Seating tiers"),lines(4,440),row(["Premium","Reserved","Lawn"].map((s,i)=>row([R(14,14,[.23,.54,.82][i],3),T(s,14,"Semi Bold")],{gap:8,align:"CENTER"})),{gap:18,name:"Legend"})],{gap:24}))],{gap:80,align:"CENTER"})]),
 sec("Prices",G1,[H2("Prices"),grid(4,["Lawn","Reserved","Premium","Family"].map((s,i)=>col([pill(s,i==1),R(120,46,i==1?1:K,8,"Price"),lines(3,200,i==1?.35:G2),btn("Buy Tickets",i==1?"light":"fill",1)],{gap:16,p:26,r:12,fill:i==1?K:1,stroke:i==1?K:G2,name:"Price tier / "+s})))]),
 sec("Buy Tickets (vendor embed)",1,[head("Buy Tickets",pill("Ticket platform — vendor TBD")),F(col([F(row([E(11,G3),E(11,G3),E(11,G3)],{gap:8,name:"Browser bar"})),F(put(AL("VERTICAL",{fill:G1,p:80,gap:18,align:"CENTER",name:"Embed area"}),[icon("TIX",0,56),lines(2,300,G2),btn("Continue to checkout  ↗")]))],{gap:14,p:16,stroke:K,r:12,name:"Vendor embed"}))]),
 sec("Ticket FAQs",G1,[H2("Ticket FAQs"),acc(4),btn("All FAQs","lock")])]);
const legal=(t,heads)=>pageF(t,[titleSec(t,[],{img:false}),sec("Legal body",1,[row([col([lbl("Contents"),...heads.map((h,i)=>T((i+1)+".  "+h,14,"Medium",G4))],{gap:12,p:24,r:12,stroke:G2,name:"Sticky contents"}),F(col(heads.map((h,i)=>col([H3((i+1)+". "+h),lines(4,640),lines(2,520)],{gap:14,name:"Clause"})),{gap:40}))],{gap:60})])]);
P.privacy=()=>legal("Privacy Policy",["Information we collect","How we use it","Cookies & analytics","Newsletter","Forms & uploads","Ticket purchases","Third-party links","Retention & security","Your rights","Children","Changes","Contact"]);
P.terms=()=>legal("Terms of Service",["Acceptance","Use of the site","Tickets & purchases","Submissions & uploads","Intellectual property","External links","Disclaimers","Liability","Governing law","Changes","Contact"]);
const sw=(on)=>{const f=figma.createFrame();f.resize(52,30);f.cornerRadius=15;f.fills=C(on?K:G2);f.name="Toggle";const k=E(22,1,"Knob");k.x=on?26:4;k.y=4;f.appendChild(k);return f};
P.cookies=()=>pageF("Cookie Preferences",[titleSec("Cookie Preferences",[],{img:false}),sec("Preferences",1,[lines(3,700),
 F(col([...[["Strictly necessary",1],["Analytics",0],["Marketing",0]].map(([s,on])=>F(row([F(col([H3(s),lines(1,360,G3)],{gap:8})),sw(on)],{align:"CENTER",name:"Cookie row / "+s}))),row([btn("Save"),btn("Accept all","ghost"),btn("Reject all","ghost")],{gap:12})],{gap:24,p:32,r:16,stroke:G2})),
 H2("Cookies we use"),F(col([F(row(["Name","Provider","Purpose","Expiry"].map(s=>F(T(s,12,"Bold",K,0,{ls:8,up:1}))),{name:"Table header"})),...[0,1,2,3,4].map(()=>F(row([0,1,2,3].map(()=>F(lines(1,200,G2))),{name:"Table row"})))],{gap:18,name:"Cookie table"}))],{p:[72,240]})]);
P.notFound=()=>pageF("404",[F(put(AL("VERTICAL",{fill:K,p:[160,120],gap:22,align:"CENTER",name:"404"}),[T("404",180,"Extra Bold",1,0,{ls:-4}),T("Page not found",40,"Extra Bold",1),row([btn("Home","light"),btn("Contact Us","ghostL")],{gap:12})]))]);
const globals=()=>{const out=[];
 const nav=pageF("Global — Navigation (menus open)",[sec("Mega menus",.2,[row(["Plan","Explore","East Goshen"].map(g=>F(mega(g))),{gap:24})],{p:[40,120]})],{foot:false});out.push(nav);
 const mob=pageF("Global — Mobile header & menu (390)",[F(row([ring(40,1),F(AL("HORIZONTAL",{name:"Spacer"})),btn("Buy Tickets","light",1),T("≡",24,"Bold",1)],{gap:14,align:"CENTER",name:"Mobile header"})),
  ...NAV.map(([g,items])=>sec(g,K,[row([F(T(g.toUpperCase(),15,"Bold",1,0,{ls:10})),T("↓",14,"Bold",1)]),...items.map(([s,l])=>T(s+(l?"":"  ·  locked"),18,"Semi Bold",l?1:.45))],{p:[18,24],gap:12}))],{w:390,hdr:false,foot:false});
 mob.children[0].paddingTop=mob.children[0].paddingBottom=16;mob.children[0].paddingLeft=mob.children[0].paddingRight=20;mob.children[0].fills=C(K);out.push(mob);
 out.push(pageF("Global — Footer",[],{hdr:false}));
 const ck=pageF("Global — Cookie banner & preferences dialog",[sec("Overlays",G1,[row([col([row([icon("CK",1,36),T("Cookies",20,"Bold",1)],{gap:12,align:"CENTER"}),lines(2,300,.35),row([btn("Accept all","light",1),btn("Reject","ghostL",1),btn("Preferences","ghostL",1)],{gap:8})],{gap:16,p:24,fill:K,r:14,name:"Cookie banner"}),
  col([H2("Cookie Preferences"),...[["Strictly necessary",1],["Analytics",0],["Marketing",0]].map(([s,on])=>F(row([F(col([T(s,16,"Bold"),lines(1,280,G3)],{gap:8})),sw(on)],{align:"CENTER"}))),row([btn("Save"),btn("Accept all","ghost")],{gap:10})],{gap:20,p:32,fill:1,r:16,name:"Preferences dialog"})],{gap:60})])],{hdr:false,foot:false});out.push(ck);
 return out};

// ---------------- classic homepage
const homeClassic=()=>{const rev=figma.createFrame();rev.name="Opening reveal (scroll: curtains part, logo appears)";rev.resize(1440,860);rev.fills=C(.16);
 const l=R(560,860,.02,0,"Curtain left");l.x=0;const r2=R(560,860,.02,0,"Curtain right");r2.x=880;const lg=ring(220,1);lg.x=610;lg.y=250;lg.name="Logo spot";
 const cta=row([btn("Buy Tickets","light"),btn("Explore","ghostL")],{gap:12});cta.x=560;cta.y=600;const cue=T("SCROLL",11,"Bold",1,0,{ls:16});cue.x=692;cue.y=800;[l,r2,lg,cta,cue].forEach(n=>rev.appendChild(n));
 return pageF("Home (classic)",[F(rev),
 sec("Brand identity",1,[lines(4,820,K,22,"Statement")],{align:"CENTER",p:[120,120]}),
 sec("Announcements carousel",G1,[head("Announcements",row([icon("←"),icon("→")],{gap:10})),grid(3,[0,1,2].map(()=>card(240,[pill("Tag"),lines(3,300),btn("Read more","ghost",1)]))),row([R(28,8,K,4,"Dot active"),R(8,8,G2,4,"Dot"),R(8,8,G2,4,"Dot")],{gap:8,just:"CENTER",name:"Dots"})]),
 sec("Performance dates / times / location",DK,[grid(3,["Dates","Times","Location"].map(s=>row([icon(s.slice(0,3),1,56),col([lbl(s,.7),lines(2,200,.35)],{gap:10})],{gap:18,align:"CENTER",name:"Fact / "+s}))),row([btn("Schedule","lock"),btn("Getting There","lock")],{gap:12})].map(n=>{if(n.name==="Row"){n.children.forEach(b=>{b.strokes=C(1);b.children[0].fills=C(1);b.children[1].fills=C(1)})}return n})),
 sec("Buy Tickets",G1,[row([F(img(200,420,"Image")),F(row([F(col([H2("Tickets"),lines(3,300),btn("Buy Tickets")],{gap:20,p:36})),put(AL("VERTICAL",{p:30,just:"CENTER",align:"CENTER",fill:G1,name:"Stub"}),[T("TICKET",11,"Bold",G4,0,{ls:14})])],{gap:0,name:"Ticket"}))],{gap:60,align:"CENTER"})].map(n=>{const t=n.children&&n.children[1];if(t){t.fills=C(1);t.strokes=C(K);t.strokeWeight=1.5;t.cornerRadius=16;t.dashPattern=[]}return n})),
 dashed("Video — hidden until after launch"),
 sec("Newsletter",DK,[row([F(col([H2("Join the Newsletter",1),lines(3,420,.35)],{gap:22})),F(form("Newsletter",[two(field("First name"),field("Email","input",1)),check("I agree to receive emails"),btn("Sign up")]))],{gap:80,align:"CENTER"})]),
 sec("Explore panel (window links)",1,[H2("Explore"),grid(4,[["Performances",0],["Dining",0],["Get Involved",1],["About Us",1]].map(([s,lv])=>{const a=put(AL("VERTICAL",{fill:lv?.2:.2,p:22,just:"MAX",gap:8,name:"Window link / "+s,op:lv?1:.4}),[row([F(T(s,20,"Bold",1)),T(lv?"→":"LOCKED",lv?18:10,"Bold",1,0,{ls:lv?0:10})],{align:"CENTER"})]);a.resize(260,380);a.primaryAxisSizingMode="FIXED";a.topLeftRadius=a.topRightRadius=130;a.bottomLeftRadius=a.bottomRightRadius=12;return a}))]),
 dashed("Gallery of photos & videos — hidden until after launch"),
 ctaBand([btn("Buy Tickets","light"),btn("Get Involved","ghostL")],"Bottom conversion banner")])};

// ---------------- scrolly homepage beats
const BEATS=[["Opening","Stage closed: black curtains, dark backdrop, scroll cue."],["Curtains part","Curtains slide apart; three hill cutouts rise with parallax; backdrop lightens; sun rises; logo fragments drift in."],["Logo develops","Eight fragments fly into a ring with a stagger; outline draws; centre dot pops."],["Logo docks","Mark shrinks into the header logo slot. Buy Tickets + Explore fade up."],["Brand identity","Camera pans right (hills parallax). Image cutout slides in; statement lines + Vision & Mission link."],["Announcements","Image splits into four cards that rise in; row drifts like a carousel, fourth card peeking."],["Dates / Times / Location","Cards fold into three discs with calendar, clock and pin icons."],["Tickets","Discs merge into one ticket with side notches and a dashed stub. Buy Tickets inside."],["Newsletter","Ticket refolds into an envelope; flap closes. Email field + Sign up."],["Explore","Dusk. Envelope opens into four arched windows. Performances + Dining dimmed and locked."],["Finale (bottom conversion)","Night. Windows gather into one Buy Tickets plate; curtains close to a spotlight; mark returns centre stage."]];
const L=[.07,.55,.93,.95,.95,.94,.86,.72,.5,.24,.07],CUR=[0,1,1,1,1,1,1,1,1,1,.38],SUN=[1000,330,240,240,260,280,310,370,450,640,110];
const hill=(k,l,shift,up)=>{const v=figma.createVector();const base=[580,670,770][k],a=[48,40,32][k],f=[.0038,.005,.0064][k];let d=`M 0 900 L 0 ${(base+up).toFixed(1)}`;
 for(let x=0;x<=1440;x+=30)d+=` L ${x} ${(base+up+Math.sin((x+shift)*f+k*2)*a+Math.sin((x+shift)*f*2.7)*a*.35).toFixed(1)}`;d+=" L 1440 900 Z";
 v.vectorPaths=[{windingRule:"NONZERO",data:d}];v.fills=C(l>.5?l-.08-.09*k:l+.06+.06*k);v.name="Hill cutout "+(k+1);v.effects=[{type:"DROP_SHADOW",color:{r:0,g:0,b:0,a:.25},offset:{x:0,y:-3},radius:20,spread:0,visible:true,blendMode:"NORMAL"}];return v};
const logo=(f,cx,cy,r,mode,ink)=>{const grp=[];for(let i=0;i<8;i++){const e=E(r*2,ink,"Logo fragment "+(i+1));e.arcData={startingAngle:i*Math.PI/4+.06,endingAngle:(i+1)*Math.PI/4-.06,innerRadius:.75};
  if(mode==="scatter"){const a=[[200,180],[1180,240],[320,560],[1050,620],[700,140],[560,700],[1260,480],[150,380]][i];e.resize(r*1.2,r*1.2);e.x=a[0];e.y=a[1];e.rotation=i*37}else{e.x=cx-r;e.y=cy-r}f.appendChild(e);grp.push(e)}
 if(mode!=="scatter"){const o=ring(r*2.3,ink);o.x=cx-r*1.15;o.y=cy-r*1.15;o.name="Logo outline";f.appendChild(o);const d=E(r*.34,ink,"Logo dot");d.x=cx-r*.17;d.y=cy-r*.17;f.appendChild(d)}};
const shape=(f,x,y,w,h,o={})=>{const s=figma.createFrame();s.resize(w,h);s.x=x-w/2;s.y=y-h/2;s.fills=C(o.g??.92);s.name=o.name||"Panel cutout";s.cornerRadius=o.r??14;
 if(o.arch){s.topLeftRadius=s.topRightRadius=w/2}s.effects=[{type:"DROP_SHADOW",color:{r:0,g:0,b:0,a:.22},offset:{x:0,y:10},radius:26,spread:0,visible:true,blendMode:"NORMAL"}];s.opacity=o.op??1;f.appendChild(s);return s};
const at=(f,n,x,y)=>{f.appendChild(n);n.x=x;n.y=y;return n};
const beat=(i)=>{const f=figma.createFrame();f.name=`Beat ${String(i+1).padStart(2,"0")} — ${BEATS[i][0]}`;f.resize(1440,900);const l=L[i];f.fills=C(l);f.clipsContent=true;const dark=l<.5,ink=dark?.92:.1,fg=dark?1:K;
 const sun=E(140,l>.5?l-.1:.8,i==10?"Moon":"Sun");sun.x=980-i*10;sun.y=SUN[i]-70;f.appendChild(sun);
 if(i>0)[0,1,2].forEach(k=>f.appendChild(hill(k,l,i*120*(k+1)*.4,i==1?0:0)));else [0,1,2].forEach(k=>f.appendChild(hill(k,l,0,400+k*80)));
 const C2=(x,y)=>({x:x*1.16,y:y*1.05});
 if(i==1)logo(f,0,0,50,"scatter",ink);if(i==2)logo(f,720,400,115,"ring",ink);if(i==10)logo(f,720,350,95,"ring",ink);
 if(i==4){shape(f,420,470,540,360,{g:.82,name:"Image cutout"});const s=col([lines(3,480,K,26,"Statement"),lines(2,440,G3),btn("Vision & Mission","ghost")],{gap:14});at(f,s,790,330)}
 if(i==5){[290,625,960,1300].forEach((x,k)=>{const c=shape(f,x,500,300,350,{g:.9,op:k==3?.6:1,name:"Card cutout"});const im=R(300,190,.7,0,"Image");c.appendChild(im);const ln=lines(3,240,.55);c.appendChild(ln);ln.x=24;ln.y=215});at(f,row([H2("Announcements")]),116,200);at(f,row([icon("←"),icon("→")],{gap:10}),1220,200)}
 if(i==6){["Dates","Times","Location"].forEach((s,k)=>{const x=[440,720,1000][k];shape(f,x,440,190,190,{r:95,g:.92,name:"Disc cutout / "+s});at(f,icon(s.slice(0,3),0,64),x-32,408);const lb=col([lbl(s,K),lines(1,120,G3)],{gap:8,align:"CENTER"});at(f,lb,x-70,570)})}
 if(i==7){const t=shape(f,720,460,780,280,{g:.96,r:18,name:"Ticket cutout"});[[330,460],[1110,460]].forEach(([x,y])=>{const n=E(52,l,"Notch");n.x=x-26;n.y=y-26;f.appendChild(n)});const ln=R(2,240,G3,0,"Dashed stub line");ln.x=1000;ln.y=340;f.appendChild(ln);
  at(f,col([lbl("Season 2027"),H2("Tickets"),btn("Buy Tickets")],{gap:12}),400,360)}
 if(i==8){shape(f,720,490,640,360,{g:.96,r:10,name:"Envelope cutout"});const fl=figma.createVector();fl.vectorPaths=[{windingRule:"NONE",data:"M 400 310 L 720 470 L 1040 310"}];fl.strokes=C(.4);fl.strokeWeight=3;fl.fills=[];fl.name="Envelope flap";f.appendChild(fl);
  at(f,col([H2("Newsletter"),row([put(AL("HORIZONTAL",{p:[14,20],r:999,stroke:K,name:"Email input"}),[T("Email",14,"Regular",G4)]),btn("Sign up")],{gap:10})],{gap:16,align:"CENTER"}),520,510)}
 if(i==9){["Performances","Dining","Get Involved","About Us"].forEach((s,k)=>{const x=[300,580,860,1140][k];shape(f,x,470,230,320,{arch:1,g:k<2?.42:.9,name:"Window cutout / "+s});const t=T(s.toUpperCase()+(k<2?"  · LOCKED":""),12,"Bold",1,0,{ls:10});t.opacity=k<2?.5:1;at(f,t,x-80,680)});at(f,H2("Explore",1),186,200)}
 if(i==10){shape(f,720,670,350,76,{r:38,g:.96,name:"Buy Tickets plate"});at(f,T("Buy Tickets",17,"Bold"),670,659)}
 if(i==3){at(f,row([btn("Buy Tickets"),btn("Explore","ghost")],{gap:12}),590,600)}
 if(CUR[i]<1){const w=720*(1-CUR[i]);[0,1440-w].forEach((x,k)=>{const c=R(w,900,.02,0,k?"Curtain right":"Curtain left");c.x=x;f.appendChild(c)})}
 if(i==0){const c=col([lbl("Scroll",1),R(2,54,1,1,"Cue line")],{gap:10,align:"CENTER"});at(f,c,700,780)}
 const h=header(dark,true);f.appendChild(h);h.x=0;h.y=0;h.resize(1440,h.height);h.layoutSizingHorizontal="FIXED";if(i>=3&&i<=9){const r0=h.children[0];r0.fills=C(fg);r0.name="Logo (docked)";}
 return f};

// ---------------- assemble
const pg1=figma.currentPage;pg1.name="Scrolly Telling";const pg2=figma.createPage();pg2.name="Classic Wireframes";
let x=0;const place=(page,n,y)=>{page.appendChild(n);n.x=x;n.y=y;x+=n.width+160};
const lab=(page,s,y,size=56)=>{const t=T(s,size,"Extra Bold");page.appendChild(t);t.x=0;t.y=y;return t};
// scrolly beats
lab(pg1,"Homepage — scrollytelling choreography (11 beats, one pinned canvas)",-260);
BEATS.forEach((b,i)=>{const f=beat(i);place(pg1,f,0);const s=col([T(`BEAT ${String(i+1).padStart(2,"0")} / 11`,14,"Bold",G4,0,{ls:10}),T(b[0],28,"Extra Bold"),T(b[1],18,"Regular",K,1440),T(`Scroll ${Math.round(i/11*100)}–${Math.round((i+1)/11*100)}%`,14,"Medium",G3)],{gap:10,name:"Beat spec"});pg1.appendChild(s);s.x=f.x;s.y=940});
// inner pages (built once, cloned)
const inner=[P.getInvolved,P.partners,P.about,P.vision,P.team,P.contact,P.tickets,P.privacy,P.terms,P.cookies,P.notFound].map(fn=>fn());
const glob=globals();
x=0;lab(pg1,"Live pages (same as Classic)",1360);inner.forEach(n=>place(pg1,n,1500));
x=0;const maxH1=Math.max(...pg1.children.map(n=>n.y+n.height));lab(pg1,"Global elements",maxH1+300);glob.map(n=>n.clone()).forEach(n=>place(pg1,n,maxH1+440));
// classic page
x=0;lab(pg2,"Classic wireframes — live Phase 1 pages",-200);place(pg2,homeClassic(),0);inner.map(n=>n.clone()).forEach(n=>place(pg2,n,0));
x=0;const maxH=Math.max(...pg2.children.map(n=>n.y+n.height));lab(pg2,"Global elements",maxH+300);glob.forEach(n=>place(pg2,n,maxH+440));
return {pages:[pg1.id,pg2.id],scrolly:pg1.children.length,classic:pg2.children.length,beats:BEATS.length,innerPages:inner.length};
