// Heedifi Studio checkout buttons: ask our API for a Revolut checkout link (plan from data-plan);
// on any error or after 4 seconds, fall back to the button's email link.

/* Pre-order checkout: ask our API for a checkout link; on any error or after 4 seconds, use the
   button's href (a static Revolut payment link, or an email link for plans without one), which also
   works with JavaScript off. data-plan on the button picks the plan from the API's price table. */
(function(){
var API_BASE='https://heedifi-api.heedifi.workers.dev';
var PRODUCT='studio',TIMEOUT_MS=4000;
if(!window.fetch||!window.AbortController||!window.URLSearchParams)return;
function utm(q,k){var v=q.get(k);return v?v.slice(0,100):null;}
function start(a){
var fallback=a.href,label=a.textContent,done=false,ctl=new AbortController(),q=new URLSearchParams(location.search);
function go(u){if(done)return;done=true;clearTimeout(t);location.href=u;}
var t=setTimeout(function(){ctl.abort();go(fallback);},TIMEOUT_MS);
a.setAttribute('aria-busy','true');a.setAttribute('aria-disabled','true');a.dataset.label=label;a.textContent='Opening secure checkout…';
var body={product:a.dataset.product||PRODUCT,utm_source:utm(q,'utm_source'),utm_medium:utm(q,'utm_medium'),utm_campaign:utm(q,'utm_campaign')};
if(a.dataset.plan){body.plan=a.dataset.plan;}
fetch(API_BASE+'/checkout',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',signal:ctl.signal,
body:JSON.stringify(body)})
.then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json();})
.then(function(d){var u=new URL(d&&d.checkout_url);if(u.protocol!=='https:')throw new Error('bad url');go(u.href);})
.catch(function(){go(fallback);});
}
// One listener on the document, so buttons added later (the portfolio planner's) work too.
document.addEventListener('click',function(ev){
var a=ev.target&&ev.target.closest?ev.target.closest('a.paylink'):null;if(!a)return;
if(ev.button!==0||ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;
ev.preventDefault();if(a.getAttribute('aria-busy')!=='true')start(a);});
// Reset buttons if the visitor comes back with the browser's Back button.
window.addEventListener('pageshow',function(){Array.prototype.forEach.call(document.querySelectorAll('a.paylink'),function(a){
if(a.dataset.label){a.textContent=a.dataset.label;a.removeAttribute('aria-busy');a.removeAttribute('aria-disabled');}});});
})();
