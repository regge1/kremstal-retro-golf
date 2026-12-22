/* GC Kremstal Golf – Platz, Gelände und Physik (ohne Grafik, ohne Bedienung).
   Wird vom Spiel (index.html) und später vom Server (Nachrechnen der Ranglisten-Runden) gleich verwendet.
   Braucht vorher bahnen.js und bahnen-edits.js. Kein Zugriff auf document/Canvas. */
/* ---------- Eigene Rechenfunktionen (bitgenau gleich auf jedem Gerät) ----------
   Math.sin/cos/atan2/log/pow können je nach Browser (iPhone/Safari, Chrome, Server) in der letzten Stelle
   abweichen. Damit der Server eine Runde exakt nachrechnen kann, nutzt die Physik nur + − × ÷ und Wurzel
   (überall exakt gleich) und diese daraus gebauten Funktionen (Verfahren wie fdlibm). */
const DM = (()=>{
  const PIO2_1=1.57079632673412561417e+00, PIO2_1T=6.07710050650619224932e-11, INVPIO2=6.36619772367581382433e-01;
  const kSin=x=>{ const z=x*x, r=8.33333333332248946124e-03+z*(-1.98412698298579493134e-04+z*(2.75573137070700676789e-06+z*(-2.50507602534068634195e-08+z*1.58969099521155010221e-10)));
    return x+z*x*(-1.66666666666666324348e-01+z*r); };
  const kCos=x=>{ const z=x*x, r=z*(4.16666666666666019037e-02+z*(-1.38888888888741095749e-03+z*(2.48015872894767294178e-05+z*(-2.75573143513906633035e-07+z*(2.08757232129817482790e-09+z*-1.13596475577881948265e-11)))));
    return 1-(.5*z-z*r); };
  const red=x=>{ const n=Math.floor(x*INVPIO2+.5); return [x-n*PIO2_1-n*PIO2_1T, ((n%4)+4)%4]; };
  const sin=x=>{ const [r,q]=red(x); return q===0?kSin(r):q===1?kCos(r):q===2?-kSin(r):-kCos(r); };
  const cos=x=>{ const [r,q]=red(x); return q===0?kCos(r):q===1?-kSin(r):q===2?-kCos(r):kSin(r); };
  const AH=[4.63647609000806093515e-01,7.85398163397448278999e-01,9.82793723247329054082e-01,1.57079632679489655800e+00];
  const AL=[2.26987774529616870924e-17,3.06161699786838301793e-17,1.39033110312309984516e-17,6.12323399573676603587e-17];
  const AT=[3.33333333333329318027e-01,-1.99999999998764832476e-01,1.42857142725034663711e-01,-1.11111104054623557880e-01,9.09088713343650656196e-02,
    -7.69187620504482999495e-02,6.66107313738753120669e-02,-5.83357013379057348645e-02,4.97687799461593236017e-02,-3.65315727442169155270e-02,1.62858201153657823623e-02];
  const atan=x=>{
    const neg=x<0; let a=neg?-x:x, id=-1;
    if(a>=7.378697629483821e19) return neg?-AH[3]-AL[3]:AH[3]+AL[3];
    if(a>=.4375){
      if(a<1.1875){ if(a<.6875){ id=0; a=(2*a-1)/(2+a); } else { id=1; a=(a-1)/(a+1); } }
      else if(a<2.4375){ id=2; a=(a-1.5)/(1+1.5*a); } else { id=3; a=-1/a; }
    }
    const z=a*a, w=z*z;
    const s1=z*(AT[0]+w*(AT[2]+w*(AT[4]+w*(AT[6]+w*(AT[8]+w*AT[10])))));
    const s2=w*(AT[1]+w*(AT[3]+w*(AT[5]+w*(AT[7]+w*AT[9]))));
    const r = id<0 ? a-a*(s1+s2) : AH[id]-((a*(s1+s2)-AL[id])-a);
    return neg?-r:r;
  };
  const PI=3.14159265358979311600e+00;
  const atan2=(y,x)=>{
    if(x!==x||y!==y) return NaN;
    if(x===0) return y>0?PI/2:y<0?-PI/2:0;
    if(y===0) return x>0?0:PI;
    const z=atan(Math.abs(y/x));
    return x>0 ? (y>0?z:-z) : (y>0?PI-z:z-PI);
  };
  const LN2H=6.93147180369123816490e-01, LN2L=1.90821492927058770002e-10, SQ2=1.4142135623730951;
  const log=x=>{
    if(!(x>0)) return x===0?-Infinity:NaN;
    if(x===Infinity) return x;
    let k=0, m=x;
    while(m>=SQ2){ m*=.5; k++; } while(m<SQ2/2){ m*=2; k--; }       // exakt (Zweierpotenzen)
    const s=(m-1)/(m+1), z=s*s;
    let p=1/25; for(let n=23;n>=1;n-=2) p=1/n+z*p;                  // 2·artanh(s) = log(m)
    return k*LN2H+(k*LN2L+2*s*p);
  };
  const exp=x=>{
    if(x!==x) return NaN; if(x>709) return Infinity; if(x<-745) return 0;
    const k=Math.floor(x/(LN2H+LN2L)+.5), r=(x-k*LN2H)-k*LN2L;
    let t=1; for(let n=22;n>=1;n--) t=1+r*t/n;                      // Taylor-Reihe, |r| ≤ 0,35
    let f=1, b=k<0?.5:2; for(let i=Math.abs(k);i>0;i--) f*=b;      // exakt
    return t*f;
  };
  const pow=(a,b)=>{ if(b===0) return 1; if(a===0) return b>0?0:Infinity; if(a<0) return NaN; return exp(b*log(a)); };
  const hypot=(x,y)=>Math.sqrt(x*x+y*y);
  return {sin, cos, atan2, log, exp, pow, hypot};
})();
/* ---------- Konstanten ---------- */
let WINF=2.5;            // Breite der grünen Genauigkeitszone (Faktor auf CLUBS.win)
const UNIT_M = 1;            // 1 Welt-Einheit (= 1 Grafik-Pixel) = 1 Meter
let G = 40;                  // "Spiel-Schwerkraft": kurze, knackige Flugzeiten (~2 s) wie im Vorbild
let WIND_K = 1.0;            // Windbeschleunigung pro m/s
const DT = 1 / 120;
const MAX_STROKES = 9;
const DEG = Math.PI / 180;
const W = 320;               // Kartenbreite in Einheiten

const T = {FOREST:0, ROUGH:1, FAIRWAY:2, GREEN:3, TEE:4, BUNKER:5, WATER:6, FLOWERS:7, DEEP:8, FRINGE:9, WASTE:10, PATH:11, POT:12};
// mul = Weitenfaktor, dev = Streuung (Grad), fr = Rollreibung, keep = Tempo nach Aufprall, bnc = Sprungfaktor, sk = Faktor für Gefälle,
// zw = Faktor für die Breite der grünen Zone (gute Lage = breiter, schlechte Lage = schmaler)
const LIE = [
  {n:'Wald',        mul:.75, dev:4,   fr:70,  keep:.40, bnc:.5,  sk:0, zw:0.6},
  {n:'Rough',       mul:.88, dev:1.5, fr:50,  keep:.50, bnc:.6,  sk:0, zw:0.75},
  {n:'Fairway',     mul:1,   dev:0,   fr:30,  keep:.90, bnc:1,   sk:5, zw:1.15},
  {n:'Grün',        mul:1,   dev:0,   fr:10,  keep:.80, bnc:1,   sk:.7, zw:1},
  {n:'Abschlag',    mul:1,   dev:0,   fr:30,  keep:.90, bnc:1,   sk:0, zw:1.3},
  {n:'Bunker',      mul:.6,  dev:3,   fr:200, keep:.05, bnc:0,   sk:0, zw:0.7},
  {n:'Wasser',      mul:1,   dev:0,   fr:500, keep:0,   bnc:0,   sk:0, zw:1},
  {n:'Blumenbeet',  mul:.6,  dev:5,   fr:110, keep:.25, bnc:.3,  sk:0, zw:0.6},
  {n:'Tiefes Rough',mul:.6,  dev:4,   fr:90,  keep:.20, bnc:.25, sk:0, zw:0.55},   // nur P-/S-Wedge
  {n:'Vorgrün',     mul:.95, dev:0,   fr:18,  keep:.85, bnc:1,   sk:.7, zw:1.1},
  {n:'Waste-Area',  mul:.6,  dev:3,   fr:200, keep:.05, bnc:0,   sk:0, zw:0.7},   // verhält sich wie ein Bunker
  {n:'Weg',         mul:.95, dev:1,   fr:25,  keep:.70, bnc:.8,  sk:0, zw:1},
  {n:'Tiefer Bunker',mul:.6, dev:4,   fr:200, keep:.05, bnc:0,   sk:0, zw:0.55}    // Topfbunker: Weite wie tiefes Rough, nur P-/S-Wedge
];
// c = Carry in m bei 100 %, a = Abflugwinkel, roll = Ausrollfaktor, dev = max. Fehlwinkel, curve = Hook/Slice, win = Breite grüne Zone
const CLUBS = [
  {n:'Driver',  c:230, a:24, roll:.38, dev:6,   curve:16, win:3.0, tee:true},   // nur vom Abschlag
  {n:'Holz 3',  c:210, a:26, roll:.36, dev:5.5, curve:14, win:2.5},
  {n:'Holz 5',  c:195, a:28, roll:.34, dev:5.3, curve:13, win:2.6},
  {n:'Eisen 2', c:185, a:29, roll:.32, dev:5.2, curve:13, win:2.6},
  {n:'Eisen 3', c:175, a:30, roll:.31, dev:5,   curve:12, win:2.8},
  {n:'Eisen 4', c:165, a:31, roll:.30, dev:4.8, curve:11, win:2.9},
  {n:'Eisen 5', c:155, a:33, roll:.29, dev:4.5, curve:11, win:3.0},
  {n:'Eisen 6', c:145, a:35, roll:.27, dev:4.3, curve:10, win:3.1},
  {n:'Eisen 7', c:135, a:37, roll:.26, dev:4,   curve:10, win:3.3},
  {n:'Eisen 8', c:125, a:40, roll:.24, dev:3.8, curve:9,  win:3.4},
  {n:'Eisen 9', c:115, a:43, roll:.22, dev:3.5, curve:8,  win:3.6},
  {n:'P-Wedge', c:100, a:48, roll:.18, dev:3.2, curve:6,  win:4.6},
  {n:'S-Wedge', c:75,  a:55, roll:.12, dev:3,   curve:5,  win:5.0},
  {n:'Putter',  c:45,  a:0,  roll:1,   dev:2.5, curve:0,  win:5.0, putt:true}
];
const PUTTER = CLUBS.length - 1;

/* ---------- Platz ----------
   COURSE, NINE_NAMES, LAYOUTS, PLAN, PLAN_M, PLAN_X0/Y0 stehen in bahnen.js,
   COURSE_EDITS (Bahn-Anpassungen aus dem Werkzeug) in bahnen-edits.js. */

