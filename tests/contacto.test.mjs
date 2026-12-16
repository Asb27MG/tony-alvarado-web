import test from 'node:test'
import assert from 'node:assert/strict'
import mailer from 'nodemailer'
import {contact} from '../api/contacto.js'
const env={GMAIL_USER:'web@example.org',GMAIL_APP_PASSWORD:'abcd efgh ijkl mnop'}
const form={nombre:'Ejemplo',tipo:'Boda',email:'cliente@example.org',detalle:'Hola & saludos'}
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
 for(let i=0;i<2;i++)assert.equal(await post(form),200)
 assert.equal(calls.length,1)
 const {msg,options}=calls[0]
 assert.equal(options.host,'smtp.gmail.com')
 assert.equal(options.secure,true)
 assert.equal(options.auth.pass,'abcdefghijklmnop')
 assert.deepEqual(msg.to,['arpatony@gmail.com'])
 assert.equal(msg.replyTo,form.email)
 assert.match(msg.html,/&amp;/)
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
 const data={...form,nombre:'Prueba local'}
 assert.equal(await post(data,local,'a'),200)
 assert.equal(await post(data,{...local,CONTACT_TEST_TO:''},'b'),503)
 assert.equal(await post(data,{...local,CONTACT_TEST_TO:'invalido'},'c'),503)
 assert.equal(await post(data,{...local,VERCEL:'1'},'d'),200)
 assert.deepEqual(sent,[['segundo@example.org'],['arpatony@gmail.com']])
})
test('La API rechaza datos alterados antes de abrir SMTP',async t=>{
 const mail=t.mock.method(mailer,'createTransport',()=>{ throw Error('No debe enviar') })
 for(const change of [{nombre:'Ana9'},{nombre:'  '},{ciudad:'Miami 1'},{telefono:'cscscs'},{telefono:'123456'},{telefono:'1234567890123456'},{telefono:1234567},{telefono:'12 345678'},{email:'abc@correo'},{email:'a..b@correo.com'},{email:'a@-correo.com'},{detalle:'<b>Mensaje</b>'},{detalle:'a'.repeat(2501)},{to:'otro@example.org'},{tipo:'No válido'},{fecha:'2026-02-29'},{ciudad:null}]) {
   assert.equal(await post({...form,...change}),400)
 }
 assert.equal(mail.mock.calls.length,0)
})
test('Admite nombres con tildes y ñ, ciudad y números internacionales',async t=>{
 t.mock.method(mailer,'createTransport',()=>({sendMail:async msg=>({accepted:msg.to})}))
 assert.equal(await post({...form,nombre:'María Núñez',ciudad:'San José, Costa Rica',telefono:'0013051234567',email:'cliente+1@example.org',detalle:'80 asistentes a las 18:30.'},env,'valid'),200)
})
