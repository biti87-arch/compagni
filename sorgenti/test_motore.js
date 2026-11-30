/* Verifica del motore (motore.js) sui dati di sorgenti/: stampa solo errori e conteggi.
   Uso: node sorgenti/test_motore.js
   1. tutte le fonti × livelli 1–20 × creature ammesse: nessuna eccezione, nessun NaN;
   2. lo stesso con i talenti del padrone che allargano il Bestiario (bestie magiche, melme, parassiti…);
   3. casi dei talenti calcolati, melme ai livelli d'ingresso (design del Bestiario v2.6), Dividersi e Ricompatta. */
const fs=require('fs'),path=require('path');
const R=__dirname, J=f=>JSON.parse(fs.readFileSync(path.join(R,f),'utf8'));
const M=require('./motore.js').init({BESTIARIO:J('bestiario.json'),FD:J('fonti.json'),TALENTI:J('talenti.json'),VOL2:J('vol2.json')});
let errori=0, prove=0, casi=0;
const err=(...a)=>{errori++;if(errori<=40)console.log('ERRORE',...a);};
const stato=o=>Object.assign({taglia:'media',fonti:[{id:'druido',liv:1}],livPg:'',creatura:'',sceltaAv:'creatura',aumenti:['Car','Car','Car'],richiamo:'',trovatoAmbiente:false,
  talenti:[],liberi:'',gradi:{},bard:'',potBard:0,effetti:[],pfManuali:'',danni:{fatica:0,ferita:0},riservaUsata:0,talentiPadrone:[],parti:[]},o);
function numeri(c){
  const v=[c.CA,c.contatto,c.impreparato,c.pf,c.fatica,c.ferita,c.ts.T,c.ts.R,c.ts.V,c.bmc,c.dmc,c.iniz,c.punti];
  for(const g of c.gruppi)for(const r of g)if(r.nome)v.push(r.tpc);
  for(const a of c.abil)v.push(a.t);
  return v.every(x=>typeof x==='number'&&isFinite(x));
}
function giro(tp){
  let n=0;
  for(const f of M.FD.fonti)for(let L=1;L<=20;L++)for(const b of M.BESTIARIO){
    const S=stato({fonti:[{id:f.id,liv:L}],creatura:b.id,talentiPadrone:tp});
    if(!M.ammesso(S,b))continue;
    try{const c=M.calcola(S);prove++;n++;if(!c||!numeri(c))err('NaN',f.id,L,b.id,JSON.stringify(tp));}
    catch(e){err('eccezione',f.id,L,b.id,e.message);}
  }
  return n;
}
const n1=giro([]);
const n2=giro(['cavalcabestie','compagno_parassita','cavaliere_di_lupi','cavalcatura_mostruosa','cavaliere_dell_ippogrifo','compagno_melma',
  'compagno_celestiale','compagno_vampirico','padronanza_della_cavalcatura_mostruosa','cavalcatura_ridotta'].map(id=>({id})).concat(
  [{id:'bestia_totemica',scelta:'lince'},{id:'signore_della_caccia',scelta:'cane'},{id:'falconeria',scelta:'ca'},
   {id:'compagno_evoluto',scelta:'morso'},{id:'compagno_evoluto',scelta:'resistenza',sub:'fuoco'},{id:'compagno_evoluto',scelta:'scalare'},
   {id:'guarigione_condivisa',compagno:true}]));