// Relative Layouts -> Weltkoordinaten (Meter). Radien in den Layouts sind in 2-m-Einheiten angegeben (K=2).
// Grüns werden zusätzlich vergrößert (KG), damit das Verhältnis Grün : Spielfigur dem Vorbild entspricht;
// Hindernisse direkt am Grün rücken entsprechend nach außen.
const K = 2, KG = 2.3, KN = 2.2, KB = 1.35;   // KB = Bunker zusätzlich größer; KG 2.3 ≈ 9 Figurenhöhen bei der weiteren Kamera

const TEX = 3;                 // Texel pro Meter (Grafik-Auflösung)

function resolveHole(i){
  const C=COURSE[i], L=LAYOUTS[C.lay], target=C.len/UNIT_M, WU=240, X0=40;
  const len=S=>{let s=0;for(let k=1;k<L.pts.length;k++) s+=DM.hypot((L.pts[k][0]-L.pts[k-1][0])*WU,(L.pts[k][1]-L.pts[k-1][1])*S); return s;};
  let lo=5, hi=1200;
  for(let k=0;k<50;k++){ const m=(lo+hi)/2; if(len(m)<target) lo=m; else hi=m; }
  const S=(lo+hi)/2, GY=120;
  // lokale Koordinaten (Meter): Abschlag unten, Grün oben
  const X=u=>X0+u*WU, Y=v=>GY+(1-v)*S;
  const gU=L.green, gx=X(gU[0]), gy=Y(gU[1]);
  const nearP=(x,y)=>{ const a=(x-gx)/(K*(gU[2]+9)), b=(y-gy)/(K*(gU[3]+9)); return a*a+b*b<1; };
  const P2=(u,v)=>{ let x=X(u), y=Y(v); if(nearP(x,y)){ x=gx+(x-gx)*KG/K; y=gy+(y-gy)*KG/K; } return [x,y]; };
  const E=(a,f=1)=>(a||[]).map(e=>{ const x=X(e[0]), y=Y(e[1]), n=nearP(x,y), p=P2(e[0],e[1]); return [p[0],p[1],e[2]*(n?KN:K)*f,e[3]*(n?KN:K)*f]; });
  // Lage auf der Karte
  const [ptx,pty,pgx,pgy]=PLAN[i];
  const tx=X(L.pts[0][0]), ty=Y(0);
  const th=DM.atan2(pgy-pty,pgx-ptx)-DM.atan2(gy-ty,gx-tx);
  const place={c:DM.cos(th), s:DM.sin(th), th, tx, ty, wx:(ptx-PLAN_X0)*PLAN_M+WSX, wy:(pty-PLAN_Y0)*PLAN_M+WSY, dir:DM.atan2(pgy-pty,pgx-ptx)};
  return {
    par:C.par, len:C.len, hcp:C.hcp, lay:C.lay, place,
    pts:L.pts.map(p=>[X(p[0]),Y(p[1])]), fw:L.fw*K, rw:(L.rw==null?17:L.rw)*K,
    fs:L.fs==null?null:L.fs,
    green:[gx,gy,gU[2]*KG,gU[3]*KG], pin:[L.pin[0]*KG,L.pin[1]*KG],
    bunkers:E(L.bunkers,KB), pots:E(L.pots,KB), water:E(L.water), waste:E(L.waste), flowers:E(L.flowers),
    deep:E(L.deep), land:E(L.land), roughs:E(L.roughs),
    tee:null,                              // eigener Abschlag (Werkzeug): [x, y, halbe Breite, halbe Tiefe, Drehung °]; null = am Fairway-Start
    creeks:(L.creeks||[]).map(([p,w])=>[p.map(q=>P2(q[0],q[1])),w*K]),
    slopes:(L.slopes||[]).map(s=>{ const x=X(s[0]), y=Y(s[1]), n=nearP(x,y), p=P2(s[0],s[1]); return [p[0],p[1],s[2]*(n?KG:K),s[3],s[4]]; }),
    clusters:(L.clusters||[]).map(c=>{ const p=P2(c[0],c[1]); return [p[0],p[1],c[2]*K,c[3]]; }),
    rows:(L.rows||[]).map(r=>{ const a=P2(r[0],r[1]), b=P2(r[2],r[3]); return [a[0],a[1],b[0],b[1],r[4]*1.4,r[5]]; })
  };
}
/* ---------- Bahn-Anpassungen (Werkzeug „Bahnen prüfen“) ----------
   COURSE_EDITS steht in bahnen-edits.js (aus dem Export des Werkzeugs erzeugt).
   Lokale Änderungen im Browser (kpg_edits) haben Vorrang, bis sie verworfen werden. */
// Grüns wurden mit der weiteren Kamera kleiner (KG 3.4 → 2.3): ältere Bearbeitungen umrechnen –
// Grün und Fahne verkleinern, Bunker/Wasser/tiefes Rough direkt am Grün rücken mit und werden passend kleiner.
function migrateGreens(ED){
  for(const [i,rec] of Object.entries(ED.holes||{})){
    const gk=rec.gk||3.4; if(gk===KG || !rec.green) continue;
    const f=KG/gk, fs=KN/(rec.kn||2.7), [gx,gy,rx,ry]=rec.green;
    for(const k of ['bunkers','water','deep']) for(const e of rec[k]||[]){
      const a=(e[0]-gx)/(rx+18), b=(e[1]-gy)/(ry+18);
      if(a*a+b*b<1){ e[0]=gx+(e[0]-gx)*f; e[1]=gy+(e[1]-gy)*f; e[2]*=fs; e[3]*=fs; }
    }
    rec.green=[gx,gy,rx*f,ry*f]; if(rec.pin) rec.pin=[rec.pin[0]*f,rec.pin[1]*f];
    if(rec.patches) rec._pm={gx,gy,R:Math.max(rx,ry)+6,f};   // Gefälle-Felder (Weltkoordinaten) rücken mit, sobald die Karte steht (fixPatches)
    rec.gk=KG; rec.kn=KN;
  }
  return ED;
}
migrateGreens(COURSE_EDITS);
// Ranglisten-Runde: nur offizielle Bahnen – eigene Bahn-Änderungen im Browser für diese Sitzung ausblenden
const OFFICIAL = (()=>{ try{ return typeof sessionStorage!=='undefined' && sessionStorage.getItem('kpg_official')==='1'; }catch(e){ return false; } })();
let EDITS = (()=>{ try{ const s=!OFFICIAL && typeof localStorage!=='undefined' && localStorage.getItem('kpg_edits'); if(s) return migrateGreens(JSON.parse(s)); }catch(e){} return JSON.parse(JSON.stringify(COURSE_EDITS)); })();
EDITS.holes=EDITS.holes||{}; EDITS.trees=EDITS.trees||{add:[],del:[]}; EDITS.ob=EDITS.ob||{}; EDITS.signs=EDITS.signs||{};
let WSX=0, WSY=0;          // Verschiebung Plan → Welt (wird einmal beim Start bestimmt)
const EDIT_KEYS=['pts','fw','rw','green','pin','bunkers','pots','water','deep','flowers','waste','tee'];
// Abschlag einer Bahn (lokal): [x, y, halbe Breite, halbe Tiefe, Drehung °] – ohne eigene Angabe am Fairway-Start
const teeOf = D => D.tee || [D.pts[0][0], D.pts[0][1], 8.5, 5.5, 0];
const EARR={bunker:'bunkers', pot:'pots', water:'water', deep:'deep', flower:'flowers', waste:'waste'}, ENAME={bunker:'BUNKER', pot:'TIEFER BUNKER', water:'WASSER', deep:'TIEFES ROUGH', flower:'BLUMENBEET', waste:'WASTE AREA'};   // Ellipsen-Elemente im Werkzeug
function applyEdits(D,i){ const E=EDITS.holes[i]; if(!E) return D; for(const k of EDIT_KEYS) if(E[k]!=null) D[k]=JSON.parse(JSON.stringify(E[k])); return D; }
const HOLES = COURSE.map((_,i)=>applyEdits(resolveHole(i),i));
const toWorld=(p,lx,ly)=>{ const dx=lx-p.tx, dy=ly-p.ty; return [p.wx+p.c*dx-p.s*dy, p.wy+p.s*dx+p.c*dy]; };
const toLocal=(p,x,y)=>{ const dx=x-p.wx, dy=y-p.wy; return [p.tx+p.c*dx+p.s*dy, p.ty-p.s*dx+p.c*dy]; };
// Kartengröße: alle Bahnen plus Rand
const WORLD_PAD = 160;
let WORLD_W=0, WORLD_H=0;
(function(){
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const D of HOLES){ for(const p of [...D.pts,[D.green[0],D.green[1]]]){ const [x,y]=toWorld(D.place,p[0],p[1]); x0=Math.min(x0,x); y0=Math.min(y0,y); x1=Math.max(x1,x); y1=Math.max(y1,y); } }
  const sx=WORLD_PAD-x0, sy=WORLD_PAD-y0;
  for(const D of HOLES){ D.place.wx+=sx; D.place.wy+=sy; }
  WSX=sx; WSY=sy;
  WORLD_W=Math.ceil(x1+sx+WORLD_PAD); WORLD_H=Math.ceil(y1+sy+WORLD_PAD);
})();
// Gefälle-Felder auf verkleinerten Grüns nachziehen (siehe migrateGreens)
for(const ED of [COURSE_EDITS, EDITS]) for(const [i,rec] of Object.entries(ED.holes||{})){
  const m=rec._pm; if(!m) continue; delete rec._pm;
  const [cx,cy]=toWorld(HOLES[i].place,m.gx,m.gy);
  for(const p of rec.patches||[]) if(DM.hypot(p.x-cx,p.y-cy)<m.R){ p.x=cx+(p.x-cx)*m.f; p.y=cy+(p.y-cy)*m.f; p.r=Math.max(3,p.r*m.f); }
}


/* ---------- Hilfsfunktionen ---------- */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function hash2(x, y, s){let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(s|0,-1640531535);h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967296;}
function vnoise(x, y, s){
  const xi=Math.floor(x), yi=Math.floor(y), xf=x-xi, yf=y-yi;
  const u=xf*xf*(3-2*xf), v=yf*yf*(3-2*yf);
  const a=hash2(xi,yi,s), b=hash2(xi+1,yi,s), c=hash2(xi,yi+1,s), d=hash2(xi+1,yi+1,s);
  return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;
}

/* ---------- Pfad ---------- */
function makePath(pts){
  const segs=[]; let s=0;
  for(let i=0;i<pts.length-1;i++){
    const [ax,ay]=pts[i], [bx,by]=pts[i+1], len=DM.hypot(bx-ax,by-ay);
    segs.push({ax,ay,bx,by,len,s0:s}); s+=len;
  }
  return {segs,total:s};
}
function pathDist(P, x, y){
  let best=1e9, bs=0;
  for(const g of P.segs){
    const dx=g.bx-g.ax, dy=g.by-g.ay;
    let t=((x-g.ax)*dx+(y-g.ay)*dy)/(g.len*g.len); t=clamp(t,0,1);
    const d=DM.hypot(x-(g.ax+dx*t), y-(g.ay+dy*t));
    if(d<best){best=d; bs=g.s0+t*g.len;}
  }
  return {d:best, s:bs};
}

