/* Pub Scroll-up : chaque image est une fonction pure du temps. window.frame(t) dessine l'instant t. */
const BAR=240/136, BEAT=BAR/4, D0=14, B=k=>D0+k*BAR
const FIN=53.6
const Q=(e,s)=>e.querySelector(s), QA=(e,s)=>[...e.querySelectorAll(s)]
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), mix=(a,b,k)=>a+(b-a)*k
const E={lin:k=>k,out:k=>1-(1-k)**3,expo:k=>k>=1?1:1-2**(-10*k),inx:k=>k<=0?0:2**(10*k-10),in3:k=>k**3,io:k=>k<.5?4*k**3:1-(-2*k+2)**3/2,
 back:k=>1+2.4*(k-1)**3+1.4*(k-1)**2, el:k=>k<=0?0:k>=1?1:2**(-9*k)*Math.sin((k*9-.75)*2*Math.PI/3)+1}
const P=(t,a,d,e='out')=>E[e](cl((t-a)/d))
const T=(el,o)=>{const{x=0,y=0,s=1,sx=1,sy=1,r=0,rx=0,ry=0,o:op}=o;el.style.transform=`translate(${x.toFixed(2)}px,${y.toFixed(2)}px)${rx||ry?` rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`:''} rotate(${r.toFixed(3)}deg) scale(${(s*sx).toFixed(4)},${(s*sy).toFixed(4)})`;if(op!==undefined)el.style.opacity=op}
const rnd=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
const A='assets/', im=(f,st,c='')=>`<img class="a ${c}" src="${A}${f}" style="${st}">`
const LOGO=(c1='#AA6AFB',c2='#CB9EFF')=>`<svg viewBox="-2 -2 44 44" style="width:100%;height:100%;overflow:visible"><path class="lg1" d="M18 1 Q20 0 20 4 L21 11 Q22 14 26 15 L33 17 Q36 18 32 20 L25 22 Q22 23 21 27 L19 34 Q18 38 16 34 L14 27 Q13 24 9 23 L2 21 Q-1 20 3 18 L10 16 Q13 15 14 11 L16 3Z" fill="${c1}"/><path class="lg2" d="M31 26 L33 31 L39 33 L33 35 L31 40 L29 35 L24 33 L29 31Z" fill="${c2}"/></svg>`
const COIN=`<svg viewBox="0 0 40 40" style="width:100%;height:100%"><rect x="3" y="5" width="34" height="33" rx="10" fill="#5426ad" stroke="#241047" stroke-width="1.5"/><rect x="3" y="2" width="34" height="33" rx="10" fill="#9262ec" stroke="#39206b" stroke-width="1.5"/><rect x="6" y="5" width="28" height="27" rx="7" fill="#fff9e9"/><path d="M26 5h6l2 7Z" fill="#ffca46"/><rect x="11" y="11" width="19" height="17" rx="5" fill="#ffce46" stroke="#e9a526"/><path d="m15 23 2-8 4 6 4-6 1 8" fill="none" stroke="#663298" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`
const WM=s=>`<span class="wm">${[...'Scroll-up'].map(c=>`<span>${c}</span>`).join('')}</span>`
const cloud=(st,c='#8a5bff',o=.55)=>`<svg class="a cl" viewBox="0 0 300 150" style="${st};opacity:${o}"><path fill="${c}" d="M40 150a40 40 0 0 1 4-80 62 62 0 0 1 116-24 50 50 0 0 1 84 30 38 38 0 0 1 14 74z"/></svg>`
const star4=(c)=>`<svg viewBox="0 0 40 40" style="width:100%;height:100%"><path fill="${c}" d="M20 0Q22 18 40 20 22 22 20 40 18 22 0 20 18 18 20 0Z"/></svg>`

/* — le dessin du chat, réutilisé partout — */
const CAT=[ // [tracé, longueur relative, couleur, épaisseur]
 ['M112 172C96 112 100 72 108 54 112 45 122 46 129 53L160 84C186 76 214 76 240 84L271 53C278 46 288 45 292 54 300 72 304 112 288 172 283 216 244 238 200 238 156 238 117 216 112 172Z',5],
 ['M140 228C112 264 100 322 112 374 116 392 140 396 162 396L240 396C262 396 286 392 290 374 302 322 288 264 260 228',3.4],
 ['M291 362C342 374 368 340 353 300 346 281 325 286 330 304 337 330 317 341 296 333',1.6],
 ['M173 396C170 372 174 354 179 344',.5],['M227 396C230 372 226 354 221 344',.5],
 ['M144 162q14-17 29 0',.5],['M227 162q14-17 29 0',.5],['M191 183h18l-9 10z',.4],['M200 193q-2 15-17 12',.35],['M200 193q2 15 17 12',.35],
 ['M121 184l-36-7',.35],['M121 197l-33 7',.35],['M279 184l36-7',.35],['M279 197l33 7',.35],
 ['M184 84v22',.25],['M200 80v31',.3],['M216 84v22',.25],
 ['M352 74a24 24 0 1 1-.1-1',1,'#e08a00'],['M328 30v-14M362 44l11-10M374 76h15M362 108l11 11M294 44l-11-10',.9,'#e08a00'],
 ['M34 398q60-9 78-3M290 396q50 6 82-1',1,'#3f8f5f'],['M58 396v-44M58 352c-16-2-16-22 0-22M58 352c16-2 16-22 0-22M58 330c-9-12 9-12 0 0',1,'#b0378c']]
let cid=0
const cat=()=>{const i=++cid;return `<svg class="cat" viewBox="0 0 400 430" style="width:100%;height:100%;overflow:visible"><defs><filter id="rg${i}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter>
<pattern id="h${i}" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)"><rect width="9" height="9" fill="#ffb14d"/><rect width="9" height="3" fill="#ff9a2e"/></pattern></defs>
<g class="col" filter="url(#rg${i})"><path fill="url(#h${i})" transform="translate(5 5)" d="${CAT[1][0]}Z"/><path fill="url(#h${i})" transform="translate(5 4)" d="${CAT[0][0]}"/><path d="M160 396C150 330 165 290 200 290 235 290 250 330 240 396Z" fill="#fff1d6"/><path d="M116 62l30 28-28 20zM284 62l-30 28 28 20z" fill="#ff8fa3"/><circle cx="142" cy="190" r="14" fill="#ff8f86" opacity=".8"/><circle cx="258" cy="190" r="14" fill="#ff8f86" opacity=".8"/><circle cx="328" cy="74" r="25" fill="#ffd34d"/></g>
<g filter="url(#rg${i})" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="7">${CAT.map(c=>`<path pathLength="1" d="${c[0]}" stroke="${c[2]||'#35205f'}"/>`).join('')}</g></svg>`}
const CT=CAT.reduce((s,c)=>s+c[1],0)
let catLen=null
function drawCat(svg,k,kc,pen){ // k : part tracée, kc : part de couleur ; renvoie la position du crayon
  const ps=QA(svg,'g:last-child path');let u=k*CT,tip=null
  ps.forEach((p,i)=>{const f=cl(u/CAT[i][1]);p.style.strokeDasharray='1 1';p.style.strokeDashoffset=1-f;p.style.opacity=f>0?1:0;if(f>0&&f<=1&&(u<=CAT[i][1]||i==ps.length-1)){const L=p.getTotalLength();tip=p.getPointAtLength(L*f)}u-=CAT[i][1]})
  const c=Q(svg,'.col');c.style.clipPath=`inset(0 0 ${(100*(1-kc)).toFixed(2)}% 0)`;c.style.opacity=kc>0?1:0
  return tip}

const st=document.getElementById('stage'), SC=[]
const scene=(a,b,html,draw,o={})=>{const e=document.createElement('div');e.className='sc';e.innerHTML=html;st.appendChild(e);const s={a,b,e,draw,...o};SC.push(s);if(o.init)o.init(e,s);return s}
/* entrée d'une scène : la caméra monte, donc la nouvelle arrive par le haut */
const DOWN=(d=.34,l=.16)=>({lead:l,enter:(e,t,s)=>{const k=P(t,s.a-l,d,'expo');T(e,{y:-1920*(1-k)});e.style.borderRadius=k<1?`0 0 ${90*(1-k)+0}px ${90*(1-k)}px`:0}})
const CIRC=(x,y,d=.42,l=.18)=>({lead:l,enter:(e,t,s)=>{const k=P(t,s.a-l,d,'io');e.style.clipPath=k<1?`circle(${(2300*k).toFixed(1)}px at ${x}px ${y}px)`:'none'}})

