// Heedifi Studio private order page: brief, logo and photos, preview, changes, approval.
// The token comes from the link in the order email (#t=...), is kept for this tab only, and is sent
// to our API in the request body or Authorization header (never in a URL a server logs).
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
function clear(){while(app.firstChild)app.removeChild(app.firstChild);}
function errOf(r,d){var e=new Error((d&&d.error&&d.error.message)||(d&&d.message)||('Something went wrong (error '+r.status+'). Please try again.'));e.status=r.status;return e;}
function post(path,body){return fetch(API+path,{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.assign({t:token},body||{}))})
.then(function(r){return r.json().catch(function(){return{};}).then(function(d){if(!r.ok)throw errOf(r,d);return d;});});}
function msg(text,kind){return el('p',{class:'msg '+(kind||'ok'),role:kind==='err'?'alert':'status',text:text});}
if(!token){lede.textContent='This page needs the private link from your order email. Open that email and use its button. Lost it? ';lede.appendChild(el('a',{href:'/link/',text:'Get it emailed again'}));return;}

var FIELDS=[
['business_name','Business name','text',null,false,80],
['trade','What kind of business','text','For example: plumber, dog groomer, accountant',false,120],
['area','Area you cover','text','Towns, postcodes or "UK-wide"',false,160],
['description','What you do','textarea','A few sentences in your own words. We turn this into the website copy.',true,2000],
['services','Your services, one per line','textarea','Up to 8. For example: "Boiler servicing"',true,1600],
['customers','Who your customers are','textarea','Optional',true,600],
['why_us','Why customers choose you','textarea','Optional. Only true facts: we never add claims you didn’t give us.',true,1200],
['facts','Facts we can mention','textarea','Optional. Qualifications, memberships, years trading, guarantees: only if true and you’re happy to show them.',true,1200],
['phone','Phone for customers','tel',null,false,30],
['email','Email for customers','email',null,false,120],
['address','Address to show','text','Optional. Leave blank if you work from home.',false,200],
['hours','Opening hours','text','Optional',false,300],
['domain','Your domain, if you have one','text','For example: acmeplumbing.co.uk',false,100]];
var STYLES=[['classic','Classic','Serif headings, calm and traditional'],['bold','Bold','Dark header, strong colour'],['minimal','Minimal','Light, clean and simple']];

var state=null;
function load(){return post('/studio/job').then(function(d){state=d;render();}).catch(function(e){if(e.status===401){lede.textContent='This link is not valid. Use the link in your order email, or ';lede.appendChild(el('a',{href:'/link/',text:'get a fresh link emailed to you'}));lede.appendChild(document.createTextNode('.'));}else lede.textContent=e.message;});}

function render(){clear();
var s=state;
if(s.status==='brief'){title.textContent='Tell us about your business';lede.textContent=s.label+'. Fill in the brief and add your logo and photos. You can save and come back to it with the same link.';renderBrief();return;}
if(s.status==='queued'){title.textContent='We’re building your site';lede.textContent=s.rounds_used?'We’ve got your changes and are updating your site. We’ll email you when the new preview is ready.':'Thanks, we’ve got your brief. We’ll email you as soon as your preview is ready, within 5 working days and usually much sooner.';
app.appendChild(el('p',{},[el('span',{class:'status',text:'In progress'})]));return;}
if(s.status==='review'){title.textContent='Your preview is ready';lede.textContent='Look at it on your phone and computer, then approve it or tell us what to change.';renderReview();return;}
if(s.status==='approved'){title.textContent='Your website is live';lede.textContent='It’s published within the hour of approval.';renderLive();return;}
title.textContent='We’re looking into it';lede.textContent='Something went wrong while building your site. Your brief is safe, and we’ll email you within one working day.';}