/* ---------- Bahnen (Laufzeitdaten, werden bei Bedarf erzeugt) ----------
   Jede Bahn wird in ihren lokalen Koordinaten berechnet (Abschlag unten, Grün oben) und dann gedreht
   auf die Karte gelegt. Wo sich Bahnen nahe kommen, gehört ein Punkt zur Bahn mit der nächsten Spiellinie. */
const slopeOk = t => t===T.FAIRWAY||t===T.GREEN||t===T.FRINGE;
const COURSE_R = 150;                 // weiter als so viele Meter von jeder Spiellinie = außerhalb des Platzes
const RT = [];
// Nur Geometrie für die Zuordnung (schnell, ohne Gelände)
function geoOf(D,i){
  const P=makePath(D.pts), p=D.place, g=D.green;
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const q of [...D.pts,[g[0],g[1]]]){ const [x,y]=toWorld(p,q[0],q[1]); x0=Math.min(x0,x); y0=Math.min(y0,y); x1=Math.max(x1,x); y1=Math.max(y1,y); }
  const gr=Math.max(g[2],g[3]);
  // Reichweite: weiter weg von der Spiellinie gibt es bei dieser Bahn nur Wald (spart Rechenzeit)
  let reach=D.fw+D.rw+22;
  for(const e of [...D.bunkers,...D.pots,...D.water,...D.waste,...D.flowers,...D.deep,...D.land,...D.roughs]) reach=Math.max(reach, pathDist(P,e[0],e[1]).d+Math.max(e[2],e[3])*1.5+4);
  for(const [pts,w] of D.creeks) for(const q of pts) reach=Math.max(reach, pathDist(P,q[0],q[1]).d+w*2+4);
  const TD=teeOf(D), tr=Math.max(TD[2],TD[3]), tw=toWorld(p,TD[0],TD[1]);
  reach=Math.max(reach, pathDist(P,TD[0],TD[1]).d+tr+30);
  x0=Math.min(x0,tw[0]); y0=Math.min(y0,tw[1]); x1=Math.max(x1,tw[0]); y1=Math.max(y1,tw[1]);
  return {i, P, p, g, gr, reach, tl:[TD[0],TD[1]], tw, tr, x0:x0-COURSE_R, y0:y0-COURSE_R, x1:x1+COURSE_R, y1:y1+COURSE_R};
}
const GEO = HOLES.map(geoOf);
function holeDist(G,x,y){
  const [lx,ly]=toLocal(G.p,x,y);
  const d=pathDist(G.P,lx,ly).d, dg=DM.hypot(lx-G.g[0],ly-G.g[1])-G.gr, dt=DM.hypot(lx-G.tl[0],ly-G.tl[1])-G.tr;
  return Math.min(d,Math.max(0,dg),Math.max(0,dt));
}
// Zu welcher Bahn gehört ein Punkt? -> {G, d} oder null
function ownerAt(x,y){
  let best=null, bd=1e9;
  for(const G of GEO){
    if(x<G.x0||x>G.x1||y<G.y0||y>G.y1) continue;
    const d=holeDist(G,x,y);
    if(d<bd){ bd=d; best=G; }
  }
  return best && bd<COURSE_R ? {G:best, d:bd} : null;
}
function holeRT(i){
  if(RT[i]) return RT[i];
  const D=HOLES[i], seed=i*7919+13, PL=D.place;
  const P=makePath(D.pts);
  const TD=teeOf(D), teeL={x:TD[0], y:TD[1]}, teeHW=TD[2], teeHD=TD[3], teeC=DM.cos(TD[4]*DEG), teeS=DM.sin(TD[4]*DEG);
  const g=D.green;
  const cupL={x:g[0]+D.pin[0]+.25, y:g[1]+D.pin[1]+.25};
  const inE=(x,y,e,amp,s)=>{
    const a=(x-e[0])/e[2], b=(y-e[1])/e[3], q=a*a+b*b;
    if(q>1+amp) return false;
    return q < 1+(vnoise(x*.1,y*.1,s)-.5)*amp;
  };
  const fwStart = D.fs!=null ? D.fs*P.total : (D.par===3 ? P.total-56 : 72);
  const creeks=D.creeks.map(([pts,w])=>[makePath(pts),w]);
  const fringeE=[g[0],g[1],g[2]+4,g[3]+4];
  // Grundgelände ohne Sand (lokale Koordinaten)
  const base=(cx,cy)=>{
    const p=pathDist(P,cx,cy);
    const nz=vnoise(cx*.03,cy*.03,seed);
    let t=T.FOREST;
    const gd=DM.hypot((cx-g[0])/(g[2]+28),(cy-g[1])/(g[3]+28));
    if(p.d < D.fw+D.rw+nz*18 || gd<1 || DM.hypot(cx-teeL.x,cy-teeL.y)<Math.max(teeHW,teeHD)+17.5) t=T.ROUGH;
    if(D.fw>0 && p.d < D.fw+(nz-.5)*10 && p.s>fwStart) t=T.FAIRWAY;
    for(const e of D.deep) if(inE(cx,cy,e,.5,seed+1)) t=T.DEEP;
    for(const e of D.flowers) if(inE(cx,cy,e,.25,seed+2)) t=T.FLOWERS;
    // Abschlag: Rechteck (Breite quer zur Spielrichtung), im Werkzeug drehbar
    { const ax=cx-teeL.x, ay=cy-teeL.y; if(Math.abs(ax*teeC+ay*teeS)<teeHW && Math.abs(-ax*teeS+ay*teeC)<teeHD) t=T.TEE; }
    const gt = inE(cx,cy,g,.3,seed+3) ? T.GREEN : inE(cx,cy,fringeE,.3,seed+3) ? T.FRINGE : -1;
    if(gt>=0) t=gt;
    for(const e of D.roughs) if(inE(cx,cy,e,.3,seed+7)) t=T.ROUGH;
    for(const e of D.water) if(inE(cx,cy,e,.35,seed+5)) t=T.WATER;
    for(const [cp,w] of creeks){ const d=pathDist(cp,cx,cy).d; if(d<w*1.2 && d < w*(.8+vnoise(cx*.15,cy*.15,seed+8)*.4)) t=T.WATER; }
    if(D.land.length){
      for(const e of D.land) if(inE(cx,cy,e,.25,seed+9)) t=T.ROUGH;
      if(gt>=0) t=gt;
    }
    return t;
  };
  // Bunker & Waste-Areas liegen entweder ganz im Fairway oder ganz im Rough – nie auf der Kante.
  const stamps=[];
  const addStamp=(e,sand,s)=>{
    const big=[e[0],e[1],e[2]+3,e[3]+3]; let fw=0, other=0;
    for(let y=e[1]-big[3]-1;y<=e[1]+big[3]+1;y+=.5) for(let x=e[0]-big[2]-1;x<=e[0]+big[2]+1;x+=.5){
      if(!inE(x,y,big,.4,s)) continue;
      const t=base(x,y);
      if(t===T.FAIRWAY) fw++; else if(t===T.ROUGH||t===T.DEEP||t===T.FOREST||t===T.FLOWERS) other++;
    }
    stamps.push({e,big,sand,s,inFw:fw>other,rx:big[2]*1.25+1,ry:big[3]*1.25+1});
  };
  for(const e of D.waste) addStamp(e,T.WASTE,seed+6);
  for(const e of D.bunkers) addStamp(e,T.BUNKER,seed+4);
  for(const e of D.pots) addStamp(e,T.POT,seed+10);
  const classifyL=(cx,cy)=>{
    let t=base(cx,cy);
    if(t===T.WATER||t===T.GREEN||t===T.TEE) return t;
    let core=-1;
    for(const st of stamps){
      const e=st.e;
      if(Math.abs(cx-e[0])>st.rx || Math.abs(cy-e[1])>st.ry) continue;
      if(!inE(cx,cy,st.big,.4,st.s)) continue;
      if(inE(cx,cy,e,.4,st.s)){ core=st.sand; continue; }
      if(t===T.FRINGE) continue;
      if(st.inFw && (t===T.ROUGH||t===T.DEEP)) t=T.FAIRWAY;
      else if(!st.inFw && t===T.FAIRWAY) t=T.ROUGH;
    }
    return core>=0 ? core : t;
  };
  const W=(x,y)=>{ const [a,b]=toWorld(PL,x,y); return {x:a,y:b}; };
  const tee=W(teeL.x,teeL.y), cup=W(cupL.x,cupL.y), gw=W(g[0],g[1]);
  // Gefälle-Felder (Welt): Gefälle wirkt nur dort, wo Pfeile sind. Richtung auf 8 Richtungen gerastert,
  // damit die Pfeile scharf gezeichnet werden. str: kleine Pfeile = starkes, große = schwaches Gefälle.
  const patches=[];
  { const prnd=mulberry32(i*7919+555), gr=Math.max(g[2],g[3]);
    const addP=(lx,ly,r,deg,str)=>{
      const q=Math.round((deg*DEG+PL.th)/(Math.PI/4)), dx=Math.round(DM.cos(q*Math.PI/4)), dy=Math.round(DM.sin(q*Math.PI/4));
      const n=DM.hypot(dx,dy), p=W(lx,ly);
      patches.push({x:p.x, y:p.y, r, dx, dy, ux:dx/n, uy:dy/n, str, deg:((q%8)+8)%8*45});
    };
    for(const [zx,zy,zr,deg,str] of D.slopes){
      const onGreen=DM.hypot(zx-g[0],zy-g[1])<gr;
      addP(zx,zy, onGreen?zr*.5:zr, deg, str);
    }
    // Gefälle rund um die Fahne – bei etwa jedem zweiten Loch
    if(prnd()<.55) addP(cupL.x, cupL.y, 6+prnd()*3, prnd()*360, prnd()<.5?.8:1.2);
    // zusätzliche Hangstücke auf dem Grün (verschieden stark)
    for(let k=0;k<3;k++){
      // Stelle suchen, die sich nicht mit anderen Feldern überschneidet
      for(let tries=0;tries<14;tries++){
        const a=prnd()*6.283, f=.25+prnd()*.5, r=6+prnd()*6, [wx,wy]=toWorld(PL,g[0]+DM.cos(a)*g[2]*f, g[1]+DM.sin(a)*g[3]*f);
        if(patches.some(P=>DM.hypot(P.x-wx,P.y-wy)<P.r+r+1)) continue;
        addP(g[0]+DM.cos(a)*g[2]*f, g[1]+DM.sin(a)*g[3]*f, r, prnd()*360, [.65,.95,1.35][k]); break;
      }
    }
  }
  // Im Werkzeug bearbeitete Gefälle-Felder ersetzen die automatisch erzeugten
  { const EP=EDITS.holes[i] && EDITS.holes[i].patches;
    if(EP){ patches.length=0; for(const p of EP){ const q=Math.round(p.deg/45), dx=Math.round(DM.cos(q*Math.PI/4)), dy=Math.round(DM.sin(q*Math.PI/4)), n=DM.hypot(dx,dy);
      patches.push({x:p.x, y:p.y, r:p.r, dx, dy, ux:dx/n, uy:dy/n, str:p.str, deg:((q%8)+8)%8*45}); } } }
  const slopeAt=(x,y)=>{
    const t=tAtWorld(x,y); if(!slopeOk(t)) return [0,0];
    const o=pickAt(x,y); if(!o || o.h.idx!==i) return o ? o.h.slopeAt(x,y) : [0,0];
    let sx=0, sy=0; const sk=LIE[t].sk;
    // bei Überschneidung zählt nur das Feld, in dessen Mitte man am ehesten ist (wie bei den Pfeilen)
    let best=null, bq=1;
    for(const P of patches){ const q=DM.hypot(x-P.x,y-P.y)/P.r; if(q<bq){ bq=q; best=P; } }
    if(best){ sx=best.ux*best.str*sk; sy=best.uy*best.str*sk; }
    return [sx,sy];
  };
  // Abschlagmarkierungen quer zur Spielrichtung
  const teeMark=u=>{ const v=-Math.min(2,teeHD*.4), p=W(teeL.x+u*teeC-v*teeS, teeL.y+u*teeS+v*teeC); return [p.x,p.y]; };
  const teeMarks=[teeMark(-(teeHW-1)), teeMark(teeHW-1)];
  // Zierbäume aus dem Layout (Baumreihen, Gruppen) in Weltkoordinaten
  const feat=[];
  { const rnd=mulberry32(i*7919+99);
    for(const [x1,y1,x2,y2,step,kind] of D.rows){
      const n=Math.max(1,Math.round(DM.hypot(x2-x1,y2-y1)/step));
      for(let k=0;k<=n;k++){ const p=W(x1+(x2-x1)*k/n+(rnd()-.5)*2, y1+(y2-y1)*k/n+(rnd()-.5)*2); feat.push([p.x,p.y,10+Math.floor(rnd()*4),kind,rnd()]); }
    }
    for(const [cx,cy,Rr,kind] of D.clusters){
      if(Rr<3){ const p=W(cx,cy); feat.push([p.x,p.y,12,kind,rnd()]); continue; }
      for(let yy=cy-Rr;yy<=cy+Rr;yy+=6) for(let xx=cx-Rr;xx<=cx+Rr;xx+=6){
        const x=xx+rnd()*2, y=yy+rnd()*2;
        if(DM.hypot(x-cx,y-cy)<=Rr){ const p=W(x,y); feat.push([p.x,p.y,10+Math.floor(rnd()*4),kind,rnd()]); }
      }
    }
  }
  RT[i]={idx:i, D, place:PL, par:D.par, length:D.len, hcp:D.hcp, tee, cup, green:[gw.x,gw.y,g[2],g[3]], path:P,
         classifyL, slopeAt, patches, teeMarks, feat, tAt:tAtWorld};
  return RT[i];
}
// Gelände an einem Punkt: alle Bahnen in Reichweite werden gefragt, das „wichtigere“ Gelände gewinnt
// (Grün > Vorgrün > Wasser > Sand > Abschlag > Fairway > …), bei Gleichstand die nähere Bahn.
// So werden Grüns, Teiche und Bunker an Bahngrenzen nicht abgeschnitten (z. B. Doppelgrün 4/6).
const PRIO=[]; PRIO[T.FOREST]=0; PRIO[T.ROUGH]=2; PRIO[T.PATH]=2; PRIO[T.DEEP]=3; PRIO[T.FLOWERS]=3; PRIO[T.FAIRWAY]=4;
PRIO[T.TEE]=10; PRIO[T.BUNKER]=6; PRIO[T.POT]=6; PRIO[T.WASTE]=6; PRIO[T.WATER]=7; PRIO[T.FRINGE]=8; PRIO[T.GREEN]=9;
function pickAt(x,y){
  // rund um jeden Abschlag gilt nur die eigene Bahn (kein fremder Teich/Bunker auf dem Abschlag)
  for(const G of GEO){ const [tx,ty]=G.tw, r=G.tr+5.5; if(Math.abs(x-tx)<r && Math.abs(y-ty)<r && DM.hypot(x-tx,y-ty)<r){ const h=holeRT(G.i), [lx,ly]=toLocal(G.p,x,y); return {h, t:h.classifyL(lx,ly)}; } }
  let bh=null, bt=T.FOREST, bp=-1, bd=1e9;
  for(const G of GEO){
    if(x<G.x0||x>G.x1||y<G.y0||y>G.y1) continue;
    const d=holeDist(G,x,y); if(d>=COURSE_R) continue;
    if(d>G.reach){ if(bp<0 || (bp===0 && d<bd)){ bh=holeRT(G.i); bt=T.FOREST; bp=0; bd=d; } continue; }
    const h=holeRT(G.i), [lx,ly]=toLocal(h.place,x,y), t=h.classifyL(lx,ly), p=PRIO[t];
    if(p>bp || (p===bp && d<bd)){ bh=h; bt=t; bp=p; bd=d; }
  }
  return bh ? {h:bh, t:bt} : null;
}
function worldType(x,y){
  if(x<0||y<0||x>=WORLD_W||y>=WORLD_H) return T.FOREST;
  const o=pickAt(x,y); return o ? o.t : T.FOREST;
}
function tAtWorld(x,y){ return worldType((Math.floor(x*TEX)+.5)/TEX, (Math.floor(y*TEX)+.5)/TEX); }
function courseOut(x,y){ return x<2||y<2||x>WORLD_W-2||y>WORLD_H-2 || !ownerAt(x,y); }