/* ═══ 1. La nuit, le fil sans fin ═══ */
const FEED=[['#ff5f6d','#b0216f','Attends<br>la fin…','@encore.une','•••'],['#1fa2ff','#1b2f8f','Partie 14<br>sur 38','@la.suite','14'],['#f7971e','#d1361f','Tu vas PAS<br>y croire','@pas.croyable','?!'],['#11998e','#0b4a5e','5 astuces<br>inutiles','@astuces.vite','5'],
['#8e2de2','#3a0ca3','Il est tard.<br>Encore une.','@promis.derniere','+1'],['#ee0979','#ff6a00','Regarde<br>jusqu’au<br>bout','@jusqu.au.bout','>>'],['#444a63','#14182b','Vidéo<br>n° 212','@tout.vu.deja','212'],['#00b09b','#5a8f1d','Un chat.<br>Un autre chat.','@chats.24h','x2']]
const ic=['M20 35C4 24 2 14 8 8c5-4 10-1 12 3 2-4 7-7 12-3 6 6 4 16-12 27z','M20 5C10 5 3 11 3 19c0 5 3 9 7 11l-1 7 8-5c13 1 20-5 20-13S30 5 20 5z','M23 6l15 13-15 13v-8C12 24 6 28 3 34c0-12 7-20 20-21z']
const fcard=(c,i)=>`<div class="card" style="top:${i*100}%;background:linear-gradient(165deg,${c[0]},${c[1]})"><div class="a" style="right:-40px;top:120px;font:900 520px/1 Outfit;letter-spacing:-.08em;opacity:.17;white-space:nowrap">${c[4]}</div><div class="a" style="left:-120px;top:620px;width:620px;height:620px;border-radius:50%;background:#fff;opacity:.09"></div>
<div class="a t" style="left:48px;top:430px;font-size:112px">${c[2]}</div>
<div class="a" style="left:48px;bottom:120px;font:700 36px Outfit">${c[3]}</div><div class="a" style="left:48px;bottom:78px;width:330px;height:16px;border-radius:9px;background:#fff;opacity:.35"></div><div class="a" style="left:0;bottom:0;width:62%;height:8px;background:#fff"></div>
${ic.map((d,k)=>`<svg class="a" viewBox="0 0 40 40" style="right:30px;bottom:${470-k*140}px;width:78px;height:78px"><path d="${d}" fill="#fff"/></svg>`).join('')}</div>`
const PH=(x,y,w,h,inner,c='')=>`<div class="phone ${c}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><div class="screen">${inner}</div></div>`
const NC=34, feedHTML=`<div class="feed a" style="inset:0">${[...Array(NC)].map((_,i)=>fcard(FEED[i%8],i)).join('')}</div>`
const SW=[.35,1.25,2.0,2.65,3.2,3.65,4.0,4.28,4.5,4.68,4.83,4.96,5.07,5.17,5.26,5.35,5.44,5.53,5.62,5.71,5.8]
const feedPos=t=>SW.reduce((s,a,i)=>s+P(t,a,Math.max(.16,.42-.02*i),i<7?'expo':'out'),0)
const hue=t=>{const p=Math.round(feedPos(t));return FEED[p%8]}
scene(0,9.2,`<div class="a bg" style="inset:0;background:radial-gradient(900px 900px at 50% 58%,#2b1266,#0d0620 75%)"></div><div class="a glow" style="left:-160px;top:300px;width:1400px;height:1400px;border-radius:50%;filter:blur(120px);opacity:.5"></div>
<div class="c clock t" style="top:120px;font-size:300px;color:#fff;font-variant-numeric:tabular-nums"></div>
<div class="a wrap" style="inset:0">${PH(200,430,680,1400,feedHTML+'<div class="a off" style="inset:0;background:#07030f"></div>')}</div>
<div class="c q t" style="top:640px;font-size:226px;color:#fff"><div class="q1">T’as retenu</div><div class="q2" style="color:#FFCE46">quoi ?</div></div>
<div class="a void" style="inset:0;background:#07030f"><div class="a spot" style="left:90px;top:760px;width:900px;height:900px;background:radial-gradient(closest-side,rgba(140,90,255,.42),transparent)"></div>${im('minuton-wait.webp','left:310px;top:930px;width:460px','w')}<div class="c dots" style="top:700px;font:900 200px/1 Outfit;color:#fff"><span>.</span><span>.</span><span>.</span></div><div class="c voila t" style="top:640px;font-size:250px;color:#FFCE46">Voilà.</div></div>`,
(e,t)=>{const c=hue(t);Q(e,'.glow').style.background=`radial-gradient(closest-side,${c[0]},transparent)`
 const f=feedPos(t),v=(feedPos(t+.008)-feedPos(t-.008))/.016;const fd=Q(e,'.feed');fd.style.transform=`translateY(${-f*100}%)`;fd.style.filter=Math.abs(v)>1.5?`url(#mb)`:'none';BLUR(Math.min(46,Math.abs(v)*2.2))
 const m=Math.round(23*60+47+65*P(t,3.95,1.75,'io'))%1440,ck=Q(e,'.clock');ck.innerHTML=`${String(m/60|0).padStart(2,'0')}<span style="opacity:${t%1<.5||t>3.9?1:.35}">:</span>${String(m%60).padStart(2,'0')}`
 const pop=P(t,-.3,.5,'back'),sp=cl((t-3.95)/1.6);ck.style.color=t>5.7?'#ff6b78':'#fff';T(ck,{s:pop*(1+.1*Math.sin(cl((t-5.55)/.35)*Math.PI)),x:sp>0&&sp<1?Math.sin(t*90)*5:0,y:-320*P(t,5.95,.4,'in3')})
 T(Q(e,'.wrap'),{y:mix(900,0,P(t,-.25,.6,'expo')),s:(1+.05*cl(t/5.8))*mix(1,.72,P(t,5.9,.5,'io')),r:sp>0&&t<5.85?Math.sin(t*70)*.5*sp:0,o:1-P(t,6.25,.35)});Q(e,'.wrap').style.transformOrigin='50% 58%';Q(e,'.off').style.opacity=P(t,5.88,.12)
 const q=[Q(e,'.q1'),Q(e,'.q2')];T(q[0],{y:120*(1-P(t,5.98,.35,'back')),s:mix(.6,1,P(t,5.98,.35,'back')),o:P(t,5.98,.1)});T(q[1],{s:mix(1.9,1,P(t,6.32,.25,'expo')),o:P(t,6.32,.08),r:-3})
 const vd=Q(e,'.void');vd.style.display=t>6.95?'block':'none';if(t>6.95){Q(e,'.spot').style.opacity=P(t,7.0,.3);const w=Q(e,'.w');T(w,{o:P(t,7.0,.2),y:t>8?-26*Math.abs(Math.sin((t-8)*7))*Math.exp(-(t-8)*3):0,r:Math.sin((t-7)*2.2)*2.5,sy:1+.012*Math.sin(t*4)})
  QA(e,'.dots span').forEach((d,i)=>{d.style.opacity=t>7.15+i*.24&&t<7.98?1:0;d.style.color='#8d6bd6'});T(Q(e,'.voila'),{s:mix(1.5,1,P(t,8.0,.22,'expo')),o:P(t,8,.05),r:-4})}})

