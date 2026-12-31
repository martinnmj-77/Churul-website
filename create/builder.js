'use strict';
(()=>{
const $=s=>document.querySelector(s), el=id=>document.getElementById(id)
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const designs=[
 ['ivory','Ivory Heirloom','Anna','Joseph','Kottayam','115',['Holy Matrimony','Reception','Madhuram Veppu','Engagement'],'ivory-heirloom'],
 ['nikah','Nikah Drive','Aaliya','Kabir','Udaipur','86',['Nikah','Mehndi','Walima','Reception'],'nikah-drive'],
 ['palace','Palace by the Lake','Aarohi','Kabir','Udaipur','136',['Wedding','Sangeet','Haldi','Sadhya','Mehndi','Reception'],'palace-by-the-lake']]
const steps=['Couple','Events','Envelope','Personalise','RSVP','Review']
const headings=['Let’s begin with <em>you two.</em>','Your <em>celebrations.</em>','Choose an <em>envelope.</em>','Make it <em>personal.</em>','Who’s <em>coming?</em>','One last <em>look.</em>']
const intros=['Enter your names as you’d like guests to see them. Your invitation updates as you type.','Start with your main ceremony. Add a separate card for each celebration.','Choose an envelope here or explore the full catalogue. Your selection will bring you back to this step.','Add your own words, a photograph and a soundtrack. All of these are optional.','Choose what guests can tell you. Try the form in the preview without sending a reply.','Open your invitation and scroll through it as a guest. Check the spelling, dates and venues before requesting a quote.']
const form=el('form'),paper=el('paper'),audio=el('audio'),stage=el('stage'),modal=el('dialog')
const key='churul-builder-mock-v2',today=new Date(Date.now()+19800000).toISOString().slice(0,10)
function read(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
const newEvent=(name='',date='')=>({name,date,time:'',venue:'',address:'',map:'',dress:'',info:''})
function initial(){return {a:'',b:'',city:'',date:'',lang:'English',reverse:false,parentsA:'',parentsB:'',family:'',events:[],env:'',custom:'',words:'',blessing:'',tag:'',requests:'',music:'Theme music',illustration:false,rsvp:true,deadline:'',limit:6,each:true,diet:true,stay:false,arrival:false,message:true,contact:'',step:0,design:0}}
const param=new URLSearchParams(location.search).get('design')
let d={...initial(),...read(key)},preview=read('churul-preview')
const wanted=designs.findIndex(x=>[x[0],x[7]].includes(param))
if(!read(key)&&preview)Object.assign(d,{a:preview.a,b:preview.b,city:preview.venue,date:preview.date,design:preview.i,lang:preview.lang==='ml'?'Malayalam':'English'})
if(wanted>=0&&wanted!==d.design){
 if(d.events[0]?.name===designs[d.design]?.[6][0])d.events[0].name=designs[wanted][6][0]
 d.step=0;d.design=wanted
}
if(!designs[d.design])d.design=0
let mode='Recommended',query='',page=0,editing=0,photo='',song=''
const current=()=>designs[d.design], envelope=()=>envelopes.lookup(d.env)||envelopes.lookup(current()[5])
if(!d.events.length)d.events.push(newEvent(current()[6][0],d.date))
const save=()=>{try{localStorage.setItem(key,JSON.stringify(d));el('status').textContent='✓ Saved on this device';return true}catch{el('status').textContent='Draft unavailable';return false}}
function popup(title,body){
 el('inner').innerHTML='<h2>'+title+'</h2><div class="group">'+body+'</div>'
 if(!modal.open)modal.showModal()
}
$('.x').onclick=()=>modal.close()
el('save').onclick=()=>{const ok=save();popup(ok?'Draft <em>saved.</em>':'Couldn’t save',ok?'<p>Open the builder in this browser to continue. Clearing site data removes your draft.</p><button class="gold" id="resume">Continue editing</button>':'<p>Allow local storage in your browser to save your details.</p>');if(ok)el('resume').onclick=()=>modal.close()}
el('theme').onclick=()=>document.body.classList.toggle('light')
try{if(sessionStorage.getItem('churul-colour')==='light')document.body.classList.add('light')}catch{}
el('design').innerHTML=designs.map((x,i)=>'<option value="'+i+'">'+x[1]+'</option>').join('')
el('design').value=d.design
el('design').onchange=e=>{
 const old=current()
 d.design=+e.target.value
 if(d.events[0].name===old[6][0])d.events[0].name=current()[6][0]
 stop();mode='Recommended';page=0;if(route==='edit')go(d.step);else paint('cover')
}
function changeEnv(){if(envelopes.selected)d.env=envelopes.selected.id}
changeEnv()
window.addEventListener('envelopechange',()=>{if(envelopes.selected&&d.env!==envelopes.selected.id){changeEnv();save();render()}})
const obj=k=>k.startsWith('e.')?d.events[editing]:d
const prop=k=>k.replace(/^e\./,'')
const val=k=>obj(k)[prop(k)]
function input(k,label,ph='',type='text',attrs='',wide=false){
 const attrs1=' data-k="'+k+'" placeholder="'+esc(ph)+'" '+attrs
 return '<label class="'+(wide?'wide ':'')+(type==='date'?'dateField':'')+'">'+label+(type==='area'?'<textarea '+attrs1+'>'+esc(val(k))+'</textarea>':'<input type="'+type+'" '+attrs1+' value="'+esc(val(k))+'">')+'</label>'
}
const area=(k,l,p='')=>input(k,l,p,'area','maxlength="600"',true)
const check=(k,l)=>'<label class="toggle"><input data-k="'+k+'" type="checkbox" '+(val(k)?'checked':'')+'>'+l+'</label>'
const select=(k,l,items)=>'<label>'+l+'<select data-k="'+k+'">'+items.map(x=>'<option '+(val(k)===x?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label>'
const btn=(action,text,cls='line')=>'<button type="button" class="'+cls+'" data-do="'+action+'">'+text+'</button>'
const pill=(action,text,on)=>btn(action,esc(text),'pill'+(on?' active':''))
const grid=x=>'<div class="grid">'+x+'</div>'
const group=x=>'<div class="group">'+x+'</div>'
function couple(){
 return group(grid(input('a','First name',current()[2],'text','maxlength=70')+input('b','Partner’s name',current()[3],'text','maxlength=70')+
 input('date','Wedding date','','date','min="'+today+'"')+input('city','Wedding city',current()[4],'text','maxlength=100'))+
 check('reverse','Show my partner’s name first')+
 select('lang','Invitation language',['English','Malayalam','Both'])+
 (d.lang!=='English'?'<p class="hint">Type personal wording, names and event details in your preferred script. The studio reviews bilingual copy.</p>':'')+
 '<details '+(d.parentsA||d.parentsB||d.family?'open':'')+'><summary>Parents & family wording · Optional</summary>'+grid(input('parentsA','Your family','Parents’ names')+input('parentsB','Partner’s family','Parents’ names')+area('family','Family invitation line','Together with our families'))+'</details>')
}
function events(){
 return group('<div class="row">'+d.events.map((v,i)=>pill('event:'+i,v.name||'Event '+(i+1),i===editing)).join('')+btn('add','+ Add event','pill')+'</div>'+
 '<div class="box group"><div class="spread"><b>'+(editing?'Celebration '+(editing+1):'Main ceremony')+'</b>'+(editing?btn('remove','Remove','edit'):'')+'</div>'+
 input('e.name','Event name','Enter a name','text','maxlength="65" list="suggestions"')+'<datalist id="suggestions">'+current()[6].map(n=>'<option>'+n+'</option>').join('')+'</datalist>'+
 grid(input('e.date','Event date','','date','min="'+today+'"')+input('e.time','Time','','time')+input('e.venue','Venue','Venue name','text','maxlength=150',true)+input('e.address','Address','Street, city and postcode','text','maxlength=200',true))+
 '<details '+(val('e.map')||val('e.dress')||val('e.info')?'open':'')+'><summary>Map, dress code & guest notes</summary>'+group(input('e.map','Google Maps link','https://…','url','maxlength=550')+input('e.dress','Dress code','Optional')+area('e.info','Additional information','Lunch follows the ceremony.'))+'</details></div>')
}
const groups={Hindu:'70 72 73 74 75 76 77 78 79 89 90 91 92 93 94 95 96 97 98 99 101',Muslim:'39 57 82 83 85 86 87 88'}
function gallery(){
 let pool=mode==='Recommended'?['115 33 02 63 06 110 38 127','86 82 83 85 87 88 57 39','136 56 58 25 91 69 26 94'][d.design].split(' ').map(envelopes.lookup):envelopes.items
 if(mode==='Recommended'&&!pool.includes(envelope())&&!['studio','custom'].includes(d.env))pool=[envelope(),...pool.slice(0,7)]
 if(query.trim()&&mode==='Recommended')pool=envelopes.items
 if(groups[mode])pool=pool.filter(e=>groups[mode].split(' ').includes(e.id))
 pool=pool.filter(e=>(e.label+' '+e.tone).toLowerCase().includes(query.toLowerCase().trim()))
 const max=Math.max(1,Math.ceil(pool.length/8))
 page=Math.min(max-1,Math.max(page,0))
 el('tiles').innerHTML='<div class="gallery">'+pool.slice(page*8,page*8+8).map(e=>btn('env:'+e.id,'<img src="'+e.src+'" alt="">'+esc(e.name),envelope().id===e.id&&!['studio','custom'].includes(d.env)?'active':'')).join('')+'</div>'+
 (max>1?'<div class="spread">'+(page?btn('prev','← Previous','link'):'<span></span>')+'<span>'+ (page+1)+' / '+max+'</span>'+(page<max-1?btn('more','Next →','link'):'<span></span>')+'</div>':'')+(!pool.length?'No matches. Try All or a different colour.':'')
}
const envName=()=>d.env==='custom'?'Fully personalised envelope':d.env==='studio'?'Studio’s choice':envelope().name
function covers(){
 return group('<div class="row">'+['Recommended','All','Hindu','Muslim'].map(n=>pill('filter:'+n,n,mode===n)).join('')+'</div><input id="search" type="search" aria-label="Search envelopes" value="'+esc(query)+'" placeholder="Search by name or colour"><div class="spread envelopeTools"><b>Selected · '+esc(envName())+'</b>'+btn('explore','Explore all →','line')+'</div><div id="tiles" class="group"></div><div class="row">'+pill('studio','Let Churul choose',d.env==='studio')+pill('custom','Create my own',d.env==='custom')+'</div>'+
 (d.env==='custom'?area('custom','Describe your envelope','Colours, textures, monogram or motifs'):'')+(['studio','custom'].includes(d.env)?'<p class="hint">Placeholder shown. Final artwork and pricing need studio approval.</p>':''))
}
function personalise(){
 return group(area('words','Invitation wording','Join us as we celebrate our wedding.')+input('blessing','Verse or blessing','Optional')+
 input('tag','Wedding hashtag','#ForeverTogether')+
 '<div class="box group"><label>Couple photo · JPG, PNG or WebP<input type="file" id="photo" accept="image/jpeg,image/png,image/webp"></label>'+
 (photo?btn('removePhoto','Remove photo','edit'):'')+
 select('music','Background music',['Theme music','No music','My own track'])+
 (d.music==='My own track'?'<label>Audio file<input id="song" type="file" accept="audio/*"></label>'+(song?btn('removeSong','Remove audio','edit'):''):'')+
 '<p class="hint">Theme music is added by the studio. Only your own track plays in this mockup. Up to 10 MB each. Files stay on this device. Share originals with Churul separately.</p></div>'+
 check('illustration','Request a custom couple illustration')+area('requests','Studio notes','Anything you’d like us to change?')+btn('defaults','Use recommended settings','link'))
}
function settings(){
 return group(check('rsvp','Collect guest replies')+(d.rsvp?grid(input('deadline','Reply by','','date','min="'+today+'" max="'+esc(d.date)+'"')+input('limit','Max guests per reply','','number','min=1 max=99'))+
 '<div class="box">'+[['each','Separate attendance by event'],['diet','Dietary needs and allergies'],['stay','Accommodation needs'],['arrival','Arrival date'],['message','Message to the couple']].map(x=>check(...x)).join('')+'</div>'+input('contact','RSVP contact','Name and phone · Optional')+'<p class="hint">Try the guest form in the preview. No replies are sent or stored.</p>':'<p>Guests will see your invitation without an RSVP form.</p>'))
}
const day=s=>s?new Date(s+'T12:00:00').toLocaleDateString(d.lang==='Malayalam'?'ml-IN':'en-IN',{day:'numeric',month:'long',year:'numeric'}):''
const time=s=>s?new Date('2027-01-01T'+s).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'}):''
const names=()=>{const a=[d.a.trim()||current()[2],d.b.trim()||current()[3]];return d.reverse?a.reverse():a}
const join=(a,sep=' · ')=>a.filter(Boolean).join(sep)
function summary(){
 return [join([names().join(' & '),day(d.date),d.city,d.lang,d.parentsA,d.parentsB,d.family]),
 d.events.map(e=>join([e.name,day(e.date),time(e.time),e.venue,e.address,e.map,e.dress,e.info])).join('\n'),
 join([envName(),d.env==='custom'&&d.custom]),
 join([d.words,d.blessing,d.tag,d.music,photo&&'Couple photo',d.illustration&&'Custom illustration requested',d.requests]),
 d.rsvp?join([d.deadline&&'By '+day(d.deadline),'Up to '+d.limit+' guests',d.each&&'By event',d.diet&&'Diet',d.stay&&'Stay',d.arrival&&'Arrival',d.message&&'Message',d.contact]):'No RSVP']
}
function review(){return group(btn('replay','↻ Preview from the envelope')+summary().map((s,i)=>'<div class="box"><div class="spread"><b>'+steps[i]+'</b>'+btn('edit:'+i,'Edit','edit')+'</div><div class="review">'+esc(s)+'</div></div>').join('')+
 '<p class="hint">This black canvas previews your details. The studio finishes custom artwork, animation, wording and translations after review.</p>'+btn('download','Download invitation details','link'))}
const lang=(a,b)=>d.lang==='English'?a:d.lang==='Malayalam'?b:a+' · '+b
const validMap=s=>{try{let u=new URL(s);return u.protocol==='https:'&&/^(?:(?:www\.|maps\.)?google\.(?:com|co\.in)|maps\.app\.goo\.gl|goo\.gl)$/.test(u.hostname)&&!u.username&&!u.password}catch{return false}}
function replyHTML(){
 if(!d.rsvp)return ''
 const lim=Math.max(1,Math.min(99,Number(d.limit)||1))
 const field=(l,t='text',a='')=>'<label>'+esc(l)+'<input type="'+t+'" '+a+'></label>'
 const num=' min="1" max="'+lim+'" value="1" required'
 return '<div class="page reply" id="join">' +mark()+ '<h2>'+lang('Will you join us?','നിങ്ങൾ വരുമോ?')+'</h2>'+esc(d.deadline?lang('RSVP by','മറുപടി നൽകേണ്ട തീയതി')+' '+day(d.deadline):'')+
 '<form id="guest" autocomplete="off">'+field(lang('Your full name','പേര്'),'text','required')+field(lang('Phone or email','ഫോൺ / ഇമെയിൽ'),'text','required')+
 '<label>'+lang('Will you be attending?','പങ്കെടുക്കുമോ?')+'<select id="attend" required><option value="">'+lang('Choose','തിരഞ്ഞെടുക്കുക')+'</option><option value="yes">'+lang('With joy','വരും')+'</option><option value="no">'+lang('Sadly, no','വരാൻ കഴിയില്ല')+'</option></select></label>'+
 '<fieldset id="attending" hidden disabled style="border:none;padding:0;margin:0;min-width:0">'+field(lang('Guests including you','നിങ്ങൾ ഉൾപ്പെടെ'),'number','id="party" '+num)+
 (d.each?d.events.map(e=>field((e.name||'Event')+' · '+lang('guests','പേർ'),'number',num.replace('min="1"','class="eventN" min="0"'))).join(''):'')+
 (d.diet?field(lang('Dietary needs','ഭക്ഷണ മുൻഗണനകൾ')):'')+(d.stay?'<label class="toggle"><input type="checkbox">'+lang('I need a room','താമസം ആവശ്യമാണ്')+'</label>':'')+(d.arrival?field(lang('Arrival date','എത്തുന്ന തീയതി'),'date'):'')+'</fieldset>'+
 (d.message?'<label>'+lang('A note for the couple','ഒരു സന്ദേശം')+'<textarea></textarea></label>':'')+'<button>'+lang('Try RSVP','പരീക്ഷിക്കുക')+'</button></form><div id="guestStatus" role="status">Preview only</div>'+esc(d.contact)+'</div>'
}
function guestForm(){
 if(!el('guest'))return
 const f=el('guest'),events=[...f.querySelectorAll('.eventN')]
 el('attend').onchange=e=>el('attending').hidden=el('attending').disabled=e.target.value!=='yes'
 let last=1
 f.oninput=()=>{
   const n=+el('party').value
   if(n>0)for(const x of events){
     x.max=n
     if(+x.value===last&&n!==last||+x.value>n)x.value=n
   }
   if(n>0)last=n
 }
 f.onsubmit=e=>{
   e.preventDefault()
   if(el('attend').value==='yes'&&events.length&&!events.some(x=>+x.value))return el('guestStatus').textContent='Add guests to at least one event.'
   f.hidden=true
   el('guestStatus').innerHTML='Thank you! Preview only. No reply was sent.<br>'+btn('again','Try again')
   el('again').onclick=()=>{f.hidden=false;el('guestStatus').textContent='Preview only'}
 }
}
const part=()=>['cover','evt'+editing,'env','story',d.rsvp?'join':'cover','env'][d.step]
let lastPart='cover'
function jump(id){
 lastPart=id
 const t=el(id)
 if(t)paper.scrollTop=t.getBoundingClientRect().top-paper.getBoundingClientRect().top+paper.scrollTop-(id.startsWith('evt')?60:0)
}
const colours={Blue:'#6889b7',Green:'#618977',Teal:'#50959b',Ivory:'#e1ca9b',Burgundy:'#ac5667',Purple:'#ac8ec0',Blush:'#e8afaf',Brown:'#b28c72',Terracotta:'#ca8160',Black:'#9c9a92'}
function glyph(e){
 const lines=['M2 4 40 34 78 4M2 54 28 26M78 54 52 26','M40 3V55M4 9Q40 28 4 49M76 9Q40 28 76 49','M2 8Q40 66 78 8M2 52Q40 12 78 52']
 return '<svg class="glyph" viewBox="0 0 80 58" fill="none" stroke="currentColor" stroke-width=".8" style="color:'+ (colours[e.tone]||'#e1ca9b')+'" aria-hidden="true"><rect x="1" y="2" width="78" height="54" rx="2"/><path d="'+lines[Number(e.id)%3]+'"/><circle cx="40" cy="30" r="7" fill="#0c0c0c"/><path d="m40 26 2 4-2 4-2-4Z" fill="currentColor"/></svg>'
}
function mark(){
 const petals=[8,12,6][d.design]
 return '<svg class="motif" viewBox="-40 -40 80 80" fill="none" stroke="currentColor" stroke-width=".8" aria-hidden="true">'+Array.from({length:petals},(_,i)=>'<ellipse cy="-14" rx="'+[8,6,10][d.design]+'" ry="19" transform="rotate('+360*i/petals+')"/>').join('')+'<circle r="6" fill="#090909"/><circle r="2" fill="currentColor"/></svg>'
}
function paint(target=part()){
 const [style]=current(),[a,b]=names(),nik=style==='nikah',env=envelope()
 const title=nik?lang('The Nikah of','നിക്കാഹ്'):lang('The wedding of','വിവാഹം')
 paper.className=style
 paper.innerHTML='<button id="env" class="envelope">'+(['studio','custom'].includes(d.env)?glyph(env)+'<small>'+esc(envName())+'</small>':'<img class="chosenArt" src="'+env.src+'" alt="'+esc(env.name)+'">')+'<span>'+lang('Tap to open','തുറക്കുക')+'</span></button>'+
 '<div id="cover" class="page cover">'+mark()+'<small>'+title+'</small><div class="names '+(Math.max(a.length,b.length)>10?'long':'')+'">'+esc(a)+'<i>&amp;</i>'+esc(b)+'</div><div class="ornament">✦</div><div class="dates">'+esc(day(d.date)||lang('Save the date','വിവാഹ തീയതി'))+'<br>'+esc(d.city||current()[4])+'</div></div>'+
 '<div class="page story" id="story">'+(photo?'<img class="photo" alt="Your selected photo" src="'+photo+'">':mark())+esc(d.blessing)+'<small>'+esc(d.family||lang('Together with our families','ഞങ്ങളുടെ കുടുംബങ്ങളോടൊപ്പം'))+'</small>'+esc(join(d.reverse?[d.parentsB,d.parentsA]:[d.parentsA,d.parentsB],'\n'))+'<h2>'+esc(a)+' &amp; '+esc(b)+'</h2>'+esc(d.words||lang('With love, we invite you to celebrate with us.','ഞങ്ങളുടെ വിവാഹത്തിലേക്ക് നിങ്ങളെ സ്നേഹപൂർവം ക്ഷണിക്കുന്നു.'))+'<div>'+esc(d.tag)+'</div></div>'+
 '<div class="page events"><h2>'+lang('Celebrations','ആഘോഷങ്ങൾ')+'</h2>'+
 d.events.map((e,i)=>'<div class="event" id="evt'+i+'"><h2>'+esc(e.name||'Event')+'</h2><b>'+esc(day(e.date))+'</b>'+esc(time(e.time))+'<div>'+esc(join([e.venue,e.address||d.city],', '))+'</div>'+esc(e.dress)+'<div>'+esc(e.info)+'</div>'+(validMap(e.map)?'<a href="'+esc(e.map)+'" target="_blank" rel="noopener">'+lang('Open map','മാപ്പ്')+'</a>':'')+'</div>').join('')+'</div>'+replyHTML()
 el('env').onclick=()=>{
   const cover=el('env')
   const open=()=>{if(cover.isConnected){jump('cover');cover.style.opacity=1;el('cover').animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:450})}}
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)return jump('cover')
   cover.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(1.22)'}],{duration:650,delay:0}).onfinish=open
 }
 guestForm()
 el('sound').hidden=d.music!=='My own track'||!song
 jump(target)
 paper.onscroll=null


}
function stop(){audio.pause();el('sound').className='off';el('sound').setAttribute('aria-label','Play music')}
stop()
el('sound').onclick=async()=>{
 if(!audio.paused)return stop()
 const src=song
 if(audio.getAttribute('src')!==src)audio.src=src
 try{await audio.play();el('sound').className='';el('sound').setAttribute('aria-label','Mute music')}catch{el('error').textContent='This browser could not play that track.'}
}
function big(on){
 const hidden=!paper.clientHeight
 const pos=paper.scrollTop/Math.max(1,paper.scrollHeight-paper.clientHeight)
 stage.classList.toggle('big',on)
 if(on)stage.setAttribute('role','dialog');else stage.removeAttribute('role')
 el('start').inert=el('chooser').inert=el('editor').inert=el('mobile').inert=$('header').inert=el('steps').inert=on
 paper.scrollTop=pos*(paper.scrollHeight-paper.clientHeight)
 if(on&&hidden)jump(lastPart)
 if(on)el('close').focus({preventScroll:true})
}
el('mobile').onclick=el('expand').onclick=()=>big(true)
el('close').onclick=()=>big(false)
el('replay').onclick=()=>{paint('env');audio.currentTime=0}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&stage.classList.contains('big'))big(false)})
function render(){
 if(route!=='edit'){paint('cover');return}
 el('steps').innerHTML=steps.map((s,i)=>'<button data-step="'+i+'" '+(i===d.step?'aria-current="step"':'')+'><i>'+(i+1)+'</i>'+s+'</button>').join('<b></b>')
 el('number').textContent='STEP 0'+(d.step+1)+' / 06'
 el('heading').innerHTML=headings[d.step]
 el('intro').textContent=intros[d.step]
 form.innerHTML=[couple,events,covers,personalise,settings,review][d.step]()
 if(d.step===2){gallery();el('search').oninput=e=>{query=e.target.value;page=0;gallery()}}
 el('error').textContent=''
 el('back').hidden=!d.step
 el('next').textContent=['Continue to events','Choose envelope','Personalise','Set up RSVP','Review invitation','Request a quote'][d.step]+'  →'
 paint()
}
function go(i){d.step=i;render();save();window.scrollTo(0,0)}
function issue(i){
 if(i===0){
   if(!d.a.trim()||!d.b.trim()||!d.city.trim())return 'Enter both names and the wedding city.'
   if(!d.date||d.date<today)return 'Choose a wedding date today or later.'
 }
 if(i===1){
  const bad=d.events.findIndex(e=>!e.name.trim()||!e.date||e.date<today||!e.time||!e.venue.trim()||e.map&&!validMap(e.map))
  if(bad>=0){editing=bad;return 'Check celebration '+(bad+1)+'. Add a name, date, time and venue. Use an HTTPS Google Maps link or leave it blank.'}
 }
 if(i===2&&d.env==='custom'&&!d.custom.trim())return 'Describe your preferred envelope for the studio.'
 if(i===3&&d.music==='My own track'&&!song)return 'Choose an audio file or another music setting.'
 if(i===4&&d.rsvp){
  if(!Number.isInteger(+d.limit)||d.limit<1||d.limit>99)return 'Choose a maximum of 1 to 99 guests.'
  if(d.deadline&&(d.deadline<today||d.events.some(e=>e.date&&e.date<d.deadline)))return 'Choose an RSVP deadline from today through your first event.'
 }
}
function validate(i){
 const msg=issue(i)
 if(!msg)return true
 if(d.step!==i)go(i)
 else if(i===1)render()
 el('error').textContent=msg
 el('error').scrollIntoView({block:'center'})
 return false
}
el('steps').onclick=e=>{const b=e.target.closest('button');if(b)go(+b.dataset.step)}
el('back').onclick=()=>go(d.step-1)
el('next').onclick=()=>{
 if(d.step<5){if(validate(d.step))go(d.step+1);return}
 for(let i=0;i<5;i++)if(!validate(i))return
 checkout()
}
form.onsubmit=e=>e.preventDefault()
form.oninput=e=>{
 const t=e.target,k=t.dataset.k
 if(!k)return
 obj(k)[prop(k)]=t.type==='checkbox'?t.checked:t.value
 if(k==='date')d.events[0].date=d.date
 if(k==='e.date'&&!editing)d.date=t.value
 if(k==='e.name')form.querySelector('.row button.active').textContent=t.value||'Event '+(editing+1)
 save()
 el('error').textContent=''
 if(k==='music')stop()
 if(['music','rsvp','lang'].includes(k))render()
 else paint(['parentsA','parentsB','family','blessing','words','tag'].includes(k)?'story':part())
}
function mediaStore(kind,file){
 return new Promise((res,rej)=>{
  const r=indexedDB.open('churul-mock-media',1)
  r.onupgradeneeded=()=>r.result.createObjectStore('assets')
  r.onerror=()=>rej(r.error)
  r.onsuccess=()=>{
    const db=r.result,tx=db.transaction('assets','readwrite'),table=tx.objectStore('assets')
    const op=file===undefined?table.get(kind):file?table.put(file,kind):table.delete(kind)
    tx.oncomplete=()=>{db.close();res(op.result)}
    tx.onabort=()=>rej(tx.error)
  }
 })
}
async function media(k,file){
 if(k==='photo'){if(photo)URL.revokeObjectURL(photo);photo=file?URL.createObjectURL(file):''}
 else {stop();if(song)URL.revokeObjectURL(song);song=file?URL.createObjectURL(file):''}
 save();render()
 try{await mediaStore(k,file)}catch{el('status').textContent='Media available this session only'}
}
form.onchange=e=>{
 const t=e.target
 if(t.type!=='file'||!t.files[0])return
 const f=t.files[0]
 if(f.size>10485760||!(t.id==='photo'?/^image\/(jpeg|png|webp)$/:/^audio\//).test(f.type)){
   t.value='';el('error').textContent='Choose a supported file up to 10 MB.';return
 }
 media(t.id,f)
}
form.onclick=e=>{
 const b=e.target.closest('[data-do]')
 if(!b)return
 const [a,n]=b.dataset.do.split(':')
 switch(a){
 case 'event':editing=+n;break
 case 'add':editing=d.events.length;d.events.push(newEvent(current()[6].find(name=>!d.events.some(e=>e.name===name))||'',d.date));break
 case 'remove':d.events.splice(editing,1);editing--;break
 case 'explore':{
  if(!save()){
   el('error').textContent='Your browser couldn’t save the draft. Use the All filter here to keep your details.'
   return
  }
  const design=current()[7]
  history.replaceState(null,'','/create/?design='+design+'&step=envelope')
  location.assign('/envelopes/?design='+design+'&from=builder')
  return
 }
 case 'filter':mode=n;page=0;query='';break
 case 'prev':page--;return gallery()
 case 'more':page++;return gallery()
 case 'env':d.env=n;envelopes.select(n);break
 case 'studio':case 'custom':d.env=a;envelopes.select('');break
 case 'removePhoto':return media('photo',null)
 case 'removeSong':return media('song',null)
 case 'defaults':stop();d.music='Theme music';d.illustration=false;break
 case 'edit':return go(+n)
 case 'replay':big(true);return paint('env')
 case 'download':return download()
 }
 save();render()
}
el('clear').onclick=()=>{
 popup('Clear this draft?','<p>This removes the builder details and uploaded media on this device.</p>'+btn('discard','Clear this draft','gold'))
 el('inner').querySelector('button').onclick=()=>{
  modal.close();stop()
  const design=d.design
  d=initial();d.design=design;editing=page=0;query='';mode='Recommended'
  d.events=[newEvent(current()[6][0])]
  envelopes.select('');media('photo',null);media('song',null);go(0)
 }
}
function brief(){return current()[1]+'\n'+summary().map((s,i)=>steps[i]+' · '+s).join('\n')}
function download(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([brief()],{type:'text/plain;charset=utf-8'}))
 a.download='Churul-invitation-details.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
let previous='',orderId=''
function checkout(){
 const sample=!!window.embedded||location.protocol==='file:'
 popup('Request a <em>quote.</em>',`<div class="spread"><b>${current()[1]}</b><b>From ₹1,999</b></div>
 <p>${esc(envName())} · ${d.events.length} event(s)</p><p>Churul will confirm the final price, custom artwork and delivery date. No payment is taken here.</p>
 <form id="quote" class="group">
 <label>WhatsApp number<input name="phone" type="tel" placeholder="+91 98765 43210" maxlength="24" required></label>
 <label>Email · Optional<input name="email" type="email" maxlength="254"></label>
 ${sample?'<p>Preview only. Use sample details. Nothing will be submitted.</p>':'<label class="toggle"><input type="checkbox" required>I agree that Churul may save this enquiry and contact me about my invitation, even if I don’t send the WhatsApp message.</label>'}
 <p class="warn" role="alert"></p><button class="gold">${sample?'Preview your enquiry':'Save & continue to WhatsApp'}</button></form>`)
 const q=el('quote')
 q.onsubmit=async e=>{
  e.preventDefault()
  const warn=q.querySelector('.warn'),button=q.querySelector('button')
  let phone=q.elements.phone.value.replace(/[ ().-]/g,'')
  if(/^[6-9]\d{9}$/.test(phone))phone='+91'+phone
  if(/^91\d{10}$/.test(phone))phone='+'+phone
  if(!/^\+[1-9]\d{7,14}$/.test(phone)){warn.textContent='Check your phone number and country code.';return}
  let ref='PREVIEW'
  const full=brief(),long=full.length>1000
  const data={a:d.a.trim(),b:d.b.trim(),design:current()[1],date:d.date,venue:d.events[0].venue.trim(),phone,email:q.elements.email.value.trim(),lang:d.lang,consent:'v1',notes:long?'Full brief to follow on WhatsApp. '+envName()+' · '+d.events.length+' events':full}
  if(!sample){
   button.disabled=true;button.textContent='Saving…'
   try{
    if(previous!==JSON.stringify(data)){orderId=crypto.randomUUID();previous=JSON.stringify(data)}
    const r=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({request_id:orderId,data,website:''}),signal:AbortSignal.timeout(15000)})
    if(!r.ok||(await r.json()).id!==orderId)throw Error()
    ref=orderId.slice(0,8).toUpperCase()
   }catch{warn.textContent='Could not confirm your enquiry. Your draft is still here. Please retry.';button.disabled=false;button.textContent='Retry';return}
  }
  if(!modal.open||!q.isConnected)return
  const text='Hello Churul! Please quote for '+current()[1]+' · '+ref+'\n'+(full.length>1400?'I will attach my invitation details.':full)
  popup(sample?'Your <em>enquiry.</em>':'Enquiry <em>saved.</em>',`<p>${sample?'Preview only · No information sent.':'Reference '+ref+'. Send your message to Churul to discuss the quote.'}</p><div class="box review">${esc(text)}</div>
  ${long?'<p>Download your full details and attach them on WhatsApp.</p>':''}
  ${photo||song?'<p>Share your photo or music separately with the studio.</p>':''}
  <button id="brief" class="line">Download invitation details</button>
  ${sample?'':'<a class="gold" target="_blank" rel="noopener" href="https://wa.me/919074805151?text='+encodeURIComponent(text)+'">Open WhatsApp →</a>'}`)
  el('brief').onclick=download
 }
}
let callbackPhone='',callbackEmail=''
let route='start', cards=[], studioNote='', requestedLanguage='English', loadingFiles=false
const icons={
 chat:'<path d="M21 11.5a9 9 0 0 1-13 8L3 21l1.5-5A9 9 0 1 1 21 11.5Z"/><path d="M8 11.5h.1m3.9 0h.1m3.9 0h.1" stroke-width="2.5"/>',
 write:'<path d="m15 5 4 4M4 20l5-1L21 7a2.8 2.8 0 0 0-4-4L5 15zM13 20h8"/>',
 upload:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6M4 18l6-7m10 7-6-7"/>',
 file:'<path d="M12 16V3m-5 5 5-5 5 5M3 14v5a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5"/>'}
