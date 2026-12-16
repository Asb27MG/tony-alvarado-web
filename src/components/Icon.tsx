const paths = {
  tradicion: 'M9 17V5l12-3v12M9 9l12-3M9 17a3.5 2.7 0 1 1-7 0 3.5 2.7 0 1 1 7 0M21 14a3.5 2.7 0 1 1-7 0 3.5 2.7 0 1 1 7 0',
  eventos: 'M12 21S2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-10 13-10 13Z',
  produccion: 'M3 10v4m4-8v12m5-16v20m5-16v12m4-8v4',
  mail: 'M2 5h20v14H2zM2 5l10 8L22 5',
  phone: 'M4 3h4l2 5-3 2q2 5 7 7l2-3 5 2v4q0 2-3 2C10 21 3 14 2 6q0-3 2-3Z',
  pin: 'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  award: 'M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM7 14l-2 8 7-4 7 4-2-8',
  play: 'M6 3l14 9-14 9z',
  pause: 'M8 4v16m8-16v16',
}

export function Icon({ name, size = 19 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg aria-hidden="true" className="inline-block align-middle text-gold-dark" width={size} height={size}
      viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  )
}