/* ═══ 2. Le pouce démange… et on scrolle vers le haut ═══ */
const UP=11.62
scene(9.2,14.0,`<div class="a sky" style="left:0;top:-5760px;width:1080px;height:7680px;background:linear-gradient(0deg,#0d0620 0,#22104f 22%,#4a1ec4 48%,#7134E9 74%,#9150FF 100%)"></div>
<div class="a stars" style="inset:0">${[...Array(46)].map((_,i)=>`<div class="a s" style="left:${rnd(i)*1080}px;top:0;width:${5+rnd(i+9)*7}px;height:${5+rnd(i+9)*7}px;border-radius:9px;background:#fff"></div>`).join('')}</div>
${[0,1,2,3,4,5].map(i=>cloud(`left:${[-160,620,-80,700,120,520][i]}px;top:0;width:${[620,560,720,640,520,700][i]}px`,'#b490ff',.5)).join('')}
<div class="a wrap" style="inset:0">${PH(200,430,680,1400,`<div class="feed a" style="inset:0">${[...Array(16)].map((_,i)=>fcard(FEED[(i+3)%8],i)).join('')}</div>`)}</div>
<div class="a hand" style="left:0;top:0;width:190px;height:190px"><div class="a h1" style="inset:0;border-radius:50%;border:10px solid #fff"></div><div class="a" style="inset:30px;border-radius:50%;background:#fff;opacity:.92"></div></div>
<svg class="a trail" viewBox="0 0 200 900" style="left:440px;top:560px;width:200px;height:900px;overflow:visible"><path d="M100 880V60M20 150L100 60l80 90" pathLength="1" fill="none" stroke="#FFCE46" stroke-width="42" stroke-linecap="round" stroke-linejoin="round"/></svg>
<div class="a lines" style="inset:0">${[...Array(26)].map((_,i)=>`<div class="a ln" style="left:${rnd(i+50)*1080}px;top:0;width:${4+rnd(i)*6}px;height:${220+rnd(i+3)*420}px;border-radius:9px;background:linear-gradient(transparent,#fff)"></div>`).join('')}</div>
<div class="a pl" style="left:90px;top:520px;width:900px;height:900px">${im('home-takeoff.webp','left:0;top:0;width:900px')}${im('minuton-cheer.webp','left:396px;top:110px;width:392px','m')}</div>
<div class="c ca t" style="top:270px;font-size:186px;color:#fff">Ça, c’est…</div>
<div class="c k1 t" style="top:150px;font-size:138px;color:#fff"></div>`,
(e,t)=>{const u=P(t,UP+.12,2.2,'lin'),v=E.io(cl((t-UP)/1.3));const h=mix(0,5760,cl(E.io(u)*1.0))
 T(Q(e,'.sky'),{y:h});const spd=cl((t-UP-.25)/.35)*(1-cl((t-13.75)/.25)*.2)
 QA(e,'.s').forEach((s,i)=>{const y=(rnd(i+20)*1920+h*(.3+.3*rnd(i))) %1960-20;T(s,{y,sy:1+spd*9});s.style.opacity=(1-u)*(.4+.6*rnd(i+4))})
 QA(e,'.cl').forEach((c,i)=>{const y=-420-i*560+h*(.78+.05*(i%2));T(c,{y})})
 QA(e,'.ln').forEach((l,i)=>{const y=(rnd(i+7)*2600+(t-UP)*(4200+2200*rnd(i+2)))%2700-700;T(l,{y});l.style.opacity=.5*spd})
 // téléphone : fil au repos, puis à l'envers
 const it=cl((t-10.2)/1.1),sh=t<UP?Math.sin(t*80)*7*it:0, rv=E.in3(cl((t-UP)/.75))*9
 const f=Q(e,'.feed');f.style.transform=`translateY(${-(12-rv-P(t,9.55,.35,'expo'))*100}%)`;const w=t>UP+.05;f.style.filter=w?'url(#mb)':'none';if(w)BLUR(40*cl((t-UP)/.3))
 T(Q(e,'.wrap'),{y:mix(1700,0,P(t,9.15,.45,'expo'))+2300*E.in3(cl((t-UP-.12)/.62)),x:sh*.5,r:sh*.12})
 // le pouce
 const hd=Q(e,'.hand'),dn=P(t,9.7,.25,'back'),sw=E.io(cl((t-UP)/.34));const tap=Math.max(0,Math.sin((t-10)*16))*it
 T(hd,{x:445+sh*2.2,y:mix(1240,520,sw),s:dn*(1-.12*tap)*(1+.25*sw),o:cl(dn*2)*(1-P(t,UP+.38,.2))});const h1=Q(e,'.h1'),hh=((t*2.4)%1);T(h1,{s:1+hh*.7,o:t<UP?1-hh:0})
 const tr=Q(e,'.trail'),k=P(t,UP,.36,'io'),tp=Q(tr,'path');tp.style.strokeDasharray='1 1';tp.style.strokeDashoffset=1-k;T(tr,{y:-1500*E.in3(cl((t-UP-.3)/.5)),o:t>UP?1:0})
 // avion
 const pi=P(t,12.05,.75,'back'),po=E.in3(cl((t-13.55)/.45));const p=Q(e,'.pl');T(p,{x:mix(-700,0,pi)+900*po+Math.sin(t*5)*14,y:mix(1500,0,pi)-1700*po+Math.cos(t*6.3)*16,r:Math.sin(t*4.1)*3-6*po,s:mix(.55,1,pi)});T(Q(e,'.m'),{r:Math.sin(t*11)*4,y:-10*Math.abs(Math.sin(t*9))})
 T(Q(e,'.ca'),{y:-200*(1-P(t,13.28,.3,'back')),s:P(t,13.28,.3,'back')*(1+.06*cl((t-13.4)/.5)),o:P(t,13.28,.08)})
 const k1=Q(e,'.k1');k1.innerHTML=t<UP?'':'<div style="color:#FFCE46">Vers le HAUT !</div>';T(k1,{s:P(t,UP+.3,.3,'back'),o:t>UP+.3?1-P(t,13.1,.15):0,y:1,x:Math.sin(t*60)*4})})

/* ═══ 3. Le logo ═══ */
const conf=(n,seed,cx,cy,sp)=>`<div class="a conf" style="inset:0" data-n="${n}" data-s="${seed}" data-cx="${cx}" data-cy="${cy}" data-sp="${sp}">${[...Array(n)].map((_,i)=>`<div class="a p" style="left:0;top:0;width:${i%5==0?92:26+rnd(i+seed)*22}px;height:${i%5==0?92:18+rnd(i+seed+1)*30}px;border-radius:${i%3==1?'50%':'9px'};background:${i%5==0?'none':['#FFCE46','#fff','#CB9EFF','#ff7aa8','#58e0c4'][i%5]}">${i%5==0?(i%10?star4('#FFCE46'):COIN):''}</div>`).join('')}</div>`
const confDraw=(e,t,t0)=>{const c=Q(e,'.conf'),{s,cx,cy,sp}=c.dataset,d=t-t0;c.style.display=d<0?'none':'block';if(d<0)return;QA(c,'.p').forEach((p,i)=>{const a=rnd(i+ +s*3)*Math.PI*2,v=(.35+.65*rnd(i+7+ +s))*sp,k=(1-Math.exp(-3.2*d))/3.2;T(p,{x:+cx-30+Math.cos(a)*v*k,y:+cy-30+Math.sin(a)*v*k+620*d*d,r:(rnd(i)*720-360)*d+i*40,sx:i%5?Math.cos(d*7+i):1})})}
const rays=(c,o=.12,s=2600)=>`<div class="a rays" style="left:${540-s/2}px;top:${900-s/2}px;width:${s}px;height:${s}px;border-radius:50%;background:repeating-conic-gradient(${c} 0 9deg,transparent 9deg 22.5deg);opacity:${o};-webkit-mask:radial-gradient(closest-side,#000 30%,transparent);mask:radial-gradient(closest-side,#000 30%,transparent)"></div>`
scene(14.0,15.7,`<div class="a" style="inset:0;background:radial-gradient(1300px 1300px at 50% 44%,#8a45ff,#5624E4 70%,#4517c9)"></div>${rays('#fff',.16)}
<div class="a ring" style="left:40px;top:370px;width:1000px;height:1000px;border-radius:50%;border:40px solid #fff"></div>${conf(60,3,540,860,2600)}
<div class="a ico" style="left:390px;top:430px;width:300px;height:300px">${LOGO('#CB9EFF','#FFCE46')}</div><div class="c nm" style="top:760px;font-size:236px;color:#fff">${WM()}</div>
${im('minuton-approved.webp','left:240px;top:1130px;width:600px','m')}<div class="a fl" style="inset:0;background:#fff"></div>`,
(e,t)=>{const l=t-14;T(Q(e,'.rays'),{r:l*16});T(Q(e,'.ring'),{s:mix(.2,2.4,P(l,0,.6)),o:.8*(1-P(l,.05,.5))});confDraw(e,t,14)
 T(Q(e,'.ico'),{s:P(l,0,.5,'el')*(1+.03*Math.sin(l*7)),r:mix(-140,0,P(l,0,.6,'back'))});QA(e,'.wm span').forEach((c,i)=>{const k=P(l,-.09+i*.012,.26,'back');T(c,{y:-120*(1-k),s:mix(1.9,1,k),o:cl(k*2.5)})})
 const j=P(l,.12,.5,'back');T(Q(e,'.m'),{y:900*(1-j)-26*Math.abs(Math.sin((l-.3)*Math.PI/BEAT))*(l>.6),r:Math.sin(l*7)*3});Q(e,'.fl').style.opacity=.95*(1-P(l,0,.28))
 T(e,{x:Math.sin(l*110)*18*Math.exp(-l*11),y:Math.cos(l*97)*16*Math.exp(-l*11)})})

