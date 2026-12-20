import {LENSES} from './data/lenses.js';
import {ai,providers,PERSPECTIVES} from './ai.js';
const $=s=>document.querySelector(s);
const S=Object.assign({game:{name:'',genre:'',platform:'',pitch:'',core:''},similar:'',audience:'',results:{},xp:0,streak:0,last:'',badges:[]},JSON.parse(localStorage.getItem('ll_state')||'{}'));
const save=()=>localStorage.setItem('ll_state',JSON.stringify(S));
const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('show');setTimeout(()=>e.classList.remove('show'),2200)};
const done=()=>Object.keys(S.results).length;
const BADGES=[[1,'🥉 اولین لنز'],[10,'🥈 ۱۰ لنز'],[50,'🥇 نیمه‌راه'],[100,'👑 استاد لنزها']];
function gain(n){const d=new Date().toDateString();if(S.last!==d){S.streak=(S.last&&new Date(S.last)>=new Date(Date.now()-1728e5))?S.streak+1:1;S.last=d}
  const old=Math.floor(S.xp/100);S.xp+=n;if(Math.floor(S.xp/100)>old)toast('🎉 سطح جدید!');
  BADGES.forEach(([k,t])=>{if(done()>=k&&!S.badges.includes(t)){S.badges.push(t);toast('🏆 '+t)}});save();hud()}
function hud(){$('#lvl').textContent='سطح '+(Math.floor(S.xp/100)+1);$('#xp').textContent=S.xp+' XP';$('#streak').textContent='🔥 '+S.streak;$('#xpbar').style.width=(S.xp%100)+'%'}
const TABS={game:'🎲 بازی من',sim:'🔎 رقبا',aud:'👥 مخاطب',lens:'🔮 لنزها',set:'⚙️ تنظیمات'};let tab='game';
function tabs(){$('#tabs').innerHTML=Object.entries(TABS).map(([k,v])=>`<button class="${k===tab?'on':''}" data-t="${k}">${v}</button>`).join('');
  $('#tabs').onclick=e=>{if(e.target.dataset.t){tab=e.target.dataset.t;render()}}}
