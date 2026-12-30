const envelopes=(()=>{
 const items=[
 ['02','Pearl Clasp','Ivory'],
 ['03','Secret Garden Butterfly','Green'],
 ['04','Heirloom Locket','Burgundy'],
 ['05','Kerala Watercolour','Green'],
 ['06','Champagne Veil','Ivory'],
 ['09','Mother of Pearl','Ivory'],
 ['10','Pressed Wildflowers','Ivory'],
 ['16','Kerala Heritage Garden','Green'],
 ['18','Olive Songbird','Green'],
 ['19','Velvet Orchid','Burgundy'],
 ['20','Oxblood Tassel','Ivory'],
 ['21','Blue Porcelain','Blue'],
 ['22','Blush Lotus','Blush'],
 ['23','Swan Feather','Ivory'],
 ['24','Midnight Peacock','Blue'],
 ['25','Midnight Garden','Blue'],
 ['26','Champagne Filigree','Ivory'],
 ['27','Plum Velvet','Purple'],
 ['28','Forest Leaf','Green'],
 ['31','Sculpted Botanicals','Burgundy'],
 ['32','Burgundy Roses','Ivory'],
 ['33','Ivory Lace','Ivory'],
 ['34','Powder Blue Pearl','Blue'],
 ['35','Ruby Lace','Burgundy'],
 ['36','Crimson Orchid','Burgundy'],
 ['37','Blue Feather','Blue'],
 ['38','Pearl Bow','Ivory'],
 ['39','Indigo Moon','Blue'],
 ['41','Royal Velvet','Purple'],
 ['42','Botanical Sage','Green'],
 ['43','Lily Petal','Burgundy'],
 ['44','Garnet Jewel','Burgundy'],
 ['45','Burgundy Feather','Burgundy'],
 ['46','Blush Orchid','Blush'],
 ['47','Rose Organza','Blush'],
 ['50','Embossed Poppy','Ivory'],
 ['51','Golden Peonies','Blush'],
 ['52','Poppy Vellum','Ivory'],
 ['53','Taupe Filigree','Ivory'],
 ['54','Pearl Rococo','Ivory'],
 ['55','Ivory Gold','Ivory'],
 ['56','Mughal Arch','Ivory'],
 ['57','Celestial Pearl','Ivory'],
 ['58','Pearl Palace','Ivory'],
 ['59','Peacock Bronze','Teal'],
 ['60','Embroidered Teal','Teal']
 ].map(([id,name,tone])=>({id,name,tone,label:'#'+id+' · '+name,src:'/envelopes/art/'+id+'.webp'}))
 const key='churul-envelope'
 let selected
 const lookup=id=>items.find(e=>e.id===id)
 function select(id){
   selected=lookup(id)
   try{if(selected)localStorage.setItem(key,id);else localStorage.removeItem(key)}catch{}
   refresh()
 }
 function refresh(){
   document.querySelectorAll('.envLink').forEach(a=>{
     if(!a.dataset.original)a.dataset.original=a.textContent
     a.textContent=selected?'Envelope '+selected.label+' · Change ↗':a.dataset.original
   })
   window.dispatchEvent(new Event('envelopechange'))
 }
 function sync(){try{selected=lookup(localStorage.getItem(key))}catch{}refresh()}
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null)sync()})
 window.addEventListener('pageshow',sync)
 sync()
 return {items,select,lookup,get selected(){return selected}}
})()
