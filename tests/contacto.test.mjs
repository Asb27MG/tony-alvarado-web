import test from 'node:test'
import assert from 'node:assert/strict'
import mailer from 'nodemailer'
import {contact} from '../api/contacto.js'
const env={GMAIL_USER:'web@example.org',GMAIL_APP_PASSWORD:'abcd efgh ijkl mnop'}
const form={nombre:'Ejemplo',tipo:'Boda',email:'cliente@example.org',detalle:'<b>Hola</b>'}
async function post(data=form,config=env,ip='local'){
  const res={writeHead(code){this.code=code},end(body){this.result=JSON.parse(body)}}
  await contact({headers:{'content-type':'application/json'},method:'POST',socket:{remoteAddress:ip},body:data},res,config)
  return res.code
}
test('Sin configuración, correo inválido y trampa de spam',async()=>{
 assert.equal(await post(form,{}),503)
 assert.equal(await post({...form,email:'foo@example.org\nbcc:x@example.org'}),400)
 assert.equal(await post({...form,empresa_web:'bot'}),400)
})
test('Correo fijo, respuesta al visitante y un solo mensaje por reintento',async t=>{
 const calls=[]
 t.mock.method(mailer,'createTransport',options=>({sendMail:async msg=>{
   calls.push({options,msg})
   return {accepted:msg.to}
 }}))
 for(let i=0;i<2;i++)assert.equal(await post({...form,to:'otro@example.org'}),200)
 assert.equal(calls.length,1)
 const {msg,options}=calls[0]
 assert.equal(options.host,'smtp.gmail.com')
 assert.equal(options.secure,true)
 assert.equal(options.auth.pass,'abcdefghijklmnop')
 assert.deepEqual(msg.to,['arpatony@gmail.com'])
 assert.equal(msg.replyTo,form.email)
 assert.match(msg.html,/&lt;b&gt;/)
})
test('Rechazo SMTP, reintentos y límite',async t=>{
 t.mock.method(mailer,'createTransport',()=>({sendMail:async()=>({accepted:[]})}))
 for(let i=0;i<5;i++)assert.equal(await post({...form,nombre:'Rechazo'},env,'limit'),502)
 assert.equal(await post({...form,nombre:'Rechazo'},env,'limit'),429)
})
test('Solo el destinatario de prueba en local, nunca en Vercel',async t=>{
 const sent=[]
 t.mock.method(mailer,'createTransport',()=>({sendMail:async msg=>{
   sent.push(msg.to)
   return {accepted:msg.to}
 }}))
 const local={...env,CONTACT_TEST_TO:'segundo@example.org'}
 const data={...form,nombre:'Prueba local',to:'ignorado@example.org'}
 assert.equal(await post(data,local,'a'),200)
 assert.equal(await post(data,{...local,CONTACT_TEST_TO:''},'b'),503)
 assert.equal(await post(data,{...local,CONTACT_TEST_TO:'invalido'},'c'),503)
 assert.equal(await post(data,{...local,VERCEL:'1'},'d'),200)
 assert.deepEqual(sent,[['segundo@example.org'],['arpatony@gmail.com']])
})
