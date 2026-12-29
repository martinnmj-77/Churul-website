;(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 // Share one pair of non-interactive layers across the page and modal.
 const layers=['flow-light','flow-shade'].map(name=>{
   const el=document.createElement('div')
   el.className=name
   el.setAttribute('aria-hidden','true')
   return el
 })
 document.body.append(...layers)
 let frame=0,active=false,x=0,y=0,tx=0,ty=0,scale=1,size=1,prev=0
 let trailX=0,trailY=0
 function clear(){
   cancelAnimationFrame(frame)
   active=false
   frame=0
   layers.forEach(el=>el.classList.remove('flow-on','flow-press'))
 }
 function draw(now){
   frame=0
   const dt=Math.min(50,Math.max(1,now-prev))
   prev=now
   const follow=1-Math.exp(-dt/83)
   const ease=1-Math.exp(-dt/126)
   x+=(tx-x)*follow
   y+=(ty-y)*follow
   scale+=(size-scale)*ease
   trailX+=(tx-x-trailX)*ease
   trailY+=(ty-y-trailY)*ease
   // Deform along the direction of travel without flipping at a turn.
   const len=Math.hypot(trailX,trailY)
   const u=trailX/(len+1),v=trailY/(len+1)
   const stretch=Math.min(.56,len/175)
   const a=scale*(1+stretch*(u*u-.36*v*v))
   const d=scale*(1+stretch*(v*v-.36*u*u))
   const b=scale*stretch*1.36*u*v
   const transform='translate3d('+(x-210)+'px,'+(y-165)+'px,0) matrix('+[a,b,b,d,0,0]+') rotate(-13deg)'
   for(const el of layers)el.style.transform=transform
   if(len>.2||Math.abs(tx-x)+Math.abs(ty-y)>.2||Math.abs(scale-size)>.002)
     frame=requestAnimationFrame(draw)
 }
 function point(e){
   if(reduced.matches||!e.isPrimary)return
   const touch=e.pointerType==='touch'
   if(touch&&e.type==='pointermove')return
   const host=e.target.closest('dialog[open]')||document.body
   const compact=e.target.closest('a,button,input,textarea,select,label,summary,[role="button"]')
   size=(compact?.matches('summary') ? .8 : compact ? .58 : 1)*Math.min(1,innerWidth/540)
   tx=e.clientX
   ty=e.clientY
   if(!active||layers[0].parentNode!==host){
     if(layers[0].parentNode!==host)host.append(...layers)
     x=tx;y=ty;scale=size;trailX=trailY=0
     active=true
   }
   for(const el of layers){
     el.classList.toggle('flow-press',touch)
     el.classList.toggle('flow-on',!touch)
   }
   if(!frame){
     prev=performance.now()-16
     frame=requestAnimationFrame(draw)
   }
 }
 document.addEventListener('pointermove',point,{passive:true})
 document.addEventListener('pointerdown',point,{passive:true})
 document.addEventListener('pointerup',e=>{if(e.pointerType==='touch')clear()})
 document.documentElement.addEventListener('pointerleave',clear)
 document.addEventListener('pointercancel',clear)
 document.addEventListener('close',clear,true)
 reduced.addEventListener('change',clear)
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