/* ---------- casi ---------- */
function caso(nome,cond,dett){casi++;if(!cond)err(nome,dett===undefined?'':JSON.stringify(dett));}
const att=c=>c.gruppi[0].filter(r=>r.nome);
const melma=[{id:'compagno_melma'}];
// melme ai livelli d'ingresso: CA, PF, primo attacco, CD (Bestiario v2.6, design: «Verifica ai livelli d'ingresso»)
for(const [id,L,ca,pf,tpc,danno] of [['cubo_gelatinoso',7,13,63,5,'1d6+3'],['melma_grigia',10,14,93,10,'1d6+6'],['gelatina_ocra',10,14,75,8,'2d4+4'],['protoplasma_nero',13,16,91,11,'2d6+7']]){
  const S=stato({fonti:[{id:'druido',liv:L}],creatura:id,talentiPadrone:melma});
  const c=M.calcola(S), a=att(c)[0];
  caso('melma '+id,c.CA===ca&&c.pf===pf&&a.tpc===tpc&&a.danno.startsWith(danno)&&att(c).length===1&&c.punti===0&&c.maxTal===0,{CA:c.CA,pf:c.pf,a,n:att(c).length});
  caso('melma senza bardatura e cavalcatura '+id,!c.priv.some(p=>/Bardatura|Cavalcatura|Multiattacco/.test(p))&&c.noBard);
  const S2=stato({fonti:[{id:'druido',liv:L-1}],creatura:id,talentiPadrone:melma});
  caso('melma prima del livello '+id,M.statoAmm(S2,M.B[id]).dal===L&&!M.ammesso(S2,M.B[id]));
}
{const c=M.calcola(stato({fonti:[{id:'druido',liv:7}],creatura:'cubo_gelatinoso',talentiPadrone:melma}));
 caso('CD Paralisi del cubo',c.spec.some(s=>/Paralisi:.*CD 18/.test(s)),c.spec);
 caso('acido sugli oggetti del cubo',c.spec.some(s=>/Acido e oggetti:.*CD 18/.test(s)));
 const g=M.calcola(stato({fonti:[{id:'druido',liv:10}],creatura:'gelatina_ocra',talentiPadrone:melma}));
 caso('niente acido sugli oggetti per la gelatina ocra',!g.spec.some(s=>/Acido e oggetti/.test(s)));}
caso('melma non ammessa senza talento',!M.ammesso(stato({fonti:[{id:'druido',liv:12}]}),M.B.cubo_gelatinoso));
caso('melma non ammessa da una sola fonte di cavalcatura',!M.ammesso(stato({fonti:[{id:'ricognitore',liv:12}],talentiPadrone:melma}),M.B.cubo_gelatinoso));
// cavalcature mostruose
caso('grifone senza talento',!M.ammesso(stato({fonti:[{id:'druido',liv:5}]}),M.B.grifone));
caso('grifone con Cavalcatura mostruosa',M.statoAmm(stato({fonti:[{id:'ricognitore',liv:5}],talentiPadrone:[{id:'cavalcatura_mostruosa'}]}),M.B.grifone).via==='Cavalcatura mostruosa');
caso('ippogrifo con Cavaliere dell\'ippogrifo (ranger)',M.ammesso(stato({fonti:[{id:'ranger',liv:4}],talentiPadrone:[{id:'cavaliere_dell_ippogrifo'}]}),M.B.ippogrifo)&&!M.ammesso(stato({fonti:[{id:'druido',liv:4}],talentiPadrone:[{id:'cavaliere_dell_ippogrifo'}]}),M.B.ippogrifo));
{const S=stato({fonti:[{id:'druido',liv:7}],creatura:'ippocampo',talentiPadrone:[{id:'cavalcatura_mostruosa'},{id:'padronanza_della_cavalcatura_mostruosa'}]});
 const c=M.calcola(S);caso('Padronanza dell\'ippocampo',c.vel.nuotare===18&&att(c).some(r=>r.nome==='Colpo di coda'&&r.sec),{vel:c.vel,a:att(c)});
 S.talentiPadrone=[{id:'cavalcatura_mostruosa'}];const d=M.calcola(S);caso('ippocampo senza Padronanza',d.vel.nuotare===12&&!att(d).some(r=>r.nome==='Colpo di coda'));
 S.fonti[0].liv=6;S.talentiPadrone.push({id:'padronanza_della_cavalcatura_mostruosa'});caso('Padronanza sotto il 7°',M.calcola(S).vel.nuotare===12);}
{const c=M.calcola(stato({fonti:[{id:'druido',liv:7}],creatura:'worg',talentiPadrone:[{id:'cavalcatura_mostruosa'},{id:'padronanza_della_cavalcatura_mostruosa'}]}));
 caso('ululato del Worg',c.spec.some(s=>/^Padronanza:.*CD 1\d/.test(s)),c.spec);}
{const c=M.calcola(stato({fonti:[{id:'druido',liv:7}],creatura:'grifone',talentiPadrone:[{id:'cavalcatura_mostruosa'}]}));
 caso('nota del grifone e volo a 1 m',c.vel.nota&&c.altri.some(a=>/1 m da terra/.test(a))&&c.warn.some(w=>/Requisiti aggiuntivi/.test(w)));}
