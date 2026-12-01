// Печатное пособие для повторения: клише по типам тем + аргументы по темам банка.
// Запуск из корня: node build/print.js  → print/povtorenie.pdf
const fs=require('fs'),path=require('path'),{execSync}=require('child_process');
const {chromium}=require('playwright');
global.window={};require('../data/data.js');const D=window.DATA;
const KT=require('./print_klishe.js');
const OUT=path.join(__dirname,'..','print');fs.mkdirSync(OUT,{recursive:true});
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const plain=h=>String(h||'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const gap=s=>esc(s).replace(/\[([^\]]+)\]/g,'<span class="g">$1</span>');
const W={};D.WORKS.forEach(w=>W[w.id]=w);
const SUB={};D.SECTIONS.forEach(S=>S.subs.forEach(x=>SUB[x.id]=x.name));

const CH=[
 ['Любовь','настоящая и безответная любовь, жертвы ради любви, сила любви',['granat#0','master#0','dary#0','voyna#2','prestuplenie#1','allei#0','kust#0']],
 ['Равнодушие и сострадание','чем опасно равнодушие, отношение к чужому горю',['apteka#0','toska#0','devochka#0','kukla#0','doktor#1','yushka#1','shinel#0','telegramma#0']],
 ['Доброта и милосердие','какого человека можно назвать добрым, можно ли изменить чужую жизнь',['doktor#0','uroki#0','yushka#0','kapdoch#1','pesch#0','izergil#0']],
 ['Честь, совесть, долг','что значит идти дорогой чести, зачем человеку совесть, трусость',['kapdoch#0','kapdoch#3','sovest#0','gorlo#0','master#1','tolstyi#0']],
 ['Сила духа и испытания','что помогает не сломаться и сохранить достоинство',['sudba#0','sotnikov#0','leonard#0','ryzhaya#1','kapitany#0']],
 ['Предательство, эгоизм, преступление','почему человек становится подлецом, цель и средства, раскаяние',['sotnikov#1','kapitany#1','liza#0','knopka#0','prestuplenie#0','krest#0']],
 ['Жизненный путь, мечта, смысл жизни','выбор пути, мечта, что делает жизнь пустой или осмысленной',['voyna#0','student#0','pisma#1','lampa#0','parusa#0','gospodin#0','kryzhovnik#0','ionych#0','ionych#1','granat#2','instruktor#1','poprygunya#0']],
 ['Свобода и её ограничения','что мешает быть свободным, свобода без ограничений, смирение и покорность',['futlyar#0','evelin#0','izergil#1','razmaznya#0']],
 ['Семья, отцы и дети','родительская любовь, воспитание, непонимание поколений',['otcy#0','otcy#1','sudba#1','nedorosl#0','kapdoch#2','voyna#3','instruktor#0','veld#0','govori#0','mikroskop#0','poprygunya#1','kalash#0']],
 ['Человек и общество','жестокость коллектива, «не такие как все», роль учителя',['ryzhaya#0','obida#0','olesya#1','parusa#1','leto#0','spat#0','uroki#1','noch_vypusk#0','levsha#1','chudik#0','biryuk#0','ushla#0']],
 ['Родина, война, подвиг','патриотизм, подвиг, что война отнимает у человека',['voyna#1','levsha#0','flag#0','oduh#0','pervaya#0','rodinka#0']],
 ['Природа и человек','отношение к природе и животным, чему учит природа',['lebedi#0','olesya#0','otcy#2','dub#0','zayach#0','kusaka#0','sobaka#0','hvostik#0','solnce#0']],
 ['Наука, прогресс, технологии','всегда ли прогресс делает человека счастливым, невежество',['den#0','syp#0','veld#0','svecha#0']],
 ['Искусство и книги','может ли искусство изменить или спасти человека, зачем читать',['granat#1','slepoy#0','list#0','povar#0','mocart#0','master#2','svecha#0','gimn#0','skazka#0','ulybka#0','krepkiy#0','pisma#2']],
 ['Язык и речь','что речь говорит о человеке, зачем беречь язык',['pisma#0','muzhestvo#0']]];

function card(ref,n){const [id,i]=ref.split('#');const w=W[id];const a=w.arg[+i];
 const heroes=(w.h||[]).filter(Array.isArray).slice(0,4).map(([nm,d])=>`<li><b>${esc(nm)}</b> — ${esc(plain(d))}</li>`).join('');
 const t=plain(a.t).replace(/Микровывод:/,'<b>Микровывод:</b>');
 return `<div class="card"><div class="ch"><span class="no">${n}</span><span class="wt">${esc(w.a)} «${esc(w.t)}»</span></div>
 <div class="meta">${esc(w.g||'')} · подраздел ${a.s}</div><div class="q">${esc(a.q)}</div>
 ${heroes?`<ul class="h">${heroes}</ul>`:''}<p class="t">${t}</p></div>`}
function klType(T,n){const rows=[['Вступление',T.intro],['Тезис',T.thesis],['Переход к аргументу 1',T.a1],['Связка ко 2-му аргументу',T.a2],['Микровывод',T.mv],['Заключение',T.concl]];
 return `<section class="kt"><h3><span class="no">${n}</span>${esc(T.name)}</h3><div class="ex">Например: ${T.ex.map(e=>'«'+esc(e)+'»').join(' ')}</div>
 ${rows.map(([h,v])=>`<div class="row"><div class="rh">${h}</div><ol>${v.map(x=>`<li>${gap(x)}</li>`).join('')}</ol></div>`).join('')}
 <div class="tip"><b>Важно:</b> ${esc(T.tip)}</div></section>`}

function html(toc){let n=0;
 const chapters=CH.map((c,ci)=>`<section class="chap"><h2 id="c${ci}">Глава ${ci+1}. ${esc(c[0])}</h2><p class="sub">Темы: ${esc(c[1])}.</p>
  <div class="qs"><b>Вопросы из банка:</b> ${[...new Set(c[2].map(r=>{const [id,i]=r.split('#');return W[id].arg[+i].q}))].map(esc).join(' · ')}</div>
  <div class="cards">${c[2].map(r=>card(r,++n)).join('')}</div></section>`).join('');
 const P=p=>toc&&toc[p]?toc[p]:'…';
 return `<!doctype html><html lang="ru"><head><meta charset="utf-8"><style>
 @page{size:A4;margin:12mm 11mm 14mm}
 *{box-sizing:border-box}body{font-family:'DejaVu Sans','Liberation Sans',sans-serif;font-size:8.6pt;line-height:1.38;color:#1f1b22;margin:0}
 h1{font-family:'DejaVu Serif',serif;font-size:22pt;margin:0 0 4mm}h2{font-family:'DejaVu Serif',serif;font-size:13pt;margin:0 0 1.5mm;padding:2mm 3mm;background:#F3E3E8;color:#5a1629;border-radius:2mm;break-after:avoid}
 h3{font-size:10.5pt;margin:0 0 1.5mm;break-after:avoid}.no{display:inline-block;min-width:6mm;color:#A3304E;font-weight:700}
 .cover{padding:6mm 2mm}.cover p{font-size:10pt;margin:0 0 2.5mm}.warn{border:0.4mm solid #A3304E;border-radius:2mm;padding:3mm;margin:4mm 0;font-size:9.5pt}
 .toc{columns:2;column-gap:8mm;font-size:9.5pt;margin-top:3mm}.toc div{display:flex;gap:2mm;break-inside:avoid;padding:0.6mm 0}.toc span.d{flex:1;border-bottom:0.3mm dotted #999;margin-bottom:1.2mm}
 .part{break-before:page}.part>h1{font-size:16pt;margin-bottom:3mm}
 .kts{columns:2;column-gap:5mm}.kt{break-inside:avoid;border:0.35mm dashed #9a8f9e;border-radius:2mm;padding:2.5mm 3mm;margin:0 0 3.5mm}
 .ex{font-size:7.8pt;color:#555;margin-bottom:1.5mm}.row{display:block;margin:1.2mm 0}.rh{font-weight:700;font-size:7.6pt;text-transform:uppercase;letter-spacing:.04em;color:#4A7620}
 ol{margin:0.5mm 0 0;padding-left:4.5mm}li{margin:0.4mm 0}.g{border-bottom:0.3mm solid #A3304E;color:#A3304E;font-size:7.8pt;padding:0 0.5mm}
 .tip{margin-top:1.5mm;font-size:7.8pt;background:#FAEEC0;padding:1.2mm 2mm;border-radius:1.5mm}
 .chap{break-before:page}.chap:first-of-type{break-before:auto}.sub{margin:0 0 1mm;color:#555}.qs{font-size:8pt;margin:0 0 2.5mm;color:#2C6797}
 .cards{columns:2;column-gap:5mm}.card{break-inside:avoid;border:0.35mm dashed #9a8f9e;border-radius:2mm;padding:2.2mm 2.8mm;margin:0 0 3mm}
 .ch{font-weight:700;font-size:9.2pt}.wt{font-family:'DejaVu Serif',serif}.meta{font-size:7.4pt;color:#666;margin:0.3mm 0 0.8mm}.q{font-weight:700;color:#1E7656;margin-bottom:0.8mm}
 ul.h{margin:0 0 1mm;padding-left:4mm;font-size:7.8pt;color:#333}ul.h li{margin:0.2mm 0}p.t{margin:0}
 .struct{display:grid;grid-template-columns:1fr 1fr;gap:2mm 6mm;font-size:9pt;margin-top:3mm}.struct div{border-left:1mm solid #A3304E;padding-left:2mm}
 </style></head><body>
 <section class="cover"><h1>Итоговое сочинение: клише и аргументы для повторения</h1>
 <p>Пособие для подготовки дома: <b>9 типов тем</b> с готовыми клише (по два надёжных варианта на каждую часть) и <b>${CH.reduce((a,c)=>a+c[2].length,0)} аргументов</b>, сгруппированных по темам из закрытого банка. В каждой карточке — главные герои, суть эпизода и готовый микровывод. Карточки обведены пунктиром: их можно вырезать и учить как флеш-карточки.</p>
 <div class="warn"><b>Это пособие для повторения, а не для экзамена.</b> На итоговое сочинение можно взять только паспорт, чёрную ручку, лекарства и еду; орфографический словарь выдают в аудитории. За шпаргалку могут удалить с экзамена, и работа не будет засчитана. Выучи 2–3 аргумента на каждую главу и по одному клише на каждую часть — этого хватит.</div>
 <div class="struct"><div><b>Вступление + тезис</b> — 60–80 слов</div><div><b>Аргумент 1 + микровывод</b> — 110–140 слов</div><div><b>Аргумент 2 + микровывод</b> — 110–140 слов</div><div><b>Заключение</b> — 50–70 слов</div></div>
 <p style="margin-top:3mm"><b>Формула зачёта:</b> «+» по К1 (соответствие теме) и К2 (литературный аргумент) + «+» хотя бы по одному из К3 (логика), К4 (речь), К5 (грамотность). Минимум 250 слов, лучше 350+. Имена авторов пиши полностью, числа — словами.</p>
 <h2 style="margin-top:5mm">Содержание</h2><div class="toc">
 <div><b>Часть 1. Клише по типам тем</b><span class="d"></span><span>${P('kl')}</span></div>
 ${KT.map((T,i)=>`<div>${i+1}. ${esc(T.name.replace(/:.*$/,'').replace(/«|»/g,''))}<span class="d"></span><span>${P('t'+i)}</span></div>`).join('')}
 <div><b>Часть 2. Аргументы по темам</b><span class="d"></span><span>${P('c0')}</span></div>
 ${CH.map((c,i)=>`<div>Глава ${i+1}. ${esc(c[0])}<span class="d"></span><span>${P('c'+i)}</span></div>`).join('')}</div></section>
 <section class="part"><h1>Часть 1. Клише по типам тем</h1><div class="kts">${KT.map((T,i)=>klType(T,i+1)).join('')}</div></section>
 <section class="part"><h1>Часть 2. Аргументы по темам из банка</h1>${chapters}</section>
 <p style="margin-top:4mm;font-size:7.5pt;color:#777">Источники: «Всё об итоговом сочинении» (Вера Флекс), «Темы и тезисы» (ОК ЕГЭ), клише @asyarusichka_el, аргументы VOSH.NETWORK и сборники аргументов; пересказы — путеводитель по итоговому сочинению.</p>
 </body></html>`}

(async()=>{const b=await chromium.launch();const p=await b.newPage();
 const render=async toc=>{const f=path.join(OUT,'povtorenie.html');fs.writeFileSync(f,html(toc));await p.goto('file://'+f);
  await p.pdf({path:path.join(OUT,'povtorenie.pdf'),format:'A4',printBackground:true,displayHeaderFooter:true,headerTemplate:'<span></span>',
   footerTemplate:'<div style="width:100%;font-size:8px;color:#888;text-align:center;font-family:DejaVu Sans">— <span class="pageNumber"></span> —</div>',margin:{top:'12mm',bottom:'14mm',left:'11mm',right:'11mm'}})};
 await render(null);
 const pdf=path.join(OUT,'povtorenie.pdf');const pages=+execSync(`pdfinfo "${pdf}"`).toString().match(/Pages:\s+(\d+)/)[1];
 const toc={};for(let i=1;i<=pages;i++){const t=execSync(`pdftotext -f ${i} -l ${i} "${pdf}" -`).toString();
  if(!toc.kl&&/Часть 1\. Клише по типам тем/.test(t)&&i>1)toc.kl=i;const tt=t.replace(/\s+/g,' ');KT.forEach((T,ti)=>{const key=T.name.replace(/\s+/g,' ').slice(0,16);if(!toc['t'+ti]&&i>1&&tt.includes(key))toc['t'+ti]=i});CH.forEach((c,ci)=>{if(!toc['c'+ci]&&t.includes(`Глава ${ci+1}. ${c[0]}`)&&i>1)toc['c'+ci]=i})}
 await render(toc);console.log('pages',pages,JSON.stringify(toc));await b.close()})();