/* ---------- Bäume ----------
   Wald: Bäume auf einem 7-m-Raster (zufällig versetzt), überall wo Wald ist. Dazu die Zierbäume der Layouts.
   r = Kronenradius in Texeln. cx/cy/cr = Kollision in Metern, h = Höhe in Metern.
   Bäume werden in 64-m-Blöcken berechnet und zwischengespeichert. */
const TCH=64, treeChunks=new Map();
function nearTee(x,y){ for(const G of GEO) if(DM.hypot(x-G.tw[0],y-G.tw[1])<G.tr+11.5) return true; return false; }
// Baumarten: Laubbaum, Tanne, Pappel, Busch (+ Obstbaum für die Apfelbaumreihen der Layouts), je in mehreren Größen
const TREE_TYPES=['laub','tanne','pappel','busch','obst'];
// Darstellung wie im Vorbild: Bäume ≈ 4 Figurenhöhen hoch, Krone ≈ 2 Figurenhöhen breit (nur Grafik, Kollision unverändert)
// Pappel bleibt in der bisherigen Größe (kein TREE_S, kurzer Stamm)
const TREE_S=1.5, TRUNK=8, LAUB_SY=1.6, PAP_X=.77, PAP_Y=1.5, PAP_TRUNK=5;
function makeTree(x,y,r,kind,pr){
  const blocked=t=>t===T.WATER||t===T.BUNKER||t===T.POT||t===T.GREEN||t===T.FRINGE||t===T.TEE;
  if(nearTee(x,y)) return null;
  if(blocked(tAtWorld(x,y))||blocked(tAtWorld(x,y-(r+1)/TEX))) return null;
  const ty = TREE_TYPES.includes(kind) ? kind : kind==='a' ? 'obst' : kind==='c' ? 'tanne' : pr<.42 ? 'laub' : pr<.68 ? 'tanne' : pr<.84 ? 'pappel' : 'busch';
  if(ty==='busch') r=Math.max(5,Math.round(r*.6));
  const pal = ty==='obst' ? 5 : ty==='tanne' ? 2 : ty==='pappel' ? 1 : ty==='busch' ? 3 : (pr<.2 ? 1 : 0);
  const bx=Math.round(x*TEX), by=Math.round(y*TEX), rm=r/TEX;
  const cr = ty==='pappel' ? rm*.63 : ty==='tanne' ? rm*.6 : ty==='busch' ? rm*.85 : rm*.75;
  // Höhen „spielfreundlich“: Busch 1,5 m, Obst 7–9, Laub 9–12, Tanne 11–14, Pappel 13–16 m (je nach Größe)
  const sz = clamp((r-10)/5,0,1);
  const h  = ty==='busch' ? 1.5 : ty==='obst' ? 7+sz*2 : ty==='laub' ? 9+sz*3 : ty==='tanne' ? 11+sz*3 : 13+sz*3;
  if(ty!=='pappel') r=Math.round(r*TREE_S);
  return {bx, by, r, pal, ty, con:ty==='tanne', cx:bx/TEX, cy:by/TEX-.25, cr:Math.max(ty==='busch'?.8:1.2,cr), h};
}
// Raster der entfernten Bäume (schnelle Suche); wird neu aufgebaut, wenn sich die Liste ändert
let _delG=null, _delN=-1;
function delGrid(){
  const D=EDITS.trees.del; if(_delG && _delN===D.length) return _delG;
  _delG=new Map(); _delN=D.length;
  for(const p of D){ const cx=Math.floor(p[0]/8), cy=Math.floor(p[1]/8);
    for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++){ const k=(cx+dx)+","+(cy+dy); let L=_delG.get(k); if(!L) _delG.set(k,L=[]); L.push(p); } }
  return _delG;
}
function chunkTrees(cx,cy){
  const k=cx+','+cy; let a=treeChunks.get(k); if(a) return a;
  a=[];
  const X0=cx*TCH, Y0=cy*TCH;
  for(let gy=Math.ceil(Y0/6)*6; gy<Y0+TCH; gy+=6) for(let gx=Math.ceil(X0/6)*6; gx<X0+TCH; gx+=6){
    const h1=hash2(gx,gy,401), h2=hash2(gx,gy,402), h3=hash2(gx,gy,403);
    const x=gx+h1*4, y=gy+h2*4, r=10+Math.floor(h3*6);
    if(x>=X0+TCH||y>=Y0+TCH) continue;
    const tb=worldType(x,y);
    if(tb===T.FOREST){ if(worldType(x,y-(r+1)/TEX)!==T.FOREST) continue; }
    else if(tb===T.ROUGH||tb===T.DEEP){
      // Umgebung wie im Vorbild: Baumgruppen und Einzelbäume im Rough – nicht zu nah am Fairway
      const o=pickAt(x,y); if(!o) continue;
      const [lx,ly]=toLocal(o.h.place,x,y), dd=pathDist(o.h.path,lx,ly).d-o.h.D.fw;
      if(dd<4 || DM.hypot(x-o.h.cup.x,y-o.h.cup.y)<o.h.green[2]+7) continue;   // wie im Vorbild: Bäume dicht an Fairway und Grün
      const grp=vnoise(x*.035,y*.035,77), chance = grp>.45 ? .85 : grp>.35 ? .45 : .12;
      if(hash2(gx,gy,405)>chance) continue;
    } else continue;
    const t=makeTree(x,y,r,undefined,hash2(gx,gy,404)); if(t) a.push(t);
  }
  for(const G of GEO){
    if(X0+TCH<G.x0||X0>G.x1||Y0+TCH<G.y0||Y0>G.y1) continue;
    for(const [x,y,r,kind,pr] of holeRT(G.i).feat){
      if(x<X0||x>=X0+TCH||y<Y0||y>=Y0+TCH) continue;
      const o=pickAt(x,y); if(!o || o.h.idx!==G.i) continue;
      const t=makeTree(x,y,r,kind,pr); if(t) a.push(t);
    }
  }
  // im Werkzeug gesetzte bzw. entfernte Bäume
  const TE=EDITS.trees;
  if(TE.del.length){ const G=delGrid(); a=a.filter(t=>{ const L=G.get(Math.floor(t.cx/8)+","+Math.floor((t.cy+.25)/8)); return !(L && L.some(([x,y])=>Math.abs(t.cx-x)<1.5&&Math.abs(t.cy+.25-y)<1.5)); }); }
  for(const [x,y,ty,r] of TE.add) if(x>=X0&&x<X0+TCH&&y>=Y0&&y<Y0+TCH){ const t=makeTree(x,y,r,ty,.5); if(t){ t.custom=true; a.push(t); } }
  a.sort((p,q)=>p.by-q.by||p.bx-q.bx);
  treeChunks.set(k,a);
  if(treeChunks.size>900){ const it=treeChunks.keys(); for(let n=0;n<200;n++) treeChunks.delete(it.next().value); }
  return a;
}
// Bäume mit Stamm-Fußpunkt im Texel-Rechteck
function treesIn(x0, y0, x1, y1, out){
  const c0=Math.floor(x0/TEX/TCH), c1=Math.floor(x1/TEX/TCH), r0=Math.floor(y0/TEX/TCH), r1=Math.floor(y1/TEX/TCH);
  for(let cy=r0;cy<=r1;cy++) for(let cx=c0;cx<=c1;cx++){
    if(cx<0||cy<0) continue;
    for(const t of chunkTrees(cx,cy)) if(t.bx>=x0&&t.bx<=x1&&t.by>=y0&&t.by<=y1) out.push(t);
  }
  return out;
}


