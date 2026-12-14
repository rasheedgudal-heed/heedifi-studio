// Letting agent compliance pages: private order page (details, fees, certificate, checks, review, approve).
// Same token handling as js/order.js: the token from the order email link (#t=...) is kept for this tab
// only and sent in the request body or Authorization header, never in a URL.
(function(){
'use strict';
var API='https://heedifi-api.heedifi.workers.dev';
var app=document.getElementById('st-app'),lede=document.getElementById('st-lede'),title=document.getElementById('st-title');
if(!app)return;
var token=null;
try{var m=/[#&]t=([A-Za-z0-9_-]{43})/.exec(location.hash);if(m){token=m[1];sessionStorage.setItem('studio_t',token);history.replaceState(null,'',location.pathname);}else{token=sessionStorage.getItem('studio_t');}}catch(e){}
function el(tag,attrs,kids){var n=document.createElement(tag);attrs=attrs||{};
for(var k in attrs){if(k==='text')n.textContent=attrs[k];else if(k==='class')n.className=attrs[k];else n.setAttribute(k,attrs[k]);}
(kids||[]).forEach(function(c){if(c)n.appendChild(typeof c==='string'?document.createTextNode(c):c);});return n;}
function clear(n){n=n||app;while(n.firstChild)n.removeChild(n.firstChild);}
function errOf(r,d){var e=new Error((d&&d.error&&d.error.message)||(d&&d.message)||('Something went wrong (error '+r.status+'). Please try again.'));e.status=r.status;return e;}
function post(path,body){return fetch(API+path,{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.assign({t:token},body||{}))})
.then(function(r){return r.json().catch(function(){return{};}).then(function(d){if(!r.ok)throw errOf(r,d);return d;});});}
function msg(text,kind){return el('p',{class:'msg '+(kind||'ok'),role:kind==='err'?'alert':'status',text:text});}
if(!token){lede.textContent='This page needs the private link from your order email. Open that email and use its button. Lost it? ';lede.appendChild(el('a',{href:'/link/',text:'Get it emailed again'}));return;}

var state=null;
function load(){return post('/studio/job').then(function(d){state=d;render();}).catch(function(e){if(e.status===401){lede.textContent='This link is not valid. Use the link in your order email, or ';lede.appendChild(el('a',{href:'/link/',text:'get a fresh link emailed to you'}));lede.appendChild(document.createTextNode('.'));}else lede.textContent=e.message;});}
function opts(){return state.options||{cmp_schemes:[],redress_schemes:[],tenant_categories:{},bases:{}};}

function render(){clear();var s=state;
if(s.kind!=='agentpack'){lede.textContent='This order is for a website. Opening the right page…';location.replace('/order/');return;}
var plus=s.tier==='plus';
if(s.status==='brief'){title.textContent='Your agency’s details and fees';lede.textContent=s.label+'. Add your fees and schemes. We flag anything to check as you save. You can come back to it with the same link.';renderChecks(s.checks);renderForm(false);return;}
if(s.status==='queued'){title.textContent='We’re preparing your pages';lede.textContent='Thanks, we’ve got your details. We’ll email you as soon as your pages are ready to check, within 2 working days and usually much sooner.';
app.appendChild(el('p',{},[el('span',{class:'status',text:'In progress'})]));renderChecks(s.checks);return;}
if(s.status==='review'){title.textContent='Your pages are ready to check';lede.textContent='Open them, check every amount and the points at the top, then approve them or edit your details.';renderReview();return;}
if(s.status==='approved'){title.textContent='Your pages are final';lede.textContent='Open them for the pages, the plain-text version for portals, and the code to paste into your website.';
app.appendChild(el('div',{class:'card'},[el('h2',{text:'Your pages'}),el('p',{},[el('a',{class:'btn btn-primary',href:s.preview_url,target:'_blank',rel:'noopener',text:'Get your pages'})]),
el('p',{class:'fine',text:'This link is private to you and stays available for 12 months. It’s also in your email.'})]));return;}
title.textContent='We’re looking into it';lede.textContent='Something went wrong while preparing your pages. Your details are safe, and we’ll email you within one working day.';
void plus;}

var checksBox=null;
function renderChecks(list){if(!checksBox){checksBox=el('div',{class:'card',id:'checks'});}
clear(checksBox);
if(!list||!list.length){return;}
checksBox.appendChild(el('h2',{text:'Points to check'}));
checksBox.appendChild(el('p',{class:'fine',text:'From the rules for letting agents: Consumer Rights Act 2015 s83, the Tenant Fees Act 2019 and the CMP Regulations 2019. This isn’t legal advice; you decide your fees.'}));
var ul=el('ul');list.forEach(function(c){ul.appendChild(el('li',{text:c}));});checksBox.appendChild(ul);
if(!checksBox.parentNode)app.appendChild(checksBox);}

function field(name,label,type,hint,val,max,wide){var input=type==='textarea'?el('textarea',{name:name,maxlength:String(max)}):el('input',{type:type,name:name,maxlength:String(max)});
if(val)input.value=val;return el('label',{class:wide?'wide-f':''},[el('span',{text:label}),input,hint?el('small',{text:hint}):null]);}
function select(name,pairs,val){var s=el('select',{name:name});pairs.forEach(function(p){var o=el('option',{value:p[0],text:p[1]});if(p[0]===val)o.selected=true;s.appendChild(o);});return s;}
function datalist(id,items){var d=el('datalist',{id:id});items.forEach(function(x){d.appendChild(el('option',{value:x}));});return d;}

function renderForm(fromReview){var b=state.brief||{},o=opts(),plus=state.tier==='plus';
var form=el('form',{novalidate:'novalidate'});form.addEventListener('submit',function(e){e.preventDefault();});
// Agency
var fs=el('fieldset',{},[el('legend',{text:'Your agency'})]);var g=el('div',{class:'grid'});
g.appendChild(field('agency_name','Trading name','text',null,b.agency_name,100));
g.appendChild(field('legal_name','Registered company name','text','If different, for example “Example Lettings Ltd”',b.legal_name,120));
g.appendChild(field('company_number','Company number','text','Optional',b.company_number,12));
g.appendChild(field('address','Business address','text',null,b.address,200,true));
g.appendChild(field('phone','Phone','tel','Optional',b.phone,30));
g.appendChild(field('email','Email','email','Optional',b.email,120));
g.appendChild(field('domain','Your website','text','For example: examplelettings.co.uk',b.domain,100));
var vat=el('input',{type:'checkbox',name:'vat_registered'});if(b.vat_registered)vat.checked=true;
g.appendChild(el('label',{class:'wide-f'},[vat,el('span',{text:'We’re VAT registered (amounts must then include VAT, and we add “inc. VAT” to each)'})]));
fs.appendChild(g);form.appendChild(fs);
// Schemes
var sc=el('fieldset',{},[el('legend',{text:'Redress and client money protection'})]);var g2=el('div',{class:'grid'});
var red=el('input',{type:'text',name:'redress_scheme',maxlength:'100',list:'dl-red'});if(b.redress_scheme)red.value=b.redress_scheme;
g2.appendChild(el('label',{},[el('span',{text:'Redress scheme'}),red,datalist('dl-red',o.redress_schemes||[])]));
g2.appendChild(field('redress_member_no','Redress membership number','text','Optional',b.redress_member_no,40));
var hcm=el('input',{type:'checkbox',name:'holds_client_money'});if(b.holds_client_money!==false)hcm.checked=true;
g2.appendChild(el('label',{class:'wide-f'},[hcm,el('span',{text:'We hold client money (rent or deposits for landlords or tenants)'})]));
var cmp=el('input',{type:'text',name:'cmp_scheme',maxlength:'100',list:'dl-cmp'});if(b.cmp_scheme)cmp.value=b.cmp_scheme;
g2.appendChild(el('label',{},[el('span',{text:'Client money protection scheme'}),cmp,datalist('dl-cmp',o.cmp_schemes||[])]));
g2.appendChild(field('cmp_member_no','CMP membership number','text','If your scheme gives one',b.cmp_member_no,40));
g2.appendChild(field('complaints','How to complain','textarea','Optional. Your complaints process in a few sentences, if you’d like it on the page.',b.complaints,1500,true));
sc.appendChild(g2);form.appendChild(sc);
// Fees
var ff=el('fieldset',{},[el('legend',{text:'Your fees'})]);
ff.appendChild(el('p',{class:'fine',text:'Add every fee landlords and tenants pay you, as it appears today. Type amounts as you charge them, for example “£600”, “12% of monthly rent” or “£25 per visit”. For tenant fees, say what kind of payment it is: we flag anything the Tenant Fees Act doesn’t allow.'}));
var rows=el('div');ff.appendChild(rows);
var catPairs=Object.keys(o.tenant_categories||{}).map(function(k){return[k,o.tenant_categories[k]];});
var basePairs=Object.keys(o.bases||{}).map(function(k){return[k,o.bases[k]];});
function addRow(f){f=f||{payer:'landlord'};var box=el('div',{class:'card fee'});var gg=el('div',{class:'grid'});
var payer=select('payer',[['landlord','Landlord'],['tenant','Tenant']],f.payer);
gg.appendChild(el('label',{},[el('span',{text:'Who pays'}),payer]));
gg.appendChild(field('name','Fee name','text','For example: Let only, Inventory',f.name,80));
gg.appendChild(field('amount','Amount','text','For example: £600 or 12% of monthly rent',f.amount,80));
gg.appendChild(el('label',{},[el('span',{text:'Charged'}),select('basis',basePairs,f.basis||'one_off')]));
gg.appendChild(field('covers','What it covers','text','Optional, one line',f.covers,400,true));
var catL=el('label',{class:'wide-f'},[el('span',{text:'What kind of tenant payment is it?'}),select('category',catPairs,f.category||'other')]);
gg.appendChild(catL);
function sync(){catL.style.display=payer.value==='tenant'?'':'none';}payer.addEventListener('change',sync);sync();
var rm=el('button',{type:'button',class:'linkbtn',text:'Remove this fee'});rm.addEventListener('click',function(){rows.removeChild(box);});
box.appendChild(gg);box.appendChild(rm);rows.appendChild(box);}
(b.fees&&b.fees.length?b.fees:[{payer:'landlord'},{payer:'landlord'},{payer:'tenant',category:'holding_deposit'}]).forEach(addRow);
var addB=el('button',{type:'button',class:'btn btn-secondary btn-sm',text:'Add another fee'});addB.addEventListener('click',function(){addRow();});
ff.appendChild(el('div',{class:'bar'},[addB]));form.appendChild(ff);
// Plus
if(plus){var pf=el('fieldset',{},[el('legend',{text:'Your landlord services page'})]);var g3=el('div',{class:'grid'});
g3.appendChild(field('area','Area you cover','text','Towns or postcodes',b.area,200,true));
g3.appendChild(field('services','Your services for landlords, one per line','textarea','Up to 8. For example: “Full management”',(b.services||[]).join('\n'),1600,true));
g3.appendChild(field('about','About your agency','textarea','Optional. Only true facts: we never add claims you didn’t give us.',b.about,1500,true));
pf.appendChild(g3);form.appendChild(pf);}
// Files (only before the first submit)
if(state.status==='brief'){var img=el('fieldset',{},[el('legend',{text:'CMP certificate and logo'})]);
var certIn=el('input',{type:'file',accept:'application/pdf,image/jpeg,image/png'}),logoIn=el('input',{type:'file',accept:'image/jpeg,image/png'});
var up=el('p',{class:'fine',role:'status'}),list=el('div',{class:'files'});
img.appendChild(el('div',{class:'grid'},[el('label',{},[el('span',{text:'CMP certificate (PDF, JPG or PNG)'}),certIn,el('small',{text:'The rules say a copy must be on your website. We link it from your fees page.'})]),el('label',{},[el('span',{text:'Logo (optional, JPG or PNG)'}),logoIn])]));
img.appendChild(list);img.appendChild(up);
function drawFiles(){clear(list);if(!state.assets.length){list.appendChild(el('span',{text:'No files yet.'}));return;}
var ul=el('ul');state.assets.forEach(function(a){var rm=el('button',{type:'button',class:'linkbtn',text:'Remove'});
rm.addEventListener('click',function(){post('/studio/assets/delete',{id:a.id}).then(function(){state.assets=state.assets.filter(function(x){return x.id!==a.id;});drawFiles();}).catch(function(e){up.textContent=e.message;});});
ul.appendChild(el('li',{},[(a.kind==='certificate'?'CMP certificate: ':'Logo: ')+a.name,rm]));});list.appendChild(ul);}
drawFiles();
function send(kind,file){if(!file)return;if(file.size>4*1024*1024){up.textContent=file.name+' is over 4 MB. Try a smaller copy.';return;}up.textContent='Uploading '+file.name+'…';
fetch(API+'/studio/assets?kind='+kind,{method:'POST',credentials:'omit',headers:{'Authorization':'Bearer '+token,'X-File-Name':encodeURIComponent(file.name)},body:file})
.then(function(r){return r.json().catch(function(){return{};}).then(function(d){if(!r.ok)throw errOf(r,d);state.assets=state.assets.filter(function(x){return x.kind!==kind;});state.assets.push(d.asset);drawFiles();up.textContent='Uploaded.';});})
.catch(function(e){up.textContent=e.message;});}
certIn.addEventListener('change',function(){send('certificate',certIn.files[0]);certIn.value='';});
logoIn.addEventListener('change',function(){send('logo',logoIn.files[0]);logoIn.value='';});
form.appendChild(img);}

function read(){var r={};Array.prototype.forEach.call(form.querySelectorAll('input[name],textarea[name],select[name]'),function(i){if(i.closest('.fee'))return;r[i.name]=i.type==='checkbox'?i.checked:i.value;});
r.fees=Array.prototype.map.call(rows.querySelectorAll('.fee'),function(box){var f={};Array.prototype.forEach.call(box.querySelectorAll('[name]'),function(i){f[i.name]=i.value;});if(f.payer!=='tenant')delete f.category;return f;});
if(plus)r.services=String(r.services||'').split(/\n+/).map(function(x){return x.trim();}).filter(Boolean).slice(0,8);else delete r.services;
return r;}
var out=el('div'),ok=el('input',{type:'checkbox'});
var note=null;
if(fromReview){note=el('textarea',{maxlength:'2000',rows:'3','aria-label':'Anything else to change'});
form.appendChild(el('label',{class:'wide-f'},[el('span',{text:'Anything else to change? (optional)'}),note]));}
form.appendChild(el('label',{class:'confirm'},[ok,el('span',{text:'These are my agency’s real fees and details, and I have the right to publish the files I’ve uploaded.'})]));
var go=el('button',{type:'button',class:'btn btn-primary',text:fromReview?'Send my updated details':'Send my details'});
var kids=[go];
if(!fromReview){var save=el('button',{type:'button',class:'btn btn-secondary',text:'Save and check'});kids.push(save);
save.addEventListener('click',function(){clear(out);post('/studio/brief',{brief:read()}).then(function(d){renderChecks(d.checks);out.appendChild(msg('Saved. Points to check are listed at the top of the page.'));}).catch(function(e){out.appendChild(msg(e.message,'err'));});});}
go.addEventListener('click',function(){clear(out);if(!ok.checked){out.appendChild(msg('Please tick the box to confirm your details.','err'));return;}
go.disabled=true;var body={brief:read(),submit:true};if(note&&note.value.trim())body.change=note.value.trim();
post('/studio/brief',body).then(function(){checksBox=null;return load();}).then(function(){window.scrollTo(0,0);}).catch(function(e){go.disabled=false;out.appendChild(msg(e.message,'err'));});});
form.appendChild(el('div',{class:'bar'},kids));form.appendChild(out);
app.appendChild(form);}

function renderReview(){var s=state;
renderChecks(s.checks);
app.appendChild(el('div',{class:'card'},[el('h2',{text:'1. Open your pages'}),el('p',{},[el('a',{class:'btn btn-primary',href:s.preview_url,target:'_blank',rel:'noopener',text:'Open your pages'})]),
el('p',{class:'fine',text:'Private: only people with this link can see it, and search engines don’t index it.'})]));
var ch=el('div',{class:'card'},[el('h2',{text:'2. Need to change something?'})]);
if(s.rounds_left>0){var b1=el('button',{type:'button',class:'btn btn-secondary',text:'Edit my details'}),holder=el('div');
ch.appendChild(el('p',{text:'Fix any fee or detail and send it again. We rebuild your pages from it. You have '+s.rounds_left+(s.rounds_left===1?' round':' rounds')+' left.'}));
b1.addEventListener('click',function(){b1.style.display='none';var keep=app;app=holder;renderForm(true);app=keep;});
ch.appendChild(el('div',{class:'bar'},[b1]));ch.appendChild(holder);}
else ch.appendChild(el('p',{text:'You’ve used both rounds of edits. If something is wrong, email info@heedifi.com before approving.'}));
app.appendChild(ch);
var ap=el('div',{class:'card'},[el('h2',{text:'3. Happy with them?'})]);
var ok=el('input',{type:'checkbox'}),o2=el('div'),b2=el('button',{type:'button',class:'btn btn-primary',text:'Approve my pages'});
b2.addEventListener('click',function(){clear(o2);if(!ok.checked){o2.appendChild(msg('Please tick the box first.','err'));return;}
b2.disabled=true;post('/studio/approve').then(load).catch(function(e){b2.disabled=false;o2.appendChild(msg(e.message,'err'));});});
ap.appendChild(el('label',{class:'confirm'},[ok,el('span',{text:'I’ve checked every amount and detail, and I understand I’m responsible for what I publish.'})]));
ap.appendChild(el('div',{class:'bar'},[b2]));ap.appendChild(o2);app.appendChild(ap);}

load();
})();
