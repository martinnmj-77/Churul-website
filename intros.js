const introPicker=(()=>{
 const styles=[
  ['ivory','Ivory Lace','Pearls and silk curtains'],
  ['palace','Navy Wax Seal','A gold monogram on folded ivory'],
  ['nikah','Rose Drive','Windshield wipers sweep petals away']
 ]
 const root=document.querySelector('#intros'),choices=root.querySelector('.choicesIntro')
 const film=root.querySelector('.introFilm'),label=film.querySelector('span'),poster=film.querySelector('img')
 const key='churul-intro'
 let video=null,current=-1,done=false,explicit=false
 const buttons=styles.map(([file,name,copy],i)=>{
   const button=document.createElement('button')
   button.type='button';button.className='optionIntro'
   button.innerHTML='<img loading="lazy" alt="" src="intro-'+file+'.webp"><div><b>'+name+'</b><span>'+copy+'</span></div>'
   button.onclick=()=>select(i,true)
   choices.append(button)
   return button
 })
 const cta=document.createElement('a')
 cta.href='https://wa.me/919074805151';cta.className='gold introOrder';cta.dataset.order=''
 cta.textContent='Order with this intro';choices.append(cta)
 function status(text,playing=false){
   label.textContent=text
   film.classList.toggle('playing',playing)
   film.setAttribute('aria-label',text+' · '+styles[current][1])
 }
 function select(i,play){
   if(video){video.pause();video.remove();video=null}
   current=i;done=false
   const [file,name]=styles[i]
   poster.src='intro-'+file+'.webp'
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
   cta.href='https://wa.me/919074805151?text='+encodeURIComponent('Hello Churul, I would like the '+name+' opening for my wedding invitation.')
   status('Play intro')
   if(play){explicit=true;
     try{localStorage.setItem(key,name)}catch{}
     if(film.getBoundingClientRect().bottom<100)film.scrollIntoView({block:'center'})
     toggle()
   }
 }
 function toggle(){
   if(!video){
     const v=document.createElement('video')
     video=v;v.muted=true;v.playsInline=true;v.poster=poster.src
     v.src=styles[current][0]+'.mp4'
     const finish=()=>{if(v!==video)return;done=true;v.pause();status('↻  Replay')}
     v.onended=finish
     v.ontimeupdate=()=>{if(current===2&&v.currentTime>=5.6)finish()}
     v.onplaying=()=>{if(v===video)status('Pause intro',true)}
     v.onpause=()=>{if(v===video&&!done)status('Resume')}
     film.insertBefore(v,label)
   }
   if(!video.paused){video.pause();return}
   if(done){done=false;video.currentTime=0}
   const v=video
   v.play().catch(()=>{if(video===v)status('Play intro')})
 }
 film.onclick=toggle
 new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)video?.pause()}).observe(film)
 let initial=0
 try{const found=styles.findIndex(s=>s[1]===localStorage.getItem(key));if(found>=0){initial=found;explicit=true}}catch{}
 select(initial,false)
 return {
   names:styles.map(s=>s[1]),
   forDesign(i){return styles[explicit?current:([0,2,1,2][i]??current)][1]},
   choose(name){explicit=true;const i=styles.findIndex(s=>s[1]===name);if(i>=0&&i!==current)select(i,false);try{localStorage.setItem(key,styles[current][1])}catch{}},
   pause(){video?.pause()}
 }
})()