// Signore della Caccia
{const S=stato({fonti:[{id:'druido',liv:6}],creatura:'cane',talentiPadrone:[{id:'signore_della_caccia',scelta:'cane'}]});
 caso('Signore della Caccia +1',M.livelloEff(S).E===7&&M.livelloEff(S,M.B.felino_grande).E===6);
 S.talenti=[{id:'ottimo_compagno'}];S.livPg=12;caso('Signore della Caccia dopo Ottimo compagno',M.livelloEff(S).E===11);
 S.fonti=[{id:'ricognitore',liv:6}];S.talenti=[];caso('Signore della Caccia con la cavalcatura: solo cavalli',M.livelloEff(S).E===6&&M.livelloEff(S,M.B.cavallo).E===7);}
// Bestia totemica
{const S=stato({fonti:[{id:'druido',liv:6}],creatura:'felino_grande'});const c0=M.calcola(S);
 S.talentiPadrone=[{id:'bestia_totemica',scelta:'lince'}];const c1=M.calcola(S);
 caso('Lince +2 sotto 8 DV',c1.car.Des===c0.car.Des+2&&c1.orig.Des);
 S.fonti[0].liv=12;const c2=M.calcola(S);S.talentiPadrone=[];const c3=M.calcola(S);caso('Lince +4 da 8 DV',c2.car.Des===c3.car.Des+4);
 S.talentiPadrone=[{id:'bestia_totemica',scelta:'ghepardo'}];caso('Ghepardo',M.calcola(S).vel.terra===c3.vel.terra+6);
 S.talentiPadrone=[{id:'bestia_totemica',scelta:'falco'}];caso('Falco',M.calcola(S).abil.find(a=>a.n==='Percezione').t===c3.abil.find(a=>a.n==='Percezione').t+6);
 S.talentiPadrone=[{id:'bestia_totemica',scelta:'gatto'}];caso('Gatto',M.calcola(S).CA===c3.CA+1);
 S.talenti=[{id:'schivare'}];const c4=M.calcola(S);S.talentiPadrone=[];caso('Gatto e Schivare non si cumulano',c4.CA===M.calcola(S).CA);}
// Compagno celestiale con il Destriero divino: il valore più alto
{const S=stato({fonti:[{id:'paladino',liv:11}],creatura:'cavallo',talentiPadrone:[{id:'compagno_celestiale'}]});const c=M.calcola(S);
 caso('celestiale + Destriero divino',c.extra.includes('RD 10/male')&&c.extra.some(e=>e==='RE acido 15, elettricità 15, freddo 15')&&c.sensi.includes('Scurovisione 18 m')&&/celestiale/.test(c.tipo),c.extra);
 S.fonti=[{id:'druido',liv:4}];S.creatura='cane';const d=M.calcola(S);caso('celestiale con 4 DV',d.dv===4&&d.extra.includes('RE acido 5, elettricità 5, freddo 5')&&!d.extra.some(e=>/RD/.test(e)),d.extra);}
