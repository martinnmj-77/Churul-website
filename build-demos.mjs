import {cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, createWriteStream, readdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {execFileSync} from 'node:child_process'
import {pipeline} from 'node:stream/promises'

const revisions = {
  ivory: '9ced9bbef95bde36300940299ba1843bba12151d',
  nikah: '6a8967d2e68332f5151b84a58444f09ff1fb2e41',
  palace: 'e2d541d0c369703bc89f62ccdc5c6e4552f74222'
}
const local = process.argv[2]
const read = path => readFileSync(path,'utf8')
async function download(sha,dir){
  const repo = 'martinnmj-77/wedding-invite'
  mkdirSync(dir)
  try {
    const response = await fetch('https://codeload.github.com/'+repo+'/tar.gz/'+sha,{signal:AbortSignal.timeout(90000)})
    if(!response.ok) throw Error('Archive status '+response.status)
    await pipeline(response.body,createWriteStream(dir+'.tgz'))
    execFileSync('tar',['-xzf',dir+'.tgz','--strip-components=1','-C',dir])
  } catch (err) {
    console.warn('Retrying with Git',err.message)
    rmSync(dir,{recursive:true,force:true})
    execFileSync('git',['init','-q',dir])
    execFileSync('git',['fetch','--depth=1','https://github.com/'+repo+'.git',sha],{cwd:dir})
    execFileSync('git',['checkout','--detach',sha],{cwd:dir})
  }
}

// Keep preview forms entirely in this document. Reloading clears all entries.
function installPreview(){
  const wishes=[]
  window.demoRequest=async (url,options={})=>{
    const data=JSON.parse(options.body||'{}')
    if(url==='/api/rsvp') return Response.json(data.withdraw?{withdrawn:true}:{saved:true})
    if(url==='/api/boats' && options.method==='POST'){
      const boat={...data,id:crypto.randomUUID(),createdAt:new Date().toISOString()}
      wishes.unshift(boat)
      return Response.json(boat)
    }
    const offset=12*Number(new URL(url,location.href).searchParams.get('page')||0)
    return Response.json({total:wishes.length,boats:wishes.slice(offset,offset+12)})
  }
}
function render(key,source){
  const dest='dist/demos/'+key
  cpSync(source+'/public',dest,{recursive:true})
  let html
  if(key==='nikah'){
    const details={mehndi:'',mehndiDress:'Festive colours',nikahDress:'Traditional formal',deadline:'2027-01-15',approved:false}
    html=read(source+'/app/drive/invitation.html')
      .replace('/*GUEST_INFO*/null',JSON.stringify(details))
      .replace('offline=false','offline=true')
      .replace(/(["'(\x60])\/(?=garden\/|paint\/|[\w-]+\.(?:webp|mp3|woff))/g,'$1./')
      .replaceAll('Offline preview only','Demo only')
    if(!html.includes('offline=true')) throw Error('Expected offline mode')
  }else{
    html=read(source+'/invite.html')
      .replace(/<p class="(privacy|pondPrivacy)">[^<]*<\/p>/g,'<p class="$1">Demo only. Nothing is sent or saved.</p>')
      .replace('</head>','<script>('+installPreview.toString()+')()</script></head>')
    for(const file of ['invite.js','pond.js']){
      const path=dest+'/'+file
      const js=read(path).replaceAll("fetch('/api/","window.demoRequest('/api/")
        .replaceAll('localStorage.','sessionStorage.')
        .replace('Confirm below to send your reply to the hosts.','Preview your RSVP. Nothing will be sent.')
        .replace('Your RSVP has been saved for the hosts.','Demo complete. No reply was sent.')
      writeFileSync(path,js)
    }
  }
  html=html.replace('<head>', '<head><base href="/demos/'+key+'/">').replace('</head>',`<meta http-equiv="Content-Security-Policy" content="form-action 'none'"><style>html,body{overscroll-behavior-y:contain}</style></head>`)
  html=html.replace('</head>', '<link rel="stylesheet" href="/templates/demo-content.css"></head>')
  writeFileSync(dest+'/index.html',html)
  const slug={ivory:'ivory-heirloom',nikah:'nikah-drive',palace:'palace-by-the-lake'}[key]
  const title=read('templates/'+slug+'/index.html').match(/<title>(.*?) ·/)[1]
  mkdirSync('dist/live/'+key,{recursive:true})
  writeFileSync('dist/live/'+key+'/index.html',read('templates/viewer.html')
    .replaceAll('{{key}}',key).replaceAll('{{title}}',title).replaceAll('{{slug}}',slug))
}
rmSync('dist',{force:true,recursive:true})
mkdirSync('dist/demos',{recursive:true})
for(const file of readdirSync('.')){
  if(/\.(webp|woff2?|mp4|css|js|ttf|html|svg|txt)$/.test(file)||['admin','templates','guest-demo','envelopes','create'].includes(file))
    cpSync(file,'dist/'+file,{recursive:true})
}
const scratch=mkdtempSync(tmpdir()+'/churul-')
try {
  for(const [key,sha] of Object.entries(revisions)){
    const source=(local||scratch)+'/'+key
    if(!local) await download(sha,source)
    render(key,source)
    console.log('Built demo',key)
  }
} finally {rmSync(scratch,{force:true,recursive:true})}

// Only the rendered viewers and the active opening belong in the public output.
for(const file of ['templates/viewer.html','demos/ivory/envelope.mp4','demos/ivory/envelope.webm']){
  rmSync('dist/'+file,{force:true})
}
function guardPages(dir){
  for(const entry of readdirSync(dir,{withFileTypes:true})){
    const path=dir+'/'+entry.name
    if(entry.isDirectory())guardPages(path)
    else if(entry.name.endsWith('.html')){
      const tags='<link rel="stylesheet" href="/media-guard.css"><script defer src="/media-guard.js"></script>'
      const html=read(path)
      if(!/<title>/i.test(html))throw Error('Missing title in '+path)
      writeFileSync(path,html.replace(/<title>/i,tags+'<title>'))
    }
  }
}
guardPages('dist')
