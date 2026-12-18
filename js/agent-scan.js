/* Free instant fees-page check (18 Dec 2026). Posts the agent's website address to our API's
   /studio/scan, which reads their public pages and returns up to 3 problems. Nothing is stored
   except a rate-limit counter and a daily count. No cookies. */
(function(){
var f=document.getElementById('scan-form');if(!f||!window.fetch)return;
var out=document.getElementById('scan-result'),err=f.querySelector('.scan-error'),b=f.querySelector('button');
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
f.addEventListener('submit',function(ev){ev.preventDefault();if(!f.reportValidity())return;
err.textContent='';out.hidden=true;out.textContent='';b.disabled=true;var label=b.textContent;b.textContent='Checking… (up to 20 seconds)';
fetch('https://heedifi-api.heedifi.workers.dev/studio/scan',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',body:JSON.stringify({site:f.site.value})})
.then(function(r){return r.json().catch(function(){return null;}).then(function(d){
  if(!r.ok)throw new Error(r.status===429?'Too many checks from here. Please wait 10 minutes and try again.':((d&&(d.message||(d.error&&d.error.message)))||'We couldn’t check that website. Check the address and try again.'));
  return d;});})
.then(function(d){b.disabled=false;b.textContent=label;render(d);})
.catch(function(e){b.disabled=false;b.textContent=label;err.textContent=(e&&e.message&&!/fetch|network/i.test(e.message))?e.message:'Something went wrong. Please try again in a minute.';});
});
function render(d){
  var n=(d.problems||[]).length;
  out.appendChild(el('p','scan-head',n?('We found '+(d.total||n)+' possible problem'+((d.total||n)===1?'':'s')+' on '+d.site):('We didn’t spot the usual problems on '+d.site)));
  out.appendChild(el('p','scan-pages','Pages we read: '+(d.pages_checked||[]).join(', ')));
  if(n){var ol=el('ol','scan-list');d.problems.forEach(function(p){var li=el('li');li.appendChild(el('strong',null,p.title));li.appendChild(el('span','scan-detail',p.detail));li.appendChild(el('span','scan-rule',p.rule));ol.appendChild(li);});out.appendChild(ol);}
  if(d.more>0)out.appendChild(el('p','scan-more','+ '+d.more+' more we can show you in the full check.'));
  var cta=el('div','scan-cta');
  cta.appendChild(el('p',null,n?'The full check goes through every fee line by line and gives you paste-ready pages that fix each problem, ready in 2 working days.':'This quick check only reads the words on a few pages. The full check goes through every fee line by line, including amounts, caps and PDFs, and gives you paste-ready pages.'));
  var a=el('a','btn btn-primary btn-lg',n?'Fix these for £149':'Get the full check for £149');a.href='#pricing';cta.appendChild(a);
  out.appendChild(cta);
  out.appendChild(el('p','scan-note',d.note||'An automatic check. Not legal advice.'));
  out.hidden=false;out.focus();
}
})();
