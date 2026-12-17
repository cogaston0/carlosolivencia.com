const adminOrigin = 'https://admin.carlosolivencia.com'
function asset([body,type]) {
  return new Response(body,{headers:{
    'Content-Type':type+'; charset=utf-8',
    'Cache-Control':'private, no-store',
    'Content-Security-Policy':"default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
    'X-Content-Type-Options':'nosniff',
    'Referrer-Policy':'no-referrer'
  }})
}
async function identity(request,env) {
  if (new URL(request.url).origin !== adminOrigin ||
      !env.ADMIN_EMAIL || !/^[a-f0-9]{64}$/.test(env.ADMIN_PASSWORD || '')) return null
  const header = request.headers.get('Authorization') || ''
  if (!header.startsWith('Basic ')) return null
  const expected = 'Basic '+btoa(env.ADMIN_EMAIL+':'+env.ADMIN_PASSWORD)
  if (header.length !== expected.length) return null
  let difference = 0
  for(let i=0;i<header.length;i++) difference |= header.charCodeAt(i)^expected.charCodeAt(i)
  return difference === 0 ? env.ADMIN_EMAIL : null
}