/* ═══ 4. L'app ═══ */
const PAP=(el,t)=>T(el,{r:mix(-14,3,P(t,20.72,.5,'back')),s:mix(.45,1,P(t,20.72,.45,'back'))})
const W4=700,K4=(W4-36)/390,H4=Math.round(844*K4)+36, px=v=>v*K4
const SLID=`<div class="a" style="left:0;top:${px(440)}px;width:100%;height:${px(180)}px;background:#fffaf3"><div class="c n" style="top:${px(8)}px;color:#241047"><b style="font:800 ${px(62)}px/1 Outfit;letter-spacing:-.05em"></b><span style="font:600 ${px(24)}px Outfit;margin-left:10px">minutes</span></div>
<div class="a" style="left:${px(20)}px;top:${px(119)}px;width:${px(350)}px;height:${px(12)}px;border-radius:9px;background:linear-gradient(90deg,#6d33e8,#d9c3ff)"></div><div class="a kn" style="left:${px(20)-px(19)}px;top:${px(106)}px;width:${px(38)}px;height:${px(38)}px;border-radius:50%;background:#6d33e8;border:7px solid #fff;box-shadow:0 6px 20px rgba(70,20,180,.35)"></div>
${['5 min','15 min','30 min'].map((s,i)=>`<div class="a" style="top:${px(148)}px;width:${px(80)}px;left:${px([0,155,310][i])}px;text-align:center;font:700 ${px(15.5)}px Outfit">${s}</div>`).join('')}</div>`
const crop=(y,h)=>`<div class="a idc" style="left:${px(20)}px;top:${px(y)}px;width:${px(350)}px;height:${px(h)}px;border-radius:${px(27)}px;background:url(${A}idees.png) ${-px(20)}px ${-px(y)}px/${px(390)}px auto;box-shadow:0 10px 26px rgba(70,20,180,.14)"></div>`
scene(15.7,21.0,`<div class="a" style="inset:0;background:linear-gradient(180deg,#EBDDFF,#FFF4DF 85%)"></div><div class="a" style="left:-260px;top:1120px;width:1600px;height:1600px;border-radius:50%;background:#7134E9"></div>${cloud('left:-120px;top:230px;width:520px','#fff',.9)}${cloud('left:720px;top:560px;width:560px','#fff',.8)}${cloud('left:60px;top:1000px;width:360px','#fff',.7)}
${[5,15,30].map((n,i)=>`<div class="a chip t" style="left:${[70,390,710][i]}px;top:110px;width:300px;height:230px;border-radius:70px;background:#fff;box-shadow:0 22px 50px rgba(80,30,200,.22);text-align:center;padding-top:36px;font-size:150px">${n}<div style="font-size:42px;letter-spacing:-.02em;margin-top:8px">min</div></div>`).join('')}
<div class="a" style="inset:0;perspective:2400px"><div class="a tilt" style="inset:0">${PH(190,400,W4,H4,`<div class="a s1" style="inset:0"><img src="${A}t15.png" style="width:100%">${SLID}</div><div class="a s2" style="inset:0;background:#fffaf4"><img src="${A}idees.png" style="width:100%"><div class="a" style="left:0;top:${px(212)}px;width:100%;height:${px(448)}px;background:#fffaf3"></div>${crop(222,135)}${crop(370,135)}${crop(518,135)}</div><div class="a tap" style="left:0;top:0;width:120px;height:120px;border-radius:50%;background:rgba(255,206,70,.55);border:8px solid #fff"></div>`)}</div></div>
${im('minuton-idea.webp','left:560px;top:1050px;width:600px','m')}<div class="a zz" style="inset:0;background:#F9BE77">${rays('#fff',.22)}<div class="a pz" style="left:150px;top:470px;width:780px;height:900px;background:#fffdf5;border-radius:26px;box-shadow:0 40px 80px rgba(120,60,0,.28)"></div></div>`,
(e,t)=>{const en=P(t,15.62,.6,'back');const w5=16.8,w15=17.38,w30=17.92
 T(Q(e,'.tilt'),{y:mix(-1750,0,en)+Math.sin(t*2)*8,ry:mix(-24,-7,en)+5*Math.sin((t-15.6)*1.3),rx:mix(14,3,en),s:(1+.05*P(t,18.75,.5,'io'))*(1+.0*t)});
 QA(e,'.chip').forEach((c,i)=>{const w=[w5,w15,w30][i],on=t>=w&&t<[w15,w30,18.55][i]||i==1&&t>=18.55;const k=P(t,w-.06,.36,'back');T(c,{s:k*(on?1.1:.94),y:t>=w?-14*Math.sin(cl((t-w)/.3)*Math.PI):0,r:[-5,2,6][i],o:cl(k*4)});c.style.background=on?'#FFCE46':'#fff'})
 let v=mix(15,5,P(t,w5-.12,.26,'io'));v=mix(v,15,P(t,w15-.1,.26,'io'));v=mix(v,30,P(t,w30-.1,.3,'io'));v=mix(v,15,P(t,18.36,.28,'io'));const f=v<=15?(v-5)/20:.5+(v-15)/30
 Q(e,'.n b').textContent=Math.round(v);T(Q(e,'.kn'),{x:px(350)*f,s:1+.18*Math.sin(cl((t%0.55)/.55)*0)})
 const g=P(t,18.86,.4,'expo');T(Q(e,'.s1'),{y:H4*.5*g});T(Q(e,'.s2'),{y:-H4*(1-g)})
 QA(e,'.idc').forEach((c,i)=>{const k=P(t,19.08+i*.17,.42,'back');const pick=i==1?P(t,20.32,.2,'back'):0;T(c,{x:(1-k)*500,s:mix(.7,1,k)*(1+.07*pick),o:cl(k*3)*(i!=1?1-.55*P(t,20.35,.2):1)})})
 const tp=Q(e,'.tap'),a=t<19.5?[px(195)-60,px(758)-60,18.7]:[px(190)-60,px(438)-60,20.32],d=t-a[2];T(tp,{x:a[0],y:a[1],s:d<0?mix(1.6,1,cl((d+.25)/.25)):1+d*4,o:d<-.25||d>.3?0:d<0?1:1-d/.3})
 const m=P(t,19.3,.5,'back');T(Q(e,'.m'),{x:760*(1-m),y:-16*Math.abs(Math.sin((t-19.3)*Math.PI/BEAT/1)),r:mix(40,0,m)+Math.sin(t*6)*2})
 const z=P(t,20.66,.4,'io');const zz=Q(e,'.zz');PAP(Q(e,'.pz'),t);zz.style.display=z>0?'block':'none';zz.style.clipPath=`inset(${mix(1010,0,z)}px ${mix(215,0,z)}px ${mix(690,0,z)}px ${mix(215,0,z)}px round ${mix(50,0,z)}px)`},{lead:.12,enter:(e,t,s)=>{const k=P(t,15.58,.36,'io');e.style.clipPath=k<1?`circle(${2300*k}px at 540px 0px)`:'none'}})

/* ═══ 5. Cinq passions, une mesure chacune ═══ */
const title=(s,c,sz,y=130)=>`<div class="c ti t" style="top:${y}px;font-size:${sz}px;color:${c};white-space:nowrap">${[...s].map(x=>`<span style="display:inline-block">${x==' '?'&nbsp;':x}</span>`).join('')}</div>`
const titleDraw=(e,l,t0=0)=>QA(e,'.ti span').forEach((c,i)=>{const k=P(l,t0+i*.028,.34,'back');T(c,{y:-190*(1-k),r:(1-k)*(i%2?26:-26),o:cl(k*3)})})
const bob=(l,h=22)=>-h*Math.abs(Math.sin(l*Math.PI/BEAT))
scene(B(4),B(5),`<div class="a" style="inset:0;background:#F9BE77"></div>${rays('#fff',.22)}${title('Dessine !','#241047',250)}
<div class="a pap" style="left:150px;top:470px;width:780px;height:900px;background:#fffdf5;border-radius:26px;box-shadow:0 40px 80px rgba(120,60,0,.28)"><div class="a" style="left:70px;top:60px;width:640px;height:760px">${cat()}</div></div>
<svg class="a pen" viewBox="0 0 60 330" style="left:0;top:0;width:88px;height:484px;overflow:visible"><path d="M30 0L8 58h44z" fill="#ffe2b8"/><path d="M30 0l-9 23h18z" fill="#35205f"/><rect x="8" y="58" width="44" height="210" fill="#7134E9"/><rect x="8" y="58" width="15" height="210" fill="#9a6bff"/><rect x="8" y="268" width="44" height="18" fill="#d9d2e8"/><rect x="8" y="286" width="44" height="40" rx="12" fill="#ff8fa3"/></svg>
${im('minuton-draw.webp','left:-50px;top:1240px;width:640px','m')}`,
(e,t,s)=>{const l=t-s.a;titleDraw(e,l,-.05);T(Q(e,'.rays'),{r:l*14});PAP(Q(e,'.pap'),t)
 const k=E.io(cl((l-.12)/1.05)),tip=drawCat(Q(e,'.cat'),k,P(l,1.12,.34,'io'));const pen=Q(e,'.pen');if(!tip)pen.style.opacity=0;if(tip){const a=3*Math.PI/180,x0=220+tip.x*1.6-540,y0=530+26+tip.y*1.6-920;const X=540+x0*Math.cos(a)-y0*Math.sin(a),Y=920+x0*Math.sin(a)+y0*Math.cos(a);pen.style.transformOrigin='44px 0';T(pen,{x:X-44,y:Y,r:-32+Math.sin(l*50)*3,o:1-P(l,1.2,.2)})}
 T(Q(e,'.m'),{y:mix(700,0,P(l,0,.4,'back'))+bob(l,16),r:-3+Math.sin(l*7)*2})})
