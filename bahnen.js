/* =====================================================================
   KREMSTAL PIXEL GOLF  –  Platzdaten (von Hand gepflegt)
   Wird von index.html vor dem Spielcode geladen. Enthält nur Daten, keinen Spielcode.
   Bahn-Anpassungen aus dem Werkzeug stehen in bahnen-edits.js (automatisch erzeugt).
   ===================================================================== */
/* ---------- Platz: Golfclub Kremstal, 18 Löcher, Par 72 (Abschlag WEISS) ----------
   COURSE: echte Scorecard-Daten je Loch + welches Bahn-Layout (lay) verwendet wird.
   Zuordnung ändern = nur "lay" tauschen.

   LAYOUTS (nach Birdiebook-Grafiken nachempfunden), Koordinaten relativ:
     u = quer (0 = links, 1 = rechts), v = längs (0 = Abschlag, 1 = Grünmitte).
     Die Bahn wird automatisch so skaliert, dass die Spiellinie der echten Länge entspricht.
   pts     Spiellinie Abschlag -> Grün          fw  Fairway-Halbbreite (Einheiten, 0 = kein Fairway)
   fs      Fairway beginnt bei v                rw  Rough-Breite neben dem Fairway (danach Wald)
   green   [u,v,rx,ry]   pin [dx,dy] (Einheiten relativ zur Grünmitte)
   Ellipsen [u,v,rx,ry] (Radien in Einheiten, 1 Einheit = 2 m):
     bunkers, water, waste (Waste-Area), flowers (Beete/Hecken), deep (hohes Gras),
     land (Insel im Wasser), roughs (Rough-Mulde im Grün)
   creeks  [[[u,v],...], breite]
   slopes  [u,v,radius,richtung°(0=rechts,90=zum Abschlag),stärke]
   clusters [u,v,radius,art]   rows [u1,v1,u2,v2,abstand,art]   art: 'a' = Apfelbaum, 'c' = Nadelbaum */
const COURSE = [
  {par:4, len:350, hcp:5,  lay:'H01'},
  {par:3, len:169, hcp:15, lay:'H02'},
  {par:5, len:545, hcp:3,  lay:'H03'},
  {par:4, len:416, hcp:1,  lay:'H04'},
  {par:4, len:399, hcp:7,  lay:'H05'},
  {par:4, len:259, hcp:17, lay:'H06'},
  {par:5, len:481, hcp:11, lay:'H07'},
  {par:3, len:195, hcp:13, lay:'H08'},
  {par:4, len:252, hcp:9,  lay:'H09'},
  {par:4, len:404, hcp:2,  lay:'H10'},
  {par:3, len:209, hcp:12, lay:'H11'},
  {par:5, len:489, hcp:8,  lay:'H12'},
  {par:4, len:335, hcp:16, lay:'H13'},
  {par:4, len:374, hcp:6,  lay:'H14'},
  {par:4, len:343, hcp:10, lay:'H15'},
  {par:4, len:389, hcp:4,  lay:'H16'},
  {par:3, len:127, hcp:18, lay:'H17'},
  {par:5, len:497, hcp:14, lay:'H18'}
];
const NINE_NAMES = ['A – Bergergutkurs', 'B – Panoramakurs'];