// Compagno vampirico
{const c=M.calcola(stato({fonti:[{id:'druido',liv:10}],creatura:'cane',talentiPadrone:[{id:'compagno_vampirico'}]}));caso('vampirico',c.curaRapida===5&&/non morto/.test(c.tipo));}
// Compagno evoluto
{const S=stato({fonti:[{id:'druido',liv:4}],creatura:'felino_grande',talentiPadrone:[{id:'compagno_evoluto',scelta:'morso'}]});
 const c=M.calcola(S), base=M.calcola(Object.assign({},S,{talentiPadrone:[]}));
 caso('evoluzione Morso',att(c).length===att(base).length+1&&att(c).some(r=>r.nome==='Morso'&&/da Compagno evoluto/.test(r.extra)&&r.danno.startsWith('1d6')),att(c));
 S.creatura='cavallo';caso('Morso portato a taglia grande',att(M.calcola(S)).some(r=>r.nome==='Morso'&&r.danno.startsWith('1d8')));
 S.creatura='felino_grande';S.talentiPadrone=[{id:'compagno_evoluto',scelta:'armatura_naturale_migliorata'},{id:'compagno_evoluto',scelta:'armatura_naturale_migliorata'}];
 caso('Armatura naturale: la seconda dal 10°',M.calcola(S).CA===base.CA+2);
 S.fonti[0].liv=10;const b10=M.calcola(Object.assign({},S,{talentiPadrone:[]}));caso('Armatura naturale due volte',M.calcola(S).CA===b10.CA+4);
 S.talentiPadrone=[{id:'compagno_evoluto',scelta:'addestrato',sub:'Furtività'},{id:'compagno_evoluto',scelta:'resistenza',sub:'fuoco'}];const c5=M.calcola(S);
 caso('Addestrato e Resistenza',c5.abil.find(a=>a.n==='Furtività').t===b10.abil.find(a=>a.n==='Furtività').t+5&&c5.extra.includes('RE fuoco 15'),c5.extra);
 S.talentiPadrone=[{id:'compagno_evoluto',scelta:'danno_naturale_migliorato',sub:'Morso'}];const c6=M.calcola(S);
 caso('Danno naturale migliorato',att(c6).find(r=>r.nome==='Morso').danno!==att(b10).find(r=>r.nome==='Morso').danno);
 S.talenti=[{id:'attacco_naturale_migliorato',att:'Morso'}];const c7=M.calcola(S);S.talentiPadrone=[];const c8=M.calcola(S);
 caso('Danno naturale migliorato e Attacco naturale migliorato non si cumulano',att(c7).find(r=>r.nome==='Morso').danno===att(c8).find(r=>r.nome==='Morso').danno&&c7.warn.some(w=>/non si cumulano/.test(w)));}
// Falconeria
{const S=stato({fonti:[{id:'falconiere',liv:6}],creatura:'uccello_rapace_gigante_diurno'});const c0=M.calcola(S);
 S.talentiPadrone=[{id:'falconeria',scelta:'ca'}];caso('Falconeria CA',M.calcola(S).CA===c0.CA+1);
 S.talentiPadrone=[{id:'falconeria',scelta:'vol'}];caso('Falconeria Volontà',M.calcola(S).ts.V===c0.ts.V+2);
 S.talentiPadrone=[{id:'falconeria',scelta:'tpc'}];caso('Falconeria tiri per colpire',att(M.calcola(S))[0].tpc===att(c0)[0].tpc+1);}
