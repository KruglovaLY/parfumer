"use strict";
const $=x=>document.getElementById(x), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const label=r=>r.house+' — '+r.name, ru=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:2}), money=n=>ru(n)+' ₽';
const catchURL=u=>/^https:\/\/(www\.)?(scento\.com|fragrantica\.com)\//.test(u)?esc(u):'#';
let current=data.find(r=>r.id==='tom-ford-lost-cherry'),mode='find',budget=false,mood=0,pair=[],result=[],fav=[],ages={};
const read=(key,def)=>{try{return JSON.parse(localStorage.getItem('pm-'+key))??def}catch{return def}};
function save(key,val){try{localStorage.setItem('pm-'+key,JSON.stringify(val))}catch{$('notice').textContent='Браузер ограничил сохранение. Список доступен до закрытия страницы.'}}
fav=read('saved',[]);ages=read('ages',{});
const sorted=[...data].sort((a,b)=>label(a).localeCompare(label(b))),lookup=id=>data.find(x=>x.id===id);
const shared=(a,b)=>a.filter(x=>b.includes(x));
function similarity(a,b){let s=0;for(const k in a.v)s+=a.v[k]*(b.v[k]||0);return s}
function recommend(){
 const isMood=mode==='mood',low=Number($('min').value),high=$('max').value===''?Infinity:Number($('max').value),threshold=+$('rating').value,section=$('section').value;
 return data.filter(r=>(isMood||r!==current)&&(!section||section===r.secondary_category)&&
 (!+$('longevity').value||r.longevity_avg>=+$('longevity').value)&&(!threshold||($('source').selectedIndex?r.rating_avg:r.rating)>=threshold)&&
 ((!$('min').value&&!$('max').value)||(r.price_rub&&r.price_rub>=low&&r.price_rub<=high))&&
 (isMood||!budget||(current.price_rub&&r.price_rub&&r.price_rub<current.price_rub&&r.price_rub/r.ml<current.price_rub/current.ml)))
 .map(r=>({r,score:isMood?r.moods[mood][0]:similarity(current,r)})).filter(x=>x.score>=.01).sort((a,b)=>b.score-a.score).slice(0,+$('count').value)
}
function finder(key,r){return '<div class="finder"><input type="search" autocomplete="off" aria-label="'+(key==='main'?'Любимый аромат':key==='a'?'Первый аромат':'Второй аромат')+'" data-find="'+key+'" value="'+esc(label(r))+'"><button class="clear" aria-label="Искать аромат" data-clear="'+key+'">⌕</button><div class="matches"></div></div>'}
function search(el){
 const val=el.value.trim().toLowerCase(), key=el.dataset.find;
 const m=sorted.filter(r=>(key==='main'||r!==pair[key==='a'?1:0])&&val.split(/\s+/).every(word=>(label(r)+' '+r.notes.join(' ')).toLowerCase().includes(word)));
 el.parentElement.lastChild.innerHTML=m.map(r=>'<button data-set="'+key+'" data-id="'+r.id+'">'+esc(label(r))+' <small>'+esc(r.conc)+'</small></button>').join('')||'<div class="empty">Совпадений нет</div>'
}
function stat(t,n,v){return '<div><small>'+t+'</small>'+(n?'<b>'+ru(n)+' / 5</b> <span>('+ru(v)+')</span>':'Нет данных')+'</div>'}
function card(r,badge,info=''){
 const id=r.id,liked=fav.includes(id), age=ages[id]||[0,100], layers=['top_notes','heart_notes','base_notes'];
 const photo=/^https:\/\/fimgs.net\/mdimg\/perfume\/375x500\.\d+\.jpg$/.test(r.pic)?r.pic:'bottle.png';
 const pyramid=layers.some(k=>r[k].length)?layers.map((k,i)=>'<p><b>'+['Верхние ноты','Ноты сердца','Базовые ноты'][i]+'</b> · '+esc(r[k].join(', ')||'Нет данных')+'</p>').join('')+'<small>Источник · '+(r.pyramid_source||'Scento')+'</small>':'<p>В источнике есть только общий список нот.</p>';
 return `<article><div class="head"><img referrerpolicy="no-referrer" src="${photo}" alt="${photo==='bottle.png'?'Декоративный флакон':esc(r.name)}"><div><div class="brand">${esc(r.house)}</div><h3>${esc(r.name)}</h3><small>${esc(r.conc)}</small><span class="chip">${esc(badge)}</span></div></div>
 <div class="row actions"><button data-like="${id}" aria-pressed="${liked}">${liked?'♥ В избранном':'♡ В избранное'}</button>${mode==='compare'?'':'<button data-pair="'+id+'">'+(pair.length===1&&pair[0]===r?'✓ Выбран':'⇄ Сравнить')+'</button>'}</div>
 <div class="stats"><div><small>Цена Sephora · март 2023</small>${r.price_rub?'<b>'+money(r.price_rub)+'</b> за '+r.ml+' мл · '+money(r.price_rub/r.ml)+'/мл':'Нет данных'}</div>
 ${stat('Стойкость',r.longevity_avg,r.longevity_votes)}${$('source').selectedIndex?stat('Рейтинг сообщества',r.rating_avg,r.vote_count):stat('Рейтинг покупателей',r.rating,r.reviews)}</div>${info}
 <div class="tags"><b>Ноты</b>${r.notes.map(n=>'<span>'+esc(n)+'</span>').join('')}</div>
 <small>${esc(r.family)} · <a href="${catchURL(r.url)}" target="_blank" rel="noopener">Scento</a>${r.fragrantica_url?' · <a target="_blank" rel="noopener" href="'+catchURL(r.fragrantica_url)+'">Fragrantica</a>':''}</small>
 <details ${mode==='compare'?'open':''}><summary>Пирамида нот</summary>${pyramid}</details>
 <details><summary>Моё возрастное восприятие</summary><p>Личная оценка стиля от молодёжного до зрелого. На подбор не влияет.</p>${age.map((v,i)=>'<label>'+(i?'До':'От')+' <output>'+v+'</output><input type="range" min="0" max="100" value="'+v+'" data-age="'+id+'" data-end="'+i+'"></label>').join('')}</details></article>`
}
document.addEventListener('error',e=>{const t=e.target;if(t.tagName==='IMG'&&!t.src.endsWith('bottle.png')){t.src='bottle.png';t.alt='Декоративный флакон'}},true)
function listing(){
 result=recommend();
 let msg=mode==='find'&&budget&&!current.price_rub?'Нет цены исходного аромата. Выбери другой или отключи бюджетный режим.':'Совпадений нет. Попробуй сбросить фильтры.';
 if($('max').value&&+$('max').value<+$('min').value)msg='Минимальная цена выше максимальной.';
 $('results').innerHTML=result.map(({r,score})=>{
 if(mode==='mood')return card(r,moods[mood][0],'<b>Подходит по настроению</b> · '+esc(r.moods[mood][1]));
 const notes=shared(current.notes,r.notes), traits=shared(current.traits,r.traits);
 return card(r,Math.round(score*100)+'% сходства',(budget?'<p>Экономия за флакон <b>'+money(current.price_rub-r.price_rub)+'</b></p>':'')+(notes.length?'<b>Общие ноты</b> · '+esc(notes.join(', ')):traits.length?'<b>Общие характеристики</b> · '+esc(traits.join(', ')):'Общее семейство · '+esc(r.family)))
 }).join('')+(result.length?'<button id="csv">Скачать результаты CSV</button>':'<p class="empty">'+msg+'</p>')
}
function render(){
 document.querySelectorAll('nav button').forEach(b=>{b.classList.toggle('active',b.dataset.view===mode);b.setAttribute('aria-pressed',b.dataset.view===mode)})
 $('filters').hidden=['fav','compare'].includes(mode);
 $('notice').textContent=pair.length===1?'Выбран '+label(pair[0])+'. Нажми «Сравнить» у второго аромата.':'';
 $('longv').textContent=ru(+$('longevity').value);$('ratev').textContent=ru(+$('rating').value);$('num').textContent=$('count').value;
 const root=$('screen');
 if(mode==='find')root.innerHTML='<div class="grid"><div><h2>Любимый аромат</h2>'+finder('main',current)+'<label class="check"><input id="budget" type="checkbox" '+(budget?'checked':'')+'> Дешевле за флакон и за 1 мл</label>'+card(current,'Ваш выбор')+'</div><div><h2>Рекомендации</h2><p class="sub">Сходство рассчитывается по нотам, характеру и семейству аромата.</p><div id="results"></div></div></div>';
 if(mode==='mood')root.innerHTML='<h2>Как хочется пахнуть сегодня?</h2><div class="moods">'+moods.map(([s],j)=>'<button class="'+(j===mood?'active':'')+'" data-mood="'+j+'">'+s+'</button>').join('')+'</div><p>'+moods[mood][1]+'</p><div class="grid equal" id="results"></div>';
 if(mode==='fav')root.innerHTML='<h2>Избранное</h2><div class="grid equal">'+(fav.map(lookup).filter(Boolean).map(r=>card(r,'Избранное')).join('')||'<p>Нажми ♡ в карточке аромата, чтобы сохранить его здесь.</p>')+'</div>';
 if(mode==='compare'){
 const a=pair[0]||current,b=pair[1]||data.filter(x=>x!==a).sort((u,v)=>similarity(a,v)-similarity(a,u))[0];pair=[a,b];
 root.innerHTML='<h2>Сравнение ароматов</h2><p>Общие ноты · '+esc(shared(a.notes,b.notes).join(', ')||'Нет точных совпадений')+'</p>'+(a.ml&&b.ml?'<p>Разница за 1 мл · '+money(Math.abs(a.price_rub/a.ml-b.price_rub/b.ml))+'</p>':'')+'<div class="grid equal">'+pair.map((r,j)=>'<div>'+finder(j?'b':'a',r)+card(r,'Сравнение')+'</div>').join('')+'</div>'
 }
 if($('results'))listing()
}
function csv(){
 const rows=[['Бренд','Аромат','Цена, ₽','Объём, мл','Ноты','Верхние ноты','Ноты сердца','База',mode==='find'?'Сходство, %':'Баллы настроения'],...result.map(({r,score})=>[r.house,r.name,r.price_rub,r.ml,...[r.notes,r.top_notes,r.heart_notes,r.base_notes].map(a=>a.join(', ')),mode==='find'?Math.round(score*100):score])];
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(row=>row.map(v=>'"'+String(v??'').replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(';')).join('\r\n')],{type:'text/csv'}));link.download='PerfumeMatch.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
const closeSearch=()=>document.querySelectorAll('.matches').forEach(n=>n.replaceChildren())
document.addEventListener('click',e=>{
 const t=e.target.closest('button,input');if(!t){closeSearch();return}
 const x=t.dataset;
 if(x.find){t.select();search(t);return}
 if(x.clear){let input=t.previousElementSibling;input.value='';input.focus();search(input);return}
 if(x.set){if(x.set==='main')current=lookup(x.id);else pair[x.set==='a'?0:1]=lookup(x.id)}
 else if(x.view)mode=x.view;
 else if(x.like){fav=fav.includes(x.like)?fav.filter(a=>a!==x.like):[x.like,...fav];save('saved',fav);if(mode!=='fav'){t.textContent=fav.includes(x.like)?'♥ В избранном':'♡ В избранное';t.setAttribute('aria-pressed',fav.includes(x.like));return}}
 else if(x.pair){const r=lookup(x.pair);pair=pair.length===1?(pair[0]===r?[]:[pair[0],r]):[r];if(pair.length===2){mode='compare';scrollTo(0,0)}}
 else if(x.mood!==undefined)mood=+x.mood;
 else if(t.id==='csv')return csv();
 else if(t.id==='budget')budget=t.checked;
 else {closeSearch();return}
 render()
})
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSearch();if(e.target.dataset.find&&e.key==='Enter')e.target.parentElement.querySelector('.matches button')?.click()})
document.addEventListener('input',e=>{
 const t=e.target,k=t.dataset.age;if(t.dataset.find)search(t);
 if(k){const a=ages[k]||[0,100],i=+t.dataset.end;a[i]=i?Math.max(a[0],+t.value):Math.min(a[1],+t.value);t.value=a[i];t.previousElementSibling.value=a[i];ages[k]=a;save('ages',ages)}
})
$('filter').oninput=()=>{if(mode==='find'||mode==='mood')render()};
$('filter').onsubmit=e=>e.preventDefault();
$('filter').onreset=()=>setTimeout(render,0);
$('panel').open=innerWidth>1100;
render()
