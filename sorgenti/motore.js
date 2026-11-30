/* Motore di calcolo dell'app Compagni e Cavalcature (design v3).
   Funzioni sullo stato di un personaggio: nella pagina Motore.init({BESTIARIO,FD,TALENTI,VOL2}) e poi
   Motore.calcola(S) ecc.; in Node require('./motore.js') (test_motore.js). Le funzioni esportate prendono
   lo stato come primo argomento; dentro il motore lo stato corrente è la variabile S. */
(function(root){
'use strict';
let S=null, BESTIARIO=[], FD={fonti:[],ordinanza:[]}, TALENTI={selvatici:[],padrone:[]}, VOL2={evoluzioni:[],aspetti:[]};
let B={}, F={}, TS={}, TP={}, EVO={}, ASP={};
const perId=a=>Object.fromEntries(a.map(x=>[x.id,x]));
function init(d){
  BESTIARIO=d.BESTIARIO;FD=d.FD;TALENTI=d.TALENTI;VOL2=d.VOL2||VOL2;
  B=perId(BESTIARIO);F=perId(FD.fonti);TS=perId(TALENTI.selvatici);TP=perId(TALENTI.padrone||[]);
  EVO=perId(VOL2.evoluzioni);ASP=perId(VOL2.aspetti);
  return API;
}
const mod=v=>Math.floor((v-10)/2);
const sg=n=>(n>=0?'+':'')+n;
const num=n=>String(n).replace('.',',');
const CAR=['For','Des','Cos','Int','Sag','Car'];
const CAR_N={For:'Forza',Des:'Destrezza',Cos:'Costituzione',Int:'Intelligenza',Sag:'Saggezza',Car:'Carisma'};
/* Tabella del compagno naturale: liv → DV, BAB, Tem, Rif, Vol, abilità, talenti, armatura naturale, For/Des */
const TAB=[[2,1,3,3,0,2,1,0,0],[3,2,3,3,1,3,2,0,0],[3,2,3,3,1,3,2,1,1],[4,3,4,4,1,4,2,1,1],[5,3,4,4,1,5,3,1,1],[6,4,5,5,2,6,3,2,2],[6,4,5,5,2,6,3,2,2],[7,5,5,5,2,7,4,2,2],[8,6,6,6,2,8,4,3,3],[9,6,6,6,3,9,5,3,3],[9,6,6,6,3,9,5,3,3],[10,7,7,7,3,10,5,4,4],[11,8,7,7,3,11,6,4,4],[12,9,8,8,4,12,6,4,4],[12,9,8,8,4,12,6,5,5],[13,9,8,8,4,13,7,5,5],[14,10,9,9,4,14,7,5,5],[15,11,9,9,5,15,8,6,6],[15,11,9,9,5,15,8,6,6],[16,12,10,10,5,16,8,6,6]]
 .map(r=>({dv:r[0],bab:r[1],t:r[2],r:r[3],v:r[4],ab:r[5],tal:r[6],an:r[7],fd:r[8]}));
const PRIV=[[1,'Legame'],[1,'Cavalcatura'],[1,'Condividere incantesimi'],[2,'Bardatura'],[3,'Eludere'],[6,'Devozione'],[9,'Multiattacco'],[15,'Eludere migliorato']];
/* Modificatori di taglia (Vol. 1 2.5.2, uguali alla 2.5): tiri e CA, Furtività, Volare, BMC/DMC */
const TAGLIE=['piccolissima','minuta','minuscola','piccola','media','grande','enorme','mastodontica','colossale'];
const TMOD={piccolissima:[8,8,8,-8],minuta:[4,6,6,-4],minuscola:[2,4,4,-3],piccola:[1,2,2,-2],media:[0,0,0,0],grande:[-1,-2,-2,2],enorme:[-2,-4,-4,3],mastodontica:[-4,-6,-6,4],colossale:[-8,-8,-8,8]};
const tagliaPiu=(t,n)=>TAGLIE[Math.max(0,Math.min(8,TAGLIE.indexOf(t)+n))];
const DADI=['1d2','1d3','1d4','1d6','1d8','2d6','3d6','4d6','6d6','8d6','12d6'];
const DADI_EXTRA={'1d10':'2d8','1d12':'3d6','2d4':'2d6','2d8':'3d8','3d8':'4d8','2d10':'4d8'};
const DADI_GIU={'1d3':'1d2','1d4':'1d3','1d6':'1d4','1d8':'1d6','1d10':'1d8','1d12':'1d10','2d4':'1d6','2d6':'1d8','2d8':'1d10','2d10':'2d8','3d6':'2d6','3d8':'2d8','4d6':'3d6','4d8':'3d8','6d6':'4d6','8d6':'6d6','12d6':'8d6'};
function stepDado(d,n){
  for(let k=0;k<n;k++){const i=DADI.indexOf(d);if(i>=0&&i<DADI.length-1)d=DADI[i+1];else if(DADI_EXTRA[d])d=DADI_EXTRA[d];}
  for(let k=0;k>n;k--){if(DADI_GIU[d])d=DADI_GIU[d];}
  return d;}
const SPAZIO={piccolissima:'0 cs / 0',minuta:'0 cs / 0',minuscola:'0 cs / 0',piccola:'1 cs / 1,5 m',media:'1 cs / 1,5 m',grande:'2×2 cs / 3 m (alta) · 1,5 m (lunga)',enorme:'3×3 cs / 4,5 m (alta) · 3 m (lunga)',mastodontica:'4×4 cs / 6 m (alta) · 4,5 m (lunga)',colossale:'6×6 cs / 9 m (alta) · 6 m (lunga)'};
/* Campi dei modificatori: chiave, etichetta */
const MODCAMPI=[['ca','CA'],['caCont','CA di contatto'],['caImpr','CA impreparato'],['tpc','Tiri per colpire'],['danni','Danni'],['T','Tempra'],['R','Riflessi'],['V','Volontà'],['bmc','BMC'],['dmc','DMC'],['vel','Velocità (m)'],['iniz','Iniziativa'],['taglia','Taglia (passi)']];
function effAttivi(){return (S.effetti||[]).filter(e=>e.attivo);}
function migraEffetti(s){for(const e of (s.effetti||[])){if(e.caNat){e.ca=(+e.ca||0)+e.caNat;e.caImpr=(+e.caImpr||0)+e.caNat;delete e.caNat;}if(e.ca&&e.caCont===undefined&&e.caImpr===undefined&&!e._v2){e.caCont=e.ca;e.caImpr=e.ca;}e._v2=true;}}
function effSomma(k){return effAttivi().reduce((a,e)=>a+(+e[k]||0),0);}
function effCar(k){return effAttivi().reduce((a,e)=>a+(+(e.car||{})[k]||0)+(+(e.carT||{})[k]||0),0);}
const BARD={
  '':{nome:'Nessuna',ca:0,des:99,pen:0,med:false},
  imbottita:{nome:'Gualdrappa imbottita',ca:2,des:4,pen:0,med:false},
  borchie:{nome:'Gualdrappa imbottita con borchie',ca:3,des:4,pen:-1,med:false},
  scaglie:{nome:'Manto di scaglie',ca:5,des:3,pen:-3,med:true},
  maglia:{nome:'Rete di maglia e piastroni',ca:6,des:3,pen:-3,med:true}};
const ABIL=[['Acrobazia','Des'],['Artista della Fuga','Des'],['Furtività','Des'],['Intimidire','Car'],['Nuotare','For'],['Percezione','Sag'],['Scalare','For'],['Sopravvivenza','Sag'],['Volare','Des']];
const GENERICI=[
  {id:'arma_accurata',nome:'Arma accurata',testo:'Usa il bonus di Destrezza al posto della Forza ai tiri per colpire con le armi naturali.'},
  {id:'arma_focalizzata',nome:'Arma focalizzata',testo:'+1 ai tiri per colpire con l\'attacco naturale scelto.',sceltaAttacco:true},
  {id:'robustezza',nome:'Robustezza',testo:'+3 PF, +1 PF per DV oltre il 3°.'},
  {id:'schivare',nome:'Schivare',testo:'+1 di schivare alla CA.'},
  {id:'iniziativa',nome:'Iniziativa migliorata',testo:'+4 all\'iniziativa.'},
  {id:'riflessi',nome:'Riflessi fulminei',testo:'+2 ai TS su Riflessi.'},
  {id:'tempra',nome:'Tempra possente',testo:'+2 ai TS su Tempra.'},
  {id:'volonta',nome:'Volontà di ferro',testo:'+2 ai TS su Volontà.'},
  {id:'attacco_poderoso',nome:'Attacco poderoso',testo:'Penalità ai tiri per colpire in cambio di danni extra.'}];
const GEN=Object.fromEntries(GENERICI.map(g=>[g.id,g]));
const INSEDIAMENTI=[['Piccolo insediamento','uno comune'],['Borgo','due comuni'],['Villaggio','due comuni e uno non comune'],['Piccolo paese','tre comuni e uno non comune'],['Grande paese','quattro comuni e due non comuni'],['Piccola città','quattro comuni e tre non comuni'],['Grande città','quattro comuni, tre non comuni e uno raro'],['Capitale o metropoli','quattro comuni, tre non comuni e due rari']];
const RIT={'comune':[75,95,25],'non comune':[50,75,50],'raro':[15,25,100]};

/* Vol. 5 – Libro dei Talenti 3.0: Legame speciale → Ottimo compagno (talento selvatico, non più del padrone);
   Dirompente e Addestramento nelle bardature leggere non sono più talenti selvatici. */
const TAL_RINOMINATI={legame_speciale:'ottimo_compagno'};
const TAL_TOLTI={dirompente:'Dirompente non è più un talento selvatico (nel Vol. 5 è un talento di combattimento del Guerriero): tolto dai talenti del compagno.',
  addestramento_nelle_bardature_leggere:'Addestramento nelle bardature leggere non è più un talento selvatico: resta talento bonus del privilegio Bardatura. Tolto dai talenti scelti (il posto si libera).'};
function migraTalenti(s){
  const avv=[];
  s.talenti=(s.talenti||[]).map(t=>TAL_RINOMINATI[t.id]?Object.assign({},t,{id:TAL_RINOMINATI[t.id]}):t)
    .filter(t=>{if(TAL_TOLTI[t.id]){avv.push(TAL_TOLTI[t.id]);return false;}return true;});
  if('ottimo' in s){
    if(s.ottimo&&!s.talenti.some(t=>t.id==='ottimo_compagno')){s.talenti.push({id:'ottimo_compagno'});avv.push('Ottimo compagno nel Vol. 5 è un talento selvatico del compagno, non del padrone: aggiunto ai talenti del compagno.');}
    delete s.ottimo;
  }
  if(avv.length)s.avvisiMigrazione=(s.avvisiMigrazione||[]).concat(avv);
}
/* ---------- talenti del padrone: «Compagni e cavalcature» del Vol. 5 (design v3, A–Q) ---------- */
const tpLista=id=>(S.talentiPadrone||[]).filter(t=>t.id===id);
const haTP=id=>tpLista(id).length>0;
const tpScelta=id=>(tpLista(id)[0]||{}).scelta||'';
/* Signore della Caccia: tipi del Bestiario per ogni scelta */
const SDC={cane:['Cane','Cane di grossa taglia, Lupo, Iena'],cavallo:['Cavallo, Zebra','Pony'],felino:['Felino piccolo'],rapace:['Uccello rapace gigante diurno','Uccello rapace gigante notturno']};
const SDC_N={cane:'Cane',cavallo:'Cavallo',felino:'Felino piccolo',rapace:'Uccello rapace gigante'};
function sdcTipo(){
  const comp=statoFonti().attive.some(s=>s.X.tipo==='compagno');
  return comp?(SDC[tpScelta('signore_della_caccia')]?tpScelta('signore_della_caccia'):'cane'):'cavallo';   // cavalcatura speciale o Destriero divino: sempre i cavalli
}
/* Gruppi dell'interfaccia (i 3 dei famigli sono fuori, N; Addestratore e Richiamo naturale hanno il loro riquadro) */
const TP_GRUPPI=[
  ['Allargano il Bestiario',['cavalcabestie','compagno_parassita','cavaliere_di_lupi','cavalcatura_mostruosa','cavaliere_dell_ippogrifo','compagno_melma']],
  ['Calcolati sulla scheda',['signore_della_caccia','bestia_totemica','compagno_celestiale','compagno_vampirico','compagno_evoluto','falconeria','padronanza_della_cavalcatura_mostruosa']],
  ['Di squadra',['durata_condivisa','fiancheggiare_in_branco','guarigione_condivisa','stile_del_cacciatore_in_coppia']],
  ['Solo testo',['bestia_prepotente','capo_eroico','cavallo_addestrato_dalle_tribu','legame_magico_a_distanza','preda_condivisa','spirito_animale','spugna_magica','stile_del_maestro_delle_bestie','tattiche_del_branco','volto_amico','legame_del_cacciatore_migliorato','cavalcatura_ridotta']]];
const SQUADRA=TP_GRUPPI[2][1], TP_TESTO=TP_GRUPPI[3][1];
const FAMIGLI=['consegna_speciale','famiglio_evoluto','famiglio_senza_restrizioni'];
const FALCONERIA={ca:'bonus di schivare +1 alla CA',tpc:'bonus morale +1 ai tiri per colpire',vol:'bonus morale +2 ai Tiri Salvezza su Volontà'};
/* Compagno evoluto: numeri delle evoluzioni calcolate (testi in vol2.json) */
const EVO_ATT={morso:{nome:'Morso',dado:'1d6',molt:1.5},pungiglione:{nome:'Pungiglione',dado:'1d6'},schianto:{nome:'Schianto',dado:'1d8'},
  artigli:{n:2,nome:'Artigli',dado:'1d4'},tentacolo:{nome:'Tentacolo',dado:'1d4',secondario:true},colpo_di_coda:{nome:'Colpo di coda',dado:'1d8',secondario:true}};
const EVO_CALC=['addestrato','apparato_natatorio','armatura_naturale_migliorata','danno_naturale_migliorato','scalare','tiri_salvezza_migliorati',
  'bonus_ai_tiri_salvezza','resistenza','fiuto'].concat(Object.keys(EVO_ATT));
const EVO_SUB={addestrato:'abilita',bonus_ai_tiri_salvezza:'effetto',resistenza:'energia',danno_naturale_migliorato:'attacco',sanguinamento:'attacco',spingere:'attacco',trascinare:'attacco'};
const EFFETTI_TS=['[PAURA]','[VELENO]','[INFLUENZA MENTALE]','[MALATTIA]','[SONNO]','[PARALISI]','[METAMORFOSI]','[MORTE]'];
const ENERGIE=['acido','elettricità','freddo','fuoco'];
const evoluzioni=()=>tpLista('compagno_evoluto').filter(t=>EVO[t.scelta]);
const fontiTipo=le=>({comp:le.attive.some(s=>s.X.tipo==='compagno'),cav:le.attive.some(s=>s.X.tipo==='cavalcatura')});
/* Requisiti che l'app può controllare (avvisi, non bloccano: B) */
function requisitiTP(id){
  const le=livelloEff(), b=B[S.creatura], out=[], {comp,cav}=fontiTipo(le);
  if(!le.attive.length&&!le.ordinanza)out.push('una fonte di compagno o cavalcatura');
  switch(id){
    case 'cavalcabestie':if(livPersonaggio()<7)out.push('personaggio di 7° livello');break;
    case 'cavalcatura_mostruosa':if(le.E<4)out.push('livello effettivo 4°');break;
    case 'cavaliere_di_lupi':if(!cav)out.push('cavalcatura speciale');if(le.E<7&&!haTP('cavalcatura_ridotta'))out.push('Cavalcatura ridotta o livello effettivo 7°');break;
    case 'cavallo_addestrato_dalle_tribu':if(!b||!SDC.cavallo.includes(b.nome))out.push('un cavallo');break;
    case 'falconeria':if(b&&!SDC.rapace.includes(b.nome))out.push('un uccello rapace gigante');
    /* fall through */
    case 'bestia_totemica':case 'compagno_evoluto':case 'tattiche_del_branco':case 'compagno_melma':case 'compagno_parassita':case 'volto_amico':case 'stile_del_maestro_delle_bestie':
      if(!comp)out.push('compagno naturale');break;
    case 'compagno_vampirico':if(!le.attive.some(s=>s.L>=10))out.push('10° livello nella classe del compagno');break;
    case 'padronanza_della_cavalcatura_mostruosa':if(!haTP('cavalcatura_mostruosa'))out.push('Cavalcatura mostruosa');if(b&&b.padronanza&&le.E<b.padronanza.livello)out.push('livello effettivo '+b.padronanza.livello+'°');break;
    case 'spugna_magica':if(le.ordinanza||le.attive.some(s=>s.X.noCondividere))out.push('Condividere incantesimi');break;
    case 'cavaliere_dell_ippogrifo':if(!le.attive.some(s=>s.X.classe==='Ranger'))out.push('Ranger con Legame del cacciatore');break;
    case 'legame_del_cacciatore_migliorato':if(!le.attive.some(s=>s.X.classe==='Ranger'&&s.L>=9))out.push('Ranger di 9° livello');break;
  }
  return out;
}
/* Talenti di squadra dati anche al compagno: occupano un posto, salvo con il Custode del serraglio dal 3° (K) */
function squadraCompagno(le){
  const t=(S.talentiPadrone||[]).filter(x=>SQUADRA.includes(x.id)&&x.compagno);
  const gratis=le.attive.some(s=>s.X.id==='custode_serraglio'&&s.L>=3);
  return {lista:t,gratis,posti:gratis?0:t.length};
}

/* ---------- Dividersi (melme, R8): parti con Fatica e Ferita attuali; passi = taglie in meno ---------- */
const puoDividersi=b=>!!(b&&b.speciali.some(s=>/^Dividersi:/.test(s)));
const maxParte=(v,passi)=>Math.floor(v/Math.pow(2,-passi||0));
function dividi(c,i){
  if(!S.parti||!S.parti.length)S.parti=[{fat:c.fatica-S.danni.fatica,fer:c.ferita-S.danni.ferita,passi:0}];
  const p=S.parti[i];if(!p||p.morta)return 'Parte non valida.';
  if(S.parti.filter(x=>!x.morta).length>=4)return 'Ci sono già 4 parti: gli attacchi che la dividerebbero infliggono danni normali.';
  if(p.fat+p.fer<=10)return 'Una parte con 10 PF o meno non si divide: subisce danni normali.';
  const a={fat:Math.floor(p.fat/2),fer:Math.floor(p.fer/2),passi:(p.passi||0)-1};
  S.parti.splice(i,1,a,Object.assign({},a));
  return '';
}
function danniParte(i,n){const p=S.parti[i];const a=Math.min(n,p.fat);p.fat-=a;p.fer-=n-a;if(p.fer<0)p.morta=true;}
function curaParte(c,i,n){const p=S.parti[i];if(p.morta)return;const mf=maxParte(c.ferita,p.passi),mt=maxParte(c.fatica,p.passi);
  const a=Math.max(0,Math.min(n,mf-p.fer));p.fer+=a;p.fat=Math.min(mt,p.fat+n-a);}
function ricompatta(c){
  const vive=(S.parti||[]).filter(p=>!p.morta);
  const fat=Math.min(c.fatica,vive.reduce((a,p)=>a+p.fat,0)), fer=Math.min(c.ferita,vive.reduce((a,p)=>a+p.fer,0));
  S.danni={fatica:c.fatica-fat,ferita:c.ferita-fer};S.parti=[];
  return vive.length;
}
/* ---------- fonti e livello effettivo ---------- */
function statoFonti(){
  const attive=[],ordinanza=[];
  for(const f of S.fonti){
    const X=F[f.id];if(!X)continue;const L=Math.max(1,Math.min(20,+f.liv||1));
    if(L>=X.dal){
      let sc=(X.pienoDal&&L>=X.pienoDal)?0:X.scarto;
      if(f.simbiosi&&X.simbiosi!=null)sc=X.simbiosi;
      attive.push({X,L,e:Math.max(1,L+sc),sc});
    }else if(X.ordinanzaDa&&L>=X.ordinanzaDa)ordinanza.push({X,L});
  }
  return {attive,ordinanza};
}
function livPersonaggio(){const v=+S.livPg;if(v>0)return v;return Math.max(1,S.fonti.reduce((a,f)=>a+(+f.liv||0),0));}
/* b: creatura per cui si calcola (Signore della Caccia vale solo per il tipo scelto); predefinita quella scelta */
function livelloEff(b){
  const {attive,ordinanza}=statoFonti();
  if(!attive.length)return {E:ordinanza.length?1:0,base:0,sdc:0,ordinanza:ordinanza.length>0,attive,ord:ordinanza};
  const base=attive.reduce((a,s)=>a+s.e,0);
  let E=base;
  if(haTalento('ottimo_compagno'))E=Math.max(base,Math.min(base+4,livPersonaggio()));
  const bb=b===undefined?B[S.creatura]:b;
  const sdc=haTP('signore_della_caccia')&&bb&&SDC[sdcTipo()].includes(bb.nome)?1:0;   // dopo Ottimo compagno, senza il tetto
  return {E:Math.min(20,Math.max(1,E+sdc)),base,sdc,ordinanza:false,attive,ord:ordinanza};
}
function ammessoDa(b,X){
  const a=X.ammessi||{};
  if(b.esclusivo)return !!(a.esclusivi&&a.esclusivi.some(x=>b.esclusivo.includes(x)));
  let ok=false;
  if(a.categorie&&a.categorie.includes(b.categoria))ok=true;
  if(a.tipi&&b.tipi.some(t=>a.tipi.includes(t)))ok=true;
  if(a.nomi&&a.nomi.includes(b.nome))ok=true;
  if(a.nonAcquatico&&b.tipi.includes('acquatico'))ok=false;
  return ok;
}
/* Talenti del padrone che ammettono una creatura in deroga alle fonti (design v3, C) */
function viaTalento(b,le){
  if(b.esclusivo)return '';
  const comp=le.attive.some(s=>s.X.tipo==='compagno'), cav=le.attive.some(s=>s.X.tipo==='cavalcatura');
  if(b.categoria==='bestia magica'){
    if(haTP('cavalcatura_mostruosa'))return 'Cavalcatura mostruosa';
    if(b.id==='ippogrifo'&&haTP('cavaliere_dell_ippogrifo')&&le.attive.some(s=>s.X.classe==='Ranger'))return 'Cavaliere dell\'ippogrifo';
    return '';
  }
  if(b.categoria==='melma')return haTP('compagno_melma')&&comp?'Compagno melma':'';
  if(b.categoria==='parassita'&&haTP('compagno_parassita')&&comp)return 'Compagno parassita';
  if(b.nome==='Cane di grossa taglia, Lupo, Iena'&&haTP('cavaliere_di_lupi')&&cav)return 'Cavaliere di lupi';
  if(haTP('cavalcabestie'))return 'Cavalcabestie';
  return '';
}
/* {ok, via: talento che la ammette, dal: livello d'ingresso non ancora raggiunto (melme, R1)} */
function statoAmm(b){
  const le=livelloEff(b);
  if(le.ordinanza)return {ok:le.ord.some(o=>(o.X.ordinanzaNomi||FD.ordinanza).includes(b.nome)),via:''};
  if(!le.attive.length)return {ok:false,via:''};
  if(b.talento){
    const via=viaTalento(b,le);
    if(!via)return {ok:false,via:''};
    if(b.disponibile&&le.E<b.disponibile)return {ok:false,via,dal:b.disponibile};
    return {ok:true,via};
  }
  if(le.attive.every(s=>ammessoDa(b,s.X)))return {ok:true,via:''};
  const via=viaTalento(b,le);
  return {ok:!!via,via};
}
function ammesso(b){return statoAmm(b).ok;}
const nuovoMondo=()=>statoFonti().attive.find(s=>s.X.titanica);

/* ---------- talenti ---------- */
function talentiBonus(E,b,le){
  const out=[];
  if(b&&b.categoria==='melma')return out;   // le melme non hanno talenti, nemmeno bonus (R3)
  if(!le.ordinanza&&E>=2&&b&&b.categoria!=='vegetale')out.push({nome:'Addestramento nelle bardature leggere',da:'Bardatura'});
  if(E>=9)out.push({nome:'Multiattacco',da:'Tabella del compagno (9°)'});
  if(b)for(const s of b.speciali.concat(avanzamentoAttivo(b,E)?b.avanzamento.speciali:[])){const m=s.match(/[Oo]ttiene (.+?) come talento bonus/);if(m)out.push({nome:m[1],da:'Creatura'});}
  for(const s of le.attive)for(const t of (s.X.talentiBonus||[]))if(s.L>=t.liv)out.push({nome:t.nome,da:s.X.nome});
  return out;
}
const haTalento=id=>S.talenti.some(t=>t.id===id);
function nomiTalenti(){const E=livelloEff().E,b=B[S.creatura];return S.talenti.map(t=>(TS[t.id]||GEN[t.id]||{}).nome||'').concat(talentiBonus(E,b,livelloEff()).map(t=>t.nome)).map(n=>n.toLowerCase());}
function requisiti(t,c){
  const r=t.requisiti||'';const out=[];if(!r)return out;const nomi=nomiTalenti();
  let m;
  if((m=r.match(/Bonus di attacco base \+(\d+)/))&&c.bab<+m[1])out.push('BAB +'+m[1]);
  if(/Taglia grande o superiore/.test(r)&&TAGLIE.indexOf(c.taglia)<5)out.push('taglia grande');
  if(/Taglia enorme o superiore/.test(r)&&TAGLIE.indexOf(c.taglia)<6)out.push('taglia enorme');
  if((m=r.match(/Personaggio di (\d+)° livello/))&&livPersonaggio()<+m[1])out.push('personaggio di '+m[1]+'° livello');
  if((m=r.match(/Forza (\d+)/))&&c.car.For<+m[1])out.push('Forza '+m[1]);
  if((m=r.match(/Costituzione (\d+)/))&&c.car.Cos<+m[1])out.push('Costituzione '+m[1]);
  if(/(^|; ?)Armatura naturale[;.]/.test(r)&&!(c.nat-S.talenti.filter(t=>t.id==='armatura_naturale_migliorata').length>0))out.push('armatura naturale');
  if(/(Privilegio di classe )?Devozione( \(capacità|\.|$)/.test(r)&&c.E<6)out.push('Devozione (6°)');
  if(/(Privilegio di classe )?Eludere( \(capacità|\.|$)/.test(r)&&c.E<3)out.push('Eludere (3°)');
  if(/Tre o più attacchi naturali/.test(r)&&c.nAtt<3)out.push('tre attacchi naturali');
  if(/non acquatico/.test(r)&&c.b.tipi.includes('acquatico'))out.push('non acquatico');
  if(/tipo animale o parassita/.test(r)&&c.b.categoria==='vegetale')out.push('animale o parassita');
  if(/Possedere almeno un attacco speciale/.test(r)&&!c.b.speciali.length)out.push('un attacco speciale');
  if(/quattro o più zampe/.test(r))out.push('?quattro zampe');
  for(const mm of r.matchAll(/(Acrobazia|Furtività|Percezione|Intimidire|Raggirare) (\d+) grad[oi]/g))if((S.gradi[mm[1]]||0)<+mm[2])out.push(mm[1]+' '+mm[2]+' gradi');
  for(const n of ['Attento','Intercettare pericolo','Carica potente','Attacco poderoso','Spingere migliorato','Arma accurata','Addestramento nelle bardature leggere','Intesa perfetta']){
    const re=new RegExp('(^|[;,:] ?)'+n+'(?! migliorat)','i');
    if(re.test(r)&&!nomi.includes(n.toLowerCase())&&t.nome!==n)out.push(n);
  }
  return out;
}

/* ---------- motore del compagno ---------- */
/* ---------- motore del compagno ---------- */
function avanzamentoAttivo(b,E){return b.avanzamento&&b.avanzamento.livello&&E>=b.avanzamento.livello&&S.sceltaAv!=='car';}
/* Resistenze: unisce testi delle fonti e valori dei talenti tenendo il più alto per energia e per tipo di RD (F) */
function uniscDifese(testi,re,rd){
  for(const t of testi){
    let m=t.match(/RD (\d+)\/(\w+)/);if(m)rd[m[2]]=Math.max(rd[m[2]]||0,+m[1]);
    m=t.match(/RE \(([^)]*)\) (\d+)/);if(m)for(const e of m[1].split(/,\s*|\s+e\s+/))if(e.trim())re[e.trim()]=Math.max(re[e.trim()]||0,+m[2]);
  }
  const out=Object.entries(rd).map(([k,v])=>'RD '+v+'/'+k);
  const en=Object.entries(re).sort();if(en.length)out.push('RE '+en.map(([k,v])=>k+' '+v).join(', '));
  return out;
}
/* opz.passi: taglie in più o in meno (parti di una melma divisa, R8) */
function calcola(opz){
  opz=opz||{};
  const le=livelloEff(), E=le.E, b=B[S.creatura];
  if(!E||!b)return null;
  const melma=b.categoria==='melma';
  const row=TAB[E-1], dv=row.dv, a8=dv>=8;
  const orig={};const da=(k,t)=>{(orig[k]=orig[k]||[]).push(t);};
  let taglia=b.taglia, can=b.ca_nat||0, car={...b.car}, att=b.attacchi, vel={...b.velocita}, spec=[...b.speciali], altri=[...(b.altro||[])];
  const av=b.avanzamento||{};
  const avOn=av.livello&&E>=av.livello;
  if(avOn){
    if(S.sceltaAv==='car'){car.Des+=2;car.Cos+=2;}
    else{
      if(av.taglia)taglia=av.taglia; can+=av.ca_nat||0;
      for(const k in (av.mod_car||{}))car[k]=(car[k]||0)+av.mod_car[k];
      if(av.attacchi&&av.attacchi.length)att=av.attacchi;
      if(av.velocita)Object.assign(vel,av.velocita);
      spec=spec.concat(av.speciali||[]); altri=altri.concat(av.altro||[]);
    }
  }
  car.For+=row.fd; car.Des+=row.fd;
  const nAum=[8,13,20].filter(x=>E>=x).length;
  for(let i=0;i<nAum;i++){const k=S.aumenti[i]||'For';car[k]=(car[k]||0)+1;}
  for(const s of le.attive)for(const k in (s.X.bonusCar||{}))car[k]+=s.X.bonusCar[k];
  if(S.richiamo&&car[S.richiamo]!=null)car[S.richiamo]+=2;
  // Bestia totemica: aspetto animale con i DV del compagno (E)
  const asp=haTP('bestia_totemica')?tpScelta('bestia_totemica'):'', aspN=asp&&ASP[asp]?'Bestia totemica ('+ASP[asp].nome+')':'';
  const aspCar={lince:'Des',orso:'Cos',toro:'For'}[asp];
  if(aspCar&&car[aspCar]!=null){car[aspCar]+=a8?4:2;da(aspCar,sg(a8?4:2)+' '+aspN);}
  // Compagno evoluto: attacchi nuovi (dado del Vol. 2, portato alla taglia del compagno) e altre evoluzioni
  const evo=evoluzioni(), nEvo=id=>evo.filter(e=>e.scelta===id).length;
  const nuovi=evo.filter(e=>EVO_ATT[e.scelta]).map(e=>{const x=EVO_ATT[e.scelta];return {n:x.n||1,nome:x.nome,dado:stepDado(x.dado,TAGLIE.indexOf(taglia)-4),nota:null,extra:null,secondario:!!x.secondario,molt:x.molt,da:'Compagno evoluto'};});
  // Padronanza della cavalcatura mostruosa (J)
  const padr=b.padronanza&&haTP('padronanza_della_cavalcatura_mostruosa')&&E>=b.padronanza.livello?b.padronanza.testo:'';
  if(padr){
    const m=padr.match(/\+(\d+) m alla velocità di (Nuotare|Volare|Scalare)/);
    if(m){const k=m[2].toLowerCase();vel[k]=(vel[k]||0)+(+m[1]);da('vel','+'+m[1]+' m '+m[2]+' (Padronanza)');}
    const ma=padr.match(/attacco secondario di ([A-Za-zÀ-ú ]+?) \((\d+d\d+)/);
    if(ma)nuovi.push({n:1,nome:ma[1],dado:ma[2],nota:null,extra:null,secondario:true,da:'Padronanza'});
    if(/trasportare un cavaliere/.test(padr)&&vel.nota)delete vel.nota;
    if(!ma&&!m||/ululato|trasportare/.test(padr))spec.push('Padronanza: '+padr.charAt(0).toUpperCase()+padr.slice(1));
  }
  if(nuovi.length)att=(att.length?att:[[]]).map(g=>g.concat(nuovi));
  let stepTit=0;const nm=nuovoMondo();
  if(nm&&nm.L>=9){taglia=tagliaPiu(taglia,1);stepTit=1;const n=[9,13,17].filter(x=>nm.L>=x).length;car.For+=2*n;car.Cos+=2*n;}
  const tagliaNat=taglia, passiEff=effSomma('taglia')+(opz.passi||0);
  if(passiEff){const i0=TAGLIE.indexOf(taglia);taglia=tagliaPiu(taglia,passiEff);stepTit+=TAGLIE.indexOf(taglia)-i0;}
  for(const k of CAR)if(car[k]!=null)car[k]+=effCar(k);
  const M=Object.fromEntries(CAR.map(k=>[k,car[k]==null?0:mod(car[k])]));
  const tm=TMOD[taglia]||TMOD.media;
  const tmCMB=haTalento('massiccio')?(TMOD[tagliaPiu(taglia,1)]||tm)[3]:tm[3];
  // PF
  let pfAuto=8+5*(dv-1)+M.Cos*dv; if(haTalento('robustezza'))pfAuto+=3+Math.max(0,dv-3);
  let pf=S.pfManuali!==''&&+S.pfManuali>0?+S.pfManuali:pfAuto;
  const falc=le.attive.find(s=>s.X.metaPFfinoA&&s.L<=s.X.metaPFfinoA);
  if(falc)pf=Math.floor(pf/2);
  pf=Math.max(1,pf);
  const fatica=Math.floor(pf/2), ferita=pf-fatica;
  // bardatura (niente per vegetali e melme, R6)
  const noBard=b.categoria==='vegetale'||melma;
  const bd=noBard?BARD['']:(BARD[S.bard]||BARD['']);
  const nomiT=nomiTalenti();
  const puoMedia=nomiT.includes('addestramento nelle bardature medie');
  const puoLeggera=nomiT.includes('addestramento nelle bardature leggere');
  let bardOk=noBard||!S.bard||(bd.med?puoMedia:puoLeggera);
  const bdEff=bardOk?bd:BARD[''];
  const desCA=Math.min(M.Des,bdEff.des);
  const schiv=haTalento('schivare')||asp==='gatto'?1:0;
  if(asp==='gatto'&&!haTalento('schivare'))da('CA','+1 schivare ('+aspN+')');
  const falcS=haTP('falconeria')&&SDC.rapace.includes(b.nome)?tpScelta('falconeria'):'';
  const falcCA=falcS==='ca'?1:0;if(falcCA)da('CA','+1 schivare (Falconeria)');
  can+=S.talenti.filter(t=>t.id==='armatura_naturale_migliorata').length;
  const evoAN=Math.min(nEvo('armatura_naturale_migliorata'),E>=10?2:1);
  if(evoAN){can+=2*evoAN;da('CA',sg(2*evoAN)+' naturale (Compagno evoluto)');}
  const nat=can+row.an;
  const potB=bdEff.ca?(+S.potBard||0):0;
  const CA=10+desCA+tm[0]+nat+bdEff.ca+potB+schiv+falcCA+effSomma('ca');
  const contatto=10+desCA+tm[0]+schiv+falcCA+effSomma('caCont');
  const impreparato=10+Math.min(0,desCA)+tm[0]+nat+bdEff.ca+potB+effSomma('caImpr');
  // TS
  let bonusTS=0;for(const s of le.attive)bonusTS+=s.X.bonusTS||0;
  if(S.trovatoAmbiente)bonusTS+=1;
  const evoTS=Math.min(nEvo('tiri_salvezza_migliorati'),E>=10?2:1);
  if(evoTS){bonusTS+=evoTS;da('TS','+'+evoTS+' (Compagno evoluto)');}
  const prim=nm&&nm.L>=14?3:0;
  const falcV=falcS==='vol'?2:0;if(falcV)da('V','+2 morale (Falconeria)');
  const ts={T:row.t+M.Cos+bonusTS+prim+(haTalento('tempra')?2:0)+effSomma('T'),R:row.r+M.Des+bonusTS+prim+(haTalento('riflessi')?2:0)+effSomma('R'),V:row.v+M.Sag+bonusTS+falcV+(haTalento('volonta')?2:0)+effSomma('V')};
  const devo=E>=6?(nm&&nm.L>=14?6:4):0;
  // attacchi
  const accurata=haTalento('arma_accurata');
  const fAtt=accurata?Math.max(M.For,M.Des):M.For;
  const multi=!melma&&(E>=9||haTalento('multiattacco'));
  const focal=S.talenti.filter(t=>t.id==='arma_focalizzata').map(t=>t.att);
  const migl=S.talenti.filter(t=>t.id==='attacco_naturale_migliorato').map(t=>t.att);
  const dnm=evo.filter(e=>e.scelta==='danno_naturale_migliorato').map(e=>e.sub);
  const warn=[];
  for(const n of new Set(dnm))if(migl.includes(n))warn.push('Danno naturale migliorato e Attacco naturale migliorato non si cumulano sullo stesso attacco ('+n+'): vale uno solo.');
  const falcT=falcS==='tpc'?1:0;if(falcT)da('tpc','+1 morale (Falconeria)');
  const gruppi=att.map(g=>{
    const nat=g.filter(a=>a.dado||a.nota);
    const tot=nat.reduce((a,x)=>a+(x.n||1),0);
    let righe=[];
    for(const a of g){
      if(!a.dado&&!a.nota){righe.push({testo:a.testo||a.nome});continue;}
      const sec=!!a.secondario;
      let penSec=sec?(multi&&tot>=3?-2:-5):0;
      const passiDado=Math.max(migl.filter(x=>x===a.nome).length,dnm.includes(a.nome)?1:0);
      let dado=a.dado; if(dado){dado=stepDado(dado,stepTit+passiDado);}
      let molt=sec?.5:(tot===1?1.5:1);
      if(/mezzo il bonus di Forza/.test((a.nota||'')+(a.extra||''))||a.molt)molt=1.5;
      const dmgMod=M.For>0?Math.floor(M.For*molt):(sec?Math.floor(M.For/2):M.For);
      const tpc=row.bab+(a.dado?fAtt:M.Des)+tm[0]+penSec+(focal.includes(a.nome)?1:0)+(a.dado?falcT:0)+effSomma('tpc');
      const dadoNota=!a.dado&&a.nota?(a.nota.match(/(\d+d\d+)/)||[])[1]:null;
      const dm=dmgMod+(dado?effSomma('danni'):0);
      const danno=dado?dado+(dm?sg(dm):''):(dadoNota||'—');
      const piu=a.extra?a.extra.replace(/^una volta e mezzo il bonus di Forza$/,''):'';
      let nota=a.dado&&a.nota?a.nota.replace(/^\+?1? ?volta e mezzo il bonus di Forza/,'').trim():'';
      const suff=nota?(/^\/?\d/.test(nota)?(nota.startsWith('/')?nota:'/'+nota):' '+nota):'';
      const extra=[!a.dado?[a.nota,a.extra].filter(Boolean).join(', '):'',a.da?'da '+a.da:''].filter(Boolean).join(' · ');
      righe.push({nome:(a.n>1?a.n+' ':'')+a.nome,tpc,danno:danno+suff+(piu?' più '+piu:''),extra,sec,dist:!a.dado});
    }
    if(multi&&tot<3){const p=righe.find(r=>r.nome&&!r.sec&&!r.dist);if(p)righe.push({...p,nome:p.nome.replace(/^\d+ /,'')+' (Multiattacco)',tpc:p.tpc-5,extra:p.extra});}
    return righe;
  });
  const nAtt=att.length?att[0].reduce((a,x)=>a+((x.dado||x.nota)?(x.n||1):0),0):0;
  const bmc=row.bab+M.For+tmCMB+effSomma('bmc'), dmc=10+row.bab+M.For+M.Des+tmCMB+effSomma('dmc');
  // velocità
  for(let i=0;i<nEvo('apparato_natatorio');i++){vel.nuotare=(vel.nuotare||0)+6;da('vel','+6 m Nuotare (Compagno evoluto)');}
  if(nEvo('scalare')&&vel.terra){const s=vel.terra/2;if(!(vel.scalare>=s)){vel.scalare=s;da('vel','Scalare '+num(s)+' m (Compagno evoluto)');}}
  const velE={...vel}; if(bdEff.med&&velE.terra)velE.terra=Math.max(1.5,velE.terra-3);
  if(asp==='ghepardo'&&velE.terra!=null){velE.terra+=a8?6:3;da('vel','+'+(a8?6:3)+' m su terreno ('+aspN+')');}
  if(effSomma('vel')&&velE.terra!=null)velE.terra=Math.max(0,velE.terra+effSomma('vel'));
  // abilità (le melme non ne hanno, R3)
  const punti=melma?0:row.ab+(M.Int>0?M.Int*dv:0);
  const speso=ABIL.reduce((a,[n])=>a+(+S.gradi[n]||0),0);
  const velBonus={Nuotare:vel.nuotare?8:0,Scalare:vel.scalare?8:0,Volare:vel.volare?8:0};
  const bonAb={};const addAb=(n,v,t)=>{bonAb[n]=(bonAb[n]||0)+v;da('ab:'+n,sg(v)+' '+t);};
  const vAsp=a8?6:4;
  if(asp==='falco')addAb('Percezione',vAsp,aspN);
  if(asp==='rospo'){addAb('Nuotare',vAsp,aspN);addAb('Acrobazia',vAsp,aspN+', saltare');}
  if(asp==='scimmia')addAb('Scalare',vAsp,aspN);
  if(asp==='topo')addAb('Furtività',vAsp,aspN);
  for(const e of evo)if(e.scelta==='addestrato'&&ABIL.some(([n])=>n===e.sub))addAb(e.sub,5,'Compagno evoluto (Addestrato)');
  const abil=ABIL.map(([n,k])=>{
    const g=+S.gradi[n]||0;
    let t=g+M[k]+(g>0?3:0)+(velBonus[n]||0)+(bonAb[n]||0);
    if(n==='Furtività')t+=tm[1]; if(n==='Volare')t+=tm[2];
    if(['Acrobazia','Artista della Fuga','Furtività','Nuotare','Scalare','Volare'].includes(n))t+=bdEff.pen;
    if(n==='Percezione'&&haTalento('attento'))t+=2;
    return {n,k,g,t,troppi:g>dv,da:orig['ab:'+n]||[]};
  });
  // sensi
  const sensi=b.sensi?b.sensi.split(/,\s*/):[];
  const addSenso=(s,t)=>{if(!sensi.some(x=>x.toLowerCase().startsWith(s.split(' ')[0].toLowerCase()))){sensi.push(s);da('sensi',s+' ('+t+')');}};
  const celeste=haTP('compagno_celestiale'), vampiro=haTP('compagno_vampirico');
  if(celeste)addSenso('Scurovisione 18 m','Compagno celestiale');
  if(asp==='lupo')addSenso('Fiuto',aspN);
  if(asp==='pipistrello'){addSenso('Scurovisione 18 m',aspN);if(dv>=15)addSenso('Percezione cieca 3 m',aspN);}
  if(nEvo('fiuto'))addSenso('Fiuto','Compagno evoluto');
  // privilegi
  const noCond=le.ordinanza||le.attive.some(s=>s.X.noCondividere);
  const priv=PRIV.filter(([l,n])=>E>=l&&!(le.ordinanza&&(n==='Legame'||n==='Condividere incantesimi'))&&!(noCond&&n==='Condividere incantesimi')&&!((n==='Bardatura'||n==='Cavalcatura')&&noBard)&&!(melma&&n==='Multiattacco')).map(([l,n])=>melma&&n==='Legame'?'Legame (solo ordini semplici: attaccare, venire, difendere, restare)':n);
  if(avOn)priv.push(S.sceltaAv==='car'?'Avanzamento: +2 Destrezza e +2 Costituzione':'Avanzamento della creatura ('+av.livello+'°)');
  for(let i=0;i<nAum;i++)priv.push('Aumento di caratteristica: +1 '+(S.aumenti[i]||'For'));
  // fonti e talenti: resistenze, riduzioni, note
  const testiFonti=[];
  for(const s of le.attive)for(const r of (s.X.resistenze||[]))if(s.L>=r.liv)testiFonti.push(r.testo);
  const re={},rd={};
  if(celeste){const v=dv>=11?15:dv>=5?10:5;for(const e of ['acido','elettricità','freddo'])re[e]=v;if(dv>=5)rd.male=dv>=11?10:5;}
  for(const e of evo)if(e.scelta==='resistenza'&&ENERGIE.includes(e.sub))re[e.sub]=Math.max(re[e.sub]||0,E<6?5:5+5*(1+Math.floor((E-6)/3)));
  const extra=Object.keys(re).length||Object.keys(rd).length?uniscDifese(testiFonti,re,rd):testiFonti.slice();
  for(const s of le.attive){
    if(s.X.ri&&s.L>=s.X.ri.dal)extra.push('RI '+(s.X.ri.base+s.L));
    if(s.X.rd&&s.L>=s.X.rd.dal)extra.push('RD '+(s.X.rd.base+Math.floor((s.L-s.X.rd.dal)/s.X.rd.ogni))+'/'+s.X.rd.tipo);
  }
  for(const e of evo)if(e.scelta==='bonus_ai_tiri_salvezza'&&e.sub)extra.push('+3 ai TS contro '+e.sub+' (Compagno evoluto)');
  if(vampiro)extra.push('cura rapida 5 (Compagno vampirico)');
  if(melma)extra.push('immune a [INFLUENZA MENTALE], [VELENO], [SONNO], [METAMORFOSI], [PARALISI] e [STORDIMENTO]; niente colpi critici, fiancheggiamento né danni di precisione (tratti delle melme)');
  const tipo=[melma?'melma':b.categoria==='bestia magica'||celeste?'bestia magica'+(celeste?' (celestiale)':''):b.categoria].concat(vampiro?['non morto (Compagno vampirico)']:[]).join(', ');
  const note=[];for(const s of le.attive.concat(le.ord))for(const n of (s.X.note||[]))if(s.L>=n.liv)note.push({fonte:s.X.nome,testo:n.testo});
  if(asp==='serpente')note.push({fonte:aspN,testo:'Bonus '+sg(a8?4:2)+' ai tiri per colpire con gli attacchi di opportunità e di schivare '+sg(a8?4:2)+' alla CA contro gli attacchi di opportunità.'});
  if(asp&&le.attive.some(s=>s.X.id==='custode_serraglio'))note.push({fonte:aspN,testo:'Se il custode del serraglio applica al compagno lo stesso aspetto, i benefici non si cumulano.'});
  // CD nelle capacità
  const cd=k=>10+Math.floor(dv/2)+(M[{Forza:'For',Destrezza:'Des',Costituzione:'Cos',Saggezza:'Sag',Carisma:'Car',carisma:'Car'}[k]]||0);
  const specCD=spec.map(s=>s.replace(/CD 10 \+ metà DV \+ bonus di (Forza|Destrezza|Costituzione|Saggezza|Carisma|carisma)\)?/g,(m,k)=>'CD '+cd(k)));
  // melme: acido sugli oggetti (R10), ordini semplici (R5)
  if(melma){
    const acido=b.speciali.find(s=>/^Acido:/.test(s))||'';
    if(acido&&!/non danneggia gli oggetti/.test(acido))specCD.push('Acido e oggetti: un oggetto corroso ottiene 1 livello di danneggiamento (scheggiato → rotto → distrutto) se chi lo porta fallisce un Tiro Salvezza su Riflessi con CD '+cd('Costituzione')+'; al massimo 1 livello per round per oggetto; la pietra non è intaccata.');
  }
  if(vel.volare&&livPersonaggio()<17)altri.push('Volo: fino al 17° livello del personaggio vola al massimo a 1 m da terra (Vol. 1, Volare).');
  // avvisi
  const sa=statoAmm(b);
  if(!bardOk)warn.push('La bardatura scelta richiede '+(bd.med?'Addestramento nelle bardature medie':'Addestramento nelle bardature leggere')+': non è applicata.');
  if(sa.dal)warn.push(b.nome+' è disponibile dal '+sa.dal+'° livello effettivo (Compagno melma).');
  else if(!sa.ok)warn.push('Questa creatura non è ammessa dalle fonti attive.');
  if(b.requisitiAgg)warn.push('Requisiti aggiuntivi (da verificare): '+b.requisitiAgg+'.');
  if(sa.via==='Cavalcabestie'&&livPersonaggio()<7)warn.push('Cavalcabestie richiede un personaggio di 7° livello.');
  const ridotta=haTP('cavalcatura_ridotta');
  if(le.attive.some(s=>s.X.ammessi&&s.X.ammessi.cavalcabile)&&(ridotta?TAGLIE.indexOf(taglia)<TAGLIE.indexOf(S.taglia):TAGLIE.indexOf(taglia)<=TAGLIE.indexOf(S.taglia)))warn.push(ridotta?'Anche con Cavalcatura ridotta la creatura deve essere almeno della taglia del padrone.':'Per essere cavalcata la creatura deve essere di taglia superiore al padrone (o della stessa taglia con il talento Cavalcatura ridotta).');
  if(speso>punti)warn.push(melma?'Le melme non hanno gradi di abilità: togli i gradi assegnati.':'Gradi di abilità assegnati: '+speso+' su '+punti+'.');
  const sq=squadraCompagno(le);
  const maxTal=melma?0:row.tal;
  const nTal=S.talenti.length+sq.posti;
  if(melma&&(S.talenti.length||sq.lista.length))warn.push('Le melme non hanno talenti (né di squadra): togli quelli assegnati al compagno.');
  else if(nTal>maxTal)warn.push('Talenti scelti: '+nTal+' su '+maxTal+(sq.posti?' (compresi '+sq.posti+' di squadra)':'')+'.');
  if(haTalento('ottimo_compagno')&&!le.ordinanza&&!(+S.livPg>0)&&Math.min(le.base+4,livPersonaggio())-le.base<4)warn.push('Ottimo compagno vale fino al livello del personaggio: indica il livello totale (tutte le classi) nella scheda Padrone.');
  if(haTP('falconeria')&&!falcS)warn.push('Falconeria vale solo con un uccello rapace gigante.');
  // talenti del padrone solo testo (M) e di squadra (K)
  const dalPadrone=[];
  for(const t of (S.talentiPadrone||[])){
    const d=TP[t.id];if(!d)continue;
    if(TP_TESTO.includes(t.id)&&t.id!=='cavalcatura_ridotta')dalPadrone.push({id:t.id,nome:d.nome,testo:d.testo,ok:true});
    else if(SQUADRA.includes(t.id))dalPadrone.push({id:t.id,nome:d.nome,testo:d.testo,ok:!!t.compagno,nota:t.compagno?(sq.gratis?'squadra: anche il compagno (gratis, Custode del serraglio)':'squadra: anche il compagno'):'squadra: vale solo se lo ha anche il compagno'});
  }
  if(haTP('cavaliere_dell_ippogrifo')&&b.id==='ippogrifo')dalPadrone.push({id:'cavaliere_dell_ippogrifo',nome:TP.cavaliere_dell_ippogrifo.nome,testo:'Bonus +2 alle prove di Cavalcare in sella al proprio ippogrifo; entro 6 m dal padrone l\'ippogrifo ha bonus +2 ai Tiri Salvezza contro gli effetti di [PAURA].',ok:true});
  const evoTesto=evo.filter(e=>!EVO_CALC.includes(e.scelta)||e.scelta==='bonus_ai_tiri_salvezza'&&!e.sub).map(e=>({nome:EVO[e.scelta].nome+(e.sub?' ('+e.sub+')':''),testo:EVO[e.scelta].testo}));
  return {E,le,b,row,taglia,can,nat,car,M,tm,pf,pfAuto,fatica,ferita,falc:!!falc,CA,contatto,impreparato,ts,devo,gruppi,nAtt,bmc,dmc,vel:velE,punti,speso,abil,priv,extra,note,spec:specCD,altri,warn,bd:bdEff,bardOk,maxTal,nTal,squadra:sq,
    iniz:M.Des+(haTalento('iniziativa')?4:0)+effSomma('iniz'),avOn,dv,bab:row.bab,tagliaNat,spazio:SPAZIO[taglia]||'',nEff:effAttivi().length,
    melma,noBard,sensi:sensi.join(', '),tipo,orig,via:sa.via,dalPadrone,evoTesto,curaRapida:vampiro?5:0,dividersi:puoDividersi(b)};
}

/* ---------- esportazione: lo stato è il primo argomento ---------- */
const conS=fn=>function(st,...a){const p=S;S=st;try{return fn(...a);}finally{S=p;}};
const API={init,mod,sg,num,CAR,CAR_N,TAB,PRIV,TAGLIE,TMOD,tagliaPiu,DADI,stepDado,SPAZIO,MODCAMPI,BARD,ABIL,GENERICI,GEN,INSEDIAMENTI,RIT,
  SDC,SDC_N,TP_GRUPPI,SQUADRA,FAMIGLI,FALCONERIA,EVO_SUB,EVO_CALC,EFFETTI_TS,ENERGIE,TAL_RINOMINATI,TAL_TOLTI,migraTalenti,migraEffetti,ammessoDa,puoDividersi,maxParte,
  get BESTIARIO(){return BESTIARIO;},get FD(){return FD;},get TALENTI(){return TALENTI;},get VOL2(){return VOL2;},
  get B(){return B;},get F(){return F;},get TS(){return TS;},get TP(){return TP;},get EVO(){return EVO;},get ASP(){return ASP;}};
for(const [k,fn] of Object.entries({effAttivi,effSomma,statoFonti,livPersonaggio,livelloEff,statoAmm,ammesso,nuovoMondo,talentiBonus,haTalento,haTP,tpLista,tpScelta,
  sdcTipo,nomiTalenti,requisiti,requisitiTP,avanzamentoAttivo,calcola,squadraCompagno,dividi,danniParte,curaParte,ricompatta}))API[k]=conS(fn);
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.Motore=API;
})(typeof window!=='undefined'?window:this);