// talenti che allargano il Bestiario
caso('Cavalcabestie',M.statoAmm(stato({fonti:[{id:'ricognitore',liv:7}],talentiPadrone:[{id:'cavalcabestie'}]}),M.B.orso_grizzly||M.BESTIARIO.find(b=>b.nome==='Orso grizzly')).via==='Cavalcabestie');
caso('Cavalcabestie non per gli esclusivi',!M.ammesso(stato({fonti:[{id:'ricognitore',liv:7}],talentiPadrone:[{id:'cavalcabestie'}]}),M.B.uccello_rapace_gigante_diurno));
caso('Compagno parassita',M.ammesso(stato({fonti:[{id:'ranger',liv:5}],talentiPadrone:[{id:'compagno_parassita'}]}),M.BESTIARIO.find(b=>b.categoria==='parassita'&&!b.esclusivo)));
caso('Cavaliere di lupi',M.ammesso(stato({fonti:[{id:'paladino',liv:7}],talentiPadrone:[{id:'cavaliere_di_lupi'}]}),M.B.cane_di_grossa_taglia));
caso('Cavaliere di lupi: requisito',M.requisitiTP(stato({fonti:[{id:'paladino',liv:5}],talentiPadrone:[{id:'cavaliere_di_lupi'}]}),'cavaliere_di_lupi').length===1&&
  M.requisitiTP(stato({fonti:[{id:'paladino',liv:5}],talentiPadrone:[{id:'cavaliere_di_lupi'},{id:'cavalcatura_ridotta'}]}),'cavaliere_di_lupi').length===0);
// Cavalcatura ridotta: cavalcatura della stessa taglia
{const S=stato({fonti:[{id:'inseguitore',liv:3}],creatura:'pony'});caso('cavalcatura della stessa taglia',M.calcola(S).warn.some(w=>/taglia superiore/.test(w)));
 S.talentiPadrone=[{id:'cavalcatura_ridotta'}];caso('con Cavalcatura ridotta',!M.calcola(S).warn.some(w=>/taglia/.test(w)));}
// talenti di squadra
{const S=stato({fonti:[{id:'druido',liv:3}],creatura:'cane',talentiPadrone:[{id:'guarigione_condivisa',compagno:true}]});
 caso('squadra: occupa un posto',M.calcola(S).nTal===1);
 S.fonti=[{id:'custode_serraglio',liv:3}];caso('squadra: gratis col Custode del serraglio',M.calcola(S).nTal===0);}
// Dividersi e Ricompatta (R8)
{const S=stato({fonti:[{id:'druido',liv:10}],creatura:'gelatina_ocra',talentiPadrone:melma});const c=M.calcola(S);
 S.danni={fatica:5,ferita:0};
 caso('dividi',M.dividi(S,c,0)===''&&S.parti.length===2&&S.parti[0].fat===Math.floor((c.fatica-5)/2)&&S.parti[0].fer===Math.floor(c.ferita/2)&&S.parti[0].passi===-1,S.parti);
 const p=M.calcola(S,{passi:-1});caso('parte di taglia media con Schianto 1d6',p.taglia==='media'&&att(p)[0].danno.startsWith('1d6'),att(p));
 M.dividi(S,c,0);M.dividi(S,c,0);caso('4 parti',S.parti.length===4&&M.dividi(S,c,0)!==''&&att(M.calcola(S,{passi:-2}))[0].danno.startsWith('1d4'));
 const vive=S.parti.slice(1);M.danniParte(S,0,999);caso('parte uccisa',S.parti[0].morta);
 const fat=vive.reduce((a,x)=>a+x.fat,0),fer=vive.reduce((a,x)=>a+x.fer,0);M.ricompatta(S,c);
 caso('ricompatta',!S.parti.length&&c.fatica-S.danni.fatica===fat&&c.ferita-S.danni.ferita===fer);
 const piccola=stato({fonti:[{id:'druido',liv:10}],creatura:'gelatina_ocra',talentiPadrone:melma,danni:{fatica:c.fatica-4,ferita:c.ferita-5}});
 caso('niente divisione con 10 PF o meno',M.dividi(piccola,c,0)!=='');
 caso('Dividersi solo dove la scheda lo dice',c.dividersi&&!M.calcola(stato({fonti:[{id:'druido',liv:10}],creatura:'melma_grigia',talentiPadrone:melma})).dividersi);}

console.log('prove:',prove,'(senza talenti '+n1+', con i talenti '+n2+') · casi:',casi,'· errori:',errori);
process.exitCode=errori?1:0;
