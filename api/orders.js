// Only the public project URL and publishable key are used. Database functions enforce access.
module.exports = async function handler(req,res) {
  res.setHeader('Cache-Control','private, no-store')
  const url=process.env.SUPABASE_URL?.replace(/\/$/,'')
  const key=process.env.SUPABASE_PUBLISHABLE_KEY
  const send=(status,body)=>res.status(status).json(body)
  if(!url||!key) return req.method==='GET'?send(200,{configured:false}):send(503,{error:'unavailable'})
  if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)||!key.startsWith('sb_publishable_'))return send(503,{error:'configuration'})
  const rpc=(name,body)=>fetch(url+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(8500)})
  try {
    if(req.method==='GET'){
      const ready=await rpc('churul_ready',{})
      if(!ready.ok||await ready.json()!==true)return send(503,{error:'unavailable'})
      return send(200,{configured:true,url,key})
    }
    if(req.method!=='POST')return send(405,{error:'method'})
    if(req.headers['content-type']?.split(';')[0]!=='application/json')return send(415,{error:'invalid'})
    if(+req.headers['content-length']>12000)return send(413,{error:'invalid'})
    let input
    try { input=req.body } catch {return send(400,{error:'invalid'})}
    if(!input||!/^([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/.test(input.request_id)||!input.data||input.website)return send(400,{error:'invalid'})
    const response=await rpc('churul_submit',{request_id:input.request_id,data:input.data})
    const result=await response.json()
    if(response.ok&&result===input.request_id)return send(201,{id:result})
    if(result?.message==='limit')return send(429,{error:'limit'})
    if(['invalid','date'].includes(result?.message))return send(400,{error:result.message})
    return send(503,{error:'unavailable'})
  }catch{return send(503,{error:'unavailable'})}
}