/* ---------- Spielzustand (gemeinsam für Spiel und Nachrechnen) ---------- */
let hole=null, holeIdx=0, strokes=0, clubIdx=0, aimAngle=-Math.PI/2, power=0, flightT=0;
let wind={a:0,s:0,x:0,y:0};
const ball={x:0,y:0,z:0,vx:0,vy:0,vz:0,sx:0,sy:0,roll:.3,bounces:0,inHole:false,lipT:0,putt:false};
let lastPos={x:0,y:0};
const OVER=115;          // Schwunganzeige: Überziehen bis 115 %
// Zufall mit Startwert: jedes Loch bekommt aus dem Runden-Startwert einen eigenen – Wind, Streuung und Abpraller
// sind damit aus den Eingaben genau nachrechenbar (Ranglisten-Runden: Startwert vom Server).
let rng=mulberry32(1);
const holeSeed=(seed,i)=>(Math.imul((seed>>>0)^0x5bd1e995, 0x27d4eb2d) + Math.imul(i+1, 0x9e3779b1))>>>0;
function seedRng(s){ rng=mulberry32(s|0); }
// Hinweise der Physik ans Spiel (z. B. „Fahnenstange!“): im Spiel = toast, beim Nachrechnen = nichts
let physMsg=()=>{};
function newWind(){
  wind.a=rng()*Math.PI*2; wind.s=Math.round(DM.pow(rng(),1.2)*90)/10; applyWind();
}
function applyWind(){ wind.x=DM.cos(wind.a)*wind.s; wind.y=DM.sin(wind.a)*wind.s; }
// Wind dreht vor jedem weiteren Schlag etwas (nicht vor dem ersten Schlag eines Lochs)
function nextShotWind(){ wind.s=clamp(Math.round((wind.s+(rng()-.5)*.8)*10)/10,0,10); wind.a+=(rng()-.5)*.3; applyWind(); }
// Loch beginnen: Ball auf den Abschlag, eigener Zufall, Wind
function startHole(i, seed){
  holeIdx=i; hole=holeRT(i); strokes=0; seedRng(holeSeed(seed,i));
  ball.x=hole.tee.x+.25; ball.y=hole.tee.y; ball.z=0; ball.vx=ball.vy=ball.vz=0; ball.inHole=false; ball.putt=false;
  lastPos={x:ball.x,y:ball.y};
  newWind();
}
// Erlaubte Schläger je Lage: Driver nur vom Abschlag, Holz 3/5 nur von Abschlag oder Fairway,
// tiefes Rough / tiefer Bunker nur P- oder S-Wedge; Putter nur auf Fairway, Vorgrün oder Grün
function minClub(){ if(!hole) return 0; const t=hole.tAt(ball.x,ball.y); return t===T.TEE ? 0 : t===T.FAIRWAY ? 1 : t===T.DEEP||t===T.POT ? PUTTER-2 : 3; }
function maxClub(){ if(!hole) return PUTTER; const t=hole.tAt(ball.x,ball.y); return t===T.FAIRWAY||t===T.GREEN||t===T.FRINGE ? PUTTER : PUTTER-1; }

/* ---------- Schlag ---------- */
// Abflugwinkel (Bogenmaß): Eisen 2–9 fliegen um den Testmodus-Faktor „Eisen: Flughöhe“ steiler (max. 72°)
// Wedges: Grundwinkel × „Wedges: Flughöhe“, dazu je kürzer der Schlag desto steiler – bis „Wedges: Extra-Höhe“ Grad bei 0 % (max. 75°)
const BOUNCE1 = .62;          // Anteil des Tempos beim ersten Aufsprung (zusätzlich zu c.roll × Ausrollen)
const WEDGE_MAX = 75;        // steilster Abflugwinkel für Wedges (Grad)
const launchA = (k, pw=100) => { const c=CLUBS[k], wedge=c.n.endsWith('Wedge');
  let a=c.a*(c.n.startsWith('Eisen')?TUNE.ironH : wedge?TUNE.wedgeH : TUNE.woodH);
  if(wedge) a+=TUNE.wedgeLob*(1-clamp(pw,0,100)/100);
  return Math.min(wedge?WEDGE_MAX:72, a)*DEG; };
// Normale Gesamtweite bei 100 % (Flug + Aufsprung + Ausrollen auf ebenem Fairway, ohne Wind) – wie stepBall,
// nur ohne Spielzustand. Für den dunklen Punkt am Ende der Ziellinie; Überziehen schätzt der Spieler selbst.
// Überziehen (>100 %) bringt etwas mehr Weite, macht die grüne Zone aber schmaler und den Schlag unruhiger
const effPower = p => p<=100 ? p : 100+(p-100)*TUNE.over;
const overF = p => p>100 ? (p-100)/(OVER-100) : 0;
// Breite der grünen Zone: Schläger (win: Wedges breit, Hölzer schmal) × Lage (zw: Abschlag/Fairway breiter, Rough/Bunker schmaler).
// Hölzer (Driver, Holz 3/5) abseits von Fairway/Abschlag: nur minimale grüne Zone. Überziehen macht sie schmaler.
function zoneWin(pw){
  const c=CLUBS[clubIdx], t=hole?hole.tAt(ball.x,ball.y):T.TEE;
  const wood = clubIdx<=2 && t!==T.FAIRWAY && t!==T.TEE;
  return c.win*WINF*(c.putt?1:LIE[t].zw)*(wood?.2:1)*(1-.5*overF(pw));
}
// Putten: Weite aus der Stärke (bei wenig Kraft feiner dosierbar) und nötiges Anfangstempo auf dem Grün
const puttLen = p => CLUBS[PUTTER].c*DM.pow(clamp(effPower(p),0,130)/100, TUNE.putExp);
function puttV0(D){
  const a=TUNE.gA, k=TUNE.gK, X=v=>v/k-(a/(k*k))*DM.log(1+v*k/a);
  let lo=0, hi=80; for(let n=0;n<40;n++){ const m=(lo+hi)/2; if(X(m)<D) lo=m; else hi=m; }
  return (lo+hi)/2;
}
// Schlag (Physik-Teil): Treffer v → Fehler e, Richtung mit Streuung, Abflug. Rückgabe {e, ov} für die Hinweise im Spiel.
function launch(v){
  const c=CLUBS[clubIdx], t=hole.tAt(ball.x,ball.y), lie=LIE[t];
  const win=zoneWin(power), ov=overF(power);
  let e = (Math.abs(v) <= win/2) ? 0 : clamp(v/(c.putt?25:12),-1.4,1.4);
  strokes++;
  lastPos={x:ball.x,y:ball.y};
  const ang = aimAngle - e*c.dev*DEG + (rng()*2-1)*lie.dev*DEG*(c.putt?0:1) + (rng()*2-1)*ov*3*DEG;
  ball.wood = clubIdx<=2;
  ball.bounces=0; ball.lipT=0; ball.putt=!!c.putt; ball.puttG=!!c.putt && t===T.GREEN; ball.inHole=false;   // puttG: vom Grün geputtet → Fahne draußen
  const pw=effPower(power);
  if(c.putt){
    const v0=puttV0(puttLen(power));
    ball.vx=DM.cos(ang)*v0; ball.vy=DM.sin(ang)*v0; ball.vz=0; ball.z=0; ball.sx=ball.sy=0;
  } else {
    const Dd=Math.max(1, c.c*pw/100*lie.mul), th=launchA(clubIdx, pw);
    const v0=Math.sqrt(Dd*G/DM.sin(2*th)), vh=v0*DM.cos(th);
    ball.vx=DM.cos(ang)*vh; ball.vy=DM.sin(ang)*vh; ball.vz=v0*DM.sin(th); ball.z=.01;
    const lx=DM.sin(ang), ly=-DM.cos(ang);
    ball.sx=lx*e*c.curve*TUNE.curve; ball.sy=ly*e*c.curve*TUNE.curve; ball.roll=c.roll*TUNE.roll;
  }
  flightT=0; ball.trail=[ball.x,ball.y];          // Weg des Balls am Boden (für den Grenzpunkt beim Wasser)
  return {e, ov};
}

