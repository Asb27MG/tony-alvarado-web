import { useId } from 'react'

/** El PNG original conserva la firma. El filtro desvanece solo el fondo claro al mostrarla. */
export function Logo({ className }: { className: string }) {
  const id = 'firma-' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
  return (
    <>
      <svg aria-hidden="true" width="0" height="0" className="absolute pointer-events-none">
        <defs>
          <filter id={id} colorInterpolationFilters="sRGB">
            {/* El marfil tiene los tres canales altos. El oro conserva su componente azul baja. */}
            <feColorMatrix type="matrix" values="
              1 0 0 0 0
              0 1 0 0 0
              0 0 1 0 0
              -1 -2 -4 1 5.48" result="ink" />
            <feComposite in="ink" in2="SourceGraphic" operator="in" />
          </filter>
        </defs>
      </svg>
      <img src="/assets/images/logo-tony-alvarado.png" alt="Tony Alvarado"
        className={className} style={{ filter: 'url(#' + id + ')' }} />
    </>
  )
}
