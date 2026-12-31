// These controls discourage casual saving. Browser-delivered files remain observable.
;(()=>{
 const media='img,picture,video,audio,canvas,svg'
 const editable='input,textarea,select,[contenteditable]'
 function onArtwork(e){
   return e.composedPath().some(el=>el.matches?.(media+',#seal,#envelope,.zoomArt,.phoneGlass,.scene,.introFilm,.ft-screen,#world'))
 }
 for(const type of ['contextmenu','dragstart']){
   document.addEventListener(type,e=>{
     if(!e.target.closest?.(editable)&&onArtwork(e))e.preventDefault()
   },true)
 }
 document.addEventListener('keydown',e=>{
   if((e.ctrlKey||e.metaKey)&&!e.altKey&&e.key.toLowerCase()==='s'&&!e.target.closest?.(editable))e.preventDefault()
 },true)
 function guard(el){
   if(el.matches('img,video,audio'))el.draggable=false
   if(el.matches('video,audio'))el.controlsList?.add('nodownload')
 }
 function scan(node){
   if(node.nodeType!==1)return
   if(node.matches('img,video,audio'))guard(node)
   node.querySelectorAll('img,video,audio').forEach(guard)
 }
 scan(document.documentElement)
 new MutationObserver(records=>{
   for(const record of records)record.addedNodes.forEach(scan)
 }).observe(document.documentElement,{subtree:true,childList:true})
})()