/* ---------- Regeln: freie Stellen, Drops, Aus ---------- */
const nearTrees=(x,y,rad)=>treesIn(Math.floor((x-rad)*TEX), Math.floor((y-rad)*TEX), Math.ceil((x+rad)*TEX), Math.ceil((y+rad)*TEX), []);
// Freie Stelle: nicht im Wasser, nicht unter einer Baumkrone, innerhalb der Bahn
function freeSpot(x,y,pad){
  if(courseOut(x,y)) return false;
  if(hole.tAt(x,y)===T.WATER) return false;
  for(const tr of nearTrees(x,y,8)) if(DM.hypot(x-tr.cx,y-tr.cy)<tr.cr+pad) return false;
  return true;
}
/* ---------- Hindernisse: Baum, Wald, Wasser ----------
   Baum/Wald: Wahl zwischen „Droppen (+1)“ und „vom Lie spielen“ (Ball bleibt, wo er liegt – evtl. direkt vor Bäumen).
   Wasser: keine Wahl – +1 und direkt weiterspielen vor dem Wasser: vom Grenzpunkt auf der Fahnenlinie zurück (waterSpot).
   Droppen: erster Drop Richtung Fairway (ab DROP_STEP Meter, bis zur ersten freien Stelle), danach auf der Linie
   Fahne → Bezugspunkt schrittweise zurück, so weit man will (bis zum Abschlag). */
const DROP_STEP = 5;   // Abstand der Drop-Stellen (Meter) – auch für den ersten Schritt Richtung Fairway
const dropOk=(x,y)=>{ const t=hole.tAt(x,y); return t!==T.FOREST && t!==T.WATER && freeSpot(x,y,1) && !isOB(x,y); };
// Erster Drop: von der Bezugsstelle Richtung nächstes Fairway – DROP_STEP Meter, sonst weiter bis zur ersten freien Stelle.
function fairwayDrop(ref){
  const t0=hole.tAt(ref[0],ref[1]);
  if(t0===T.FAIRWAY||t0===T.GREEN||t0===T.FRINGE) return null;
  let F=null;
  for(let r=2; r<=150 && !F; r+=2){
    let bd=1e9;
    for(let k=0;k<48;k++){ const a=k*Math.PI/24, x=ref[0]+DM.cos(a)*r, y=ref[1]+DM.sin(a)*r;
      if(hole.tAt(x,y)!==T.FAIRWAY || courseOut(x,y) || isOB(x,y)) continue;
      const d=DM.hypot(hole.cup.x-x,hole.cup.y-y); if(d<bd){ bd=d; F=[x,y,r]; } }
  }
  if(!F) return null;
  const ux=(F[0]-ref[0])/F[2], uy=(F[1]-ref[1])/F[2];
  for(let d=Math.min(DROP_STEP,F[2]); d<=F[2]+3; d+=1){
    const x=ref[0]+ux*d, y=ref[1]+uy*d;
    if(dropOk(x,y)) return [x,y];
  }
  return null;
}
function dropCands(ref){
  const cx=hole.cup.x, cy=hole.cup.y, dx=ref[0]-cx, dy=ref[1]-cy, L=DM.hypot(dx,dy)||1, ux=dx/L, uy=dy/L;
  const maxD=Math.max(0, DM.hypot(hole.tee.x-cx,hole.tee.y-cy)+25-L);
  const fw=fairwayDrop(ref), out=fw?[fw]:[];
  for(let d=0; d<=maxD && out.length<60; d+=1){
    const x=ref[0]+ux*d, y=ref[1]+uy*d;
    if(!dropOk(x,y)) continue;
    const pv=out[out.length-1];
    if(fw && DM.hypot(x-fw[0],y-fw[1])<3) continue;      // nicht doppelt neben dem Fairway-Drop
    if(!pv || pv===fw || DM.hypot(x-pv[0],y-pv[1])>=DROP_STEP) out.push([x,y]);
  }
  out.push([hole.tee.x+.25, hole.tee.y]);
  return out;
}
// Ball im Wasser – nach den Golfregeln (17.1d): Bezugspunkt ist die Stelle, an der der Ball zuletzt die Wassergrenze überquert
// hat (waterEntry), nicht die Eintauchstelle. Von dort auf der Linie Fahne → Grenzpunkt nach hinten bis zur ersten bespielbaren
// Stelle (höchstens 4 m ≈ 2 Schlägerlängen daneben): frontales Wasser bleibt so immer vor dem Spieler, es wird nie umgangen.
// Bespielbar: Gras, 1 m vom Ufer, 2,5 m von Baumkronen, nicht im Aus, freie Schlagbahn (openLine).
const waterOk=(x,y)=>{ const t=hole.tAt(x,y);
  if(t!==T.ROUGH && t!==T.FAIRWAY && t!==T.FRINGE && t!==T.GREEN && t!==T.TEE && t!==T.PATH) return false;
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) if(hole.tAt(x+dx,y+dy)===T.WATER) return false;
  return freeSpot(x,y,2.5) && !isOB(x,y); };
// Freie Schlagbahn: in mindestens einer Richtung bis 45° neben der Fahne steht 25 m weit kein Baum im Weg
function openLine(x,y){
  const a0=DM.atan2(hole.cup.y-y,hole.cup.x-x), L=Math.min(25,DM.hypot(hole.cup.x-x,hole.cup.y-y)), tr=nearTrees(x,y,L+6);
  for(const o of [0,15,-15,30,-30,45,-45]){
    const ux=DM.cos(a0+o*DEG), uy=DM.sin(a0+o*DEG);
    if(!tr.some(t=>{ const q=clamp((t.cx-x)*ux+(t.cy-y)*uy,0,L); return DM.hypot(t.cx-x-ux*q,t.cy-y-uy*q)<t.cr+.5; })) return true;
  }
  return false;
}
function waterEntry(){
  const T0=ball.trail||[];
  for(let k=T0.length-2;k>=0;k-=2) if(hole.tAt(T0[k],T0[k+1])!==T.WATER) return [T0[k],T0[k+1]];
  return [lastPos.x,lastPos.y];
}
function waterSpot([ex,ey]){
  const cx=hole.cup.x, cy=hole.cup.y, dc=DM.hypot(ex-cx,ey-cy)||1, ux=(ex-cx)/dc, uy=(ey-cy)/dc;
  const last=[lastPos.x,lastPos.y], dl=DM.hypot(last[0]-cx,last[1]-cy), wet=(x,y)=>hole.tAt(x,y)===T.WATER;
  // Kam der Ball von der Fahnenseite ins Wasser (drüber geflogen, zurückgerollt)? Dann liegt zwischen Grenzpunkt und Spieler
  // gleich wieder Wasser: wie bei frontalem (gelbem) Wasser weiter hinter dem ganzen Wasser.
  const ll=DM.hypot(last[0]-ex,last[1]-ey)||1, lx=(last[0]-ex)/ll, ly=(last[1]-ey)/ll;
  let far=ll>8; for(const d of [2,3,4]) if(!wet(ex+lx*d,ey+ly*d)) far=false;
  // Frontales Wasser: lag am Grenzpunkt Wasser zwischen Ball und Fahne, muss es auch an der neuen Stelle davor liegen
  const ahead=(x,y)=>{ const L=DM.hypot(cx-x,cy-y)||1; let n=0; for(let q=1;q<L;q++) if(wet(x+(cx-x)*q/L,y+(cy-y)*q/L)) n++; return n; };
  const front=far || ahead(ex,ey)>=4, fair=(x,y)=>!front || ahead(x,y)>=3;
  let alt=null, dry=0;
  for(let d=0; d<=250 && dry<40; d+=.5){
    const x=ex+ux*d, y=ey+uy*d;
    if(d>1 && wet(x,y)){ if(!far) break; continue; }            // seitliches Wasser: die Linie liefe ins Wasser → unten
    dry+=.5;
    for(const o of [0,2,-2,4,-4]){
      const X=x-uy*o, Y=y+ux*o;
      if(DM.hypot(X-cx,Y-cy)<dc-.01 || !waterOk(X,Y)) continue;
      if(far && d<4 || o && !fair(X,Y)) continue;
      if(openLine(X,Y)) return nearerLast([X,Y]);
      if(!alt) alt=[X,Y];
    }
  }
  // Seitliches Wasser (rot) oder Linie zugewachsen: nächste bespielbare Stelle auf derselben Uferseite – der Weg vom Grenzpunkt
  // dorthin führt nicht über Wasser; nicht näher zur Fahne, höchstens 60° neben der Linie (Wasser neben der Linie: 90°)
  if(!far) for(let r=1; r<=40; r+=.5) for(let k=0;k<=18;k++) for(const sg of k?[1,-1]:[1]){
    const a=sg*k*5*DEG, c=DM.cos(a), s=DM.sin(a), vx=ux*c-uy*s, vy=ux*s+uy*c, X=ex+vx*r, Y=ey+vy*r;
    if(k>12 && !wet(ex+ux*3,ey+uy*3)) continue;
    if(DM.hypot(X-cx,Y-cy)<dc-.01 || !waterOk(X,Y) || !fair(X,Y) || !openLine(X,Y)) continue;
    let ok=true; for(let q=1;q<r&&ok;q+=.5) if(wet(ex+vx*q,ey+vy*q)) ok=false;
    if(ok) return nearerLast([X,Y]);
  }
  return alt && !front ? nearerLast(alt) : last;               // sonst nochmal von der letzten Stelle (Schlag und Distanzverlust)
  // Schlag und Distanzverlust ist immer erlaubt: läge die neue Stelle weiter weg als der letzte Schlag, von dort nochmal
  function nearerLast(q){ return DM.hypot(q[0]-cx,q[1]-cy)>dl ? last : q; }
}
// Aus-Linie geht vor, sonst +1 und weiter von waterSpot
function waterEnd(){
  if(isOB(ball.x,ball.y)) return {r:'ob'};
  return {r:'water', ref:waterSpot(waterEntry()), at:[ball.x,ball.y]};
}
// Ball fliegt in einen Baum: er fällt unter den Baum (nächste Stelle außerhalb der Stamm-Zone)
function treeEnd(){
  if(isOB(ball.x,ball.y)) return {r:'ob'};
  const ex=ball.x, ey=ball.y;
  let lie=null;
  for(let r=0; r<=10 && !lie; r+=.5) for(let k=0;k<16;k++){
    const a=k*Math.PI/8, x=ex+DM.cos(a)*r, y=ey+DM.sin(a)*r;
    if(freeSpot(x,y,.2)){ lie=[x,y]; break; }
  }
  return {r:'tree', lie, ref:[ex,ey]};
}

