const $=q=>document.querySelector(q), modal=$('dialog'),content=$('#content')
const projects=[
 ['ivory','Ivory Heirloom','Anna','Joseph','17–18 January 2027','Kottayam','Ivory lace opens onto a church by the Kerala backwaters.'],
 ['nikah','Nikah Drive','Aaliya','Kabir','13–14 February 2027','Udaipur','A vintage car winds through painted gardens on the way to the Nikah.'],
 ['palace','Palace by the Lake','Aarohi','Kabir','13–14 February 2027','Udaipur','A navy wax seal lifts to reveal embroidered peacocks and a lakeside palace.'],
 ['drive','Garden Drive','Aarohi','Kabir','13–14 February 2027','Udaipur','A drive through the palace gardens.']
]
$('#menu').onclick=()=>$('header').classList.toggle('open')
$('header').addEventListener('click',e=>{if(e.target.closest('a'))$('header').classList.remove('open')})
if($('.strip div'))$('.strip div').textContent=$('.strip div').textContent.repeat(4)
function show(html){content.innerHTML=html;if(!modal.open)modal.showModal();modal.scrollTop=0}
modal.onclose=()=>content.replaceChildren()
modal.onclick=e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)modal.close()}
function scene(i,mode='poster'){
 const [key,name,a,b,date,city]=projects[i]
 const text=i===0||i===2
 return `<div class="scene ${key} ${mode}"><img ${mode==='tile'?'loading=lazy':''} src="${key}.webp" alt="">${mode==='screen'?'<video muted playsinline autoplay preload="none" src="'+key+'.mp4"></video>':''}${text?'<div class=letter><span>THE WEDDING OF</span><strong>'+a+'<i>&amp;</i>'+b+'</strong><b>'+date+'</b>'+city+'</div>':''}</div>`
}
const inviteURLs=["https://ivory-heirloom-kerala.huedlife-6309.chatgpt.site","https://udaipur-nikah-garden-27.huedlife-6309.chatgpt.site","https://aarohi-kabir-gulbagh-2027.huedlife-6309.chatgpt.site"]
const designPages=["/templates/ivory-heirloom/","/templates/nikah-drive/","/templates/palace-by-the-lake/"]
if($('#collection')){
$('.centre').innerHTML=scene(0)
$('.left').innerHTML='<img src="seal.webp" alt="">'
$('.right').innerHTML=scene(1)

}
function openInvite(i){
 return `<a class="gold fullInvite" href="${designPages[i]}" aria-label="Open ${projects[i][1]} invitation">Open invitation <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16"><path d="M3 13 13 3M4 3h9v9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></a>`
}
if($('#collection'))$('#collection').innerHTML=projects.slice(0,3).map(([key,name,a,b,date,city,copy],i)=>`<article><a class=filmTile href="${designPages[i]}" aria-label="View ${name}">${scene(i,'tile')}<span>View design</span></a><div class=tileText><small>${city} · ${a} &amp; ${b}</small><h3><a href="${designPages[i]}">${name}</a></h3><p>${copy}</p><div class=buy><button onclick="edit(${i})">Try your names</button>${openInvite(i)}</div></div></article>`).join('')
function order(i){
 const msg='Hello Churul, I’d like to order the '+projects[i][1]+' wedding invitation. Could you confirm availability and pricing?'
 return `<a data-order="${i}" class=gold rel="noopener noreferrer" target="_blank" href="https://wa.me/919074805151?text=${encodeURIComponent(msg)}">Order on WhatsApp</a>`
}
function play(i){
 const [key,name]=projects[i]
 show(`<small>Sample · ${name}</small><div class=viewer>${scene(i,'screen')}</div><div class=control><button id=pause>Pause</button><button id=replay>Replay</button>${i>1?'<button onclick="play('+(i===2?3:2)+')">'+(i===2?'Garden drive':'Palace opening')+'</button>':''}${i<3?openInvite(i):''}</div><div class=choices><button class=pick onclick="edit(${i})">Try your names</button>${order(i)}</div>`)
 const v=$('dialog video'),sceneEl=v.parentElement,pause=$('#pause')
 v.onpause=()=>pause.textContent=v.ended?'Play again':'Play'
 v.onplay=()=>pause.textContent='Pause'
 v.ontimeupdate=()=>sceneEl.classList.toggle('revealNames',v.currentTime>(i===0?6.25:4.65))
 v.onended=()=>{sceneEl.classList.add('revealNames');pause.textContent='Play again'}
 const start=()=>v.play().catch(()=>{pause.textContent='Play'})
 $('#replay').onclick=()=>{sceneEl.classList.remove('revealNames');v.currentTime=0;start()}
 pause.onclick=()=>v.paused?start():v.pause()
 start()
}
let saved=null
try{saved=JSON.parse(localStorage.getItem('churul-preview'))}catch{}
function edit(i){
 const [key,name,a,b,date,city]=projects[i]
 show(`<small>${name}</small><h3>Try your names</h3><form><label>Invitation language<select name=lang><option value=en>English</option><option value=ml>മലയാളം</option></select></label><label>First name<input name=a maxlength=25 required placeholder="${a}"></label><label>Partner’s name<input name=b maxlength=25 required placeholder="${b}"></label><label>Wedding date<input name=date type=date required></label><label>Event and venue<input name=venue maxlength=65 required placeholder="Wedding · ${city}"></label><button class=pick>See my card</button></form><p>Still preview · saved in this browser only.</p>`)
 const f=$('dialog form')
 if(saved) for(const k of ['lang','a','b','date','venue'])f.elements[k].value=saved[k]
 f.onsubmit=e=>{e.preventDefault();saved={...Object.fromEntries(new FormData(f)),i};try{localStorage.setItem('churul-preview',JSON.stringify(saved))}catch{}draft()}
}
function draft(){
 if(!saved)return edit(Number(document.body.dataset.design||0))
 const {a,b,date,venue,i,lang}=saved
 show(`<small>Your preview · ${projects[i][1]}</small><div class=viewer><div class="scene custom ${projects[i][0]}">${i===0||i===2?'<img src="'+projects[i][0]+'.webp" alt="">':'<img class=motif src="'+(i===1?'lamp':'rose')+'.webp" alt="">'}<div class=letter lang="${lang==='ml'?'ml':'en'}"><span>${lang==='ml'?'സ്നേഹപൂർവം ക്ഷണിക്കുന്നു':'YOU ARE INVITED'}</span><strong></strong><b></b><div></div></div></div></div><div class=choices><button class=pick onclick="edit(${i})">Edit card</button>${order(i)}</div><p><button onclick="clearPreview()">Delete saved preview</button></p>`)
 const l=$('dialog .letter')
 l.querySelector('strong').textContent=a+' & '+b
 l.querySelector('b').textContent=new Date(date+'T12:00').toLocaleDateString(lang==='ml'?'ml-IN':'en-IN',{dateStyle:'long'})
 l.lastChild.textContent=venue
 if(a.length+b.length>18)l.classList.add('long')
}
function clearPreview(){try{localStorage.removeItem('churul-preview');localStorage.removeItem('wedding-preview')}catch{}saved=null;modal.close()}

