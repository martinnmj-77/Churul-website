const introPicker=(()=>{
 const names=['Ivory Lace','Navy Wax Seal','Rose Drive']
 let choice
 try{choice=localStorage.getItem('churul-intro')}catch{}
 return {names,forDesign:i=>names.includes(choice)?choice:names[[0,2,1][i]||0],choose(name){choice=name;try{localStorage.setItem('churul-intro',name)}catch{}},pause(){}}
})()
;(()=>{
 const slug=new URLSearchParams(location.search).get('design')
 const index=designPages.indexOf('/templates/'+slug+'/')
 const bar=$('.selection'),grid=$('#gallery'),box=$('#artBox')
 const backToBuilder=index>=0&&new URLSearchParams(location.search).get('from')==='builder'
 const builderUrl='/create/?design='+encodeURIComponent(slug)+'&step=envelope'
 if(backToBuilder){
   const resume=bar.querySelector('a')
   resume.removeAttribute('data-order')
   resume.href=$('#return').href=builderUrl
   resume.textContent='Back to builder →'
   $('#return').textContent='← Back to builder'
 }else if(index>=0){
   $('#return').href=designPages[index]
   $('#return').textContent='← Back to '+projects[index][1]
   bar.querySelector('a').dataset.order=index
 }
 const traditions={
   Hindu:new Set(['70','72','73','74','75','76','77','78','79','89','90','91','92','93','94','95','96','97','98','99','101']),
   Muslim:new Set(['39','57','82','83','85','86','87','88'])
 }
 let tradition='All designs',tone='All colours',list=[],current
 for(const btn of $('#traditions').children){
   btn.onclick=()=>{tradition=btn.textContent;render()}
 }
 for(const t of ['All colours',...new Set(envelopes.items.map(e=>e.tone))]){
   const btn=document.createElement('button')
   btn.textContent=t
   btn.onclick=()=>{tone=t;render()}
   $('#tones').append(btn)
 }
 function render(){
   const term=$('#find').value.trim().toLowerCase()
   for(const b of $('#traditions').children)b.setAttribute('aria-pressed',String(tradition===b.textContent))
   list=envelopes.items.filter(e=>(tradition==='All designs'||traditions[tradition].has(e.id))&&(tone==='All colours'||e.tone===tone)&&(e.label+' '+e.tone).toLowerCase().includes(term))
   for(const b of $('#tones').children)b.setAttribute('aria-pressed',String(tone===b.textContent))
   $('#result').textContent=list.length?list.length+(list.length===1?' envelope':' envelopes'):'No matching envelopes. Try another filter or search term.'
   $('#reset').hidden=!!list.length
   grid.innerHTML=list.map(e=>`<article data-id="${e.id}"><button class="zoomArt" aria-label="Preview ${e.label}"><img loading="lazy" decoding="async" src="${e.src}" alt="${e.name}"><span>View</span></button>
   <div class="itemFoot"><div><h2>${e.name}</h2></div></div></article>`).join('')
   update()
 }
 function update(){
   const selected=envelopes.selected
   bar.hidden=!selected
   if(selected){
     bar.querySelector('img').src=selected.src
     bar.querySelector('strong').textContent=selected.label
   }
   grid.querySelectorAll('article').forEach(a=>{
     const active=a.dataset.id===selected?.id
     a.classList.toggle("selected",active)
     a.querySelector(".zoomArt").setAttribute("aria-current",String(active))
   })
 }
 function preview(item){
   current=item
   const toggle=$("#curtainView")
   toggle.hidden=!item.openSrc
   toggle.textContent="Open curtains"
   let opened=false
   toggle.onclick=()=>{
     opened=!opened
     $(".artView img").src=opened?item.openSrc:item.src
     $(".artView img").alt=item.name+(opened?", open":"")
     toggle.textContent=opened?"Close curtains":"Open curtains"
   }
   $('.artView img').src=item.src
   $('.artView img').alt=item.name
   $('#artName').textContent=item.label
   $('#pickArt').textContent=backToBuilder?'Select & return to builder':item===envelopes.selected?'Selected ✓':'Select envelope'
   $('#prevArt').hidden=$('#nextArt').hidden=list.length<2
   if(!box.open)box.showModal()
 }
 function move(n){preview(list[(list.indexOf(current)+n+list.length)%list.length])}
 $('#prevArt').onclick=()=>move(-1)
 $('#nextArt').onclick=()=>move(1)
 box.onkeydown=e=>{if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1)}
 $('.closeArt').onclick=()=>box.close()
 $('#pickArt').onclick=()=>{envelopes.select(current.id);box.close();if(backToBuilder)location.replace(builderUrl)}
 grid.onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   const item=envelopes.lookup(b.closest('article').dataset.id)
   preview(item)
 }
 $('#remove').onclick=()=>envelopes.select('')
 $('#find').oninput=render
 $('#reset').onclick=()=>{tradition='All designs';tone='All colours';$('#find').value='';render()}
 window.addEventListener('envelopechange',update)
 render()
})()

;(()=>{
 const tiles=[...document.querySelectorAll('.filmTile')]
 const viewer=document.querySelector('#filmViewer'), player=viewer.querySelector('video')
 const toggle=document.querySelector('#toggleFilms')
 const visible=new Set()
 let paused=matchMedia('(prefers-reduced-motion: reduce)').matches||!!navigator.connection?.saveData
 function sync(){
   toggle.textContent=paused?'Play previews':'Pause previews'
   for(const tile of tiles){
     const clip=tile.querySelector('video')
     if(paused||document.hidden||viewer.open||!visible.has(tile))clip.pause()
     else if(clip.paused)clip.play().catch(()=>{})
   }
 }
 const observer=new IntersectionObserver(entries=>{
   for(const e of entries){
     if(e.intersectionRatio>=.35)visible.add(e.target)
     else visible.delete(e.target)
   }
   sync()
 },{threshold:[0,.35]})
 for(const tile of tiles){
   observer.observe(tile)
   tile.onclick=()=>{
     const clip=tile.querySelector('video')
     player.src=clip.src
     player.poster=clip.poster
     player.muted=true
     viewer.setAttribute('aria-label',tile.getAttribute('aria-label'))
     viewer.showModal()
     sync()
     player.play().catch(()=>{})
   }
 }
 viewer.querySelector('button').onclick=()=>viewer.close()
 viewer.addEventListener('close',()=>{player.pause();player.removeAttribute('src');player.load();sync()})
 toggle.onclick=()=>{paused=!paused;sync()}
 document.addEventListener('visibilitychange',sync)
 sync()
})()