const KEYS=[5,6,8,9,8,6,5,8] // touches blanches jouées, une par croche
scene(B(5),B(6),`<div class="a" style="inset:0;background:linear-gradient(180deg,#3d14b8,#7134E9 60%,#9150FF)"></div><div class="a b1" style="left:140px;top:-300px;width:800px;height:1900px;background:linear-gradient(180deg,rgba(255,236,170,.75),transparent 85%);clip-path:polygon(38% 0,62% 0,100% 100%,0 100%)"></div>
${title('Joue !','#FFCE46',320,120)}${im('minuton-gallery-piano.webp','left:170px;top:520px;width:740px','m')}<div class="a nts" style="inset:0">${KEYS.map((_,i)=>`<svg class="a nt" viewBox="0 0 60 80" style="left:0;top:0;width:110px;height:146px"><path d="${i%2?'M22 62V10l30-8v50':'M34 62V6q4 14 18 18'}" fill="none" stroke="${['#FFCE46','#fff','#58e0c4','#ffb3d1'][i%4]}" stroke-width="7" stroke-linecap="round"/><ellipse cx="${i%2?14:26}" cy="63" rx="13" ry="10" fill="${['#FFCE46','#fff','#58e0c4','#ffb3d1'][i%4]}"/>${i%2?`<ellipse cx="44" cy="54" rx="13" ry="10" fill="${['#FFCE46','#fff','#58e0c4','#ffb3d1'][i%4]}"/>`:''}</svg>`).join('')}</div>
<div class="a kb" style="left:-20px;top:1330px;width:1120px;height:620px;background:#1d0b42;border-radius:50px 50px 0 0;padding:34px 20px">${[...Array(12)].map((_,i)=>`<div class="a wk" style="left:${20+i*90}px;top:40px;width:84px;height:600px;border-radius:0 0 18px 18px;background:#fffaf0"></div>`).join('')}${[0,1,3,4,5,7,8,10].map(i=>`<div class="a" style="left:${20+i*90+58}px;top:40px;width:56px;height:300px;border-radius:0 0 12px 12px;background:#241047"></div>`).join('')}</div>`,
(e,t,s)=>{const l=t-s.a;titleDraw(e,l,-.05);T(Q(e,'.m'),{y:bob(l,30),r:Math.sin(l*Math.PI/BEAT)*4,s:mix(.5,1,P(l,-.05,.4,'back'))});T(Q(e,'.b1'),{r:Math.sin(l*3)*6});T(Q(e,'.kb'),{y:640*(1-P(l,-.12,.35,'expo'))})
 QA(e,'.wk').forEach((k,i)=>{let on=0;KEYS.forEach((q,j)=>{const d=l-.06-j*BEAT/2;if(q==i&&d>=0&&d<.2)on=1-d/.25});k.style.background=on?['#FFCE46','#ffd9ea','#9df0de','#ffe9a8'][i%4]:'#fffaf0';T(k,{y:on*16})})
 QA(e,'.nt').forEach((n,j)=>{const d=l-.06-j*BEAT/2;T(n,{x:KEYS[j]*90-10+Math.sin(d*6+j)*40,y:1300-d*760,s:d<0?0:P(d,0,.2,'back')*1.15,r:Math.sin(d*5+j)*16,o:d<0?0:1})})},DOWN())
const HW=['Il était une fois','un chrono','qui en avait marre','de compter les vidéos.']
scene(B(6),B(7),`<div class="a" style="inset:0;background:#A5D3F7"></div><div class="a" style="left:0;top:0;width:100%;height:100%;background:radial-gradient(circle,#fff 7px,transparent 8px) 0 0/90px 90px;opacity:.5"></div>${title('Écris !','#241047',300,120)}
<div class="a pap" style="left:90px;top:480px;width:900px;height:860px;background:#fffdf5 repeating-linear-gradient(180deg,transparent 0 146px,#c9b6f5 146px 150px);border-radius:30px;box-shadow:0 40px 80px rgba(20,60,120,.28)"><div class="a" style="left:88px;top:0;width:5px;height:100%;background:#ff9fb0"></div>${HW.map((h,i)=>`<div class="a hw" style="left:124px;top:${50+i*150}px;font:700 106px/1 Caveat;color:#4a1ec4;white-space:nowrap;padding-right:20px">${h}</div>`).join('')}</div>
<div class="a pill cnt" style="left:560px;top:1190px;padding:22px 44px;background:#241047;color:#fff;font-size:66px;font-variant-numeric:tabular-nums"></div>${im('minuton-gallery-writing.webp','left:40px;top:1210px;width:600px','m')}`,
(e,t,s)=>{const l=t-s.a;titleDraw(e,l,-.05);T(Q(e,'.pap'),{r:mix(10,-2.5,P(l,-.1,.45,'back')),s:mix(.7,1,P(l,-.1,.4,'back'))});QA(e,'.hw').forEach((h,i)=>{const k=cl((l-.1-i*.33)/.33);h.style.clipPath=`inset(-20% ${100-100*k}% -20% 0)`})
 Q(e,'.cnt').innerHTML=`<span style="color:#FFCE46">${Math.round(100*E.out(cl((l-.1)/1.35)))}</span> mots`;T(Q(e,'.cnt'),{s:P(l,.1,.3,'back')*(1+.15*Math.sin(cl((l-1.42)/.25)*Math.PI)),r:4});T(Q(e,'.m'),{y:mix(700,0,P(l,0,.4,'back'))+bob(l,14),r:Math.sin(l*8)*2})},DOWN())
const POSE=[['sp_basket',0,'#FF7A45','#ffb185'],['sp_boxe',1,'#7134E9','#a57bff'],['sp_foot',2,'#23B982','#7fe3bd'],['sp_kara',2.5,'#FFCE46','#ffe59b'],['sp_skate',3,'#ff5c8a','#ffa6c0'],['sp_cheval',3.5,'#3D8BFF','#9cc5ff']]
scene(B(7),B(8),POSE.map((p,i)=>`<div class="a ps" style="inset:0;background:${p[2]}"><div class="a rr" style="left:-760px;top:-300px;width:2600px;height:2600px;border-radius:50%;background:repeating-conic-gradient(${p[3]} 0 7deg,transparent 7deg 18deg);opacity:.55"></div>${im(p[0]+'.webp','left:90px;top:640px;width:900px','m')}</div>`).join('')+title('Bouge !',"#fff",290,190),
(e,t,s)=>{const l=t-s.a;titleDraw(e,l,-.05);const T0=Q(e,'.ti');T0.style.textShadow='0 14px 0 rgba(36,16,71,.9)';let c=0;POSE.forEach((p,i)=>{if(l>=p[1]*BEAT)c=i});QA(e,'.ps').forEach((p,i)=>{p.style.display=i==c?'block':'none';if(i!=c)return;const d=Math.max(0,l-POSE[i][1]*BEAT);T(Q(p,'.rr'),{r:d*30});T(Q(p,'.m'),{s:mix(1.35,1,P(d,0,.2,'expo'))*(1+.05*d),r:(i%2?7:-7)*(1-P(d,0,.3,'back'))+Math.sin(d*12)*2,y:-60*Math.sin(cl(d/.4)*Math.PI)})});T(e,{x:Math.sin(t*120)*12*Math.exp(-((l/BEAT)%1)*7)*(l>0)})},{lead:0})
scene(B(8),B(9),`<div class="a" style="inset:0;background:#1a0b3d"></div>${im('logic-case-1.webp','left:60px;top:430px;width:960px;border-radius:50px;border:14px solid #fffaf0;box-shadow:0 40px 90px #000','cs')}
<svg class="a th" viewBox="0 0 1080 1920" style="inset:0;width:1080px;height:1920px"><path pathLength="1" d="M250 1120L540 700L860 1130L300 640L800 620" fill="none" stroke="#ff4d5e" stroke-width="10" stroke-linejoin="round"/>${[[250,1120],[540,700],[860,1130],[300,640],[800,620]].map(p=>`<circle class="pin" cx="${p[0]}" cy="${p[1]}" r="22" fill="#ff4d5e" stroke="#fff" stroke-width="6"/>`).join('')}</svg>
<div class="a dk" style="inset:0"></div>${title('Enquête !','#FFCE46',232,150)}${im('minuton-gallery-logic.webp','left:290px;top:1080px;width:740px','m')}`,
(e,t,s)=>{const l=t-s.a;titleDraw(e,l,-.05);const u=cl(l/1.1),x=540+360*Math.sin(u*5.2-1.2),y=900+210*Math.cos(u*6.1),r=mix(210,1700,E.in3(cl((l-.9)/.5)));Q(e,'.dk').style.background=`radial-gradient(circle ${r}px at ${x}px ${y}px,rgba(255,220,130,.12) 0 82%,rgba(13,5,34,.93) 100%)`
 T(Q(e,'.cs'),{r:mix(-8,-2,P(l,-.1,.5)),s:1+.05*l});const p=Q(e,'.th path'),k=P(l,.95,.5,'io');p.style.strokeDasharray='1 1';p.style.strokeDashoffset=1-k;QA(e,'.pin').forEach((c,i)=>{c.style.opacity=l>.95+i*.11?1:0});T(Q(e,'.m'),{x:700*(1-P(l,.05,.4,'back')),y:bob(l,16),r:Math.sin(l*6)*3})},DOWN())

