;(()=>{
const root=document.getElementById('guestPreview').attachShadow({mode:'open'})
root.innerHTML=`<style>
*{box-sizing:border-box}:host{display:block;isolation:isolate;text-align:left;color-scheme:light;margin:0;background:#f7f6f2;color:#112846;font:500 14px/1.5 Man,sans-serif;--muted:#637185;--line:#e5e5df;--gold:#f3d697}
.dashboardBody,.wrap{width:min(1120px,94%);margin:auto}
header{border-radius:inherit;border-bottom-left-radius:0;border-bottom-right-radius:0;background:radial-gradient(ellipse at 80% 100%,#294a69,transparent 54%),#091e3b;color:white}
nav,.row,.title,.filters,.foot{display:flex;align-items:center;justify-content:space-between;gap:12px}
nav{height:67px;border-bottom:1px solid #ffffff26}
.brand{font:24px Ser;letter-spacing:5px;color:var(--gold)}nav small{font-size:12px;color:#ead9b6;border:1px solid #e8cf9a59;border-radius:30px;padding:5px 15px}
.hero{position:relative;isolation:isolate;overflow:hidden;padding:35px 0 40px}
.hero img{position:absolute;bottom:-20px;z-index:-1;filter:drop-shadow(0 5px 10px #06163422)}
.pal{height:103%;right:10%}.tree{height:92%;right:0}.wall{height:44%;right:-1%}.arch{height:57%;right:26%}.leaf{height:84%;right:28%}
h3,h2,p{margin:0}h3{font:400 68px/1.1 Ser;margin:6px 0 10px}i{color:var(--gold)}.hero p{color:#e3e8f1}.eyebrow{font-size:11px;color:var(--gold);letter-spacing:2.2px;font-weight:750;text-transform:uppercase}
.dashboardBody{padding:26px 0 30px}.cards{display:grid;grid-template-columns:1.12fr 1fr 1fr;gap:16px}
article,.list,dialog{background:#fff;border:1px solid var(--line);border-radius:18px;box-shadow:0 4px 12px #0b204205}
article{padding:22px 24px}h2{font:400 29px/1.25 Ser}article h2{font:750 15px Man;margin-bottom:19px}
.ring{display:grid;place-items:center;flex:none;width:104px;height:104px;border-radius:100%}.ring b{background:white;border-radius:100%;width:82px;height:82px;display:grid;place-content:center;text-align:center;font:32px Ser}.ring small{font:550 11px Man;color:var(--muted)}
.legend{flex:1;max-width:174px}.legend div,.meter,.stat{display:flex;align-items:center;gap:8px;margin:8px 0;font-size:13px}.legend b,.meter b,.stat b{margin-left:auto;font-size:15px}.legend span{width:9px;height:9px;border-radius:50%}
.track{height:7px;background:#f0eee8;border-radius:8px;overflow:hidden}.track div{height:100%;background:#294c76;border-radius:inherit}.track:last-child div{background:#c09855}.track+.meter{margin-top:17px}
.stat{border-bottom:1px solid var(--line);padding:4px 0 8px}.stat:last-child{border:0;margin-bottom:0;padding-bottom:0}
.list{margin-top:22px;overflow:hidden}.title{padding:21px 24px 14px}.title p,.foot{font-size:13px;color:var(--muted)}
button,select,input{font:inherit;color:inherit;background:#fff;border:1px solid #d9dfe6;border-radius:9px;padding:10px 14px;cursor:pointer}
button:hover{border-color:#8c7139}.export{background:#102948;color:white;border:0;font-size:13px;font-weight:700}.export:hover{background:#204669}
.filters{padding:4px 24px 20px;justify-content:start;flex-wrap:wrap;gap:10px}
input{flex:1;min-width:150px;cursor:text}select{font-size:13px}
table{width:100%;text-align:left;border-collapse:collapse}th,td{padding:14px 12px;border-block:1px solid #ebece9}th{color:var(--muted);font:750 11px Man;text-transform:uppercase;letter-spacing:1px;background:#f9fafb}td:first-child,th:first-child{padding-left:24px}td:last-child{padding-right:24px}td{font-size:13px}
.name{display:flex;align-items:center;gap:12px;border:none;padding:0;text-align:left;background:transparent;font-weight:720;font-size:14px}
.avatar{border-radius:50%;width:36px;height:36px;display:grid;place-items:center;background:#edf1f8;color:#294873;font-size:12px}
tr:nth-child(2n) .avatar{background:#f6eddf;color:#815d28}
tbody tr{cursor:pointer}tbody tr:hover{background:#fffaf2}
.tag{padding:5px 11px;border-radius:30px;font-weight:700;font-size:12px;display:inline-block}.yes{color:#176149;background:#e4f5ee}.wait{color:#896221;background:#fdf1d6}.no{color:#9b4554;background:#fdebed}
.foot{padding:16px 24px}.foot button{margin-left:6px;padding:6px 12px}button:disabled{opacity:.4;cursor:default}
dialog{width:min(430px,94vw);padding:26px;color:#112846}dialog::backdrop{background:#08193790;backdrop-filter:blur(3px)}dialog .row{padding:11px 0;border-bottom:1px solid var(--line)}dialog span{color:var(--muted)}dialog b{text-align:right}dialog h2{margin:12px 0}dialog p{margin:14px 0;color:#40516a}dialog button{float:right}
@media(max-width:980px){.cards{grid-template-columns:1fr 1fr}.cards article:first-child{grid-column:1/-1}.cards article:first-child .row{justify-content:start;gap:28px}.legend{max-width:100%}.hero img{transform:scale(.76);transform-origin:right bottom}.arch,.leaf{display:none}.hero h3{font-size:55px}}
@media(max-width:680px){.dashboardBody,.wrap{width:92%}nav{height:54px}.brand{font-size:19px}.hero{padding:23px 0 26px}.hero h3{font-size:clamp(31px,9vw,48px)}.hero p{font-size:11px}.hero img{height:77%;right:-6%;bottom:-8px}.hero .tree,.hero .wall{display:none}.eyebrow{font-size:9px}.cards{gap:9px;grid-template-columns:repeat(2,minmax(0,1fr))}article{padding:15px 12px}article h2{font-size:13px;margin-bottom:10px}.stat,.meter,.legend div{font-size:12px}.meter b,.stat b{font-size:13px}.stat{margin:5px 0}.list{margin-top:12px}.title,.filters,.foot{padding:13px}.title{padding-bottom:0}.title p{font-size:11px}.export{font-size:12px;padding:10px}.filters{gap:6px}.filters input{flex-basis:100%}.filters select{padding:9px 3px;flex:1;min-width:0;font-size:12px}th,td{padding:12px 5px}td:first-child,th:first-child{padding-left:12px}td:last-child{padding-right:10px}.name{font-size:13px;gap:6px}.avatar{display:none}td:nth-child(4),th:nth-child(4),td:nth-child(5),th:nth-child(5){display:none}.tag{font-size:11px;padding:4px 7px}.dashboardBody{padding-top:14px}.foot{font-size:11px}h2{font-size:25px}}

:host{border-radius:24px;box-shadow:0 0 0 1px #bb96576b,0 18px 48px #0002}
@media(max-width:1100px){article{padding:16px}.hero .arch{display:none}}
@media(max-width:760px){.filters select{min-width:0} .hero .leaf{display:none}}
@media(max-width:480px){.cards article:first-child .row{gap:16px}article{padding:14px 10px}.hero .pal{right:-4%;max-width:32%;object-fit:contain;object-position:bottom}.dashboardBody,.wrap{width:94%}nav small{padding:4px 8px;font-size:10px}.filters input{font-size:16px}.filters select{padding-inline:0}td:last-child{padding-right:5px}.title h2{font-size:23px}.title{gap:4px}.export{padding:9px}.foot{gap:4px}.foot button{padding:6px 8px}.stat{font-size:11px}.ring{width:90px;height:90px}.ring b{width:72px;height:72px}}
@media(max-width:360px){.hero h3{font-size:28px}.hero p{font-size:10px}.hero .pal{right:-7%}.filters select{font-size:11px}.title p{font-size:10px}.cards{gap:5px}.cards h2{font-size:12px}.name{font-size:12px}td,th{padding-inline:3px}.foot{flex-wrap:wrap}}
</style>
<header><div class=wrap><nav><div class=brand>CHURUL</div><small>Client preview · Sample data</small></nav>
<div class=hero><div class=eyebrow>RSVP dashboard</div><h3>Aaliya <i>&amp;</i> Kabir</h3><p>13–14 February 2027　 ·　 Udaipur</p>
<img class=tree loading="lazy" src="guest-demo/palm.webp" alt=""><img class=leaf loading="lazy" src="guest-demo/palm.webp" alt=""><img class=pal loading="lazy" src="guest-demo/hotel.webp" alt=""><img class=wall loading="lazy" src="guest-demo/pink.webp" alt=""><img class=arch loading="lazy" src="guest-demo/dome.webp" alt=""></div></div></header>
<div class="dashboardBody"><div class=cards id=cards></div>
<div class=list><div class=title><div><h2>Guest list</h2><p>One row per invited household</p></div><button class=export id=csv>↓　Export CSV</button></div>
<div class=filters><input id=q type=search placeholder="Search by guest name" aria-label="Guest name"><select id=statusFilter aria-label="Response"><option value="">All replies</option><option>Attending</option><option>Pending</option><option>Declined</option></select><select id=eventFilter aria-label="Celebration"><option value="">All events</option><option>Mehndi</option><option>Nikah</option></select><select id=stayFilter aria-label="Stay"><option value="">All stays</option><option>Stay needed</option><option>Own stay</option></select></div>
<table><thead><tr><th>Guest</th><th>Response</th><th>Guests</th><th>Events</th><th>Stay</th><th></th></tr></thead><tbody id=rows></tbody></table>
<div class=foot><span id=total></span><div><button id=prev>Previous</button><button id=next>Next</button></div></div></div>
</div><dialog id=info></dialog>
`

const $=id=>root.getElementById(id)
const first='Sara Zain Maryam Fahad Riya Arjun Amina Noor Ishan Leena Ali Fatima Farah Imran Zoya Adil Sana Omar Zara Aysha Maya Hiba Sameer Nadia'.split(' ')
const last='Rahman Khan Ali Siddiqui Mehta Kapoor Mirza Ahmed Shah Nair Malik Hussain'.split(' ')
const all=Array.from({length:48},(_,i)=>{
 const name=first[i%24]+' '+last[(i+Math.floor(i/24)*5)%12]
 const state=i%4===1?'Pending':i%8===4?'Declined':'Attending',yes=state==='Attending'
 const n=yes?[3,2,4,2,1,3,2,1,4,2,1][i%11]:0
 const events=yes?(i%5===2?'Nikah':i%7===3?'Mehndi':'Mehndi, Nikah'):''
 const stay=yes?(i%3===0?'Stay needed':'Own stay'):''
 const arrival=yes?(events==='Nikah'?'14 Feb':i%3===0?'12 Feb':'13 Feb'):''
 const meal=yes?(i%3===0?'Vegetarian':'Non-vegetarian'):''
 return {name,state,n,events,stay,arrival,meal}
})
const count=s=>all.filter(x=>x.state===s).length,sum=f=>all.reduce((a,r)=>a+(f(r)?r.n:0),0)
const n=sum(()=>true),yes=count('Attending'),waiting=count('Pending'),declined=count('Declined'),rate=Math.round(100*(1-waiting/all.length))
const meter=event=>'<div class=meter>'+event+'<b>'+sum(x=>x.events.includes(event))+'</b></div><div class=track><div style="width:'+100*sum(x=>x.events.includes(event))/n+'%"></div></div>'
$('cards').innerHTML=`<article><h2>Household replies</h2><div class=row><div class=ring style="background:conic-gradient(#21836c ${yes/48*100}%,#edbe69 0 ${(yes+waiting)/48*100}%,#ce7883 0)"><b>${rate}%<small>replied</small></b></div><div class=legend>${['Attending','Pending','Declined'].map((s,i)=>'<div><span style="background:'+['#21836c','#edbe69','#ce7883'][i]+'"></span>'+s+'<b>'+count(s)+'</b></div>').join('')}</div></div></article>
<article><h2>${n} confirmed guests</h2>${meter('Mehndi')}${meter('Nikah')}</article>
<article><h2>Guest arrangements</h2><div class=stat>Need a stay<b>${sum(x=>x.stay==='Stay needed')}</b></div><div class=stat>Vegetarian<b>${sum(x=>x.meal==='Vegetarian')}</b></div><div class=stat>Non-veg<b>${sum(x=>x.meal==='Non-vegetarian')}</b></div></article>`
let page=0
function matches(){return all.filter(x=>x.name.toLowerCase().includes($('q').value.toLowerCase().trim())&&(!$('statusFilter').value||x.state===$('statusFilter').value)&&x.events.includes($('eventFilter').value)&&(!$('stayFilter').value||x.stay===$('stayFilter').value))}
function render(){
 const data=matches()
 $('total').textContent=data.length?(page*8+1)+'–'+Math.min(page*8+8,data.length)+' of '+data.length+' households':'No matching households'
 $('prev').disabled=!page;$('next').disabled=(page+1)*8>=data.length;$('csv').disabled=!data.length
 $('rows').replaceChildren()
 for(const x of data.slice(page*8,page*8+8)){
 const row=$('rows').insertRow(),tag='<span class="tag '+(x.n?'yes':x.state==='Pending'?'wait':'no')+'">'+x.state+'</span>'
 row.innerHTML='<td><button class=name><span class=avatar>'+x.name.split(' ').map(t=>t[0]).join('')+'</span>'+x.name+'</button></td><td>'+tag+'</td><td>'+(x.n||'—')+'</td><td>'+(x.events||'—')+'</td><td>'+(x.stay||'—')+'</td><td>›</td>'
 row.onclick=()=>{
 $('info').innerHTML='<button aria-label="Close" onclick="this.parentElement.close()">×</button>'+tag+'<h2>'+x.name+'</h2>'+(x.n?['Guest count','Attending','Accommodation','Arrival','Food preference'].map((l,i)=>'<div class=row><span>'+l+'</span><b>'+[x.n,x.events,x.stay,x.arrival,x.meal][i]+'</b></div>').join(''):'<p>'+(x.state==='Pending'?'This household has not replied yet.':'This household cannot attend.')+'</p>')
 $('info').querySelector('button').onclick=()=>$('info').close()
 $('info').showModal()
 }
 }
}
for(const id of ['q','statusFilter','eventFilter','stayFilter'])$(id).oninput=()=>{page=0;render()}
$('prev').onclick=()=>{page--;render()};$('next').onclick=()=>{page++;render()}
$('csv').onclick=()=>{
 const body=['Name,Response,Guests,Events,Stay,Arrival,Meal',...matches().map(x=>Object.values(x).map(v=>'"'+v+'"').join(','))].join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:'text/csv'}));a.download='Aaliya-Kabir-sample.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
render()

})()
