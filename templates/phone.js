// Use one phone viewport even when the outer frame is small.
;(()=>{
  const glass=document.querySelector('.phoneGlass')
  const frame=glass.querySelector('iframe')
  const fit=width=>{
    if(width)glass.style.setProperty('--phone-scale',width/frame.offsetWidth)
  }
  fit(glass.getBoundingClientRect().width)
  new ResizeObserver(([entry])=>fit(entry.contentRect.width)).observe(glass)
  document.querySelector('.viewerBar button')?.addEventListener('click',()=>{
    frame.src=frame.src
  })
})()
