// Run from repository root with Node 22+. Publish only the new output directory.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
const read = path => readFileSync(path, 'utf8')
const html = read('admin.html').replace('href="client-login.html"', 'href="https://carlosolivencia.com/client-login.html"')
const assets = {
  '/': [html, 'text/html'],
  '/public/admin.css': [read('public/admin.css'), 'text/css'],
  '/public/admin.js': [read('public/admin.js'), 'text/javascript']
}
const worker = read('admin/worker.js')
const start = worker.indexOf('async function check(')
const end = worker.indexOf(',async scheduled(')
if (start < 0 || end < start || !worker.includes('!==site||')) throw Error('Review worker before bundling')
const api = worker.slice(start,end)
  .replace('!==site||','!==adminOrigin||')
  .replace('await seed(env.DB);','') // D1 already populated
  .replace('const path=new URL(request.url).pathname;', 'const path=new URL(request.url).pathname; if(Object.hasOwn(files,path)) return asset(files[path]);')
  .replace('return json({error:"Unauthorized"},403)', 'return new Response("Restricted",{status:401,headers:{"WWW-Authenticate":\'Basic realm="Master Control"\',"Cache-Control":"no-store"}})')
const shared = worker.slice(worker.indexOf('const site='), worker.indexOf('const decode='))
const output = shared + '\nconst files=' + JSON.stringify(assets) + ';\n' +
  read('admin/pages-auth.js') + '\n' + api + '};\n'
mkdirSync('control-dist')
writeFileSync('control-dist/_worker.js',output)
writeFileSync('control-dist/index.html','Access restricted')
