import test from 'node:test'
import assert from 'node:assert/strict'
import { contact } from '../api/contacto.js'
const env = {RESEND_API_KEY:'test',RESEND_FROM:'onboarding@resend.dev', CONTACT_TO:'owner@example.org'}
const form = {nombre:'Persona',email:'visitante@example.org',tipo:'Boda',detalle:'<b>Hola</b>',fecha:'2027-02-12'}
let ip = 0
async function request(body=form, config=env, address=String(++ip)) {
  const res = {writeHead(code){this.code=code},end(data){this.result=JSON.parse(data)}}
  await contact({body,method:'POST',headers:{'content-type':'application/json'},socket:{remoteAddress:address}},res,config)
  return res.code
}
test('validación, configuración y campo trampa', async t=>{
  t.mock.method(globalThis,'fetch',()=>{throw Error('unexpected')})
  assert.equal(await request(form,{}),503)
  for (const change of [{email:'a@a.es\nb@b.com'},{tipo:'Otro? '},{empresa_web:'bot'},{fecha:'2027-02-30'},{detalle:'a'.repeat(2501)}]) assert.equal(await request({...form,...change}),400)
  assert.equal(fetch.mock.calls.length,0)
})
test('destino fijo, respuesta directa, escape y reintento sin duplicados',async t=>{
  const calls=[]
  t.mock.method(globalThis,'fetch',async (url,options)=>{
    calls.push(options)
    return Response.json({id:'test'})
  })
  for(let i=0;i<2;i++) assert.equal(await request({...form,to:'fake@example.org'},{...env,RESEND_CONFIRMATION:'true'}),200)
  assert.equal(calls.length,2)
  const mail=JSON.parse(calls[0].body)
  assert.deepEqual(mail.to,[env.CONTACT_TO])
  assert.equal(mail.reply_to,form.email)
  assert.match(mail.html,/&lt;b&gt;/)
  assert.equal(calls[0].headers['Idempotency-Key'],calls[1].headers['Idempotency-Key'])
})
test('rechazo y límite local',async t=>{
  t.mock.method(globalThis,'fetch',async()=>new Response('',{status:403}))
  for(let i=0;i<5;i++) assert.equal(await request(form,env,'limit'),502)
  assert.equal(await request(form,env,'limit'),429)
})
test('confirmación opcional solo después de aceptación',async t=>{
  const messages=[]
  t.mock.method(globalThis,'fetch',async(_,options)=>{messages.push(JSON.parse(options.body));return Response.json({id:'ok'})})
  assert.equal(await request(form,{...env,RESEND_FROM:'contacto@example.org',RESEND_CONFIRMATION:'true'}),200)
  assert.equal(messages.length,2)
  assert.deepEqual(messages[1].to,[form.email])
  assert.equal(messages[1].reply_to,env.CONTACT_TO)
})