function renderBrief(){var b=state.brief||{};
var form=el('form',{novalidate:'novalidate'});form.addEventListener('submit',function(e){e.preventDefault();});
var fs=el('fieldset',{},[el('legend',{text:'Your business'})]);var g=el('div',{class:'grid'});
FIELDS.forEach(function(f){var input,v=b[f[0]];
if(f[0]==='services'&&Array.isArray(v))v=v.join('\n');
input=f[2]==='textarea'?el('textarea',{name:f[0],maxlength:String(f[5])}):el('input',{type:f[2],name:f[0],maxlength:String(f[5])});
if(v)input.value=v;
g.appendChild(el('label',{class:f[4]?'wide-f':''},[el('span',{text:f[1]}),input,f[3]?el('small',{text:f[3]}):null]));});
fs.appendChild(g);form.appendChild(fs);

var look=el('fieldset',{},[el('legend',{text:'Look and feel'})]);var sg=el('div',{class:'styles'});
STYLES.forEach(function(st){var r=el('input',{type:'radio',name:'style',value:st[0]});if((b.style||'classic')===st[0])r.checked=true;
sg.appendChild(el('label',{},[r,el('strong',{text:st[1]}),el('small',{text:st[2]})]));});
look.appendChild(sg);
var g2=el('div',{class:'grid'});
var col=el('input',{type:'color',name:'colour',value:b.colour||'#1f4e79'});
var tone=el('select',{name:'tone'});[['friendly','Friendly'],['professional','Professional'],['premium','Premium']].forEach(function(o){var op=el('option',{value:o[0],text:o[1]});if((b.tone||'friendly')===o[0])op.selected=true;tone.appendChild(op);});
g2.appendChild(el('label',{},[el('span',{text:'Main colour'}),col,el('small',{text:'Your brand colour, if you have one'})]));
g2.appendChild(el('label',{},[el('span',{text:'Tone of voice'}),tone]));
look.appendChild(g2);form.appendChild(look);

var img=el('fieldset',{},[el('legend',{text:'Logo and photos (optional)'})]);
var logoIn=el('input',{type:'file',accept:'image/jpeg,image/png'}),photoIn=el('input',{type:'file',accept:'image/jpeg,image/png',multiple:'multiple'});
var up=el('p',{class:'fine',role:'status'});
img.appendChild(el('div',{class:'grid'},[el('label',{},[el('span',{text:'Logo (JPG or PNG)'}),logoIn]),el('label',{},[el('span',{text:'Photos of your work, premises or team (up to 7)'}),photoIn])]));
var list=el('div',{class:'files'});img.appendChild(list);img.appendChild(up);
function drawFiles(){while(list.firstChild)list.removeChild(list.firstChild);
if(!state.assets.length){list.appendChild(el('span',{text:'No images yet. Without photos, we use a clean text layout.'}));return;}
var ul=el('ul');state.assets.forEach(function(a){var rm=el('button',{type:'button',class:'linkbtn',text:'Remove'});
rm.addEventListener('click',function(){post('/studio/assets/delete',{id:a.id}).then(function(){state.assets=state.assets.filter(function(x){return x.id!==a.id;});drawFiles();}).catch(function(e){up.textContent=e.message;});});
ul.appendChild(el('li',{},[(a.kind==='logo'?'Logo: ':'Photo: ')+a.name,rm]));});list.appendChild(ul);}
drawFiles();
function send(kind,files){files=Array.prototype.slice.call(files||[]);var chain=Promise.resolve();
files.forEach(function(f){chain=chain.then(function(){up.textContent='Uploading '+f.name+'…';return shrink(f);}).then(function(s){
if(s.size>4*1024*1024)throw new Error(f.name+' is over 4 MB. Try a smaller copy.');
return fetch(API+'/studio/assets?kind='+kind,{method:'POST',credentials:'omit',headers:{'Authorization':'Bearer '+token,'X-File-Name':encodeURIComponent(s.name)},body:s});})
.then(function(r){return r.json().catch(function(){return{};}).then(function(d){if(!r.ok)throw errOf(r,d);
if(kind==='logo')state.assets=state.assets.filter(function(x){return x.kind!=='logo';});state.assets.push(d.asset);drawFiles();});});});
chain.then(function(){up.textContent=files.length?'Uploaded.':'';}).catch(function(e){up.textContent=e.message;});}
logoIn.addEventListener('change',function(){send('logo',logoIn.files);logoIn.value='';});
photoIn.addEventListener('change',function(){send('photo',photoIn.files);photoIn.value='';});
form.appendChild(img);

var ok=el('input',{type:'checkbox'});
form.appendChild(el('label',{class:'confirm'},[ok,el('span',{text:'Everything in my brief is accurate, and I have the right to use these images on my website.'})]));
var out=el('div');
var save=el('button',{type:'button',class:'btn btn-secondary',text:'Save and finish later'}),go=el('button',{type:'button',class:'btn btn-primary',text:'Send my brief'});
function read(){var o={};Array.prototype.forEach.call(form.querySelectorAll('input[name],textarea[name],select[name]'),function(i){if(i.type==='radio'){if(i.checked)o[i.name]=i.value;}else o[i.name]=i.value;});
o.services=String(o.services||'').split(/\n+/).map(function(x){return x.trim();}).filter(Boolean).slice(0,8);return o;}
save.addEventListener('click',function(){out.textContent='';post('/studio/brief',{brief:read()}).then(function(){out.appendChild(msg('Saved. Use the link in your email to come back.'));}).catch(function(e){out.appendChild(msg(e.message,'err'));});});
go.addEventListener('click',function(){out.textContent='';if(!ok.checked){out.appendChild(msg('Please tick the box to confirm your brief.','err'));return;}
go.disabled=true;post('/studio/brief',{brief:read(),submit:true}).then(function(){return load();}).catch(function(e){go.disabled=false;out.appendChild(msg(e.message,'err'));});});
form.appendChild(el('div',{class:'bar'},[go,save]));form.appendChild(out);
app.appendChild(form);}

