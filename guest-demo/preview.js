;(()=>{
 const {all,n,yes,waiting,sum,celebrations}=guestSample()
 const preview=document.getElementById('dashboard')
 preview.querySelector('#replyStats').innerHTML=[[n,'Guests attending'],[yes,'Confirmed households'],[waiting,'Pending households']]
   .map(([value,label])=>`<div><b>${value}</b>${label}</div>`).join('')
 preview.querySelector('#eventCounts').innerHTML=celebrations.map(event=>{
   const count=sum(row=>row.events.includes(event))
   return `<div>${event}<b>${count}</b><span style="--attendance:${count/n*100}%"></span></div>`
 }).join('')
 preview.querySelector('#sampleRows').innerHTML=all.slice(0,3).map(({name,state,n})=>
   `<tr><th scope="row">${name}</th><td><span class="${state}">${state}</span></td><td>${n||'—'}</td></tr>`).join('')
})()
