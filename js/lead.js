/* Free register checklist sign-up (16 Dec 2026). Posts to our API's /waitlist (double opt-in:
   nothing else is sent until the person confirms). No cookies. */
(function(){
var f=document.getElementById('lead-form');if(!f||!window.fetch)return;
var q;try{q=new URLSearchParams(location.search);}catch(e){q={get:function(){return null;}};}
var src=(q.get('utm_source')||'studio')+':'+(q.get('utm_campaign')||'agents');
var err=f.querySelector('.lead-error'),b=f.querySelector('button');
f.addEventListener('submit',function(ev){ev.preventDefault();if(!f.reportValidity())return;
err.textContent='';b.disabled=true;var label=b.textContent;b.textContent='Sending…';
var body={product:'rr',offer:'rr-checklist',consent:f.consent.checked,email:f.email.value,region:f.region.value,source:src};
fetch('https://heedifi-api.heedifi.workers.dev/waitlist',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',body:JSON.stringify(body)})
.then(function(r){if(r.ok){f.innerHTML='<p role="status"><strong>Nearly done: check your inbox.</strong> Confirm your address and the checklist opens straight away.</p>';if(window.heedifiTrack)window.heedifiTrack('waitlist_submitted','',true);return;}
return r.json().catch(function(){return null;}).then(function(d){throw new Error(r.status===429?'Too many sign-ups from here. Please wait a few minutes and try again.':((d&&(d.message||(d.error&&d.error.message)))||'Please check the form and try again.'));});})
.catch(function(e){b.disabled=false;b.textContent=label;err.textContent=(e&&e.message&&!/fetch/i.test(e.message))?e.message:'Something went wrong. Please try again, or email info@heedifi.com.';});
});})();
