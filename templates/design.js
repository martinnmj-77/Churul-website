const introPicker=(()=>{
 const options=[...document.querySelectorAll('.variants input')],names=options.map(o=>o.value)
 const design=Number(document.body.dataset.design),screen=$('.filmScreen'),video=screen.querySelector('video'),sceneEl=screen.querySelector('.scene'),hint=$('.playHint')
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
 function pause(){video.pause()}
 function finish(){ended=true;pause();control('Replay opening')}
 function loadOpening(play){
   const art=current.dataset.art
   current.checked=true;ended=false
   sceneEl.classList.remove('revealNames')
   screen.querySelector('img').src=video.poster='intro-'+art+'.webp'
   video.src=art+'.mp4'
   control('Play opening')
   if(play)start()
 }
 video.onplaying=()=>control('Pause opening',true)
 video.onpause=()=>{if(!ended)control('Resume opening')}
 video.onended=finish
 video.onloadedmetadata=()=>{ended=false}
 video.ontimeupdate=()=>{
   const art=current.dataset.art
   sceneEl.classList.toggle('revealNames',art!=='nikah'&&video.currentTime>(art==='ivory'?6.25:4.65))
   if(art==='nikah'&&video.currentTime>=(design===1?5.5:3.1)&&!ended)finish()
 }
 screen.onclick=()=>video.paused?start():pause()
 $('#replay').onclick=()=>{ended=true;start()}
 function choose(name,play=false){
   current=options.find(x=>x.value===name)||current
   try{localStorage.setItem(key,current.value)}catch{}
   loadOpening(play)
 }
 options.forEach(o=>o.onchange=()=>{
   if(screen.getBoundingClientRect().top<70)screen.scrollIntoView({block:'center'})
   choose(o.value,true)
 })
 document.addEventListener('click',e=>{if(e.target.closest('.personal,.login,.demoLink,.live'))pause()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 loadOpening(!matchMedia('(prefers-reduced-motion: reduce)').matches)
 return {names,choose,pause,forDesign:()=>current.value}
})()
