// Карточки A6 (4 на листе A4) с линиями разреза: содержание по темам, клише по типам тем, 31 произведение.
// Запуск из корня: NODE_PATH=$(npm root -g) node build/cards.js  → print/kartochki.pdf
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
global.window={};require('../data/data.js');const D=window.DATA;const KT=require('./print_klishe.js');
const OUT=path.join(__dirname,'..','print');fs.mkdirSync(OUT,{recursive:true});
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const plain=h=>String(h||'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const W={};D.WORKS.forEach(w=>W[w.id]=w);
const LIST=['liza','apteka','gospodin','knopka','krest','kust','list','izergil','telegramma','uroki','yushka','granat','kapdoch','kusaka','levsha','nedorosl','olesya','prestuplenie','sudba','shinel','vishnevyy-sad','gore-ot-uma','groza','mertvye-dushi','mumu','na-dne','oblomov','revizor','sobache-serdce','taras-bulba','otcy'];
const THEMES=[['Любовь',/люб/i],['Равнодушие и сострадание',/равнодуш|горю|сострадан/i],['Доброта и милосердие',/добр|милосерд|изменить чужую|изменить мир/i],['Честь, совесть, долг',/чест|совест|долг|трус|страх/i],['Сила духа, достоинство',/сила духа|достоинств|сломат/i],['Предательство, преступление, выбор',/предат|преступ|эгоизм|подл|чужом несчасть|поступк|выбор|ложь/i],['Жизненный путь и смысл жизни',/смысл|мечт|судьб|пуст|себя|счасть|цел|бездейств/i],['Свобода',/свобод|покорн/i],['Семья, отцы и дети',/семь|родител|отц|дет|воспитан/i],['Человек и общество',/обществ|коллектив|учител|талант|угодни|порок|думает иначе/i],['Родина, война, подвиг',/родин|патриот|войн|подвиг|прошл/i],['Природа и животные',/природ|живот/i],['Наука',/учён|наук|прогресс/i],['Искусство',/искусств|музык|книг|художник/i],['Язык и речь',/язык|речь/i]];
const PAL={1:['#F7DFE6','#A3304E'],2:['#DCEBF7','#2C6797'],3:['#E3F0D0','#4A7620']};
// нумерация: 1 — как пользоваться, 2–3 — содержание, 4–12 — клише, далее произведения
const startW=13;const num={};LIST.forEach((id,i)=>num[id]=startW+i);
const idx=THEMES.map(([t,re])=>({t,items:[]}));
LIST.forEach(id=>(W[id].arg||[]).forEach(a=>{const k=THEMES.findIndex(([t,re])=>re.test(a.q));if(k>=0)idx[k].items.push({n:num[id],w:W[id],q:a.q})}));

const cardHead=(n,title,sub,color)=>`<div class="hd" style="background:${color[0]};color:${color[1]}"><span class="n">${n}</span><span class="tt">${title}</span>${sub?`<span class="st">${sub}</span>`:''}</div>`;
function workCard(id){const w=W[id];const n=num[id];const c=PAL[(w.r&&w.r[0])||1];
 const heroes=(w.h||[]).filter(Array.isArray).slice(0,5).map(([a,b])=>`<li><b>${esc(a)}</b> — ${esc(plain(b))}</li>`).join('');
 const sents=(w.p||[]).map(plain).join(' ').replace(/Гл\.\s*\d+[–-]?\d*\.\s*[^.]*?\.\s*/g,'').replace(/Глава\s+\d+[^.]*\.\s*/g,'');
 const args=(w.arg||[]).slice(0,2).map(a=>`<div class="arg"><div class="aq"><span class="sb">${a.s}</span>${esc(a.q)}</div><p>${plain(a.t).replace(/Микровывод:/,'<b>Микровывод:</b>')}</p></div>`).join('');
 return `<div class="card">${cardHead(n,`${esc(w.a)} «${esc(w.t)}»`,esc(w.g||''),c)}<div class="bd fit">
 ${heroes?`<div class="lb">Герои</div><ul class="hr">${heroes}</ul>`:''}<div class="lb">Сюжет</div><p class="sum" data-full="${esc(sents)}">${esc(sents)}</p>
 <div class="lb">Аргументы</div>${args}</div></div>`}
function klCard(T,i){const c=['#E3F0D0','#4A7620'];const rows=[['Вступление',T.intro],['Тезис',T.thesis],['Переход к аргументу 1',T.a1],['Связка ко 2-му аргументу',T.a2],['Микровывод',T.mv],['Заключение',T.concl]];
 return `<div class="card">${cardHead(4+i,'Клише: '+esc(T.name),'',c)}<div class="bd fit"><div class="ex">${T.ex.slice(0,1).map(e=>'Например: «'+esc(e)+'»').join('')}</div>
 ${rows.map(([h,v])=>`<div class="lb">${h}</div><ol>${v.map(x=>`<li>${esc(x).replace(/\[([^\]]+)\]/g,'<span class="g">$1</span>')}</li>`).join('')}</ol>`).join('')}<div class="tip">${esc(T.tip)}</div></div></div>`}
function tocCard(n,part,title){const c=['#FAEEC0','#6b4f00'];
 return `<div class="card">${cardHead(n,title,'',c)}<div class="bd fit">${part.map(t=>`<div class="lb">${t.t}</div><div class="ti">${t.items.filter((x,i,A)=>A.findIndex(y=>y.n===x.n)===i).sort((x,y)=>x.n-y.n).map(x=>`<span><b>${x.n}</b> ${esc(x.w.t.replace(/\s*\(.*\)\s*$/,''))}</span>`).join(' · ')}</div>`).join('')}</div></div>`}
function infoCard(){const c=['#E8E3F5','#2F2463'];return `<div class="card">${cardHead(1,'Итоговое сочинение: карточки','клише и аргументы',c)}<div class="bd fit">
 <div class="lb">Что здесь</div><p>Карточки 2–3 — содержание по темам из банка: под каждой темой номера карточек с подходящими произведениями. Карточки 4–12 — клише для 9 типов тем, по два варианта каждой части. Карточки 13–43 — 31 произведение: герои, сюжет и два готовых аргумента с микровыводом.</p>
 <div class="lb">Структура сочинения</div><ol><li><b>Вступление + тезис</b> — 60–80 слов</li><li><b>Аргумент 1 + микровывод</b> — 110–140 слов</li><li><b>Аргумент 2 + микровывод</b> — 110–140 слов</li><li><b>Заключение</b> — 50–70 слов</li></ol>
 <div class="lb">Формула зачёта</div><p>«+» по К1 (тема) и К2 (литературный аргумент) + «+» хотя бы по одному из К3 (логика), К4 (речь), К5 (грамотность). Минимум 250 слов, лучше 350 и больше. Имена авторов — полностью, числа — словами.</p>
 <div class="lb">Как учить</div><p>Выбери по одному клише на каждую часть и выучи почти дословно. По каждой теме запомни 2–3 произведения. Карточки для подготовки дома: на экзамен можно взять только паспорт, ручку, лекарства и еду.</p></div></div>`}

const half=Math.ceil(idx.length/2);
const cards=[infoCard(),tocCard(2,idx.slice(0,half),'Содержание по темам (1)'),tocCard(3,idx.slice(half),'Содержание по темам (2)'),...KT.map(klCard),...LIST.map(workCard)];
while(cards.length%4)cards.push('<div class="card empty"></div>');
const pages=[];for(let i=0;i<cards.length;i+=4)pages.push(`<section class="sheet">${cards.slice(i,i+4).join('')}</section>`);
const html=`<!doctype html><html lang="ru"><head><meta charset="utf-8"><style>
@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font-family:'DejaVu Sans',sans-serif;color:#221d26}
.sheet{width:210mm;height:297mm;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;break-after:page;overflow:hidden}
.card{border:0.3mm dashed #9a8f9e;padding:4mm 4.5mm;display:flex;flex-direction:column;overflow:hidden;position:relative}
.card.empty{border-color:#eee}
.hd{display:flex;flex-wrap:wrap;align-items:baseline;gap:1mm 2.5mm;padding:2mm 3mm;border-radius:2mm;margin-bottom:2mm}
.hd .n{font:700 13pt 'DejaVu Serif',serif}.hd .tt{font:700 9.6pt 'DejaVu Serif',serif;flex:1;min-width:50%}.hd .st{font-size:6.8pt;width:100%;opacity:.85}
.bd{flex:1;overflow:hidden;font-size:7.3pt;line-height:1.33}.bd p{margin:0 0 1.2mm}
.lb{font-size:6.3pt;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#7a6f7e;margin:1.6mm 0 0.6mm;border-bottom:0.2mm solid #e5dde8}
ul.hr{margin:0;padding-left:3.5mm}ul.hr li{margin:0.2mm 0}ol{margin:0;padding-left:4mm}ol li{margin:0.3mm 0}
.arg{margin:0.8mm 0 1.4mm}.aq{font-weight:700;color:#1E7656;margin-bottom:0.4mm}.sb{display:inline-block;background:#D6EFE4;color:#0B3B2A;border-radius:1mm;padding:0 1mm;margin-right:1.2mm;font-size:6.3pt}
.g{border-bottom:0.25mm solid #A3304E;color:#A3304E}.ex{font-size:6.8pt;color:#666}.tip{margin-top:1.4mm;background:#FAEEC0;padding:1mm 1.6mm;border-radius:1mm;font-size:6.8pt}
.ti{margin-bottom:0.6mm}.ti span{white-space:nowrap}.ti b{color:#A3304E}
</style></head><body>${pages.join('')}
<script>
// подгонка: сначала сокращаем сюжет по предложениям, потом уменьшаем шрифт
document.querySelectorAll('.fit').forEach(bd=>{const over=()=>bd.scrollHeight>bd.clientHeight+1;const sum=bd.querySelector('.sum');
 if(sum){let s=sum.dataset.full.match(/[^.!?]+[.!?»]+/g)||[sum.dataset.full];while(over()&&s.length>2){s=s.slice(0,-1);sum.textContent=s.join(' ').trim()}}
 let fs=7.3;while(over()&&fs>5.6){fs-=0.15;bd.style.fontSize=fs+'pt'}
 if(over())bd.dataset.overflow='1'});
</script></body></html>`;
fs.writeFileSync(path.join(OUT,'kartochki.html'),html);
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto('file://'+path.join(OUT,'kartochki.html'));await p.waitForTimeout(300);
 const bad=await p.$$eval('[data-overflow]',x=>x.map(e=>e.closest('.card').querySelector('.tt').textContent));
 const small=await p.$$eval('.fit',x=>x.filter(e=>parseFloat(e.style.fontSize||'7.3')<6.4).map(e=>e.closest('.card').querySelector('.tt').textContent+' '+e.style.fontSize));
 await p.pdf({path:path.join(OUT,'kartochki.pdf'),width:'210mm',height:'297mm',printBackground:true,margin:{top:0,bottom:0,left:0,right:0}});
 console.log('cards',cards.length,'pages',pages.length,'overflow:',bad,'small font:',small);await b.close()})();