/* ---------- Ballphysik ---------- */
function treeCollide(){
  for(const tr of nearTrees(ball.x,ball.y,5)){
    const dx=ball.x-tr.cx, dy=ball.y-tr.cy;
    if(Math.abs(dx)>tr.cr||Math.abs(dy)>tr.cr) continue;
    const d=DM.hypot(dx,dy);
    if(d>=tr.cr || ball.z>=tr.h) continue;
    // Bäume direkt am Abschlagpunkt (Schlag aus dem Wald) blockieren nicht
    if(DM.hypot(tr.cx-lastPos.x,tr.cy-lastPos.y)<tr.cr+.8) continue;
    if(ball.z>0.05 || ball.vz>0) return treeEnd();
    const nx=d>0?dx/d:1, ny=d>0?dy/d:0;
    const dot=ball.vx*nx+ball.vy*ny;
    if(dot<0){ ball.vx-=2*dot*nx; ball.vy-=2*dot*ny; }
    const k=.25+rng()*.15; ball.vx*=k; ball.vy*=k;
    if(ball.vz>0) ball.vz=0;
    ball.sx=ball.sy=0;
    ball.x=tr.cx+nx*(tr.cr+.05); ball.y=tr.cy+ny*(tr.cr+.05);
  }
  return false;
}
// Aus-Linien (OB) aus dem Werkzeug: Überquert der Ball eine Linie des aktuellen Lochs, ist er im Aus.
function segX(ax,ay,bx,by,cx,cy,dx,dy){
  const d=(bx-ax)*(dy-cy)-(by-ay)*(dx-cx); if(Math.abs(d)<1e-9) return false;
  const t=((cx-ax)*(dy-cy)-(cy-ay)*(dx-cx))/d, u=((cx-ax)*(by-ay)-(cy-ay)*(bx-ax))/d;
  return t>=0&&t<=1&&u>=0&&u<=1;
}
function crossesOB(x0,y0,x1,y1){
  const L=EDITS.ob[holeIdx]; if(!L) return false;
  for(const line of L) for(let k=1;k<line.length;k++) if(segX(x0,y0,x1,y1,line[k-1][0],line[k-1][1],line[k][0],line[k][1])) return true;
  return false;
}
// Liegt ein Punkt hinter einer Aus-Linie? Die Verbindung zum nächsten Punkt der Spiellinie (Fairway-Mitte) kreuzt dann
// eine Linie – das gilt auch, wenn der Ball um das Linienende herumgeflogen ist.
function isOB(x,y){
  if(!EDITS.ob[holeIdx]) return false;
  const [lx,ly]=toLocal(hole.place,x,y), P=hole.path; let best=1e9, bx=lx, by=ly;
  for(const g of P.segs){ const dx=g.bx-g.ax, dy=g.by-g.ay; const t=clamp(((lx-g.ax)*dx+(ly-g.ay)*dy)/(g.len*g.len),0,1); const qx=g.ax+dx*t, qy=g.ay+dy*t, d=DM.hypot(lx-qx,ly-qy); if(d<best){ best=d; bx=qx; by=qy; } }
  const [rx,ry]=toWorld(hole.place,bx,by);
  return crossesOB(x,y,rx,ry);
}
function outOfBounds(){ return courseOut(ball.x,ball.y); }
/* Fahnenstange: steckt im Loch, außer es wird vom Grün geputtet (dann herausgenommen).
   Wirkt wie eine echte Stange: Ball prallt nur leicht ab (Tempo quer zur Stange bleibt größtenteils, frontal nur ¼ zurück) –
   bei frontalem Treffer ist er danach so langsam, dass er ins Loch fällt. */
// Stange so „stark“ wie sie gezeichnet ist: 15 Texel über dem Loch wie in der Vorlage (Ballhöhe mit BALL_VZ dargestellt → ≈ 4,2 m Flughöhe),
// 2 Texel breit. Im Flug zählt daher ein Treffer, wenn Ball und gezeichnete Stange sich berühren (PIN_RF);
// rollt der Ball, gilt weiter die dünne Stange (PIN_R), damit nicht mehr Bälle als bisher am Stock ins Loch fallen.
// BALL_VZ: sichtbare Höhe des Balls (Texel je Meter Höhe ÷ TEX) – wie in der Vorlage deutlich über dem Schatten
const BALL_VZ = 1.2;
const PIN_TX = 15, PIN_R = .18, PIN_RF = .4, PIN_H = PIN_TX/(TEX*BALL_VZ);
function pinHit(px,py){
  if((ball.putt && ball.puttG) || ball.z>PIN_H || ball.inHole) return false;
  const cx=hole.cup.x, cy=hole.cup.y, dx=ball.x-px, dy=ball.y-py, L2=dx*dx+dy*dy;
  const u = L2>0 ? clamp(((cx-px)*dx+(cy-py)*dy)/L2,0,1) : 1;            // nächster Punkt der Bahn dieses Schritts
  let nx=px+dx*u-cx, ny=py+dy*u-cy, d=DM.hypot(nx,ny);
  const pr = ball.z>.3 ? PIN_RF : PIN_R;
  if(d>=pr) return false;
  if(d<1e-6){ nx=-dx; ny=-dy; d=DM.hypot(nx,ny)||1; }
  nx/=d; ny/=d;
  const vn=ball.vx*nx+ball.vy*ny; if(vn>=0) return false;                // fliegt schon weg
  const tx=ball.vx-vn*nx, ty=ball.vy-vn*ny;
  ball.x=cx+nx*pr; ball.y=cy+ny*pr;
  ball.vx=tx*.75-vn*.25*nx; ball.vy=ty*.75-vn*.25*ny;                     // leichter Abprall
  ball.sx=ball.sy=0;
  // Ball ist jetzt direkt über dem Loch: ist er nach dem Abprall langsam genug und tief genug, fällt er hinein
  if(ball.z<.3 && DM.hypot(ball.vx,ball.vy)<TUNE.cup*1.5){ ball.inHole=true; ball.vx=ball.vy=0; ball.z=0; physMsg('An die Stange – und drin!',1200); return true; }
  physMsg('Fahnenstange!',800);
  return true;
}
function cupCheck(speed){
  const dx=hole.cup.x-ball.x, dy=hole.cup.y-ball.y, d=DM.hypot(dx,dy);
  if(d<.62){                                  // genauer: Ball muss das Loch wirklich treffen
    if(speed<TUNE.cup){ ball.inHole=true; ball.vx=ball.vy=0; return true; }
    const toPin = !(ball.putt && ball.puttG) && speed>0 && Math.abs(dx*ball.vy-dy*ball.vx)/speed<PIN_R && dx*ball.vx+dy*ball.vy>0;
    if(ball.lipT<=0 && !toPin){                 // Fahne steckt und Ball läuft auf die Stange zu: kein Auslippen, die Stange bremst ihn
      const a=(rng()-.5)*70*DEG, cs=DM.cos(a), sn=DM.sin(a);
      const vx=ball.vx*cs-ball.vy*sn, vy=ball.vx*sn+ball.vy*cs;
      ball.vx=vx*.7; ball.vy=vy*.7; ball.lipT=.3;
    }
  } else if(d<.9 && speed<1.2 && ball.z===0){   // ganz leichter Sog nur unmittelbar an der Lochkante
    ball.vx+=dx/d*2*DT; ball.vy+=dy/d*2*DT;
  }
  return false;
}
// Ein Physik-Schritt. Rückgabe null = Ball unterwegs, sonst das Ergebnis des Schlags:
// {r:'ob'} Aus · {r:'water',ref} · {r:'tree',lie,ref} · {r:'forest',lie,ref} · {r:'holed'} · {r:'rest'} liegt
function stepBall(dt){
  if(ball.trail) ball.trail.push(ball.x,ball.y);
  flightT+=dt; ball.lipT-=dt;
  if(ball.z>0 || ball.vz>0){
    ball.vx+=(wind.x*WIND_K+ball.sx)*dt; ball.vy+=(wind.y*WIND_K+ball.sy)*dt;
    ball.vz-=G*dt;
    const px=ball.x, py=ball.y;
    ball.x+=ball.vx*dt; ball.y+=ball.vy*dt; ball.z+=ball.vz*dt;
    { const tc=treeCollide(); if(tc) return tc; }
    if(pinHit(px,py) && ball.inHole) return {r:'holed'};
    if(outOfBounds(px,py)) return {r:'ob'};
    if(ball.z<=0){
      ball.z=0;
      const t=hole.tAt(ball.x,ball.y), lie=LIE[t];
      if(t===T.WATER) return waterEnd();
      // tiefes Rough / tiefer Bunker: der Ball bleibt sofort stecken (verschwindet im Gras bzw. Sand)
      if(t===T.DEEP||t===T.POT){ ball.vx=ball.vy=ball.vz=0; ball.sx=ball.sy=0; ball.bounces++; return null; }
      const sp=DM.hypot(ball.vx,ball.vy);
      if(DM.hypot(hole.cup.x-ball.x,hole.cup.y-ball.y)<.5 && sp<14){ ball.inHole=true; return {r:'holed'}; }
      // Aufsprung wie in der Vorlage (aus Videos vermessen).
      // Fairway/Rough: beim ersten Bodenkontakt ein deutlicher Sprung (Höhe = TUNE.bounce × Aufpralltempo), dabei bleibt
      // je nach Schläger ein Teil des Tempos (c.roll × Ausrollen); danach kaum noch Sprünge, nur Ausrollen.
      // Grün/Vorgrün: hoher Absprung (TUNE.bounceG × Aufpralltempo); das Vorwärtstempo danach kommt aus dem flachen Anteil
      // und – wie in der Vorlage – auch aus dem steilen Aufprall (S-Wedge-Lob springt ≈ 11 m weiter, rollt ≈ 5 m aus).
      // Beim zweiten Bodenkontakt auf dem Grün kein weiterer Sprung mehr, nur noch Ausrollen.
      const gr = t===T.GREEN||t===T.FRINGE, first = ball.bounces===0;
      if(gr && first){
        const vin=-ball.vz, out=(.15*sp + .16*vin)*TUNE.skidG*TUNE.roll/.95;
        if(sp>0){ ball.vx*=out/sp; ball.vy*=out/sp; }
        ball.vz=vin*TUNE.bounceG;
      } else {
        const keep = first ? ball.roll*lie.keep*BOUNCE1 : (gr ? .53 : lie.keep*.75);
        ball.vx*=keep; ball.vy*=keep;
        ball.vz = gr ? 0 : -ball.vz*(first?TUNE.bounce:.3)*lie.bnc;
      }
      if(ball.vz<1.5) ball.vz=0;
      ball.sx=ball.sy=0; ball.bounces++;
    }
    return null;
  }
  // Rollen
  const t=hole.tAt(ball.x,ball.y);
  if(t===T.WATER) return waterEnd();
  const lie=LIE[t];
  const [slx,sly]=hole.slopeAt(ball.x,ball.y);
  let sp=DM.hypot(ball.vx,ball.vy);
  // Grün/Vorgrün: Grundbremse + geschwindigkeitsabhängige Dämpfung → Ball läuft am Ende langsam aus
  const onG = t===T.GREEN||t===T.FRINGE, gf = t===T.FRINGE ? 2.5 : 1;
  // abseits vom Grün: Grundreibung je Lage + Bremse mit dem Tempo → schnell langsamer, dann sanftes Auslaufen
  const dec = onG ? (TUNE.gA*gf + TUNE.gK*gf*sp) : lie.fr*.1 + .3*sp;
  if(sp>0){ const ns=Math.max(0,sp-dec*dt); ball.vx*=ns/sp; ball.vy*=ns/sp; }
  const sf = onG ? TUNE.slopeGr : TUNE.slopeFw;                // Gefälle-Wirkung getrennt: Fairway bzw. Grün + Vorgrün
  if(onG && sp<.05 && DM.hypot(slx,sly)*sf < TUNE.gA*gf*2.2){ ball.vx=ball.vy=0; sp=0; }   // erst kurz vor dem Stillstand anhalten
  if(sp>0.02){ ball.vx+=slx*sf*dt; ball.vy+=sly*sf*dt; }
  const px=ball.x, py=ball.y;
  ball.x+=ball.vx*dt; ball.y+=ball.vy*dt;
  { const tc=treeCollide(); if(tc) return tc; }
  if(pinHit(px,py) && ball.inHole) return {r:'holed'};
  if(outOfBounds(px,py)) return {r:'ob'};
  sp=DM.hypot(ball.vx,ball.vy);
  if(cupCheck(sp)) return {r:'holed'};
  if(sp<(onG?.05:.3) || flightT>30){                     // auf dem Grün bis fast 0 auslaufen lassen
    ball.vx=ball.vy=0;
    if(isOB(ball.x,ball.y)) return {r:'ob'};             // Ball liegt hinter einer Aus-Linie
    const tEnd=hole.tAt(ball.x,ball.y);
    if(tEnd===T.WATER) return waterEnd();
    if(tEnd===T.FOREST) return {r:'forest', lie:[ball.x,ball.y], ref:[ball.x,ball.y]};
    return {r:'rest'};
  }
  return null;
}