function bindDemoReply(container,onCounts){
const $=sel=>container.querySelector(onCounts?'#ft-'+sel.slice(1):sel)
const form=container.querySelector('form'), review=$('#review'), attending=$('#attending'), boxes=[];
const confirmReply=$('#confirmReply'),edit=$('#edit'),feedback=$('#feedback'),withdraw=$('#withdraw');
const fields=form.elements, size=fields.count, contact=fields.contact
const rows=['Wedding','Sadhya','Reception'].map(name=>{
 const row=document.createElement('div')
 row.innerHTML=`<label><input type="checkbox" name="fest" value="${name}" checked>${name}</label>
 <input type="number" inputmode="numeric" aria-label="Guests for ${name}" min="1" max="99" value="1" required>`
 $('#attendEvents').append(row)
 const [box,count]=row.querySelectorAll('input')
 boxes.push(box)
 return {name,box,count}
})
$('#attendEvents').before(Object.assign(document.createElement('p'),{textContent:'Adjust the guest count for each event.'}))
let previous=1
function sync(){
 const yes=fields.reply.value==='yes'
 attending.hidden=!yes
 $('#detailsHint').hidden=!!fields.reply.value
 size.disabled=fields.food.disabled=!yes
 const total=size.valueAsNumber
 for(const {box,count} of rows){
   box.disabled=!yes
   count.hidden=count.disabled=!yes||!box.checked
   if(size.validity.valid && total>=1 && total<=99){
     if(total!==previous && (count.valueAsNumber===previous || count.valueAsNumber>total))count.value=total
     count.max=total
   }
 }
 if(size.validity.valid && total>=1 && total<=99)previous=total
 boxes[0].setCustomValidity(!yes||boxes.some(b=>b.checked)?'':'Choose at least one celebration.')
 if(onCounts)onCounts(rows.map(({box,count})=>yes&&box.checked&&count.validity.valid&&size.validity.valid?count.valueAsNumber:0),yes&&size.validity.valid?total:0)
 const c=contact.value.trim()
 contact.setCustomValidity(!contact.value||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)||/^\+?\d{7,15}$/.test(c.replace(/[ ()-]/g,''))?'':'Enter a phone number or email address.')
}
form.oninput=form.onchange=sync
sync()
function showReview(on){
 form.hidden=$('#rsvpIntro').hidden=on
 review.hidden=!on
 const target=on?review:fields.guest
 target.focus({preventScroll:true})
 if(onCounts)container.scrollTop=0
 else container.scrollIntoView({block:'nearest'})
}
function state(title,status,action,canWithdraw=false){
 $('#replyTitle').textContent=title
 feedback.textContent=status
 confirmReply.hidden=!action
 confirmReply.textContent=action
 withdraw.hidden=!canWithdraw
 edit.textContent='Edit RSVP'
}
function confirmed(){
 state('Thank you!','Demo RSVP confirmed. Nothing was sent or saved.','',true)
 edit.onclick=()=>showReview(false)
}
form.onsubmit=e=>{
 e.preventDefault()
 sync()
 if(!form.reportValidity())return
 const lines=[fields.guest.value.trim(),contact.value.trim(),'']
 if(fields.reply.value==='yes'){
   lines.push('Attending · '+size.value+(size.valueAsNumber===1?' guest':' guests'))
   for(const {name,box,count} of rows)if(box.checked)lines.push(name+' · '+count.value)
   if(fields.food.value.trim())lines.push('Dietary needs · '+fields.food.value.trim())
 }else lines.push('Unable to attend')
 if(fields.message.value.trim())lines.push('',fields.message.value.trim())
 $('#replyText').textContent=lines.join('\n')
 state('Check your RSVP','Confirm to see the sample thank-you screen.','Confirm RSVP')
 confirmReply.onclick=confirmed
 edit.onclick=()=>showReview(false)
 showReview(true)
}
function reset(){
 form.reset()
 previous=1
 sync()
 $('#replyText').textContent=''
 showReview(false)
}
if(!onCounts)document.getElementById('resetReply').onclick=reset
else container.querySelector('.ft-clear').onclick=reset
withdraw.onclick=()=>{
 state('Withdraw RSVP?','This will clear your sample reply.','Withdraw RSVP')
 edit.textContent='Keep RSVP'
 edit.onclick=confirmed
 confirmReply.onclick=reset
}
}
const makePhoneReply=(()=>{
 const original=document.querySelector('#rsvp #reply')
 if(!original)return
 const sample=original.cloneNode(true)
 bindDemoReply(original)
 return onCounts=>{
   const copy=sample.cloneNode(true)
   copy.removeAttribute('id')
   copy.className='ft-form'
   copy.querySelector('[name=contact]').placeholder='Phone or email'
   copy.querySelectorAll('[id]').forEach(el=>el.id='ft-'+el.id)
   copy.insertAdjacentHTML('beforeend','<button type="button" class="ft-clear">Reset demo</button>')
   bindDemoReply(copy,onCounts)
   return copy
 }
})()

;(()=>{
 const theme=document.querySelector('.theme')
 try{
   if(sessionStorage.getItem('churul-colour')==='light'){
     document.body.classList.add('light')
     theme.setAttribute('aria-checked','false')
   }
 }catch{}
 theme.addEventListener('click',()=>{try{sessionStorage.setItem('churul-colour',document.body.classList.contains('light')?'light':'dark')}catch{}})
})()