const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>'
function switchRoute(to){
 route=to;stop()
 document.body.dataset.route=to
 el('start').hidden=to==='edit'
 el('editor').hidden=el('save').hidden=el('steps').hidden=to!=='edit'
 el('chooser').hidden=to==='start'
 el('status').hidden=to!=='edit'
 el('chooser').innerHTML=btn('start','← Setup options','link')
 if(to==='edit')render()
 else{
   paint('cover')
   if(to==='start'){
     const resume=!!read(key)
     el('start').innerHTML='<div class="eyebrow">INVITATION BUILDER</div><h1>How would you like<br>to <em>begin?</em></h1><p id="lead">Choose how to share your wedding details with us.</p>'+
     '<section class="method contact"><i>'+icon('chat')+'</i><span><strong>Let Churul call me</strong><span>Upload your invitation card and add your phone number and email. We’ll call you back and walk you through each step.</span><b><button type="button" data-do="upload">Upload my card →</button><a href="https://wa.me/919074805151?text='+encodeURIComponent('Hi Churul! Could you help me create my wedding invitation?')+'" target="_blank" rel="noopener noreferrer">WhatsApp</a><a href="tel:+919074805151">Call us</a></b></span></section>'+
     '<button class="method" data-do="self"><i>'+icon('write')+'</i><span><strong>Fill it in myself</strong><span>Add your names, wedding date, events and venues. Choose an envelope, personalise the wording and set up RSVPs.</span><b>'+(resume?'Continue my draft':'Start building')+' →</b></span></button>'+
     '<p class="hint">The black canvas is a layout mockup. Your finished invitation will use your chosen design.</p>'
   }else uploadScreen()
 }
 window.scrollTo(0,0)
}
function uploadScreen(){
 el('start').innerHTML='<div class="eyebrow">STUDIO ASSISTANCE</div><h1>Request a <em>callback.</em></h1><p id="lead">Add your contact details and a clear photo or PDF of each side of your card. Review your request before saving it.</p>'+
 '<div class="callbackFields"><label>Phone number<input id="callbackPhone" type="tel" autocomplete="tel" maxlength="25" required placeholder="+91 98765 43210"></label><label>Email address<input id="callbackEmail" type="email" autocomplete="email" required maxlength="254" placeholder="you@example.com"></label></div>'+
 '<label class="drop">'+icon('file')+'<strong>Choose photos or a PDF</strong><span>JPG, PNG, WebP or PDF · Up to 6 files, 10 MB each</span><input id="picker" type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" multiple></label>'+
 '<div id="cardList"></div><div id="cardError" class="warn" role="alert"></div>'+
 '<div class="group"><label>Invitation language<select id="studioLang"><option>English</option><option>Malayalam</option><option>Both</option></select></label>'+
 '<label>Anything missing from the card? <span class="hint">Optional</span><textarea id="studioNote" maxlength="500" placeholder="Add a venue change, RSVP date or other instructions.">'+esc(studioNote)+'</textarea></label>'+
 '<p class="hint">Your files stay on this device until you choose to save your request.</p>'+btn('handoff','Review callback request →','gold')+'</div>'
 const phone=el('callbackPhone'),email=el('callbackEmail')
 phone.value=callbackPhone
 email.value=callbackEmail
 phone.oninput=()=>{callbackPhone=phone.value;phone.setCustomValidity('')}
 email.oninput=()=>{callbackEmail=email.value;email.setCustomValidity('')}
 el('studioLang').value=requestedLanguage
 el('studioLang').onchange=e=>requestedLanguage=e.target.value
 el('studioNote').oninput=e=>studioNote=e.target.value
 el('picker').onchange=e=>addCards([...e.target.files])
 const drop=$('.drop')
 drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')}
 drop.ondragleave=()=>drop.classList.remove('over')
 drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');addCards([...e.dataTransfer.files])}
 listCards()
}
function listCards(){
 if(!el('cardList'))return
 el('cardList').innerHTML=cards.map(({file,url,pdf},i)=>'<div class="fileRow">'+(pdf?'<b>PDF</b>':'<img alt="" src="'+url+'">')+'<a href="'+url+'" target="_blank" rel="noopener">'+esc(file.name)+' ↗</a>'+btn('delete:'+i,'Remove','link')+'</div>').join('')
}
async function addCards(files){
 if(loadingFiles)return
 loadingFiles=true
 const errors=[]
 for(const file of files){
  if(cards.length>=6){errors.push('Choose up to six files.');break}
  if(!file.size||file.size>10485760){errors.push('Choose a non-empty file under 10 MB.');continue}
  if(cards.some(c=>c.file.name===file.name&&c.file.size===file.size&&c.file.lastModified===file.lastModified)){errors.push('That file is already attached.');continue}
  const pdf=file.type==='application/pdf'&&await file.slice(0,5).text()==='%PDF-'
  if(!pdf&&!['image/jpeg','image/png','image/webp'].includes(file.type)){errors.push('Choose a JPG, PNG, WebP or PDF.');continue}
  const url=URL.createObjectURL(file)
  if(!pdf){
   const img=new Image();img.src=url
   try{await img.decode()}catch{URL.revokeObjectURL(url);errors.push('That photo could not be opened.');continue}
  }
  cards.push({file,pdf,url})
 }
 loadingFiles=false
 if(el('picker')){el('picker').value='';el('cardError').textContent=errors.join(' ');listCards()}
}
let callbackJob={}
async function handoff(){
 const phone=el('callbackPhone'),email=el('callbackEmail')
 callbackPhone=phone.value.trim()
 callbackEmail=email.value.trim()
 let number=callbackPhone.replace(/[ ().-]/g,'')
 if(/^[6-9]\d{9}$/.test(number))number='+91'+number
 if(/^91\d{10}$/.test(number))number='+'+number
 phone.setCustomValidity(/^\+[1-9]\d{7,14}$/.test(number)?'':'Enter a 10-digit Indian mobile number or include your country code.')
 email.setCustomValidity(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(callbackEmail)?'':'Enter a valid email address.')
 if(!phone.reportValidity()||!email.reportValidity())return
 if(loadingFiles||!cards.length){el('cardError').textContent=loadingFiles?'Checking files…':'Choose at least one photo or PDF.';el('cardError').scrollIntoView({block:'center'});return}
 const files=cards.map(c=>c.file)
 const text=['Hi Churul! Please call me back and walk me through creating my '+current()[1]+' invitation using my card.', 'Phone: '+number, 'Email: '+callbackEmail, 'Language: '+requestedLanguage,studioNote.trim()].filter(Boolean).join('\n')
 const info={phone:number,email:callbackEmail,lang:requestedLanguage,design:current()[1],notes:studioNote.trim(),consent:'callback-v1',files:files.map(f=>({size:f.size,mime:f.type}))}
 const signature=JSON.stringify([info,cards.map(c=>c.url)])
 if(signature!==callbackJob.signature)callbackJob={signature,id:crypto.randomUUID(),next:0,saved:false}
 const job=callbackJob,ref=job.id.slice(0,8).toUpperCase()
 const wa=msg=>'https://wa.me/919074805151?text='+encodeURIComponent(msg)
 const previews=cards.map(({url,file,pdf})=>'<a class="attachment" href="'+url+'" target="_blank" rel="noopener">'+(pdf?'<b>PDF</b>':'<img src="'+url+'" alt="">')+'<span>'+esc(file.name)+'</span></a>').join('')
 popup('Review your <em>request.</em>',`<div class="reviewCards">${previews}</div>
 <div class="box callbackText"><b>${esc(info.design)} · ${esc(info.lang)}</b>
${esc(number)}
${esc(info.email)}${info.notes?'\n'+esc(info.notes):''}</div>
 <div id="callbackResult" class="group" aria-live="polite"></div>
 <a class="line" id="chatCallback" target="_blank" rel="noopener noreferrer">Open Churul on WhatsApp →</a>`)
 const result=el('callbackResult'),chat=el('chatCallback')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const done=(animate=false)=>{
   const tick='<path class="drawTick" pathLength="1" d="m12 24 8 8 16-17"/>'
   const phone='<g class="ringPhone"><path d="M12 9 7 12c-3 3 1 13 9 21s18 11 21 8l3-5q1-2-1-3l-8-4q-2-1-3 1l-2 3q-7-3-11-11l3-2q2-1 1-3l-4-7q-1-2-3-1Z"/></g><path class="waves" d="M26 14q7 1 8 8M26 7q14 1 15 15"/>'
   el('inner').replaceChildren(result,chat)
   result.className='callbackSuccess'
   result.innerHTML='<div class="callbackIcon" aria-hidden="true"><svg viewBox="0 0 48 48">'+tick+'</svg></div><h2>Saved</h2><p>Your invitation and contact details are saved.</p><small>Reference · '+ref+'</small>'
   modal.scrollTop=0
   const reach=()=>{
     if(!modal.open||!result.isConnected)return
     result.querySelector('svg').innerHTML=phone
     result.querySelector('h2').innerHTML='We’ll <em>reach out</em> to you'
     result.querySelector('p').textContent='Request saved. We’ll call you at '+number+'.'
   }
   if(animate&&!reduced)setTimeout(reach,1450)
   else reach()
   chat.onclick=null
   chat.className='gold'
   chat.href=wa('Hi Churul! I’ve saved my callback request '+ref+'.')
 }
 if(job.saved)return done()
 chat.href=wa(text)
 chat.hidden=true
 result.textContent='Checking availability…'
 let config
 try{
   config=await (await fetch('/api/orders',{cache:'no-store',signal:AbortSignal.timeout(8000)})).json()
   if(!config.configured)throw Error()
   const check=await fetch(config.url+'/rest/v1/rpc/churul_callback_ready',{method:'POST',headers:{apikey:config.key,'Content-Type':'application/json'},body:'{}',signal:AbortSignal.timeout(8000)})
   if(!check.ok||await check.json()!==true)throw Error()
 }catch{
   chat.hidden=false
   result.textContent='Online saving is unavailable. To request a callback, open WhatsApp and attach your invitation before sending.'
   return
 }
 chat.hidden=false
 result.innerHTML='<p class="hint">Both buttons save your invitation and contact details with Churul for a callback. WhatsApp is optional.</p><p id="uploadState" role="status"></p><button class="gold" id="sendCallback">Save & request a callback</button>'
 const button=el('sendCallback'),state=el('uploadState')
 chat.onclick=async e=>{
   e.preventDefault()
   await button.onclick()
   if(!job.saved)return
   const timer=setTimeout(()=>{
     if(modal.open&&chat.isConnected)location.assign(chat.href)
   },reduced?1500:3600)
   const cancel=()=>clearTimeout(timer)
   modal.addEventListener('close',cancel,{once:true})
   chat.addEventListener('click',cancel,{once:true})
 }
 button.onclick=async()=>{
   if(button.disabled)return
   button.disabled=true;chat.hidden=true
   const close=$('.x')
   close.disabled=true
   modal.oncancel=e=>e.preventDefault()
   try{
     state.textContent='Connecting…'

     for(;job.next<files.length;job.next++){
       state.textContent='Saving invitation '+(job.next+1)+' of '+files.length+'…'
       const payload=await new Promise((resolve,reject)=>{
         const reader=new FileReader()
         reader.onload=()=>resolve(reader.result.split(',')[1])
         reader.onerror=reject
         reader.readAsDataURL(files[job.next])
       })
       const r=await fetch(config.url+'/rest/v1/rpc/churul_callback',{method:'POST',headers:{apikey:config.key,'Content-Type':'application/json'},body:JSON.stringify({rid:job.id,info,position_index:job.next,payload}),signal:AbortSignal.timeout(90000)})
       if(!r.ok)throw Error()
       const status=await r.json()
       if(status==='saved'){job.saved=true;done(true);return}
       if(status!=='pending'||job.next===files.length-1)throw Error()
     }
   }catch{
     chat.onclick=null
     result.querySelector('.hint').hidden=true
     state.textContent='We couldn’t confirm your request. Retry or open WhatsApp and attach your card manually.'
     button.disabled=false;button.textContent='Retry saving'
   }finally{chat.hidden=false;close.disabled=false;modal.oncancel=null}
 }
}
el('chooser').onclick=()=>switchRoute('start')
el('start').onclick=e=>{
 const action=e.target.closest('[data-do]')?.dataset.do
 if(!action)return
 if(action==='self')switchRoute('edit')
 if(action==='upload')switchRoute('upload')
 if(action==='handoff')handoff()
 if(action.startsWith('delete:')){const i=+action.split(':')[1];URL.revokeObjectURL(cards[i].url);cards.splice(i,1);el('cardError').textContent='';listCards()}
}

if(window.embedded){$('.brand').href='#';$('.brand').onclick=()=>switchRoute('start')}
if(new URLSearchParams(location.search).get('step')==='envelope'){
 d.step=2
 switchRoute('edit')
 save()
 history.replaceState(null,'','/create/?design='+current()[7])
}else switchRoute('start')
Promise.allSettled(['photo','song'].map(async k=>{
 const f=await mediaStore(k)
 if(f&&!(k==='photo'?photo:song)){
  if(k==='photo')photo=URL.createObjectURL(f);else song=URL.createObjectURL(f)
  if(route==='edit'){if(d.step>=3)render();else paint()}
 }
}))
})()
