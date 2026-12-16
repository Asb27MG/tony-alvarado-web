import { cleanInput, eventTypes, fieldError, validateContact } from '../../shared/contact.js'
import { Icon } from './Icon'
import { useState, type FormEvent, type ReactNode } from 'react'
import { siteData } from '../data/site'
import { Reveal } from './Reveal'
import { SocialIcon } from './SocialIcon'

export function Contact() {
  const [status, setStatus] = useState('')

  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  const [errors, setErrors] = useState<Record<string,string>>({})
  function validateField(el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement, show: boolean) {
    const message = fieldError(el.name, el.value)
    el.setCustomValidity(message)
    if (show || errors[el.name]) setErrors(prev => ({...prev,[el.name]:message}))
  }

  function filter(el: HTMLInputElement) {
    const start = el.selectionStart
    const original = el.value
    const clean = cleanInput(el.name, original)
    if (original !== clean) {
      el.value = clean
      if (start !== null) {
        const caret = cleanInput(el.name,original.slice(0,start)).length
        el.setSelectionRange(caret,caret)
      }
    }
    validateField(el,false)
  }

  function bind(name: string) {
    return {
      name,
      'aria-invalid': Boolean(errors[name]),
      'aria-describedby': errors[name] ? 'error-' + name : undefined,
      onBlur: (e: React.FocusEvent<HTMLInputElement>) => validateField(e.currentTarget,true),
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!(e.nativeEvent as InputEvent).isComposing) filter(e.currentTarget)
      },
      onCompositionEnd: (e: React.CompositionEvent<HTMLInputElement>) => filter(e.currentTarget),
      onPaste: (e: React.ClipboardEvent<HTMLInputElement>) => {
        if (name !== 'telefono') return
        e.preventDefault()
        const input = e.currentTarget
        const digits = cleanInput(name, e.clipboardData.getData('text'))
        if (!digits) return
        if (digits.length + input.value.length - ((input.selectionEnd ?? 0) - (input.selectionStart ?? 0)) > 15) {
          const message = 'El número pegado tiene más de 15 dígitos. Revisa el código de país.'
          input.setCustomValidity(message)
          setErrors(prev => ({...prev,telefono:message}))
          return
        }
        input.setRangeText(digits,input.selectionStart ?? 0,input.selectionEnd ?? 0,'end')
        filter(input)
      },
    }
  }
  function errorFor(name: string) {
    return errors[name] && <span className="contact-error" id={'error-' + name} role="alert">{errors[name]}</span>
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    if (busy || !form.reportValidity()) return
    const data = new FormData(form)
    const result = validateContact(Object.fromEntries(data))
    if ('error' in result) {
      setFailed(true)
      setStatus(result.error)
      if (result.field) (form.elements.namedItem(result.field) as HTMLElement | null)?.focus()
      return
    }
    if ((event.nativeEvent as SubmitEvent).submitter?.getAttribute('value') === 'whatsapp') {
      const fields = ['nombre', 'email', 'telefono', 'ciudad', 'tipo', 'fecha', 'detalle']
      const labels = ['Nombre', 'Correo', 'Teléfono', 'Ciudad y país', 'Presentación', 'Fecha estimada', 'Detalles']
      const lines = fields.map((field, index) => data.get(field) ? labels[index] + ': ' + data.get(field) : '').filter(Boolean)
      const text = ['Hola, quisiera consultar una presentación con Tony Alvarado.', ...lines].join('\n')
      window.open('https://wa.me/' + siteData.contact.whatsapp + '?text=' + encodeURIComponent(text), '_blank', 'noopener,noreferrer')
      setFailed(false)
      setStatus('Confirma el envío en WhatsApp para completar la consulta.')
      return
    }
    setBusy(true)
    setFailed(false)
    setStatus('Enviando tu consulta…')
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 20000)
    try {
      const response = await fetch('/api/contacto', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(data)),
        signal: controller.signal,
      })
      const result = await response.json()
      if (!response.ok || !result.ok) {
        setFailed(true)
        setStatus(result.message || 'No se pudo enviar el correo. Inténtalo de nuevo o usa WhatsApp.')
        return
      }
      form.reset()
      setErrors({})
      setStatus(result.message)
    } catch {
      setFailed(true)
      setStatus('No pudimos confirmar el envío. Tus datos siguen aquí. Inténtalo de nuevo o usa WhatsApp.')
    } finally {
      window.clearTimeout(timeout)
      setBusy(false)
    }
  }

  return (
    <section id="contacto" className="grid grid-cols-1 gap-14 bg-white px-6 py-24 lg:grid-cols-[.8fr_1.2fr] lg:gap-24 lg:px-[8vw]">
      <Reveal className="pt-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.19em] text-gold-dark">Contrataciones</p>
        <h2 className="mt-3 font-serif text-4xl font-medium leading-tight text-ink sm:text-5xl">Hagamos Música Juntos</h2>
        <p className="mt-5 max-w-xl text-sm leading-7 text-muted">Estoy disponible para bodas, ceremonias, eventos privados y corporativos, conciertos, producciones y colaboraciones especiales. Cuéntame sobre tu idea.</p>

        <div className="mt-9 grid gap-4">
          <a href={`mailto:${siteData.contact.email}`} className="group grid grid-cols-[42px_1fr] items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#f4e9c9] text-gold-dark"><Icon name="mail" /></span>
            <p className="m-0"><b className="block font-serif text-lg font-medium text-ink">Correo</b><small className="block text-[10px] text-muted group-hover:text-gold-dark">{siteData.contact.email}</small></p>
          </a>
          <a href={`https://wa.me/${siteData.contact.whatsapp}`} target="_blank" rel="noopener noreferrer" className="group grid grid-cols-[42px_1fr] items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#f4e9c9] text-gold-dark"><Icon name="phone" /></span>
            <p className="m-0"><b className="block font-serif text-lg font-medium text-ink">WhatsApp / Teléfono</b><small className="block text-[10px] text-muted group-hover:text-gold-dark">{siteData.contact.phone}</small></p>
          </a>
          <div className="grid grid-cols-[42px_1fr] items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#f4e9c9] text-gold-dark"><Icon name="pin" /></span>
            <p className="m-0"><b className="block font-serif text-lg font-medium text-ink">Base artística</b><small className="block text-[10px] text-muted">{siteData.contact.location}</small></p>
          </div>
        </div>

        <div className="mt-10 border-t border-line pt-7">
          <p className="text-[10px] font-semibold uppercase tracking-[0.19em] text-gold-dark">Redes sociales y música</p>
          <h3 className="mt-2 font-serif text-2xl font-medium text-ink">Sígueme y escucha mi música</h3>
          <p className="mt-2 text-xs leading-6 text-muted">Encuentra mis novedades, videos y producciones en estas plataformas.</p>
          <div className="mt-5 grid grid-cols-1 gap-3 grid-cols-[repeat(auto-fit,minmax(min(100%,195px),1fr))]">
            {siteData.socials.filter((social) => social.featured).map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Abrir ${social.label} de Tony Alvarado en una nueva pestaña`}
                title={`${social.label} · ${social.handle}`}
                className="group flex min-w-0 items-center gap-3 border border-[#e5dccb] bg-warm p-3 transition-colors hover:border-gold hover:bg-[#f4ebd6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-dark"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#f2e7ca] transition-colors group-hover:bg-[#e9d4a0]">
                  <SocialIcon name={social.icon} className="h-5 w-5 object-contain" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block wrap-anywhere text-xs font-semibold text-ink">{social.label}</span>
                  <span className="mt-0.5 block wrap-anywhere text-[9px] text-muted">{social.handle}</span>
                </span>
                <span className="shrink-0 text-xs text-gold-dark" aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        </div>
      </Reveal>

      <Reveal delay={120}>
        <form action="/api/contacto" method="post" onSubmit={handleSubmit} onInvalid={e => {
          const el = e.target as HTMLInputElement
          setErrors(prev => ({...prev,[el.name]:fieldError(el.name,el.value) || el.validationMessage}))
        }} className="border border-[#e5dccb] bg-warm p-6 sm:p-10">
          <fieldset disabled={busy} className="min-w-0">
          <legend className="sr-only">Consulta de contratación</legend>
          <input type="text" name="empresa_web" hidden tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <div className="grid grid-cols-1 gap-x-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <Field label="Nombre completo"><input type="text" {...bind('nombre')} minLength={2} maxLength={100} placeholder="Tu nombre" autoComplete="name" required className="field-control" />{errorFor('nombre')}</Field>
            <Field label="Email de contacto"><input type="email" {...bind('email')} autoCapitalize="none" spellCheck={false} maxLength={254} placeholder="nombre@correo.com" autoComplete="email" required className="field-control" />{errorFor('email')}</Field>
            <Field label="Teléfono (opcional)"><input type="tel" {...bind('telefono')} autoComplete="tel" inputMode="numeric" pattern="[0-9]{7,15}" minLength={7} maxLength={15} placeholder="13050000000" className="field-control" /><span className="contact-hint">De 7 a 15 dígitos, incluido el código de país.</span>{errorFor('telefono')}</Field>
            <Field label="Ciudad y país (opcional)"><input {...bind('ciudad')} placeholder="Miami, Estados Unidos" maxLength={120} className="field-control" />{errorFor('ciudad')}</Field>
            <Field label="Tipo de presentación">
              <select name="tipo" className="field-control">
                {eventTypes.map(type => <option key={type}>{type}</option>)}
              </select>
            </Field>
            <Field label="Fecha estimada"><input type="date" name="fecha" onChange={e => validateField(e.currentTarget,false)} className="field-control" />{errorFor('fecha')}</Field>
          </div>
          <Field label="Detalles de la contratación"><textarea name="detalle" onChange={e => validateField(e.currentTarget, false)} onBlur={e => validateField(e.currentTarget, true)} aria-invalid={Boolean(errors.detalle)} aria-describedby={errors.detalle ? 'error-detalle' : undefined} maxLength={2500} rows={5} placeholder="Cuéntame sobre el evento, ciudad, horario y requerimientos..." className="field-control min-h-32 resize-y" />{errorFor('detalle')}</Field>
          <button type="submit" value="email" className="flex w-full items-center justify-center gap-3 border border-gold bg-gold px-4 py-3 font-semibold uppercase tracking-widest text-ink transition hover:bg-transparent disabled:opacity-60">
            <Icon name="mail" /> {busy ? 'Enviando…' : 'Enviar consulta por correo'}
          </button>
          <button type="submit" value="whatsapp" className="mt-3 w-full border border-gold px-4 py-3 font-semibold uppercase tracking-widest text-gold-dark transition hover:bg-white disabled:opacity-60">Enviar por WhatsApp</button>
          </fieldset>
          <p className={failed ? 'mt-4 text-red-800' : 'mt-4 text-gold-dark'} role="status" aria-live="polite">{status}</p>
          <p className="mt-3 text-muted">Usaré tus datos para responder a tu consulta. El envío no reserva una fecha.</p>
        </form>
      </Reveal>
    </section>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="mb-5 grid gap-2 text-[9px] font-semibold uppercase tracking-[0.08em] text-ink">{label}{children}</label>
}
