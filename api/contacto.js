import { createHash } from 'node:crypto'

const limits = new Map()
const types = ['Boda','Ceremonia','Evento privado','Evento corporativo','Recital / concierto','Producción audiovisual','Otro']
const address = /^[a-z0-9._%+~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i
const escape = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
function limited(ip) {
  const now = Date.now()
  if (limits.size > 3000) for (const [key, v] of limits) if (v.until <= now) limits.delete(key)
  let entry = limits.get(ip)
  if (!entry || entry.until <= now) {
    if (limits.size >= 5000 && !entry) return true
    entry = { count: 0, until: now + 600000 }
    limits.set(ip, entry)
  }
  return ++entry.count > 5
}
async function readData(req) {
  if (req.body !== undefined) return typeof req.body === 'string' ? JSON.parse(req.body) : req.body
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > 16384) throw Error('size')
    chunks.push(chunk)
  }
  return JSON.parse(Buffer.concat(chunks).toString())
}
function layout(title, body) {
  return '<div style="background:#fbf9f4;padding:28px;color:#302921;font:16px/1.6 Georgia,serif;max-width:620px;margin:auto;border-top:3px solid #c6a43d"><div style="color:#856519;letter-spacing:3px;font-size:13px">TONY ALVARADO</div><h2>' + title + '</h2>' + body + '</div>'
}
async function send(key, id, message) {
  const response = await fetch('https://api.resend.com/emails', {
    method:'POST', signal:AbortSignal.timeout(8000),
    headers:{Authorization:'Bearer ' + key, 'Content-Type':'application/json','Idempotency-Key':id},
    body:JSON.stringify(message)
  })
  if (!response.ok) {
    console.warn('Resend HTTP', response.status)
    return false
  }
  return Boolean((await response.json()).id)
}

export async function contact(req, res, env) {
  const reply = (status, message) => {
    res.writeHead(status, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'})
    res.end(JSON.stringify({ok:status===200,message}))
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow','POST')
    return reply(405,'Método no permitido.')
  }
  if (req.headers['sec-fetch-site']==='cross-site') return reply(403,'Origen no permitido.')
  if (req.headers['content-type']?.split(';')[0].trim() !== 'application/json') return reply(415,'Formato no válido.')
  if (+req.headers['content-length'] > 16384) return reply(413,'Reduce el tamaño de tu mensaje.')
  let data
  try { data = await readData(req) } catch { return reply(400,'Mensaje no válido.') }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return reply(400,'Mensaje no válido.')
  if (data.empresa_web) return reply(400,'No se pudo procesar el formulario.')
  const values = {}
  for (const [key,max] of Object.entries({nombre:100,email:254,tipo:60,telefono:32,ciudad:120,fecha:10,detalle:2500})) {
    const value = data[key] ?? ''
    if (typeof value !== 'string' || value.length>max || (key!=='detalle' && /[\r\n]/.test(value))) return reply(400,'Revisa los campos de la consulta.')
    values[key] = value.trim()
  }
  const {nombre,email,tipo,telefono,ciudad,fecha,detalle} = values
  if (nombre.length<2 || !address.test(email) || !types.includes(tipo) || (telefono && !/^[+0-9(). -]{5,32}$/.test(telefono))) return reply(400,'Revisa tu nombre, correo, teléfono y tipo de presentación.')
  if (fecha && (!/^\d{4}-\d\d-\d\d$/.test(fecha) || !Number.isFinite(Date.parse(fecha)) || new Date(fecha).toISOString().slice(0,10)!==fecha)) return reply(400,'Revisa la fecha estimada.')
  const key = env.RESEND_API_KEY?.trim()
  const sender = env.RESEND_FROM?.trim()
  const target = env.CONTACT_TO?.trim() || 'arpatony@gmail.com'
  if (!key || !address.test(sender || '') || !address.test(target)) return reply(503,'El correo aún no está disponible. Puedes enviar tu consulta por WhatsApp.')
  const ip = env.VERCEL ? String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || '').split(',')[0] : req.socket?.remoteAddress
  if (limited(ip || 'local')) return reply(429,'Espera unos minutos antes de intentarlo otra vez.')
  const when = fecha ? fecha.split('-').reverse().join('/') : 'Por coordinar'
  const fields = [['Nombre',nombre],['Correo',email],['Teléfono',telefono],['Ciudad y país',ciudad],['Presentación',tipo],['Fecha estimada',when],['Detalles',detalle]].filter(([,v])=>v)
  const from = 'Tony Alvarado <' + sender + '>'
  const hash = createHash('sha256').update(JSON.stringify([from,target,values,Math.floor(Date.now()/600000)])).digest('hex')
  const notification = {
    from, to:[target], reply_to:email, subject:'Consulta de contratación · ' + tipo + ' · ' + when,
    text:fields.map(([k,v])=>k+': '+v).join('\n'),
    html:layout('Nueva consulta de contratación',fields.map(([k,v])=>'<p style="border-bottom:1px solid #e6dfd2;padding-bottom:10px"><b>'+k+'</b><br>'+escape(v).replaceAll('\n','<br>')+'</p>').join(''))
  }
  try {
    if (!await send(key,'consulta-'+hash,notification)) return reply(502,'No se pudo enviar el correo. Inténtalo de nuevo o usa WhatsApp.')
  } catch {
    return reply(504,'No pudimos confirmar el envío. Puedes volver a intentarlo o usar WhatsApp.')
  }
  if (env.RESEND_CONFIRMATION === 'true' && !sender.toLowerCase().endsWith('@resend.dev') && email.toLowerCase()!==target.toLowerCase()) {
    const text = 'Gracias por escribirme. Recibí tu consulta y te responderé en cuanto pueda. Esta confirmación no reserva una fecha.'
    try {
      const ok = await send(key,'confirmacion-'+hash,{from,to:[email],reply_to:target,subject:'Tony Alvarado · Consulta recibida',text,html:layout('Gracias por tu interés', '<p>'+text+'</p>')})
      if (!ok) console.warn('Confirmación no aceptada')
    } catch { console.warn('Confirmación sin respuesta') }
  }
  return reply(200,'¡Gracias por escribirme! Tu consulta se ha enviado. Te responderé al correo indicado.')
}

export default function handler(req,res) { return contact(req,res,process.env) }
