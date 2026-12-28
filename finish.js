;(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const targets='article,.gold,.btn,.pick,.buy button,#reply,.ft-projects button,.ft-families button,summary'
 let last=[],frame=0,x,y
 function clear(){
   cancelAnimationFrame(frame);frame=0
   last.forEach(el=>el.classList.remove('lit'));last=[]
 }
 function update(){
   frame=0
   const active=[]
   for(let el=document.elementFromPoint(x,y)?.closest(targets);el;el=el.parentElement?.closest(targets)){
     const rect=el.getBoundingClientRect()
     active.push({el,dx:x-rect.left,dy:y-rect.top})
   }
   last.forEach(el=>{if(!active.some(item=>item.el===el))el.classList.remove('lit')})
   last=active.map(({el,dx,dy})=>{
     el.style.setProperty('--glint-x',dx+'px')
     el.style.setProperty('--glint-y',dy+'px')
     el.classList.add('lit')
     return el
   })
 }
 function point(e){
   if(e.pointerType==='touch'&&e.type==='pointermove')return
   x=e.clientX;y=e.clientY
   if(!frame)frame=requestAnimationFrame(update)
 }
 document.addEventListener('pointermove',point,{passive:true})
 document.addEventListener('pointerdown',point,{passive:true})
 document.addEventListener('pointerup',e=>{if(e.pointerType==='touch')clear()})
 document.documentElement.addEventListener('pointerleave',clear)
 document.addEventListener('pointercancel',clear)
 window.addEventListener('blur',clear)
 window.addEventListener('scroll',clear,{passive:true})
 if(reduced.matches||!window.IntersectionObserver||!Element.prototype.animate)return
 const reveal=(el,delay=0,heading=false)=>{
   if(!el||reduced.matches)return
   el.animate([{opacity:0,transform:'translateY('+(heading?18:10)+'px)'},{opacity:1,transform:'translateY(0)'}],{duration:heading?740:550,delay,easing:'cubic-bezier(.19,.8,.25,1)',fill:'backwards'})
 }
 const observer=new IntersectionObserver(entries=>{
   entries.forEach(({target:el,isIntersecting})=>{
     if(!isIntersecting)return
     observer.unobserve(el)
     if(el.matches('article')){
       const i=Array.from(el.parentElement.children).indexOf(el)
       const delay=innerWidth>760?i*70:0
       reveal(el.querySelector('h3'),delay)
       el.querySelectorAll('p').forEach(p=>reveal(p,delay+75))
     }else if(el.matches('h2')){
       reveal(el,40,true)
       el.querySelector('em')?.animate([{opacity:0},{opacity:1}],{duration:560,delay:180,fill:'backwards'})
     }else reveal(el)
   })
 },{threshold:.1})
 document.querySelectorAll('main h2,main article,.wrap>small,.panel>div>small,.ft-intro small,#questions summary').forEach(el=>observer.observe(el))
 if(!location.hash||location.hash==='#top'){
   const hero=document.querySelector('.hero')
   reveal(hero.querySelector('.kicker'))
   reveal(hero.querySelector('h1'),55,true)
   reveal(hero.querySelector('em'),170,true)
   reveal(hero.querySelector('p'),225)
   reveal(hero.querySelector('.actions'),275)
   reveal(hero.querySelector('.checks'),335)
 }
})()
