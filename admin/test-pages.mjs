import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const source = readFileSync('control-dist/_worker.js')
const {default: app} = await import('data:text/javascript;base64,'+source.toString('base64'))
const env = {ADMIN_EMAIL:'test@example.org',ADMIN_PASSWORD:'a'.repeat(64),
  DB:{prepare:()=>({all:async()=>({results:[]})})}}
const origin='https://admin.carlosolivencia.com'
const authorization='Basic '+btoa(env.ADMIN_EMAIL+':'+env.ADMIN_PASSWORD)
const get=(path,headers={},base=origin,config=env)=>app.fetch(new Request(base+path,{headers}),config)
for(const path of ['/','/public/admin.js','/public/admin.css','/admin-api/registry']){
  assert.equal((await get(path)).status,401)
  assert.equal((await get(path,{authorization:authorization.slice(0,-2)+'xx'})).status,401)
  assert.equal((await get(path,{authorization},'https://example.pages.dev')).status,401)
  assert.equal((await get(path,{authorization},origin,{})).status,401)
  assert.equal((await get(path,{authorization})).status,200)
}
for(const [from,status] of [[origin,400],['https://carlosolivencia.com',405]]){
  const result=await app.fetch(new Request(origin+'/admin-api/update',{method:'POST',
    headers:{authorization,origin:from,'Content-Type':'application/json'},body:'{}'}),env)
  assert.equal(result.status,status)
}
console.log('22 checks passed')
