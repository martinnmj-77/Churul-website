// Keep opening film preferences for the order form.
const introPicker=(()=>{
 const names=['Ivory Lace','Navy Wax Seal','Rose Drive']
 const key='churul-intro'
 let choice
 try{choice=localStorage.getItem(key)}catch{}
 return {
   names,
   forDesign(i){return names.includes(choice)?choice:names[[0,2,1,2][i]??0]},
   choose(name){
     if(!names.includes(name))return
     choice=name
     try{localStorage.setItem(key,name)}catch{}
   },
   pause(){}
 }
})()
