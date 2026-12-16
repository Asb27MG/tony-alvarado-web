import { Reveal } from './Reveal'
import { SectionHeading } from './SectionHeading'

const features = [
  {
    title: 'Konpa En Symphony – Arly Larivière',
    description: 'Participación como arpista en una propuesta musical que reúne la tradición haitiana con las sonoridades sinfónicas, en importantes escenarios de Orlando y Miami.',
    sources: [
      ['Hard Rock Live – Orlando', 'https://events.extrachill.com/events/konpa-en-symphony-arly-lariviere'],
      ['Comunicado oficial del Kaseya Center', 'https://www.kaseyacenter.com/news/detail/arly-lariviere-announces-konpa-en-symphony-coming-to-kaseya-center'],
    ],
  },
  {
    title: 'Reynaldo Armas – Gira USA 2026',
    description: 'Participación como arpista en la gira estadounidense de uno de los grandes referentes de la música llanera venezolana.',
    sources: [
      ['Agencia Carabobeña de Noticias', 'https://acn.com.ve/reynaldo-armas-regresa-estados-unidos/'],
      ['Notitarde', 'https://www.notitarde.com.ve/espectaculos/106932/reynaldo-armas-regresa-a-estados-unidos-con-una-extensa-gira-de-conciertos'],
      ['Página oficial de la gira', 'https://www.reynaldoarmasusa.com/'],
    ],
  },
]

export function Press() {
  return (
    <section id="prensa" className="bg-cream px-6 py-24 lg:px-[7vw]">
      <SectionHeading eyebrow="Prensa & trayectoria internacional" title="Mi música, más allá de las fronteras"
        description="Publicaciones, colaboraciones y encuentros que reflejan mi trayectoria artística y la presencia del arpa venezolana en diferentes escenarios del mundo." />
      <div className="mx-auto max-w-6xl border-t border-line">
        {features.map(({ title, description, sources }) => (
          <Reveal key={title}>
            <article className="grid gap-6 border-b border-line py-8 lg:grid-cols-2 lg:gap-16 lg:py-12">
              <div>
                <h3 className="font-serif text-3xl font-medium text-ink sm:text-4xl">{title}</h3>
                <p className="mt-4 text-[13px] leading-7 text-muted">{description}</p>
              </div>
              <div>
                <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-[.16em] text-gold-dark">Publicaciones</h4>
                {sources.map(([source, url]) => (
                  <div key={url} className="grid grid-cols-1 justify-items-start items-center gap-3 sm:grid-cols-[1fr_auto] border-b border-line py-3 last:border-0">
                    <span className="text-xs leading-5">{source}</span>
                    <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`Leer publicación de ${source} en una nueva pestaña`}
                      className="inline-flex items-center gap-2 border border-gold px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-gold-dark transition hover:bg-gold hover:text-ink">
                      Leer publicación <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                ))}
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
