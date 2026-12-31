'use strict'
const $=id=>document.getElementById(id)
const stages=['New','Confirmed','Designing','Delivered','Cancelled'],payments=['Unpaid','Advance','Paid','Refunded']
let config,token='',orders=[],generation=0,expiry
const say=msg=>$('message').textContent=msg
const el=(tag,value='')=>{const node=document.createElement(tag);node.textContent=value;return node}
const stamp=s=>new Date(s).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'})
function opening(d){
 const match=/^Opening film: (Ivory Lace|Navy Wax Seal|Rose Drive)\n/.exec(d.notes)
 return match?[match[1],d.notes.slice(match[0].length)]:['',d.notes]
}
const ref=o=>o.id.slice(0,8).toUpperCase()
const options=(node,list,value)=>{for(const option of list)node.add(new Option(option,option,false,option===value))}
options($('filter'),stages)
function lock(message){
 generation++;clearTimeout(expiry);orders=[];token=''
 $('rows').replaceChildren();$('search').value='';$('filter').value='';$('summary').textContent=''
 $('desk').hidden=$('logout').hidden=true;$('login').hidden=false
 $('signin').reset();say(message)
}
async function request(path,body,access=token){
 const headers={apikey:config.key,'Content-Type':'application/json'}
 if(access)headers.Authorization='Bearer '+access
 const r=await fetch(config.url+path,{method:'POST',headers,body:JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(15000)})
 if(!r.ok){
   if(access===token&&[401,403].includes(r.status))lock('Please sign in with the authorised account.')
   return Promise.reject(Error('Request failed'))
 }
 return r.status===204?null:r.json()
}
const rpc=(name,body)=>request('/rest/v1/rpc/churul_'+name,body)
$('signin').onsubmit=async e=>{
 e.preventDefault()
 const form=e.currentTarget,button=form.querySelector('button')
 button.disabled=true;say('Signing in…')
 try{
   const auth=await fetch(config.url+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:config.key,'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form))),signal:AbortSignal.timeout(15000)})
   form.reset()
   if(!auth.ok)throw Error()
   const session=await auth.json()
   token=session.access_token
   if(!token)throw Error()
   expiry=setTimeout(()=>lock('Session ended. Please sign in again.'),Math.min(3600,session.expires_in)*1000)
   await refresh()
 }catch{lock('Could not sign in. Check your account and access.')}
 finally{button.disabled=false}
}
$('logout').onclick=()=>{
 const old=token;lock('Signed out.')
 request('/auth/v1/logout?scope=local',{},old).catch(()=>{})
}
window.addEventListener('pagehide',()=>lock(''))
async function refresh(){
 const mine=++generation,loaded=new Map()
 say('Loading orders…')
 for(let page=0;;page++){
   const batch=await rpc('list',{page_index:page})
   if(mine!==generation)return
   for(const o of batch)loaded.set(o.id,o)
   if(batch.length<100)break
 }
 orders=[...loaded.values()]
 $('desk').hidden=$('logout').hidden=false;$('login').hidden=true
 say('');render()
}
$('refresh').onclick=()=>refresh().catch(()=>say('Refresh failed. Please sign in again or retry.'))
function filtered(){
 const q=$('search').value.trim().toLowerCase()
 return orders.filter(o=>(!$('filter').value||o.stage===$('filter').value)&&[o.id,...Object.values(o.details)].join(' ').toLowerCase().includes(q))
}
$('search').oninput=$('filter').onchange=render
function render(){
 const list=filtered()
 $('summary').textContent=list.length+' of '+orders.length+' enquiries · '+orders.filter(o=>o.stage==='New').length+' new'
 $('rows').replaceChildren();$('download').disabled=!list.length
 if(!list.length)$('rows').append(el('p',orders.length?'No matching enquiries.':'New enquiries will appear here.'))
 for(const o of list){
   const d=o.details,card=el('details'),head=el('summary'),lines=el('dl'),actions=el('div')
   head.append(el('strong',d.kind==='callback'?'Callback request':d.a+' & '+d.b),el('span',d.design),el('span',d.kind==='callback'?d.phone:d.date),el('b',o.stage+' · '+o.payment))
   for(const [label,value] of [['Reference',ref(o)],['Received',stamp(o.created_at)+' IST'],['WhatsApp',d.phone],['Email',d.email],['Venue',d.venue],['Language',d.lang],['Opening film',opening(d)[0]],['Requests',opening(d)[1]]])lines.append(el('dt',label),el('dd',value||'—'))
   if(d.kind==='callback'){
     const files=el('dd')
     lines.append(el('dt','Invitation'),files)
     d.files.forEach(({mime},i)=>{
       const download=el('button','Download card '+(i+1))
       files.append(download)
       download.onclick=async()=>{
         download.disabled=true
         const mine=generation
         try{
           const encoded=await rpc('attachment',{rid:o.id,position_index:i})
           if(!encoded||mine!==generation)return
           const raw=atob(encoded),bytes=new Uint8Array(raw.length)
           for(let j=0;j<raw.length;j++)bytes[j]=raw.charCodeAt(j)
           const a=el('a')
           a.download='Card-'+ref(o)+'-'+(i+1)+'.'+mime.split('/')[1]
           a.href=URL.createObjectURL(new Blob([bytes],{type:'application/octet-stream'}))
           a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
         }catch{say('Could not download the card. Sign in again or retry.')}
         finally{download.disabled=false}
       }
     })
   }
   actions.className='actionsRow'
   function field(label,values,value){
     const wrap=el('label',label),select=el('select');options(select,values,value);wrap.append(select);actions.append(wrap);return select
   }
   const stage=field('Order status',stages,o.stage),payment=field('Payment',payments,o.payment)
   const save=el('button','Save changes'),chat=el('a','WhatsApp'),feedback=el('span')
   feedback.role='status';save.className='gold'
   chat.href='https://wa.me/'+d.phone.slice(1);chat.target='_blank';chat.rel='noopener noreferrer'
   save.onclick=async()=>{
     save.disabled=stage.disabled=payment.disabled=true
     feedback.textContent='Saving…'
     try{
       const rev=await rpc('update',{order_id:o.id,expected_revision:o.revision,new_stage:stage.value,new_payment:payment.value})
       if(!rev){feedback.textContent='Order changed elsewhere. Refresh first.';return}
       o.revision=rev;o.stage=stage.value;o.payment=payment.value
       render();say('Saved changes to '+ref(o)+'.')
     }catch{feedback.textContent='Could not save. Refresh and retry.'}
     finally{save.disabled=stage.disabled=payment.disabled=false}
   }
   actions.append(save,chat,feedback);card.append(head,lines,actions);$('rows').append(card)
 }
}
$('download').onclick=()=>{
 const rows=[['Reference','Received IST','Name','Partner','WhatsApp','Email','Date','Venue','Design','Language','Opening film','Notes','Status','Payment']]
 for(const o of filtered()){
   const d=o.details
   rows.push([ref(o),stamp(o.created_at),d.a,d.b,d.phone,d.email,d.date,d.venue,d.design,d.lang,...opening(d),o.stage,o.payment])
 }
 const cell=value=>{let s=String(value).replace(/[\r\n\t]/g,' ');if(/^\s*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
 const url=URL.createObjectURL(new Blob(['\ufeff',rows.map(r=>r.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
 const a=el('a');a.href=url;a.download='Churul-orders.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
fetch('/api/orders',{cache:'no-store'}).then(r=>r.json()).then(c=>{
 if(!c.configured)throw Error()
 config=c
 $('signin').querySelector('button').disabled=false;say('')
}).catch(()=>say('Order storage is not connected yet.'))
