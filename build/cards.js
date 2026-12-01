// Мини-карточки для печати: 6 или 8 штук на листе A4, с линиями разреза.
// Запуск из корня: NODE_PATH=$(npm root -g) node build/cards.js  → print/kartochki-6.pdf и print/kartochki-8.pdf
// Содержимое делится на карточки автоматически: что не поместилось, уходит на следующую карточку.
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
global.window={};require('../data/data.js');const D=window.DATA;const KT=require('./print_klishe.js');
const OUT=path.join(__dirname,'..','print');fs.mkdirSync(OUT,{recursive:true});
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const plain=h=>String(h||'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const W={};D.WORKS.forEach(w=>W[w.id]=w);
const LIST=['liza','apteka','gospodin','knopka','krest','kust','list','izergil','telegramma','uroki','yushka','granat','kapdoch','kusaka','levsha','nedorosl','olesya','prestuplenie','sudba','shinel','vishnevyy-sad','gore-ot-uma','groza','mertvye-dushi','mumu','na-dne','oblomov','revizor','sobache-serdce','taras-bulba','otcy'];
const THEMES=[['Любовь',/люб/i],['Равнодушие и сострадание',/равнодуш|горю|сострадан/i],['Доброта и милосердие',/добр|милосерд|изменить чужую|изменить мир/i],['Честь, совесть, долг',/чест|совест|долг|трус|страх/i],['Сила духа, достоинство',/сила духа|достоинств|сломат/i],['Предательство, преступление, выбор',/предат|преступ|эгоизм|подл|чужом несчасть|поступк|выбор|ложь/i],['Жизненный путь и смысл жизни',/смысл|мечт|судьб|пуст|себя|счасть|цел|бездейств/i],['Свобода',/свобод|покорн/i],['Семья, отцы и дети',/семь|родител|отц|дет|воспитан/i],['Человек и общество',/обществ|коллектив|учител|талант|угодни|порок|думает иначе/i],['Родина, война, подвиг',/родин|патриот|войн|подвиг|прошл/i],['Природа и животные',/природ|живот/i],['Наука',/учён|наук|прогресс/i],['Искусство',/искусств|музык|книг|художник/i],['Язык и речь',/язык|речь/i]];
const PAL={1:['#F7DFE6','#A3304E'],2:['#DCEBF7','#2C6797'],3:['#E3F0D0','#4A7620']};
const MODES={6:{rows:3,base:6.7,min:5.9,hero:105,sum:900},8:{rows:4,base:6.2,min:5.5,hero:80,sum:640}};

const cut=(s,n)=>s.length<=n?s:s.slice(0,n).replace(/\s+\S*$/,'')+'…';
function summary(w,cap){const ps=(w.p||[]).map(x=>plain(x).replace(/^(Гл\.|Глава|Действи[яе]|Часть|Том)[^.]*?\.\s*/,'').replace(/^[«»]/,''));if(!ps.length)return '';
 const budget=cap/ps.length;let out=[];ps.forEach(p=>{const ss=p.match(/[^.!?]+[.!?»]+(\s|$)/g)||[p];let acc=ss[0].trim();for(let i=1;i<ss.length&&acc.length+ss[i].length<budget&&i<3;i++)acc+=' '+ss[i].trim();out.push(acc)});
 let t=out.join(' ');while(t.length>cap&&out.length>2){out.splice(out.length-2,1);t=out.join(' ')}return t}
const SHORT={q:'Вопрос',agree:'Согласны ли вы',author:'Убеждение автора',quote:'Цитата',hero:'Герои и мысль',nom:'Тема без вопроса',me:'Личный вопрос',diff:'Разница X и Y',can:'Можно ли / всегда ли'};
const lb=t=>`<div class="lb">${t}</div>`;
function logical(M){const L=[];
 L.push({kind:'info',title:'Итоговое сочинение: карточки',sub:'клише и аргументы',c:['#E8E3F5','#2F2463'],blocks:[
  lb('Что здесь')+`<p>Содержание по темам; клише для 9 типов тем (по два варианта каждой части); 31 произведение: герои, сюжет и аргументы с микровыводом. Номер карточки — в углу.</p>`,
  lb('Структура сочинения')+`<ol><li><b>Вступление + тезис</b> — 60–80 слов</li><li><b>Аргумент 1 + микровывод</b> — 110–140 слов</li><li><b>Аргумент 2 + микровывод</b> — 110–140 слов</li><li><b>Заключение</b> — 50–70 слов</li></ol>`,
  lb('Формула зачёта')+`<p>«+» по К1 (тема) и К2 (литературный аргумент) + «+» хотя бы по одному из К3 (логика), К4 (речь), К5 (грамотность). Минимум 250 слов, лучше 350+. Имена авторов — полностью, числа — словами.</p>`,
  lb('Как учить')+`<p>По одному клише на каждую часть — почти дословно. По каждой теме — 2–3 произведения. Карточки для подготовки дома: на экзамене можно только паспорт, ручку, лекарства и еду.</p>`]});
 const idx=THEMES.map(([t])=>({t,items:[]}));
 LIST.forEach(id=>(W[id].arg||[]).forEach(a=>{const k=THEMES.findIndex(([t,re])=>re.test(a.q));if(k>=0&&!idx[k].items.includes(id))idx[k].items.push(id)}));
 const tocBlocks=[lb('Клише по типам тем')+`<div class="ti">${KT.map((T,i)=>`<span><b data-k="${i}">00</b> ${esc(SHORT[T.id]||T.name)}</span>`).join(' · ')}</div>`]
  .concat(idx.map(t=>lb(t.t)+`<div class="ti">${t.items.map(id=>`<span><b data-w="${id}">00</b> ${esc(W[id].t.replace(/\s*\(.*\)\s*$/,''))}</span>`).join(' · ')}</div>`));
 L.push({kind:'toc',title:'Содержание по темам',sub:'номер карточки — перед названием',c:['#FAEEC0','#6b4f00'],blocks:tocBlocks});
 KT.forEach((T,i)=>{const rows=[['Вступление',T.intro],['Тезис',T.thesis],['Переход к аргументу 1',T.a1],['Связка ко 2-му аргументу',T.a2],['Микровывод',T.mv],['Заключение',T.concl]];
  L.push({kind:'kl',key:i,title:'Клише: '+esc(T.name),sub:'',c:['#E3F0D0','#4A7620'],blocks:[`<div class="ex">Например: «${esc(T.ex[0])}»</div>`]
   .concat(rows.map(([h,v])=>lb(h)+`<ol>${v.map(x=>`<li>${esc(x).replace(/\[([^\]]+)\]/g,'<span class="g">$1</span>')}</li>`).join('')}</ol>`)).concat([`<div class="tip">${esc(T.tip)}</div>`])})});
 LIST.forEach(id=>{const w=W[id];const heroes=(w.h||[]).filter(Array.isArray).slice(0,5).map(([a,b])=>`<li><b>${esc(a)}</b> — ${esc(cut(plain(b),M.hero))}</li>`).join('');
  const bl=[];if(heroes)bl.push(lb('Герои')+`<ul class="hr">${heroes}</ul>`);const sm=summary(w,M.sum);if(sm)bl.push(lb('Сюжет')+`<p>${esc(sm)}</p>`);
  (w.arg||[]).slice(0,2).forEach(a=>bl.push(`<div class="arg"><div class="aq"><span class="sb">${a.s}</span>${esc(a.q)}</div><p>${plain(a.t).replace(/Микровывод:/,'<b>Микровывод:</b>')}</p></div>`));
  L.push({kind:'w',key:id,title:`${esc(w.a)} «${esc(w.t.replace(/\s*\(.*\)\s*$/,''))}»`,sub:esc(String(w.g||'').replace(/\s*\(.*?\)\s*$/,'')),c:PAL[(w.r&&w.r[0])||1],blocks:bl})});
 return L}