/* ═══ 6. Il te reste quelque chose ═══ */
const FRX=250,FRY=360,FRW=580,FRH=680
scene(B(9),B(12),`<div class="a room" style="inset:0;transform-origin:50% 36%">${im('gallery-exhibition-room.webp','left:-180px;top:0;height:1920px;width:auto;max-width:none')}<div class="a" style="left:140px;top:60px;width:800px;height:1100px;background:radial-gradient(closest-side,rgba(255,236,170,.6),transparent)"></div>
<div class="a sw" style="left:${FRX}px;top:${FRY}px;width:${FRW}px;height:${FRH}px;transform-origin:50% -200px"><svg class="a" viewBox="0 0 580 200" style="left:0;top:-196px;width:580px;height:200px"><path d="M60 200L290 20 520 200" fill="none" stroke="#5a3b1e" stroke-width="7"/><circle cx="290" cy="18" r="14" fill="#ffca46"/></svg><div class="a" style="inset:0;background:linear-gradient(135deg,#ffd873,#d99a2b 50%,#ffe39b);border-radius:18px;box-shadow:0 40px 70px rgba(50,15,110,.5)"></div><div class="a" style="inset:38px;background:#fffdf5;box-shadow:0 6px 22px rgba(80,40,0,.5) inset"><div class="a" style="left:42px;top:28px;width:420px;height:550px">${cat()}</div></div><div class="a shi" style="inset:0;overflow:hidden;border-radius:18px"><div class="a sh" style="left:-300px;top:-200px;width:170px;height:1200px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.85),transparent);transform:rotate(18deg)"></div></div></div>
${im('minuton-gallery-curator.webp','left:-6px;top:930px;width:378px','m')}</div>
<div class="a pill ch" style="left:300px;top:150px;width:480px;padding:18px 0 24px;text-align:center;background:#241047;color:#FFCE46;font-size:120px;font-variant-numeric:tabular-nums;border:8px solid #fff"></div>${conf(40,11,540,700,1500)}`,
(e,t,s)=>{const l=t-s.a;const d=t-30.9,dr=P(t,30.62,.4,'in3');T(Q(e,'.sw'),{y:mix(-1300,0,d<0?dr:1),r:d>0?9*Math.exp(-d*1.9)*Math.sin(d*7.5):-4})
 const z=P(t,32.5,.6,'io');T(Q(e,'.room'),{s:1+.03*l+.34*z,y:120*z});const m=P(t,30.0,.5,'back');T(Q(e,'.m'),{x:-600*(1-m),y:bob(l,10)*(1-z),r:Math.sin(t*4)*2})
 const rw=P(t,33.42,.55,'io'),re=E.io(cl((t-34.12)/.55));const k=t<34.1?1-rw:re;drawCat(Q(e,'.cat'),k,t<34.1?1-P(t,33.36,.2):P(t,34.6,.2));const ch=Q(e,'.ch'),mi=t<34.1?900*rw:900*(1-re);ch.textContent=t>34.68?'15 min !':`−${String(mi/60|0).padStart(2,'0')}:${String(Math.round(mi)%60).padStart(2,'0')}`;T(ch,{y:-420*(1-P(t,33.32,.3,'back')),r:-3})
 const sh=P(t,31.2,.7,'io'),s2=P(t,34.72,.4,'io');T(Q(e,'.sh'),{x:1200*(t<33?sh:s2),r:18});confDraw(e,t,34.74)},CIRC(760,1450))

/* ═══ 7. Ce que tu gagnes ═══ */
scene(B(12),B(13),`<div class="a" style="inset:0;background:radial-gradient(1200px 1200px at 50% 45%,#FFE08A,#FFCE46 70%,#F6B52C)"></div>${rays('#fff',.4)}<div class="a rain" style="inset:0">${[...Array(30)].map((_,i)=>`<div class="a rc" style="left:${(i%6)*180+rnd(i)*80}px;top:0;width:${110+rnd(i+4)*90}px;height:${110+rnd(i+4)*90}px">${COIN}</div>`).join('')}</div>
<div class="a big" style="left:290px;top:300px;width:500px;height:500px;filter:drop-shadow(0 34px 34px rgba(120,60,0,.35))">${COIN}</div><div class="c num t" style="top:850px;font-size:380px;color:#241047;text-shadow:0 0 0 #fff"></div>${im('minuton-cheer.webp','left:270px;top:1585px;width:540px','m')}`,
(e,t,s)=>{const l=t-s.a;T(Q(e,'.rays'),{r:-l*16});QA(e,'.rc').forEach((c,i)=>{const y=-300-rnd(i+2)*1700+l*(1500+500*rnd(i));T(c,{y,sx:Math.cos(l*8+i),r:rnd(i)*50-25,o:.95})});T(Q(e,'.big'),{s:P(l,-.05,.5,'back')*(1+.06*Math.sin(cl((l-.95)/.2)*Math.PI)),sx:Math.cos(P(l,-.05,.95,'out')*Math.PI*4),y:bob(l,14)});const n=Math.round(15*E.out(cl((l-.1)/.85)));Q(e,'.num').textContent='+'+n;T(Q(e,'.num'),{s:P(l,.02,.3,'back')*(1+.16*Math.sin(cl((l-.95)/.25)*Math.PI))});T(Q(e,'.m'),{y:mix(500,0,P(l,.4,.4,'back'))-34*Math.abs(Math.sin(l*Math.PI/BEAT))})},DOWN())
const RG=2*Math.PI*300
scene(B(13),B(14),`<div class="a" style="inset:0;background:radial-gradient(1300px 1300px at 50% 42%,#8a45ff,#5624E4 75%)"></div>${rays('#fff',.12)}<svg class="a rg" viewBox="0 0 760 760" style="left:160px;top:420px;width:760px;height:760px;overflow:visible"><circle cx="380" cy="380" r="300" fill="#fffaf4"/><circle cx="380" cy="380" r="300" fill="none" stroke="#3b12a8" stroke-width="74"/><circle class="ar" cx="380" cy="380" r="300" fill="none" stroke="#FFCE46" stroke-width="74" stroke-linecap="round" stroke-dasharray="${RG}" transform="rotate(-90 380 380)"/></svg>
<div class="c lb t" style="top:590px;font-size:74px;color:#6138D7;letter-spacing:-.02em">Niveau</div><div class="c n1 t" style="top:680px;font-size:340px"></div>${conf(46,21,540,800,2100)}<div class="c ti0 t" style="top:180px;font-size:128px;color:#fff">Niveau suivant !</div>`,
(e,t,s)=>{const l=t-s.a,up=2*BEAT;T(Q(e,'.rays'),{r:l*14});const f=l<up?mix(.35,1,E.io(cl(l/(up-.03)))):P(l,up+.05,.7)*.28;Q(e,'.ar').style.strokeDashoffset=RG*(1-f);const n=Q(e,'.n1');n.textContent=l<up?'4':'5';const rs=P(l,-.1,.4,'back');n.style.transformOrigin='50% 120px';T(n,{s:rs*(l<up?1:mix(1.9,1,P(l,up,.3,'expo')))});const lb=Q(e,'.lb');lb.style.transformOrigin='50% 210px';T(lb,{s:rs});T(Q(e,'.rg'),{s:P(l,-.1,.4,'back')*(1+.1*Math.sin(cl((l-up)/.3)*Math.PI))});confDraw(e,t,s.a+up);T(Q(e,'.ti0'),{s:P(l,up,.3,'back'),r:-3,o:l>up?1:0})},DOWN())
const FIT=[['minuton-approved','shop-world-arts'],['o_danse','shop-world-arts'],['o_zeus','shop-world-adventure'],['o_sorc','shop-world-halloween']]
scene(B(14),B(15),FIT.map((f,i)=>`<div class="a ps" style="inset:0">${im(f[1]+'.webp','left:-110px;top:0;height:1920px;width:auto;max-width:none','bg')}<div class="a" style="left:190px;top:1260px;width:700px;height:110px;border-radius:50%;background:rgba(40,10,90,.35);filter:blur(16px)"></div>${im(f[0]+'.webp','left:'+(i?120:190)+'px;top:'+(i?430:560)+'px;width:'+(i?860:720)+'px','m')}</div>`).join('')+`<div class="a puf" style="left:40px;top:380px;width:1000px;height:1000px">${[...Array(14)].map((_,i)=>`<div class="a st" style="left:440px;top:440px;width:120px;height:120px">${star4(['#fff','#FFCE46','#CB9EFF'][i%3])}</div>`).join('')}</div>`,
(e,t,s)=>{const l=t-s.a,c=cl(Math.floor(l/BEAT+.001),0,3),d=l-c*BEAT;QA(e,'.ps').forEach((p,i)=>{p.style.display=i==c?'block':'none';if(i==c){const m=Q(p,'.m');T(m,{s:mix(.72,1,P(d,0,.3,'back')),sx:c?mix(.4,1,P(d,0,.2,'out')):1,y:-40*Math.sin(cl(d/.35)*Math.PI),r:Math.sin(d*9)*2.5});T(Q(p,'.bg'),{s:1.08+.05*d})}})
 QA(e,'.st').forEach((p,i)=>{const a=i/14*Math.PI*2,k=P(d,0,.42);T(p,{x:Math.cos(a)*560*k,y:Math.sin(a)*620*k,s:(1-k)*1.5,r:k*120,o:c?1:0})})},CIRC(540,900))
