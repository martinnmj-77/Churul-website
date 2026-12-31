;(()=>{
 const root=document.querySelector('#features')
 const one=s=>root.querySelector(s), all=s=>Array.from(root.querySelectorAll(s))
 const stage=one('.ft-stage'), track=one('.ft-track'), screen=one('.ft-screen')
 const tabs=all('.ft-nav button'), panels=all('.ft-step'), fields=all('input')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let step=-1, family=0, nearby=false
 const values=()=>fields.map(f=>f.value.trim()||f.defaultValue)
 const press=(buttons,index)=>buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===index)))
 const families=[['Mary','Wedding · Sadhya · Reception','We’ll join you for the wedding and lunch!'],['Thomas','Reception','Looking forward to the evening!']]
 const {celebrations:events,sum,n:total}=guestSample()
 const base=events.map(event=>sum(row=>row.events.includes(event)))
 const cover=()=>envelopes.selected||envelopes.lookup('115')
 let inside=false,coverId=cover().id
 const setCaption=text=>one('.ft-caption').textContent=text
 function dashboard(){
   if(!inside){
     setCaption(cover().label)
     screen.innerHTML='<button class="ft-cover" aria-label="Open sample invitation"><img alt=""><span>Tap to open</span></button>'
     one('.ft-cover img').src=cover().src
     one('.ft-cover').onclick=()=>{inside=true;dashboard();one('.ft-back').focus({preventScroll:true})}
     return
   }
   setCaption('IVORY HEIRLOOM')
   screen.innerHTML=scene(0)
   const letter=one('.letter')
   letter.innerHTML='<span>THE WEDDING OF</span><strong><div></div><i>&amp;</i><div></div></strong><b>18 January 2027</b><div></div>'
   screen.insertAdjacentHTML('beforeend','<button class="ft-back">← Envelope</button>')
   one('.ft-back').onclick=()=>{inside=false;dashboard();one('.ft-cover').focus({preventScroll:true})}
   updateCard()
 }
 function updateCard(){
   const [a,b,venue]=values(),letter=one('.letter')
   if(!letter)return
   letter.querySelector('strong div').textContent=a
   letter.querySelector('strong div:last-child').textContent=b
   letter.lastChild.textContent=venue
   letter.classList.toggle('ft-long',Math.max(a.length,b.length)>8)
 }
 fields.forEach(f=>f.oninput=()=>{if(!inside){inside=true;dashboard()}else updateCard()})
 window.addEventListener('envelopechange',()=>{
   if(coverId===cover().id)return
   coverId=cover().id
   inside=false
   if(step===0)dashboard()
   if(step===1)chat()
 })
 one('.ft-reset').onclick=()=>{fields.forEach(f=>f.value=f.defaultValue);updateCard()}
 function chat(){
   press(all('.ft-families button'),family)
   const [guest,functions,answer]=families[family], [a,b,venue]=values()
   setCaption('WHATSAPP PREVIEW')
   screen.innerHTML=`<div class="ft-chat"><div class="ft-contact"><i>${guest[0]}</i>${guest} &amp; family</div><div class="ft-day">Today</div><div class="ft-bubble"><div class="ft-link"><img src="${cover().src}" alt=""><div><b></b><br>18 January 2027</div></div>Dear ${guest} and family, we’d love to have you with us!<div class="ft-place"></div><b>${functions}</b><div class="ft-time">10:32 am ✓✓</div></div><div class="ft-answer">${answer}<div class="ft-time">10:34 am</div></div></div>`
   one('.ft-link b').textContent=a+' & '+b
   one('.ft-place').textContent=venue
 }
 all('.ft-families button').forEach((b,i)=>b.onclick=()=>{family=i;chat()})
 one('.ft-bars').innerHTML=events.map(e=>`<div><span>${e}</span><div><i></i></div><b></b></div>`).join('')
 let reply,replyScroll=0
 const expanded=document.createElement('dialog')
 expanded.id='ft-expanded'
 expanded.setAttribute('aria-label','Sample RSVP')
 expanded.innerHTML='<button type="button" aria-label="Close expanded RSVP">×</button>'
 root.append(expanded)
 const enlarge=document.createElement('button')
 enlarge.className='ft-enlarge'
 enlarge.textContent='Expand form'
 one('.ft-display').append(enlarge)
 enlarge.onclick=()=>{
   replyScroll=reply.scrollTop
   expanded.append(reply)
   expanded.showModal()
   reply.scrollTop=replyScroll
 }
 expanded.querySelector('button').onclick=()=>expanded.close()
 expanded.onclose=()=>{
   replyScroll=reply.scrollTop
   screen.replaceChildren(reply)
   reply.scrollTop=replyScroll
 }
 function draw(counts,guests){
   all('.ft-bars>div').forEach((row,i)=>{
     const n=base[i]+counts[i]
     row.querySelector('b').textContent=n
     row.querySelector('i').style.width=n/(total+guests)*100+'%'
   })
 }
 function analytics(){
   setCaption('SAMPLE RSVP')
   if(!reply)reply=makePhoneReply(draw)
   const [a,b,venue]=values()
   reply.querySelector('#ft-rsvpIntro p').textContent=a+' & '+b+' · 18 January 2027 · '+venue
   screen.replaceChildren(reply)
   reply.scrollTop=replyScroll
 }
 function change(i){
   if(i===step)return
   if(reply?.isConnected)replyScroll=reply.scrollTop
   step=i;root.dataset.step=i
   press(tabs,i);panels.forEach((p,j)=>p.hidden=i!==j)
   if(!reduce.matches)screen.animate([{opacity:.4,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:320})
   ;[dashboard,chat,analytics][i]()
 }
 const offset=()=>parseFloat(getComputedStyle(stage).top)||0
 const distance=()=>Math.max(0,track.offsetHeight-stage.offsetHeight)
 function follow(){
   if(expanded.open)return
   const d=distance(),top=track.getBoundingClientRect().top
   if(d>1)change(Math.max(0,Math.min(tabs.length-1,Math.floor((offset()-top)*tabs.length/d))))
 }
 tabs.forEach((b,i)=>b.onclick=()=>{
   const d=distance()
   if(d>1)window.scrollTo({top:scrollY+track.getBoundingClientRect().top-offset()+(i+.5)*d/tabs.length,behavior:'instant'})
   change(i)
 })
 change(0)
 new IntersectionObserver(([entry])=>{
   nearby=entry.isIntersecting
   if(nearby)follow()
 },{threshold:0.08}).observe(stage)
 let queued=false
 function update(){
   if(!nearby||queued)return
   if(document.activeElement?.matches('#features input,#features textarea') && window.visualViewport?.height < window.innerHeight*.8)return
   queued=true;requestAnimationFrame(()=>{follow();queued=false})
 }
 addEventListener('scroll',update,{passive:true});addEventListener('resize',update)
})()