const LAYOUTS = {
 // Loch 1: Dogleg, Fairwaybunker, Bunkergruppe links, Teich rechts neben dem Grün, Baumreihe/Zaun rechts
 H01:{pts:[[.74,0],[.62,.3],[.46,.58],[.56,.85],[.70,1]], fw:15, fs:.25, rw:22,
  green:[.70,1,11,8], pin:[3,-1],
  bunkers:[[.42,.56,5,2.5],[.59,.98,5,2.5],[.13,.55,5,3],[.24,.66,5,2.5],[.19,.46,5,3]],
  water:[[.83,.98,4,7]],
  rows:[[.40,.18,.33,.48,7],[.74,.42,.95,.08,8]], clusters:[[.27,.6,7],[.80,.66,7],[.30,.72,4]],
  slopes:[[.5,.6,12,0,1.2],[.70,1,10,200,.8]]},
 // Loch 8: Par 3 über Rough, Grün mit Mulde, zwei Bunker links, Apfelbäume
 H08:{pts:[[.64,0],[.5,1]], fw:0, rw:26,
  green:[.5,1,13,9], pin:[-4,-2], roughs:[[.57,.93,4,2]],
  bunkers:[[.3,1.0,4,2.5],[.29,.9,4,2.5]],
  clusters:[[.18,.55,7,'a'],[.8,.58,8,'a'],[.25,.2,9],[.62,1.32,9],[.86,.06,4]],
  rows:[[.06,.9,.06,.3,6,'c']],
  slopes:[[.5,1,12,90,.9]]},
 // Loch 5: Abschlag neben Seen, langes diagonales Fairway nach links oben, Wald links
 H05:{pts:[[.22,0],[.45,.35],[.66,.5],[.5,.72],[.27,1]], fw:14, fs:.45, rw:20,
  green:[.27,1,11,7], pin:[2,1],
  bunkers:[[.14,1.03,4,3]],
  water:[[.7,.28,20,36],[.47,.03,20,6]], deep:[[.52,.2,4,14]],
  rows:[[.55,.93,.92,.55,11]], clusters:[[.08,.5,14],[.1,.85,10]],
  slopes:[[.6,.6,12,180,1.2],[.27,1,10,0,.8]]},
 // Loch 6: Abschlag rechts mit Steinmauern, Fairway links, Grün rechts mit See und Bunkern
 H06:{pts:[[.75,0],[.5,.35],[.38,.55],[.45,.8],[.65,1]], fw:14, fs:.5, rw:20,
  green:[.65,1,11,8], pin:[-2,1],
  water:[[.86,.86,12,22]],
  bunkers:[[.77,1.0,4,2.5],[.84,1.09,4,2.5]],
  flowers:[[.88,.03,5,2],[.62,.08,4,2]],
  rows:[[.05,.62,.35,.97,6,'c'],[.03,.52,.42,.18,8],[.6,.4,.92,.12,10]],
  slopes:[[.4,.65,12,90,1.3],[.65,1,10,160,.9]]},
 // Loch 7: langes Fairway, hohes Gras links, Schlangenbunker rechts, Teich vor dem Grün
 H07:{pts:[[.72,0],[.5,.28],[.45,.6],[.58,1]], fw:13, fs:.2, rw:22,
  green:[.6,1,11,6], pin:[3,0],
  deep:[[.06,.2,14,40],[.1,.55,14,40],[.18,.9,12,30]],
  bunkers:[[.66,.45,5,4],[.71,.55,6,4],[.67,.65,5,4],[.5,1.03,5,2],[.6,.94,4,1.5]],
  water:[[.67,.89,5,3]],
  clusters:[[.73,.25,8],[.84,.12,6],[.18,.66,5],[.52,.73,1],[.68,.8,5]],
  slopes:[[.47,.45,12,180,1.3],[.6,1,10,250,.9]]},
 // Loch 10: gerades welliges Fairway, Fairwaybunker rechts, drei Bunker vor dem Grün
 H10:{pts:[[.74,0],[.5,.3],[.45,.6],[.58,1]], fw:13, fs:.2, rw:18,
  green:[.6,1,11,5], pin:[2,-1],
  bunkers:[[.56,.5,4,2.5],[.38,1.0,4,2],[.49,.93,3,1.5],[.56,.88,5,1.5]],
  water:[[.92,1.03,5,2]],
  clusters:[[.72,.75,7],[.78,.45,8],[.84,.2,7],[.17,.55,8],[.25,.25,6],[.28,.78,6]],
  slopes:[[.48,.5,10,0,1.2],[.6,1,10,90,.9]]},
 // Loch 4: Apfelbaumreihe vor dem Abschlag, Seen links, Schlangenbunker rechts, Teich rechts
 H04:{pts:[[.32,0],[.33,.35],[.42,.6],[.55,.85],[.54,1]], fw:15, fs:.3, rw:22,
  green:[.54,1,11,7], pin:[-2,1],
  water:[[.33,.77,18,22],[.26,.98,11,9],[.62,.42,5,7]],
  bunkers:[[.43,.99,4,2.5],[.42,.91,4,2.5],[.78,.83,5,3],[.84,.76,4,3],[.76,.7,5,3],[.68,.62,5,3]],
  rows:[[.04,.13,.2,.12,9,'a'],[.45,.12,.6,.11,9,'a']],
  clusters:[[.75,.67,4],[.8,1.05,8,'c'],[.67,.5,5],[.1,.5,14],[.1,.85,12]],
  slopes:[[.38,.45,12,0,1.3],[.54,1,10,300,.8]]},
 // Loch 17: Par 3, Grün rundum von Sand umgeben, Wasser dahinter
 H17:{pts:[[.55,0],[.53,1]], fw:0, rw:26,
  green:[.53,1,13,7], pin:[4,-1],
  bunkers:[[.3,.98,4,4],[.36,.86,6,2.5],[.72,.9,7,2.5],[.5,1.12,14,2],[.76,1.02,4,3]],
  water:[[.52,1.32,26,5],[.8,.25,7,3]], deep:[[.84,.45,8,10]],
  clusters:[[.12,.6,12,'c'],[.15,.25,8],[.88,1.1,6]],
  slopes:[[.53,1,12,180,.9]]},
 // Loch 9: kurzes Par 4, Fairway-Insel, Bach + Bunkerstreifen direkt vor dem Grün
 H09:{pts:[[.6,0],[.48,.5],[.47,.75],[.56,1]], fw:15, fs:.5, rw:18,
  green:[.56,1.02,12,5], pin:[-3,0],
  water:[[.42,.915,17,1.6],[.66,.9,6,2.2],[.62,.17,7,2],[.82,.12,5,2]],
  bunkers:[[.54,.955,10,1.2],[.22,.8,5,3],[.22,.68,5,3],[.74,1.06,5,2],[.73,.99,4,1.8]],
  clusters:[[.28,.27,10],[.8,.32,12],[.18,.6,6,'a'],[.4,1.25,10,'a'],[.7,1.25,6,'a'],[.15,.88,5]],
  slopes:[[.47,.65,10,90,1.1],[.56,1.02,10,0,.8]]},
 // Loch 12: Fairway nach links, Waste-Area, Teich, Inselgrün im See
 H12:{pts:[[.8,0],[.55,.3],[.35,.62],[.4,.85],[.82,1]], fw:15, fs:.3, rw:20,
  green:[.82,1,8,5], pin:[1,0],
  water:[[.84,1.0,22,13],[.6,.83,13,6]], land:[[.82,1,12,8]],
  waste:[[.55,.66,5,10],[.64,.74,10,3],[.48,.58,6,3]],
  deep:[[.08,.35,10,30],[.2,.12,12,10]],
  bunkers:[[.12,.72,3,2]],
  rows:[[.15,.45,.42,.15,8]], clusters:[[.1,.85,12],[.3,1.0,8]],
  slopes:[[.4,.55,12,0,1.2],[.82,1,7,45,.7]]},
 // Loch 11: Par 3 über große Waste-Area mit Sandinseln, breites Grün
 H11:{pts:[[.62,0],[.48,1]], fw:11, fs:.62, rw:24,
  green:[.48,1,14,6], pin:[-4,0],
  waste:[[.36,.42,13,20]],
  bunkers:[[.32,.36,4,3],[.45,.44,5,4],[.48,.6,3,2],[.33,.58,4,2.5],[.42,1.12,8,2],[.72,.93,7,3]],
  water:[[.78,-.04,4,2]],
  clusters:[[.9,.3,14],[.1,.92,12],[.28,.88,1],[.73,.78,1,'c'],[.15,.3,8]],
  slopes:[[.48,1,12,270,.8]]},
 // Loch 14: Bach entlang links bis vors Grün, hohes Gras links, Bunker rechts
 H14:{pts:[[.17,0],[.4,.3],[.6,.6],[.42,.85],[.22,1]], fw:15, fs:.35, rw:20,
  green:[.22,1,11,7], pin:[2,-1],
  creeks:[[[[.36,.42],[.45,.53],[.43,.64],[.36,.73],[.27,.82],[.25,.9],[.35,.95],[.5,.965]],1.8]],
  water:[[.1,.86,5,4],[.6,1.02,6,2],[.36,.4,4,2]],
  deep:[[.18,.6,14,30],[.08,.35,10,25]],
  bunkers:[[.69,.75,4,2],[.8,.67,4,2],[.12,1.07,3,2],[.3,1.09,3,2],[.42,1.07,3,2]],
  rows:[[.88,.62,.72,.1,10]], clusters:[[.08,.15,14],[.05,1.0,8]],
  slopes:[[.55,.55,12,180,1.3],[.22,1,10,330,.8]]},
 // Loch 15: See rechts vom Abschlag, Waste-Area rechts entlang, Grün links oben
 H15:{pts:[[.17,0],[.3,.3],[.48,.55],[.35,.85],[.24,1]], fw:14, fs:.28, rw:18,
  green:[.24,1,11,6], pin:[-2,1],
  water:[[.6,.24,30,20]],
  waste:[[.5,.45,5,9],[.63,.6,6,7],[.8,.78,14,5]],
  bunkers:[[.13,1.03,3,3],[.37,1.03,3,2.5]],
  clusters:[[.12,.6,12],[.06,.25,8],[.62,.92,4]],
  slopes:[[.4,.6,12,135,1.2],[.24,1,10,90,.9]]},
 // Loch 16: gerades Fairway, zwei Fairwaybunker rechts, Waste links, Baumreihe rechts
 H16:{pts:[[.2,0],[.33,.35],[.45,.6],[.58,.85],[.68,1]], fw:14, fs:.3, rw:20,
  green:[.68,1,11,5], pin:[2,0],
  bunkers:[[.55,.45,5,2],[.57,.39,5,2],[.67,.94,4,1.8]],
  waste:[[.13,.67,16,12]], flowers:[[.57,.17,5,2],[.4,.06,4,2]],
  rows:[[.86,.97,.62,.12,8]], clusters:[[.2,.55,4],[.06,.3,10]],
  slopes:[[.45,.6,12,315,1.2],[.68,1,10,180,.8]]},
 // Loch 13: See vor dem Abschlag, Fairway hoch, Grün rechts oben mit Bunkern, Wald links
 H13:{pts:[[.78,0],[.58,.35],[.5,.6],[.58,.85],[.74,1]], fw:14, fs:.3, rw:20,
  green:[.74,1,10,5], pin:[0,-1],
  water:[[.42,.14,34,15],[.55,-.13,22,8]],
  bunkers:[[.32,.68,3,2],[.2,.66,3,2],[.5,1.03,7,2],[.76,.9,8,2]],
  rows:[[.95,.3,.82,.72,9]], clusters:[[.66,.64,6],[.06,.6,14],[.95,.05,6]],
  slopes:[[.55,.5,12,90,1.2],[.74,1,9,315,.9]]},
 // Loch 18: S-Kurve, Teich beim Abschlag, Bunker mit Bäumen links, viele Grünbunker
 H18:{pts:[[.22,0],[.45,.3],[.65,.55],[.5,.8],[.3,1]], fw:14, fs:.26, rw:20,
  green:[.3,1,11,6], pin:[-2,0],
  water:[[.32,.14,7,6]],
  bunkers:[[.45,.55,5,2.5],[.52,.62,4,2],[.48,.69,4,2],[.56,.84,3,1.5],[.6,.89,3,1.5],
           [.18,.97,4,2],[.27,.92,4,1.5],[.27,1.08,4,2],[.38,1.07,4,1.5],[.41,.93,3,1.5]],
  deep:[[.75,.27,8,4],[.65,.18,8,5]],
  rows:[[.25,.25,.38,.85,8]], clusters:[[.1,.15,16],[.88,.45,10],[.85,.7,8]],
  slopes:[[.6,.45,12,0,1.2],[.3,1,10,30,.8]]},
 // Loch 2: kurzes Par 3 im Wald, Waste-Area mit Sandinseln, Bunker hinter dem Grün
 H02:{pts:[[.67,0],[.52,1]], fw:11, fs:.55, rw:14,
  green:[.52,1,13,5], pin:[3,-1],
  waste:[[.53,.5,11,7]],
  bunkers:[[.45,.46,4,2.5],[.6,.45,4,2.5],[.47,.6,3,1.5],[.62,.58,3,1.5],[.5,1.12,6,2],[.74,.9,6,2]],
  water:[[.84,-.02,3,2]],
  clusters:[[.15,.5,14],[.9,.45,14],[.3,.88,1],[.76,.78,1,'c'],[.5,1.35,12]],
  slopes:[[.52,1,12,90,.9]]},
 // Loch 3: Abschlag-Komplex mit Teich, Wald links, Bach, Hecke rechts, Grün links oben
 H03:{pts:[[.34,0],[.56,.28],[.68,.55],[.5,.8],[.37,1]], fw:14, fs:.34, rw:18,
  green:[.37,1,11,6], pin:[2,-1],
  water:[[.29,.04,4,3],[.6,.52,4,2]],
  creeks:[[[[.38,.18],[.42,.28],[.46,.36]],1.3]],
  bunkers:[[.73,.88,4,2]],
  deep:[[.12,.05,14,10]],
  clusters:[[.7,.8,6],[.1,.5,16],[.15,.85,12],[.18,.2,10]],
  slopes:[[.6,.45,12,90,1.3],[.37,1,10,135,.8]]}
};