const field=(k,l,ta)=>`<label>${l}${ta?`<textarea data-g="${k}">${S.game[k]}</textarea>`:`<input data-g="${k}" value="${S.game[k]}">`}</label>`;
async function busy(btn,fn){const t=btn.textContent;btn.disabled=true;btn.textContent='⏳ ...';try{await fn()}catch(e){toast('❌ '+e.message)}btn.disabled=false;btn.textContent=t}
const views={
game:()=>`<div class="panel"><h2>بازی‌ات را تعریف کن</h2>${field('name','نام بازی')}${field('genre','ژانر')}${field('platform','پلتفرم')}${field('pitch','ایده در چند جمله',1)}${field('core','مکانیک اصلی',1)}</div>`,
sim:()=>`<div class="panel"><h2>بازی‌های مشابه</h2><button class="pri" id="go">🔎 جست‌وجوی خودکار در وب</button><textarea id="sim" style="min-height:260px;margin-top:12px">${S.similar}</textarea><small>می‌توانی دستی هم ویرایش کنی.</small></div>`,
aud:()=>`<div class="panel"><h2>مخاطبان هدف</h2><p>داده‌های خودت (نظرسنجی، مصاحبه، آمار...) را اینجا بنویس تا در همه‌ی تحلیل‌ها لحاظ شود.</p><textarea id="aud" style="min-height:220px">${S.audience}</textarea><button class="pri" id="go">✨ ساخت پرسونا با AI و افزودن به داده‌ها</button></div>`,
lens:()=>`<input id="q" placeholder="جست‌وجوی لنز..."><p>${done()}/100 لنز بررسی شده ${S.badges.map(b=>`<span class="badge">${b}</span>`).join('')}</p><div class="grid" id="g"></div>`,
set:()=>{const c=ai.cfg();return `<div class="panel"><h2>تنظیمات AI</h2><label>ارائه‌دهنده<select id="prov">${Object.entries(providers).map(([k,v])=>`<option value="${k}" ${k===c.provider?'selected':''}>${v.label}</option>`).join('')}</select></label><label>مدل (اختیاری)<input id="model" value="${c.model}"></label><label>کلید API (فقط در مرورگر خودت ذخیره می‌شود)<input id="key" type="password" value="${c.key}"></label><button class="pri" id="sv">ذخیره</button> <button id="ex">⬇️ خروجی JSON</button> <button id="im">⬆️ ورودی JSON</button></div>`}};
function grid(q=''){$('#g').innerHTML=LENSES.filter(l=>(l.id+l.fa+l.en+l.desc).toLowerCase().includes(q.toLowerCase())).map(l=>`<div class="lens ${S.results[l.id]?'done':''}" data-id="${l.id}"><b>#${l.id} ${l.fa}</b><small>${l.en}</small><p>${l.desc}</p></div>`).join('')}
function openLens(id){const l=LENSES.find(x=>x.id==id);const r=S.results[id]||{};let pk='realist';
  const m=$('#modal');m.classList.remove('hidden');
  const draw=()=>{m.innerHTML=`<div class="panel"><button id="x" style="float:left">✖</button><h2>#${l.id} ${l.fa}</h2><small>${l.en}${l.verified?'':' · نام از حافظه، با کتاب تطبیق بده'}</small><p>${l.desc}</p>
  <div class="pers">${Object.entries(PERSPECTIVES).map(([k,v])=>`<button class="${k===pk?'on':''}" data-p="${k}">${v.icon} ${v.fa}</button>`).join('')}</div>
  <button class="pri" id="run">⚡ تحلیل کن (+20 XP)</button> <button id="more">🔍 مفصل‌تر</button>
  <div class="res">${r[pk]||'هنوز تحلیلی برای این زاویه نیست.'}</div></div>`;
  $('#x').onclick=()=>m.classList.add('hidden');
  m.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{pk=b.dataset.p;draw()});
  const go=more=>e=>busy(e.target,async()=>{if(!S.game.name)throw new Error('اول بازی‌ات را تعریف کن');const first=!S.results[id];
    r[pk]=await ai.lens(S,l,pk,more);S.results[id]=r;if(first)gain(20);save();grid($('#q')?.value);draw()});
  $('#run').onclick=go(false);$('#more').onclick=go(true)};draw()}
function render(){tabs();$('#view').innerHTML=views[tab]();const v=$('#view');
  v.oninput=e=>{if(e.target.dataset.g){S.game[e.target.dataset.g]=e.target.value}if(e.target.id==='sim')S.similar=e.target.value;if(e.target.id==='aud')S.audience=e.target.value;save()};
  if(tab==='lens'){grid();$('#q').oninput=e=>grid(e.target.value);$('#g').onclick=e=>{const c=e.target.closest('.lens');if(c)openLens(c.dataset.id)}}
  if(tab==='sim')$('#go').onclick=e=>busy(e.target,async()=>{S.similar=await ai.similar(S);save();gain(15);render()});
  if(tab==='aud')$('#go').onclick=e=>busy(e.target,async()=>{S.audience+='\n\n'+await ai.audience(S);save();gain(15);render()});
  if(tab==='set'){$('#sv').onclick=()=>{localStorage.setItem('ll_cfg',JSON.stringify({provider:$('#prov').value,model:$('#model').value,key:$('#key').value}));toast('ذخیره شد ✔')};
    $('#ex').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)]));a.download='lens-lab.json';a.click()};
    $('#im').onclick=()=>{const i=document.createElement('input');i.type='file';i.onchange=async()=>{Object.assign(S,JSON.parse(await i.files[0].text()));save();render();hud()};i.click()}}}
hud();render();