// Strafschlag nach Aus: Ball zurück an die Stelle des letzten Schlags
function obPenalty(){ strokes++; ball.x=lastPos.x; ball.y=lastPos.y; ball.z=0; ball.vx=ball.vy=ball.vz=0; }
// Wasser: +1 und Ball an die neue Stelle (waterSpot) · Bäume/Wald: Ball liegt an der Lie-Stelle (oder am Bezugspunkt, wenn es keine gibt)
function waterPenalty(ref){ strokes++; placeHazard(null, ref); }
function placeHazard(lie, ref){ ball.vx=ball.vy=ball.vz=0; ball.z=0; ball.sx=ball.sy=0; const p=lie||ref; ball.x=p[0]; ball.y=p[1]; }

/* ---------- Nachrechnen einer Runde aus den Eingaben (Server-Prüfung der Rangliste) ----------
   Eingaben je Loch: Schlag {c: Schläger, a: Richtung, p: Stärke, v: Treffer} oder Entscheidung nach Baum/Wald
   {h:'lie'} (spielen, wie er liegt) bzw. {h:'drop', i: gewählte Drop-Stelle}. Das Ergebnis entsteht nur aus Startwert
   und Eingaben – ein eingetippter Score zählt nicht. Muss Schritt für Schritt genauso rechnen wie das Spiel. */
function simShot(){ for(let n=0;n<200000;n++){ const o=stepBall(DT); if(o) return o; } return {r:'rest'}; }
function replayHole(i, seed, log){
  const bad=(why,at)=>({err:why, hole:i+1, at});
  if(!Array.isArray(log)) return bad('keine Eingaben',0);
  startHole(i, seed);
  let k=0, shots=0;
  for(;;){
    const e=log[k];
    if(!e || e.c==null) return bad('Schlag fehlt',k);
    k++;
    if(shots>0) nextShotWind();
    shots++;
    if(!(Number.isInteger(e.c) && e.c>=minClub() && e.c<=maxClub())) return bad('Schläger nicht erlaubt',k-1);
    if(!(typeof e.a==='number' && isFinite(e.a) && typeof e.p==='number' && e.p>=1 && e.p<=OVER && typeof e.v==='number' && e.v>=-20 && e.v<=e.p)) return bad('Eingabe ungültig',k-1);
    clubIdx=e.c; aimAngle=e.a; power=e.p;
    ball.vx=ball.vy=ball.vz=0; ball.z=0;
    launch(e.v);
    const o=simShot();
    if(o.r==='holed') return {strokes:Math.min(strokes,MAX_STROKES), shots, used:k};
    if(o.r==='ob') obPenalty();
    else if(o.r==='water') waterPenalty(o.ref);
    else if(o.r==='tree'||o.r==='forest'){
      placeHazard(o.lie, o.ref);
      const d=log[k++];
      if(!d || !d.h) return bad('Entscheidung fehlt',k-1);
      if(d.h==='lie'){ if(!o.lie) return bad('vom Lie nicht erlaubt',k-1); }
      else if(d.h==='drop'){
        const c=dropCands(o.ref);
        if(!(Number.isInteger(d.i) && d.i>=0 && d.i<c.length)) return bad('Drop-Stelle ungültig',k-1);
        ball.x=c[d.i][0]; ball.y=c[d.i][1]; strokes++;
      } else return bad('Entscheidung ungültig',k-1);
    }
    if(strokes>=MAX_STROKES) return {strokes:MAX_STROKES, shots, used:k};
  }
}

/* ---------- Testmodus: Stellschrauben (Pause → TESTMODUS) ----------
   Werte werden im Browser gespeichert. „WERTE KOPIEREN“ legt sie als Text in die Zwischenablage,
   damit sie als neue Standardwerte ins Spiel übernommen werden können. */
const TUNE_DEF = [
  {k:'pwr',    g:'Schwung',    l:'Stärke-Tempo (Ø %/s bis 100)',       min:40,  max:140, step:1,    d:65},
  {k:'pwrIron',                l:'Eisen: Stärke-Tempo (Faktor)',       min:.5,  max:1.2, step:.05,  d:.85},
  {k:'pwrStart',               l:'Stärke: Anfangstempo (Anteil)',      min:.1,  max:1,   step:.05,  d:.35},
  {k:'pwrRamp',                l:'Stärke: Beschleunigung (s)',         min:0,   max:1.5, step:.05,  d:.8},
  {k:'acc',                    l:'Rücklauf-Tempo (%/s, voller Schlag)', min:50, max:180, step:1,    d:95},
  {k:'accMin',                 l:'Rücklauf: Mindesttempo (Anteil)',    min:.1,  max:1,   step:.05,  d:.7},
  {k:'accPutt',                l:'Putter: Rücklauf-Tempo (Faktor)',    min:.5,  max:2.5, step:.05,  d:1.45},
  {k:'accPuttMin',             l:'Putter: Rücklauf-Mindesttempo (Anteil)', min:.05, max:1, step:.05,  d:.4},
  {k:'win',                    l:'Grüne Zone (Breite)',                min:.5,  max:5,   step:.1,   d:3},
  {k:'over',                   l:'Bonus beim Überziehen',              min:0,   max:1.5, step:.05,  d:.6},
  {k:'curve',                  l:'Hook/Slice-Stärke',                  min:0,   max:2.5, step:.05,  d:.3},
  {k:'g',      g:'Ballflug',   l:'Schwerkraft (kleiner = länger in der Luft)', min:10, max:80, step:1, d:15},
  {k:'dist',                   l:'Schlagweite aller Schläger (Faktor)', min:.6, max:1.4, step:.01,  d:.9},
  {k:'woodSpd',                l:'Driver/Hölzer: Fluggeschwindigkeit (Faktor)', min:1, max:2, step:.05, d:1.15},
  {k:'woodH',                  l:'Driver/Hölzer: Flughöhe (Faktor für Abflugwinkel)', min:.5, max:1.3, step:.05, d:1},
  {k:'ironH',                  l:'Eisen: Flughöhe (Faktor für Abflugwinkel)', min:.8, max:1.6, step:.05, d:1.35},
  {k:'wedgeH',                  l:'Wedges: Flughöhe (Faktor für Abflugwinkel)', min:.8, max:1.4, step:.05, d:1.15},
  {k:'wedgeLob',                l:'Wedges: Extra-Höhe bei kurzen Schlägen (° bei 0 %)', min:0, max:35, step:1, d:20},
  {k:'roll',                   l:'Ausrollen nach der Landung (Faktor)', min:0,  max:2.5, step:.05,  d:1.1},
  {k:'bounce',                 l:'Aufsprung-Höhe Fairway/Rough (Anteil des Aufpralltempos)', min:0, max:.6, step:.01, d:.34},
  {k:'bounceG',                l:'Aufsprung-Höhe Grün (Anteil des Aufpralltempos)', min:0, max:.6, step:.01, d:.35},
  {k:'skidG',                  l:'Grün: Weiterspringen nach dem Aufprall (Faktor)', min:0, max:2, step:.05, d:1},
  {k:'wind',                   l:'Windwirkung (Faktor)',               min:0,   max:3,   step:.05,  d:.2},
  {k:'rough',  g:'Untergrund', l:'Rough: Weite (1 = wie Fairway)',     min:.5,  max:1,   step:.01,  d:.83},
  {k:'bunker',                 l:'Bunker: Weite',                      min:.3,  max:1,   step:.01,  d:.45},
  {k:'gA',     g:'Putten',     l:'Grün: Grundbremse (größer = rollt kürzer)', min:.2, max:3, step:.05, d:.4},
  {k:'gK',                     l:'Grün: Auslaufen (größer = wird früher langsam)', min:.1, max:2, step:.05, d:.7},
  {k:'putMax',                 l:'Putter: maximale Weite (m)',          min:15,  max:60,  step:1,    d:40},
  {k:'putExp',                 l:'Putter: Feinheit bei wenig Kraft',    min:1,   max:2.5, step:.05,  d:1.65},
  {k:'slopeFw',                l:'Gefälle Fairway (Faktor)',           min:0,   max:5,   step:.05,  d:.95},
  {k:'slopeGr',                l:'Gefälle Grün + Vorgrün (Faktor)',    min:0,   max:5,   step:.05,  d:1.7},
  {k:'cup',                    l:'Loch schluckt bis Tempo (m/s)',      min:1,   max:12,  step:.5,   d:3},
  {k:'view',   g:'Kamera',     l:'Sichtbreite (größer = weiter weg)',  min:110, max:320, step:5,    d:140},
  {k:'aimHold',                l:'Pause bei der Figur vor Zielschwenk (s)', min:0, max:3, step:.1, d:1.6}
];
const TUNE = {};
const CLUB_C0 = CLUBS.map(c=>c.c);
// Physik-Werte aus TUNE übernehmen (Spiel: zusätzlich Kamera/Anzeige in applyTune in index.html)
function applyTunePhys(){
  G=TUNE.g; WIND_K=TUNE.wind; WINF=TUNE.win;
  CLUBS.forEach((c,i)=>{ if(!c.putt) c.c=Math.round(CLUB_C0[i]*TUNE.dist); });
  LIE[T.ROUGH].mul=TUNE.rough; LIE[T.BUNKER].mul=LIE[T.WASTE].mul=TUNE.bunker;
  CLUBS[PUTTER].c=TUNE.putMax;
}
(function loadTune(){
  let saved={}; try{ if(typeof localStorage!=='undefined') saved=JSON.parse(localStorage.getItem('kpg_tune')||'{}')||{}; }catch(e){}
  if(+saved.view===175) delete saved.view;      // alter Standard-Zoom → näher wie in der Vorlage (140)
  for(const d of TUNE_DEF){ const v=+saved[d.k]; TUNE[d.k] = (isFinite(v) && v>=d.min && v<=d.max) ? v : d.d; }
})();
