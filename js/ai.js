// لایه‌ی AI. برای افزودن ارائه‌دهنده‌ی جدید، یک آیتم به providers اضافه کنید.
export const providers={
  anthropic:{label:'Anthropic (Claude)',defaultModel:'claude-sonnet-4-6',
    async ask({key,model,system,prompt,search}){
      const body={model,max_tokens:2000,system,messages:[{role:'user',content:prompt}]};
      if(search)body.tools=[{type:'web_search_20250305',name:'web_search',max_uses:5}];
      const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify(body)});
      const d=await r.json(); if(!r.ok)throw new Error(d.error?.message||r.status);
      return d.content.filter(b=>b.type==='text').map(b=>b.text).join('\n');}}
};
export const PERSPECTIVES={
  optimist:{fa:'خوشبینانه',icon:'☀️',p:'با نگاه خوشبینانه و فرصت‌محور'},
  pessimist:{fa:'بدبینانه',icon:'🌩️',p:'با نگاه بدبینانه؛ ریسک‌ها و نقطه‌ضعف‌ها را سخت‌گیرانه پیدا کن'},
  realist:{fa:'واقع‌بینانه',icon:'⚖️',p:'با نگاه متعادل و واقع‌بینانه'},
  newbie:{fa:'بازیکن تازه‌کار',icon:'🌱',p:'از دید یک بازیکن تازه‌کار'},
  hardcore:{fa:'بازیکن حرفه‌ای',icon:'🎯',p:'از دید یک بازیکن حرفه‌ای و سخت‌گیر'},
  investor:{fa:'سرمایه‌گذار',icon:'💼',p:'از دید ناشر/سرمایه‌گذار'}
};
const SYS='تو یک مشاور ارشد طراحی بازی هستی. فارسی، دقیق و کاربردی جواب بده.';
export const ai={
  cfg:()=>JSON.parse(localStorage.getItem('ll_cfg')||'{"provider":"anthropic","model":"","key":""}'),
  async run(prompt,search=false){const c=ai.cfg();const p=providers[c.provider];
    if(!c.key)throw new Error('ابتدا کلید API را در تنظیمات وارد کنید');
    return p.ask({key:c.key,model:c.model||p.defaultModel,system:SYS,prompt,search});},
  ctx:s=>`بازی: ${s.game.name}\nژانر: ${s.game.genre}\nپلتفرم: ${s.game.platform}\nایده: ${s.game.pitch}\nمکانیک اصلی: ${s.game.core}\n\nبازی‌های مشابه:\n${s.similar||'—'}\n\nداده‌های مخاطب:\n${s.audience||'—'}`,
  similar:s=>ai.run(`برای این بازی، در وب بازی‌های مشابه را جست‌وجو کن و ۷ مورد را با نقاط قوت/ضعف و تفاوت با این بازی فهرست کن.\n${ai.ctx(s)}`,true),
  audience:s=>ai.run(`بر اساس بازی و داده‌های موجود، پرسونای مخاطبان هدف را بساز و نیازها و انتظاراتشان را بگو.\n${ai.ctx(s)}`),
  lens:(s,l,pk,more)=>ai.run(`${ai.ctx(s)}\n\nلنز ${l.id} («${l.fa} / ${l.en}») از کتاب The Art of Game Design را ${PERSPECTIVES[pk].p} روی این بازی اعمال کن و با درنظرگرفتن مخاطبان و رقبا، نتیجه، نقاط ضعف و ۳ پیشنهاد عملی بده.${more?' جواب مفصل‌تر باشد.':' کوتاه و مفید.'}`)
};
