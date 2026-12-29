function guestSample(kerala=true){
const celebrations=kerala?['Wedding','Sadhya','Reception']:['Mehndi','Nikah']
const first='Sara Zain Maryam Fahad Riya Arjun Amina Noor Ishan Leena Ali Fatima Farah Imran Zoya Adil Sana Omar Zara Aysha Maya Hiba Sameer Nadia'.split(' ')
const last='Rahman Khan Ali Siddiqui Mehta Kapoor Mirza Ahmed Shah Nair Malik Hussain'.split(' ')
const all=Array.from({length:48},(_,i)=>{
 const name=first[i%24]+' '+last[(i+Math.floor(i/24)*5)%12]
 const state=i%4===1?'Pending':i%8===4?'Declined':'Attending',yes=state==='Attending'
 const n=yes?[3,2,4,2,1,3,2,1,4,2,1][i%11]:0
 const events=!yes?'':kerala?[
   i%7!==3?'Wedding':'',i%7!==3&&i%5!==2?'Sadhya':'',i%4!==2||i%7===3?'Reception':''
 ].filter(Boolean).join(', '):(i%5===2?'Nikah':i%7===3?'Mehndi':'Mehndi, Nikah')
 const stay=yes?(i%3===0?'Stay needed':'Own stay'):''
 const arrival=!yes?'':kerala?(i%3===0?'17 Jan':'18 Jan'):(events==='Nikah'?'14 Feb':i%3===0?'12 Feb':'13 Feb')
 const meal=yes?(i%3===0?'Vegetarian':'Non-vegetarian'):''
 return {name,state,n,events,stay,arrival,meal}
})
const count=s=>all.filter(x=>x.state===s).length,sum=f=>all.reduce((a,r)=>a+(f(r)?r.n:0),0)
const n=sum(()=>true),yes=count('Attending'),waiting=count('Pending'),declined=count('Declined'),rate=Math.round(100*(1-waiting/all.length))
return {all,count,sum,n,yes,waiting,declined,rate,celebrations}
}