const TI=[['cat'],['i','carnet-passions.webp','350% auto','50% 0'],['h'],['i','scenes.webp','345% auto','11% 0'],['i','logic-case-1.webp','cover','50% 50%'],['i','explorer-practice.webp','cover','50% 50%'],['i','scenes.webp','345% auto','86% 0'],['i','passion-sport.webp','cover','50% 60%'],['i','passion-rythme.webp','cover','50% 60%'],['i','passion-francais.webp','cover','50% 50%'],['i','scenes.webp','345% auto','18% 100%'],['i','passion-logique.webp','cover','50% 40%']]
scene(B(15),B(16),`${im('gallery-exhibition-room.webp','left:-420px;top:-120px;height:2300px;width:auto;max-width:none;filter:blur(7px)')}<div class="a wall" style="inset:0;transform-origin:50% 40%">${TI.map((x,i)=>{const c=i%3,r=i/3|0;return `<div class="a fr" style="left:${50+c*335}px;top:${90+r*370}px;width:310px;height:340px;border-radius:12px;background:${['#ffcf5c','#fffaf0','#7a4a22'][(i+r)%3]};padding:20px;box-shadow:0 18px 30px rgba(50,15,110,.35)"><div style="position:relative;width:100%;height:100%;overflow:hidden;background:#fffdf5${x[0]=='i'?` url(${A}${x[1]}) ${x[3]}/${x[2]} no-repeat`:''}">${x[0]=='cat'?`<div style="padding:16px 24px;height:100%">${cat()}</div>`:x[0]=='h'?'<div style="font:700 47px/1.15 Caveat;color:#4a1ec4;padding:22px">Il était une fois un chrono qui en avait marre de compter les vidéos.</div>':''}</div></div>`}).join('')}</div>${im('minuton-welcome.webp','left:640px;top:1400px;width:430px','m')}`,
(e,t,s)=>{const l=t-s.a;T(Q(e,'.wall'),{s:mix(1.12,1,P(l,0,1.5,'io')),y:mix(120,0,P(l,0,1.5,'io'))});QA(e,'.fr').forEach((f,i)=>{const k=P(l,-.05+i*BEAT/4,.3,'back');T(f,{s:mix(1.7,1,k),o:cl(k*3),r:(i%2?1:-1)*(1.5+5*(1-k))})});T(Q(e,'.m'),{y:mix(600,0,P(l,.3,.4,'back'))+bob(l,16),r:Math.sin(l*8)*3})},DOWN())

/* ═══ 8. 365 ═══ */
scene(B(16),B(18),`<canvas class="a cv" width="1080" height="1920" style="left:0;top:0"></canvas>${im('minuton-cheer.webp','left:300px;top:270px;width:480px','m')}<div class="a bx" style="left:110px;top:620px;width:860px;height:600px;border-radius:90px;background:#5624E4;box-shadow:0 40px 100px rgba(30,5,90,.55),0 0 0 12px #fff"></div><div class="c a1 t" style="top:720px;font-size:250px;color:#fff"></div><div class="c a2 t" style="top:985px;font-size:104px;color:#FFCE46;letter-spacing:-.03em"></div>`,
(e,t,s)=>{const l=t-s.a,g=Q(e,'.cv').getContext('2d'),sk=IM['cartoon'];g.fillStyle='#3a0fb0';g.fillRect(0,0,1080,1920);const C=15,R=25,w=72,h=76.8,n0=1.32,dur=1.35
 const pc=['#FFCE46','#F9BE77','#A5D3F7','#CB9EFF','#9fe3c0','#ffb3c8','#fff6e0'];const n=l<n0?1:Math.min(365,1+Math.floor(364*E.io(cl((l-n0)/dur))))
 for(let i=0;i<365;i++){const j=ORD[i];const c=j%C,r=j/C|0,x=c*w+w/2,y=r*h+h/2;g.fillStyle='rgba(255,255,255,.07)';g.beginPath();g.roundRect(x-31,y-33,62,66,13);g.fill();const ti=l<n0&&i>0?-1:i==0?l-.1:l-(n0+dur*INV(i/364));if(ti<=0)continue;const q=E.back(cl(ti/.28));g.save();g.translate(x,y);g.scale(q,q);g.fillStyle=pc[(j*3+r)%7];g.beginPath();g.roundRect(-33,-35.5,66,71,14);g.fill();g.globalCompositeOperation='multiply';const a=(j*7+r)%50;g.drawImage(sk,(a%5)*187+22,(a/5|0)*168+12,144,144,-27,-28,54,56);g.restore()}
 const one=l<1.28;const mj=P(l,.3,.4,'back');T(Q(e,'.m'),{o:l>.32?1:0,y:mix(460,0,mj)-46*Math.abs(Math.sin(l*Math.PI/BEAT)),r:Math.sin(l*Math.PI/BEAT)*5});Q(e,'.a1').textContent=one?'15 min':n;Q(e,'.a2').textContent=one?'par jour':'créations par an';Q(e,'.a1').style.fontSize=one?'230px':'310px';Q(e,'.a1').style.top=one?'730px':'690px'
 const k=one?P(l,.02,.35,'back'):mix(.8,1,P(l,1.28,.25,'back'))*(1+.13*Math.sin(cl((l-n0-dur)/.3)*Math.PI));for(const q of['.bx','.a1','.a2'])T(Q(e,q),{s:k})},DOWN())

/* ═══ 9. Scrolle moins, crée plus ═══ */
scene(B(18),B(19),`<div class="a" style="inset:0;background:#0d0620"></div><div class="a col" style="left:0;top:0;width:1080px">${[...Array(16)].map((_,i)=>`<div class="t rw" style="height:250px;text-align:center;font-size:250px;color:#fff;opacity:${i==7?1:.13}">Scrolle</div>`).join('')}</div><div class="c mo t" style="top:1010px;font-size:270px;color:#8d6bd6">moins.</div>
<div class="a up" style="inset:0;background:radial-gradient(1200px 1200px at 50% 45%,#FFE08A,#FFCE46 75%)">${rays('#fff',.45)}<div class="c cr t" style="top:470px;font-size:430px">Crée</div><div class="c pl2 t" style="top:850px;font-size:430px;color:#6d2ff0">plus.</div>${im('minuton-gallery-drawing.webp','left:-30px;top:1290px;width:470px','x')}${im('minuton-gallery-piano.webp','left:350px;top:1370px;width:440px','x')}${im('minuton-gallery-writing.webp','left:680px;top:1270px;width:430px','x')}${im('o_danse.webp','left:10px;top:60px;width:380px','x')}${im('sp_basket.webp','left:690px;top:20px;width:400px','x')}</div>`,
(e,t,s)=>{const l=t-s.a,k=P(l,-.1,.5,'expo');T(Q(e,'.col'),{y:mix(1100,-1000,k)});T(Q(e,'.mo'),{s:mix(1.4,1,P(l,.42,.2,'expo')),o:P(l,.42,.06)});QA(e,'.rw').forEach((r,i)=>{if(i!=7)r.style.opacity=.13*(1-P(l,.4,.2))})
 const u=P(l,.84,.3,'io'),up=Q(e,'.up');up.style.display=u>0?'block':'none';up.style.clipPath=u<1?`circle(${2100*u}px at 540px 1920px)`:'none';T(Q(e,'.rays'),{r:l*20});T(Q(e,'.cr'),{s:mix(.4,1,P(l,.92,.3,'back')),r:-3});T(Q(e,'.pl2'),{s:mix(.4,1,P(l,1.12,.3,'back')),r:-3});QA(e,'.x').forEach((x,i)=>{const q=P(l,1.05+i*.06,.32,'back');T(x,{s:q,y:bob(l+i*.1,26),r:(i%2?6:-6)})})},{lead:.1,enter:(e,t,s)=>{e.style.opacity=1}})

