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
 ['60','Embroidered Teal','Teal'],
 ['63','Ivory Crystal Clasp','Ivory'],
 ['64','Ice Blue Chantilly Lace','Blue'],
 ['65','Ivory & Burgundy Wax','Ivory'],
 ['66','Dusty Blue Baby’s Breath','Blue'],
 ['67','Slate Blue Botanical','Blue'],
 ['68','Midnight Magnolia','Blue'],
 ['69','Blush Lotus Pond','Blush'],
 ['70','Indian Wedding Miniatures','Ivory'],
 ['71','Royal Burgundy Garden','Burgundy'],
 ['72','Terracotta Divine Blessing','Terracotta'],
 ['73','Midnight Vrindavan','Black'],
 ['74','Crimson Kalamkari','Burgundy'],
 ['75','Radha Krishna Lotus','Blush'],
 ['76','Emerald Vrindavan','Green'],
 ['77','Pastel Radha Krishna','Ivory'],
 ['78','Burgundy Bal Ganesha','Burgundy'],
 ['79','Terracotta Ganesha','Terracotta'],
 ['82','Golden Crescent & Clouds','Black'],
 ['83','Midnight Sapphire Masjid','Blue'],
 ['85','Ivory Pearl Masjid','Ivory'],
 ['86','Persian Blue Mosaic','Blue'],
 ['87','Celestial Blue Watercolour','Teal'],
 ['88','Burgundy Ottoman Masjid','Burgundy'],
 ['89','White & Gold Ganesha','Ivory'],
 ['90','Emerald Ganesha','Green'],
 ['91','Golden Lotus','Ivory'],
 ['92','Blush Marble Ganesha','Blush'],
 ['93','Pastel Lotus Radha Krishna','Green'],
 ['94','Dusty Rose Radha Krishna','Blush'],
 ['95','Sri Venkateswara','Ivory'],
 ['96','Sita Rama Kalyanam','Ivory'],
 ['97','Watercolour Krishna','Blue'],
 ['98','Embossed Floral Om','Ivory'],
 ['99','Ivory Ganesha Line Art','Ivory'],
 ['101','Watercolour Lotus Om','Ivory'],
 ['102','Blue Lace Monogram','Blue'],
 ['103','Botanical Ribbon','Ivory'],
 ['104','Burgundy Lace Crest','Burgundy']
 ].map(([id,name,tone])=>({id,name,tone,label:name,src:'/envelopes/art/'+id+'.webp'}))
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
     a.textContent=selected?'Envelope · '+selected.label+' · Change ↗':a.dataset.original
   })
   window.dispatchEvent(new Event('envelopechange'))
 }
 function sync(){try{selected=lookup(localStorage.getItem(key))}catch{}refresh()}
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null)sync()})
 window.addEventListener('pageshow',sync)
 sync()
 return {items,select,lookup,get selected(){return selected}}
})()
