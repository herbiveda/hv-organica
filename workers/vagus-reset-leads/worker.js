export default {
 async fetch(request, env) {
  const url=new URL(request.url);
  if(url.pathname !== '/api/vagus-reset-lead' || request.method !== 'POST') return new Response('Not found',{status:404});
  const origin=request.headers.get('Origin') || '';
  if(origin && origin !== 'https://herbiveda.com' && origin !== 'https://www.herbiveda.com') return new Response('Forbidden',{status:403});
  let data; try { data=await request.json(); } catch { return Response.json({error:'Invalid request'},{status:400}); }
  const name=String(data.name||'').trim(), email=String(data.email||'').trim(), phone=String(data.phone||'').trim();
  if(!name || name.length>100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length>254 || phone.length>30) return Response.json({error:'Please check your details.'},{status:400});
  const keys=['utm_source','utm_medium','utm_campaign','utm_term','utm_content','landing_page'];
  const lines=['New Vagus Reset guide request','Name: '+name,'Email: '+email,'Phone: '+phone,'Guide: The Vagus Reset with Ayurveda',...keys.map(k=>k+': '+String(data[k]||'').slice(0,1000))];
  const resp=await fetch('https://formsubmit.co/ajax/ecom.herbiveda@gmail.com',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({_subject:'New lead: The Vagus Reset with Ayurveda',_captcha:'false',_template:'table',name,email,phone,guide:'The Vagus Reset with Ayurveda — 7-Day Guide',utm_source:data.utm_source||'',utm_medium:data.utm_medium||'',utm_campaign:data.utm_campaign||'',utm_term:data.utm_term||'',utm_content:data.utm_content||'',landing_page:data.landing_page||''})});
  if(!resp.ok) return Response.json({error:'Email delivery service rejected the submission.'},{status:502});
  let result;try{result=await resp.json();}catch{return Response.json({error:'Unconfirmed email delivery.'},{status:502});}
  if(result.success===false || result.success==='false') return Response.json({error:'Email delivery was not accepted.'},{status:502});
  return Response.json({ok:true});
 }
};