function renderReview(){var s=state;
var card=el('div',{class:'card'},[el('h2',{text:'1. Look at your preview'}),el('p',{},[el('a',{class:'btn btn-primary',href:s.preview_url,target:'_blank',rel:'noopener',text:'Open your preview'})]),
el('p',{class:'fine',text:'The preview is private: only people with this link can see it, and search engines don’t index it.'})]);
app.appendChild(card);
var ch=el('div',{class:'card'},[el('h2',{text:'2. Want changes?'})]);
if(s.rounds_left>0){var ta=el('textarea',{maxlength:'3000',rows:'6','aria-label':'What to change'});var o1=el('div');
var b1=el('button',{type:'button',class:'btn btn-secondary',text:'Send my changes'});
b1.addEventListener('click',function(){o1.textContent='';b1.disabled=true;post('/studio/changes',{text:ta.value}).then(load).catch(function(e){b1.disabled=false;o1.appendChild(msg(e.message,'err'));});});
ch.appendChild(el('p',{text:'Tell us everything you’d like changed in one go: wording, sections, colours, photos to drop. You have '+s.rounds_left+(s.rounds_left===1?' round':' rounds')+' left.'}));
ch.appendChild(ta);ch.appendChild(el('div',{class:'bar'},[b1]));ch.appendChild(o1);}
else ch.appendChild(el('p',{text:'You’ve used both rounds of changes. If something is wrong on the page, email info@heedifi.com before approving.'}));
app.appendChild(ch);
var ap=el('div',{class:'card'},[el('h2',{text:'3. Happy with it?'})]);
var ok=el('input',{type:'checkbox'}),o2=el('div'),b2=el('button',{type:'button',class:'btn btn-primary',text:'Approve and go live'});
b2.addEventListener('click',function(){o2.textContent='';if(!ok.checked){o2.appendChild(msg('Please tick the box first.','err'));return;}
b2.disabled=true;post('/studio/approve').then(load).catch(function(e){b2.disabled=false;o2.appendChild(msg(e.message,'err'));});});
ap.appendChild(el('label',{class:'confirm'},[ok,el('span',{text:'I’ve checked the site and everything on it is accurate.'})]));
ap.appendChild(el('div',{class:'bar'},[b2]));ap.appendChild(o2);app.appendChild(ap);}

function renderLive(){var s=state,b=s.brief||{};
app.appendChild(el('div',{class:'card'},[el('h2',{text:'Your website'}),el('p',{},[el('a',{href:s.live_url,target:'_blank',rel:'noopener',text:s.live_url})]),
el('p',{class:'fine',text:'If it isn’t showing yet, try again in an hour.'})]));
var d=el('div',{class:'card'},[el('h2',{text:'Use your own domain'})]);
var steps=el('ol',{class:'steps-mini'},[el('li',{text:'Sign in where you bought '+(b.domain||'your domain')+' (for example GoDaddy, 123-reg, IONOS, Squarespace or Namecheap).'}),
el('li',{text:'Find "Forwarding" or "Redirect" in the domain’s settings.'}),
el('li',{text:'Forward '+(b.domain?b.domain+' and www.'+b.domain:'the domain and its www version')+' to '+s.live_url+' as a permanent (301) redirect.'}),
el('li',{text:'Save. Most registrars apply it within an hour.'})]);
d.appendChild(steps);app.appendChild(d);}

function shrink(file){return new Promise(function(res){if(!/^image\/(jpeg|png)$/.test(file.type)||file.size<1200000||!window.createImageBitmap){res(file);return;}
createImageBitmap(file).then(function(bmp){var s=Math.min(1,1800/Math.max(bmp.width,bmp.height)),c=document.createElement('canvas');c.width=Math.round(bmp.width*s);c.height=Math.round(bmp.height*s);
c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);var png=file.type==='image/png'&&file.size<3000000;
c.toBlob(function(b){res(b?new File([b],png?file.name:file.name.replace(/\.png$/i,'.jpg'),{type:png?'image/png':'image/jpeg'}):file);},png?'image/png':'image/jpeg',0.85);}).catch(function(){res(file);});});}

load();
})();
