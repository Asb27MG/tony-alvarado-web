export const eventTypes = ['Boda','Ceremonia','Evento privado','Evento corporativo','Recital / concierto','Producción audiovisual','Otro']
const limits = {nombre:100, email:254, tipo:60, telefono:15, ciudad:120, fecha:10, detalle:2500, empresa_web:0}

export function cleanInput(name, raw) {
  const value = raw.normalize('NFC')
  switch (name) {
    case 'nombre': return value.replace(/[^\p{L}\p{M} ]/gu,'')
    case 'ciudad': return value.replace(/[^\p{L}\p{M} ,]/gu,'')
    case 'telefono': return value.replace(/\D/g,'')
    case 'email': return value.replace(/\s/g,'')
    default: return raw
  }
}

export function validEmail(value) {
  if (!value || value.length>254 || /\s/.test(value)) return false
  const parts = value.split('@')
  if (parts.length !== 2) return false
  const [local, domain] = parts
  if (local.length>64 || !/^[a-z0-9_%+~-]+(?:\.[a-z0-9_%+~-]+)*$/i.test(local)) return false
  const labels = domain.split('.')
  return labels.length>=2 && /^[a-z]{2,63}$/i.test(labels.at(-1)) &&
    labels.every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))
}

export function fieldError(name, raw) {
  if (!Object.hasOwn(limits,name) || typeof raw !== 'string' || raw.length>limits[name])
    return 'El campo no es válido o supera el límite de caracteres.'
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u.test(raw) ||
      (name!=='detalle' && /[\r\n\t\u2028\u2029]/u.test(raw))) return 'Elimina los caracteres de control.'
  const value=raw.normalize('NFC').trim()
  switch (name) {
    case 'nombre':
      if (!/^\p{L}[\p{L}\p{M} ]*$/u.test(value) || (value.match(/\p{L}/gu)||[]).length<2)
        return 'Escribe tu nombre con letras y espacios, al menos dos letras.'
      break
    case 'ciudad':
      if (raw && !/^\p{L}[\p{L}\p{M} ]*(?:, *\p{L}[\p{L}\p{M} ]*)?$/u.test(value))
        return 'Usa letras y espacios, con una coma opcional entre ciudad y país.'
      break
    case 'telefono':
      if (raw && !/^[0-9]{7,15}$/.test(raw)) return 'Ingresa entre 7 y 15 dígitos, sin signos ni espacios.'
      break
    case 'email':
      if (!validEmail(raw)) return 'Escribe un correo completo, por ejemplo nombre@correo.com.'
      break
    case 'tipo':
      if (!eventTypes.includes(raw)) return 'Selecciona un tipo de presentación de la lista.'
      break
    case 'fecha':
      if (raw && (!/^\d{4}-\d\d-\d\d$/.test(raw) || raw.startsWith('0000') || !Number.isFinite(Date.parse(raw)) || new Date(raw).toISOString().slice(0,10)!==raw)) return 'Revisa la fecha estimada.'
      break
    case 'detalle':
      if (/[<>]/.test(raw)) return 'Escribe los detalles en texto simple, sin los signos < o >.'
      break
  }
  return ''
}

export function validateContact(data) {
  if (!data || typeof data!=='object' || Array.isArray(data) || Object.keys(data).some(k=>!Object.hasOwn(limits,k)))
    return {error:'El formulario contiene campos no válidos.'}
  const values={}
  for (const key of Object.keys(limits)) {
    const raw=Object.hasOwn(data,key) ? data[key] : ''
    const error=fieldError(key,raw)
    if (error) return {error,field:key}
    if (key!=='empresa_web') values[key]=raw.normalize('NFC').trim()
  }
  return {values}
}
