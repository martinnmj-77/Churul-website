const introPicker=(()=>{
 const options=[...document.querySelectorAll('.variants input')],names=options.map(o=>o.value)
 const frame=$('.liveFrame'),instructions=$('.touchHint'),tip=matchMedia('(pointer:fine)').matches ? instructions.textContent.replace('Tap','Click').replace('swipe up','scroll') : instructions.textContent,replay=$('#replay')
 const glass=frame.parentElement
 const screen=$('.filmScreen'),video=screen.querySelector('video'),sceneEl=screen.querySelector('.scene'),hint=$('.playHint')
 const key='churul-intro'
 let current=options.find(x=>x.checked),ended=false
 try{current=options.find(x=>x.value===localStorage.getItem(key))||current}catch{}
 function control(text,hidden=false){
  hint.textContent=text;hint.hidden=hidden;screen.setAttribute('aria-label',text)
 }
 function start(){
   if(ended){ended=false;video.currentTime=0;sceneEl.classList.remove('revealNames')}
   video.play().catch(e=>{if(e.name!=='AbortError')control('Play opening')})
 }
 function pause(){
   video.pause()
   frame.contentDocument?.querySelectorAll('audio').forEach(a=>a.pause())
 }
 function live(){
   screen.hidden=true
   video.pause()
   if(!frame.isConnected)glass.append(frame)
   glass.hidden=false
   instructions.textContent=tip
   replay.textContent='↻ Restart demo'
 }
 function focusPhone(){
   $('.device').scrollIntoView({block:'center'})
   if(screen.hidden)frame.focus({preventScroll:true})
 }
 function finish(){ended=true;live()}
 function loadOpening(play){
   const art=current.dataset.art
   current.checked=true
   if(!play)return
   if(art===frame.src.split('/').at(-2)){
     if(frame.isConnected)frame.src=frame.src
     live()
     return
   }
   frame.remove()
   glass.hidden=true
   screen.hidden=false
   instructions.textContent='Opening sample · '+current.value
   replay.textContent='Back to live demo'
   ended=false
   sceneEl.classList.remove('revealNames')
   screen.querySelector('img').src=video.poster='intro-'+art+'.webp'
   video.src=art+'.mp4'
   control('Play opening')
   start()
 }
 video.onplaying=()=>control('Pause opening',true)
 video.onpause=()=>{if(!ended)control('Resume opening')}
 video.onended=finish
 video.onloadedmetadata=()=>{ended=false}
 video.ontimeupdate=()=>{
   const art=current.dataset.art
   sceneEl.classList.toggle('revealNames',art!=='nikah'&&video.currentTime>(art==='ivory'?6.25:4.65))
   if(art==='nikah'&&video.currentTime>=3.1&&!ended)finish()
 }
 screen.onclick=()=>video.paused?start():pause()
 replay.onclick=()=>{if(frame.isConnected)frame.src=frame.src;live();focusPhone()}
 function choose(name,play=false){
   current=options.find(x=>x.value===name)||current
   try{localStorage.setItem(key,current.value)}catch{}
   loadOpening(play)
 }
 options.forEach(o=>o.onchange=()=>{
   choose(o.value,true)
   focusPhone()
 })
 document.addEventListener('click',e=>{if(e.target.closest('.personal,.login,.demoLink,.live'))pause()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 live()
 loadOpening(false)
 return {names,choose,pause,forDesign:()=>current.value}
})()
