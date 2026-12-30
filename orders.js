;(()=>{
 const endpoint='/api/orders'
 const whatsapp=(design,id,intro,envelope)=>'https://wa.me/919074805151?text='+encodeURIComponent('Hello Churul, I’d like to discuss my wedding invitation enquiry '+id.slice(0,8).toUpperCase()+' ('+design+', '+intro+' intro'+(envelope?', envelope '+envelope.label:'')+'). Could you confirm availability and pricing?')
 const config=()=>fetch(endpoint,{cache:'no-store',signal:AbortSignal.timeout(10000)}).then(async r=>{
   if(!r.ok)throw Error()
   return r.json()
 })
 let loading=false
 document.addEventListener('click',async e=>{
   const link=e.target.closest('a[data-order]')
   if(!link)return
   e.preventDefault()
   introPicker.pause()
   if(loading)return
   loading=true
   const label=link.textContent
   link.textContent='One moment…'
   try{
     const ready=await config()
     if(!link.isConnected)return
     if(ready.configured===false){
       const url=new URL(link.href)
       if(envelopes.selected)url.searchParams.set('text',(url.searchParams.get('text')||'Hello Churul, I’d like to order an invitation.')+' Envelope '+envelopes.selected.label)
       location.assign(url.href);return
     }
     if(ready.configured!==true)throw Error()
     openForm(link.dataset.order)
   }catch{
     show('<small>Churul</small><h3>Orders are temporarily unavailable</h3><p>Please try again shortly. No details were submitted.</p><button class="pick" onclick="modal.close()">Close</button>')
   }finally{loading=false;link.textContent=label}
 })
 function openForm(index){
   const design=projects[index]?.[1]||projects[saved?.i]?.[1]||'Undecided'
   show(`<small>Churul · Wedding invitations</small><h3>Tell us about your day</h3>
   <form id="enquiry">
    <label class="wide">Invitation design<select name="design">${projects.map(p=>'<option>'+p[1]+'</option>').join('')}<option>Undecided</option></select></label>
    <label class="wide">Opening film<select name="intro">${introPicker.names.map(n=>'<option>'+n+'</option>').join('')}</select></label>
    <div class="envField"><img alt="" hidden><label>Envelope artwork (optional)<select name="envelope"><option value="">Choose later</option>${envelopes.items.map(e=>'<option value="'+e.id+'">'+e.label+'</option>').join('')}</select></label></div>
    <a class="envLink wide" href="/envelopes/" target="_blank" rel="noopener">Browse envelopes in a new tab ↗</a>
    <label>Your name<input name="a" required maxlength="70" autocomplete="given-name"></label>
    <label>Partner’s name<input name="b" maxlength="70" required></label>
    <label>WhatsApp number<input name="phone" type="tel" placeholder="+91 98765 43210" autocomplete="tel" required maxlength="24"></label>
    <label>Email (optional)<input name="email" type="email" autocomplete="email" maxlength="254"></label>
    <label>Wedding date<input name="date" type="date" required></label>
    <label>Invitation language<select name="lang"><option>English</option><option>Malayalam</option><option>Both</option></select></label>
    <label class="wide">Venue or city<input name="venue" required maxlength="180"></label>
    <label class="wide">Anything else? (optional)<textarea name="notes" rows="2" placeholder="Events, colours or special requests" maxlength="1000"></textarea></label>
    <label class="trap" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
    <label class="wide permission"><input type="checkbox" name="consent" value="v1" required>I agree that Churul can save these details and contact me about my enquiry, even if I don’t send the WhatsApp message. No payment is taken here.</label>
    <p role="alert"></p><button class="gold" type="submit">Save &amp; continue to WhatsApp</button>
   </form>`)
   const form=$('#enquiry'),fields=form.elements,button=form.querySelector('button'),notice=form.querySelector('p')
   fields.design.value=design
   fields.intro.value=introPicker.forDesign(index)
   fields.design.onchange=()=>{if(index!=='')fields.intro.value=introPicker.forDesign(fields.design.selectedIndex)}
   fields.intro.onchange=()=>introPicker.choose(fields.intro.value)
   function reflectSelection(){
     const item=envelopes.selected
     fields.envelope.value=item?.id||''
     const thumb=form.querySelector('.envField img')
     thumb.hidden=!item
     if(item)thumb.src=item.src
     fields.notes.maxLength=item?900:950
   }
   reflectSelection()
   fields.envelope.onchange=()=>envelopes.select(fields.envelope.value)
   window.addEventListener('envelopechange',reflectSelection)
   modal.addEventListener('close',()=>window.removeEventListener('envelopechange',reflectSelection),{once:true})
   fields.date.min=new Date(Date.now()+19800000).toISOString().slice(0,10)
   if(saved){
     for(const k of ['a','b','date','venue'])fields[k].value=saved[k]||''
     fields.lang.value=saved.lang==='ml'?'Malayalam':'English'
   }
   let busy=false,previous='',id
   form.onsubmit=async e=>{
     e.preventDefault()
     if(busy)return
     const data=Object.fromEntries(new FormData(form)),website=data.website
     delete data.website
     for(const k in data)data[k]=data[k].trim()
     data.phone=data.phone.replace(/[\s().-]/g,'')
     if(/^[6-9]\d{9}$/.test(data.phone))data.phone='+91'+data.phone
     if(/^91\d{10}$/.test(data.phone))data.phone='+'+data.phone
     if(!/^\+[1-9]\d{7,14}$/.test(data.phone)){notice.textContent='Enter a 10-digit Indian number or include the country code.';fields.phone.focus();return}
     if(!data.a||!data.b||!data.venue){notice.textContent='Please enter both names and the venue or city.';return}
     const intro=data.intro;delete data.intro
     const envelope=envelopes.lookup(data.envelope);delete data.envelope
     data.notes='Opening film: '+intro+'\n'+(envelope?'Envelope: '+envelope.label+'\n':'')+data.notes
     if(data.notes.length>1000){notice.textContent='Please shorten your notes a little.';return}
     const fingerprint=JSON.stringify(data)
     if(previous!==fingerprint){id=crypto.randomUUID();previous=fingerprint}
     busy=true;button.disabled=true;button.textContent='Saving your enquiry…';notice.textContent=''
     for(const el of fields)el.disabled=true
     try{
       const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({request_id:id,data,website}),signal:AbortSignal.timeout(14500)})
       const result=await r.json()
       if(!r.ok||result.id!==id)throw Error(result.error||'unavailable')
       if(!form.isConnected||!modal.open)return
       const href=whatsapp(data.design,id,intro,envelope)
       show('<small>Enquiry '+id.slice(0,8).toUpperCase()+'</small><h3>Details saved</h3><p>We’ve received your enquiry. Continue on WhatsApp to discuss your invitation.</p><a class="gold" rel="noreferrer">Open WhatsApp</a>')
       content.querySelector('a').href=href
       location.assign(href)
     }catch(err){
       notice.textContent=({date:'Please choose today or a future date.',invalid:'Please check your details.',limit:'Too many enquiries for this number. Please try again later.'})[err.message]||'We couldn’t confirm your save. Your details are still here. Please retry.'
     }finally{
       busy=false;for(const el of fields)el.disabled=false
       button.textContent='Save & continue to WhatsApp'
     }
   }
 }
})()