/* ═══ 10. Fin ═══ */
const TG=`<svg viewBox="0 0 48 48" style="width:92px;height:92px;flex:none"><circle cx="24" cy="24" r="24" fill="#fff"/><path d="M10 23.5L37 12.5 32.5 36 24 30l-4.5 4.5L18.5 27 32 17.5 15.5 26z" fill="#5624E4"/></svg>`
scene(B(19),FIN+1,`<div class="a" style="inset:0;background:linear-gradient(180deg,#5624E4,#6d2ff0 45%,#9150FF)"></div>${rays('#fff',.09)}${cloud('left:-140px;top:1180px;width:620px','#b490ff',.75)}${cloud('left:690px;top:980px;width:620px','#b490ff',.65)}${cloud('left:560px;top:60px;width:420px','#8a5bff',.6)}${cloud('left:-60px;top:640px;width:380px','#8a5bff',.5)}
<div class="a ring" style="left:40px;top:0px;width:1000px;height:1000px;border-radius:50%;border:40px solid #fff"></div>${conf(56,31,540,480,2300)}
<div class="a ico" style="left:425px;top:170px;width:230px;height:230px">${LOGO('#CB9EFF','#FFCE46')}</div><div class="c nm" style="top:420px;font-size:236px;color:#fff">${WM()}</div>
<div class="a pl" style="left:140px;top:650px;width:800px;height:800px">${im('home-takeoff.webp','left:0;top:0;width:800px')}${im('minuton-cheer.webp','left:352px;top:98px;width:348px','m')}</div>
<div class="a pill cta" style="left:70px;top:1370px;width:940px;height:270px;border-radius:90px;background:#FFFAF4;box-shadow:0 34px 70px rgba(30,5,90,.4)"></div>
<div class="c l1 t" style="top:1412px;font-size:92px;letter-spacing:-.04em">En test, gratuitement</div><div class="a l2" style="left:0;right:0;top:1516px;display:flex;justify-content:center"><div class="pill" style="display:flex;align-items:center;gap:22px;background:#5624E4;color:#fff;padding:6px 44px 6px 10px;font-size:66px">${TG}sur Telegram</div></div><div class="a fl" style="inset:0;background:#fff"></div>`,
(e,t,s)=>{const l=t-s.a;T(Q(e,'.rays'),{r:l*8});T(Q(e,'.ring'),{s:mix(.2,2.3,P(l,0,.6)),o:.7*(1-P(l,.05,.5))});confDraw(e,t,s.a);T(Q(e,'.ico'),{s:P(l,0,.5,'el')*(1+.03*Math.sin(l*4)),r:mix(-140,0,P(l,0,.6,'back'))});QA(e,'.nm .wm span').forEach((c,i)=>{const k=P(l,-.09+i*.012,.26,'back');T(c,{y:-120*(1-k)-18*Math.sin(cl((l-3.5-i*.05)/.35)*Math.PI),o:cl(k*3)})})
 const p=P(l,.25,.8,'back');T(Q(e,'.pl'),{x:mix(-1100,0,p)+Math.sin(l*2.1)*18,y:mix(700,0,p)+Math.cos(l*2.6)*18,r:Math.sin(l*1.7)*3});T(Q(e,'.m'),{r:Math.sin(l*8)*4,y:-8*Math.abs(Math.sin(l*7))})
 T(Q(e,'.cta'),{s:P(l,.86,.3,'back')});T(Q(e,'.l1'),{s:P(l,1.04,.3,'back'),o:l>1.04?1:0});T(Q(e,'.l2'),{s:P(l,2.35,.35,'back')*(1+.05*Math.max(0,Math.sin((l-3.5)*Math.PI/BEAT/2))*(l>3.5))});QA(e,'.cl').forEach((c,i)=>T(c,{x:Math.sin(l*.7+i)*30}));Q(e,'.fl').style.opacity=.9*(1-P(l,0,.25))})

/* ═══ Sous-titres, calés sur la voix ═══ */
const CAP=[[.38,1.6,'Il est 23h47,'],[2.12,3.95,'tu voulais juste regarder|une vidéo.'],[4.8,5.55,'Une heure plus tard…'],
[9.36,11.5,'La prochaine fois que ton|pouce te démange…',9.36],[15.8,16.5,'Tu choisis ton temps'],[16.72,18.6,'5, 15 ou 30 minutes'],[18.98,20.5,'et Minuton te trouve|une idée.'],
[30.02,30.72,'Et à la fin,'],[30.98,32.3,'il te reste quelque chose.'],[32.62,33.25,'Ce dessin ?'],[33.38,34.95,'Il n’existait pas|il y a 15 minutes.'],
[B(12)+.08,B(13)-.3,'Tu gagnes des minutons,',0,1.0],[B(13)+.08,B(14)-.3,'tu montes de niveau,',0,1.0],[B(14)+.08,B(15)-.3,'tu habilles Minuton,',0,1.05],[B(15)+.08,B(16)-.3,'et ta galerie se remplit.',0,1.15]]
const cap=document.createElement('div');cap.id='cap';st.appendChild(cap)
function drawCap(t){const c=CAP.find(c=>t>=c[0]-.05&&t<c[1]+.08);if(!c){cap.style.display='none';return}cap.style.display='block';const ls=c[2].split('|').map(l=>l.split(' ')),tot=c[2].length,du=c[4]||(c[1]-c[0]-.1);let n=0
 cap.innerHTML='<div>'+ls.map(l=>l.map(w=>{const a=c[0]+du*n/tot;n+=w.length+1;const z=c[0]+du*n/tot;const on=t>=a&&t<z,past=t>=a;return `<span style="color:${on?'#FFCE46':'#fff'};opacity:${past?1:.45};transform:scale(${on?1.06:1})">${w}</span>`}).join('')).join('<br>')+'</div>';cap.style.top=(t>15.6&&t<21?1545:1462)+'px';cap.style.transform=`scale(${mix(.8,1,P(t,c[0]-.05,.16,'back'))})`}

/* flou de mouvement vertical */
st.insertAdjacentHTML('beforeend','<svg width="0" height="0" style="position:absolute"><filter id="mb" x="0" y="-5%" width="100%" height="110%"><feGaussianBlur id="mbb" stdDeviation="0 0"/></filter></svg>')
const BLUR=v=>document.getElementById('mbb').setAttribute('stdDeviation',`0 ${v.toFixed(1)}`)
/* ordre de remplissage des 365 cases : du centre vers les bords, un peu brassé */
const ORD=[...Array(375).keys()].sort((a,b)=>{const d=j=>Math.hypot((j%15-7)*1.0,((j/15|0)-12)*1.0)+rnd(j)*3;return d(a)-d(b)}).slice(0,365)
const INV=y=>y<.5?Math.cbrt(y/4):1-Math.cbrt((1-y)*2)/2
const IM={}
window.ready=(async()=>{await document.fonts.load('900 40px Outfit');await document.fonts.load('700 40px Caveat');const i=new Image();i.src=A+'cartoon.webp';await i.decode();IM.cartoon=i
 const bg=new Set([...st.innerHTML.matchAll(/url\((?:&quot;)?(assets\/[^)&]+)/g)].map(m=>m[1]));await Promise.all([...bg].map(u=>{const q=new Image();q.src=u;return q.decode()}));SC.forEach(s=>s.e.style.display='block');await Promise.all([...document.images].map(i=>i.decode()));window.frame(0);return true})()
window.frame=t=>{for(let i=0;i<SC.length;i++){const s=SC[i],nx=SC[i+1],vis=t>=s.a-(s.lead||0)&&t<(nx?Math.max(s.b,nx.a+(nx.enter?.3:0)):s.b);s.e.style.display=vis?'block':'none';if(!vis)continue
  s.e.style.zIndex=i;s.draw(s.e,Math.min(t,s.b+.3),s);if(s.enter)s.enter(s.e,t,s)}drawCap(t)}
window.FIN=FIN
if(location.hash=='#play'){ready.then(()=>{const a=performance.now();(function L(){frame(((performance.now()-a)/1000)%FIN);requestAnimationFrame(L)})()})}