/* ---------- Große Platzkarte nach Übersichtsplan ----------
   Alle 18 Bahnen liegen auf EINER Karte, Lage und Ausrichtung wie im Übersichtsplan des GC Kremstal (Norden oben).
   PLAN: Abschlag- und Grünposition je Loch in Pixeln des Plans (referenz/Übersichtsplan-GC-Kremstal.png).
   Der Plan ist nicht ganz maßstäblich; PLAN_M = mittlerer Maßstab (Meter pro Plan-Pixel). Jede Bahn wird am
   Abschlag angesetzt, Richtung Plan-Grün gedreht und auf ihre echte Länge (Scorecard) skaliert. */
const PLAN_M = 2.55;
const PLAN = [ // [AbschlagX, AbschlagY, GrünX, GrünY]
  [778,458, 612,447], [638,412, 647,353], [576,299, 790,304], [916,252,1073,214], [1080,180,1133, 80],
  [1138,164,1078,212], [1090,255, 930,285], [814,334, 733,335], [697,357, 803,402],
  [706,528, 556,540], [519,462, 508,390], [350,310, 248,186], [231,198, 109,189], [138,161, 226, 79],
  [287,160, 333,281], [482,409, 513,539], [535,529, 562,469], [619,473, 785,482]
];
const PLAN_X0 = 20, PLAN_Y0 = 0;      // Plan-Pixel, die auf Weltkoordinate 0 fallen