const page=(M,L)=>`<!doctype html><html lang="ru"><head><meta charset="utf-8"><style>
@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font-family:'DejaVu Sans',sans-serif;color:#221d26}
.sheet{width:210mm;height:297mm;padding:4mm;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(${M.rows},1fr);break-after:page;overflow:hidden}
.card{border:0.25mm dashed #9a8f9e;padding:2.2mm 2.6mm;display:flex;flex-direction:column;overflow:hidden;min-height:0}.card.empty{border-color:#f0eef1}
.hd{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 1.8mm;padding:1.1mm 1.8mm;border-radius:1.4mm;margin-bottom:1.3mm}
.hd .n{font:700 9.5pt 'DejaVu Serif',serif;min-width:5mm}.hd .tt{font:700 7.2pt 'DejaVu Serif',serif;flex:1;line-height:1.2}.hd .st{font-size:5.4pt;width:100%;opacity:.85}
.bd{flex:1;min-height:0;overflow:hidden;font-size:${M.base}pt;line-height:1.28}.bd p{margin:0 0 0.8mm}
.lb{font-size:.82em;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:#7a6f7e;margin:1mm 0 0.4mm;border-bottom:0.15mm solid #e5dde8}.lb:first-child{margin-top:0}
ul.hr{margin:0;padding-left:2.6mm}ul.hr li{margin:0.1mm 0}ol{margin:0;padding-left:3mm}ol li{margin:0.15mm 0}
.arg{margin:0.6mm 0 1mm}.aq{font-weight:700;color:#1E7656;margin-bottom:0.3mm}.sb{display:inline-block;background:#D6EFE4;color:#0B3B2A;border-radius:0.8mm;padding:0 0.8mm;margin-right:1mm;font-size:.85em}
.g{border-bottom:0.2mm solid #A3304E;color:#A3304E}.ex{font-size:.95em;color:#666;margin-bottom:0.6mm}.tip{margin-top:1mm;background:#FAEEC0;padding:0.7mm 1.3mm;border-radius:0.8mm;font-size:.95em}
.ti{margin-bottom:0.5mm}.ti span{white-space:nowrap}.ti b{color:#A3304E;display:inline-block;min-width:3.4mm}
</style></head><body><div id="root"></div><script>
const M=${JSON.stringify(M)};const L=${JSON.stringify(L)};
const root=document.getElementById('root');const probe=document.createElement('div');probe.style.cssText='position:absolute;visibility:hidden;left:0;top:0;display:flex;flex-wrap:wrap';root.appendChild(probe);const CW=101,CH=Math.floor((289/M.rows)*100)/100;
const phys=[];
function mk(l,cont){const c=document.createElement('div');c.className='card';c.innerHTML='<div class="hd" style="background:'+l.c[0]+';color:'+l.c[1]+'"><span class="n">00</span><span class="tt">'+l.title+(cont?' <small>(продолжение)</small>':'')+'</span>'+(l.sub&&!cont?'<span class="st">'+l.sub+'</span>':'')+'</div><div class="bd"></div>';c.style.width=CW+'mm';c.style.height=CH+'mm';probe.appendChild(c);return c}
const over=bd=>bd.scrollHeight>bd.clientHeight+0.5;
const put=(bd,blocks)=>{bd.innerHTML=blocks.join('')};
function build(l,fs){const cards=[mk(l,false)];let cur=[];cards[0].querySelector('.bd').style.fontSize=fs+'pt';
 l.blocks.forEach(b=>{const bd=cards[cards.length-1].querySelector('.bd');put(bd,cur.concat([b]));
  if(over(bd)&&cur.length){put(bd,cur);const nc=mk(l,true);nc.querySelector('.bd').style.fontSize=fs+'pt';cards.push(nc);cur=[b];put(nc.querySelector('.bd'),cur)}else cur.push(b)});
 return cards}
L.forEach(l=>{const trial=build(l,M.min);const nmin=trial.length;trial.forEach(c=>c.remove());
 let fs=M.base,res;for(;;){res=build(l,fs);if(res.length<=nmin||fs<=M.min)break;res.forEach(c=>c.remove());fs=Math.round((fs-0.1)*10)/10}
 res.forEach((cc,i)=>{cc.dataset.l=l.kind+':'+(l.key??'');phys.push({el:cc,l,first:i===0})})});
// нумерация и содержание
const first={};phys.forEach((p,i)=>{const n=String(i+1);p.el.querySelector('.n').textContent=n;const k=p.l.kind+':'+(p.l.key??'');if(!(k in first))first[k]=n});
phys.forEach(p=>p.el.querySelectorAll('[data-w]').forEach(b=>b.textContent=first['w:'+b.dataset.w]||'?'));
phys.forEach(p=>p.el.querySelectorAll('[data-k]').forEach(b=>b.textContent=first['kl:'+b.dataset.k]||'?'));
// листы
phys.forEach(p=>{p.el.style.width='';p.el.style.height=''});probe.remove();const N=M.rows*2;const sheets=[];
for(let i=0;i<phys.length;i+=N){const s=document.createElement('section');s.className='sheet';phys.slice(i,i+N).forEach(p=>s.appendChild(p.el));while(s.children.length<N){const e=document.createElement('div');e.className='card empty';s.appendChild(e)}root.appendChild(s)}
window.__report={cards:phys.length,sheets:Math.ceil(phys.length/N)};
// проверка переполнения после расстановки
window.__bad=[...document.querySelectorAll('.bd')].filter(b=>b.scrollHeight>b.clientHeight+1).map(b=>b.closest('.card').querySelector('.tt').textContent);
window.__small=[...document.querySelectorAll('.bd')].filter(b=>parseFloat(b.style.fontSize)<M.min+0.05).length;
</script></body></html>`;
(async()=>{const b=await chromium.launch();
 for(const n of [6,8]){const M=MODES[n];const f=path.join(OUT,`kartochki-${n}.html`);fs.writeFileSync(f,page(M,logical(M)));
  const p=await b.newPage();await p.goto('file://'+f);await p.waitForTimeout(400);
  const r=await p.evaluate(()=>({r:window.__report,bad:window.__bad,small:window.__small}));
  await p.pdf({path:path.join(OUT,`kartochki-${n}.pdf`),width:'210mm',height:'297mm',printBackground:true,margin:{top:0,bottom:0,left:0,right:0}});
  console.log(n+' на листе:',JSON.stringify(r));await p.close()}
 await b.close()})();
