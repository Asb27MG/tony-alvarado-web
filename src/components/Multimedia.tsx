import { cover } from '../data/photos'
import { Icon } from './Icon'
import { siteData } from '../data/site'
import { Reveal } from './Reveal'
import { SectionHeading } from './SectionHeading'
import { SocialIcon } from './SocialIcon'

export function Multimedia() {
  return (
    <section id="multimedia" className="bg-warm px-6 py-24 lg:px-[7vw]">
      <SectionHeading eyebrow="Discos & audiovisual" title="Escucha mi Arte" description="Producciones como solista, colaboraciones y música para historias que también se cuentan en la pantalla." />
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 lg:grid-cols-2">
        <Reveal>
          <article className="grid h-full min-h-[360px] grid-cols-1 overflow-hidden border border-[#e4d8c4] bg-white md:grid-cols-[.65fr_1.35fr] lg:grid-cols-1 xl:grid-cols-[.62fr_1.38fr]">
            <img src={cover} alt="Arpa venezolana" className="h-64 w-full object-cover object-[68%_25%] md:h-full lg:h-64 xl:h-full" />
            <div className="flex flex-col justify-center p-7 sm:p-8">
              <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-gold-dark">Mi música</p>
              <h3 className="mt-3 font-serif text-3xl font-medium text-ink">Producciones musicales</h3>
              <p className="mt-3 text-xs leading-6 text-muted">Un recorrido por mi trabajo musical como solista, arpista, arreglista y productor, desde mis interpretaciones personales hasta las producciones que he compartido con otros artistas.</p>
              <div className="mt-4 divide-y divide-line border-y border-line">
                {siteData.productions.map(({ title, works }) => (
                  <div key={title} className="py-3">
                    <h4 className="font-serif text-xl font-medium leading-6">{title}</h4>
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-5 text-muted marker:text-gold">
                      {works.map(work => <li key={work}>{work}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <a href={siteData.music.spotify} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border border-gold bg-gold px-4 py-2.5 text-[9px] font-semibold uppercase tracking-[0.06em] text-ink transition hover:bg-transparent"><SocialIcon name="spotify" className="h-4 w-4" /> Spotify ↗</a>
                <a href="https://music.apple.com/us/search?term=Tony%20Alvarado" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border border-gold px-4 py-2.5 text-[9px] font-semibold uppercase tracking-[0.06em] text-gold-dark transition hover:bg-gold hover:text-ink"><SocialIcon name="apple" className="h-4 w-4" /> Apple Music ↗</a>
              </div>
            </div>
          </article>
        </Reveal>

        <Reveal delay={120}>
          <article className="group flex h-full min-h-[430px] flex-col overflow-hidden bg-[#17130f]">
            <a
              href="https://www.youtube.com/watch?v=1YHhIWvxJe4"
              target="_blank"
              rel="noopener noreferrer"
              className="relative flex min-h-[285px] flex-1 items-center justify-center overflow-hidden p-5"
              aria-label="Ver Clásicos en Tres Tiempos de Tony Alvarado en YouTube"
            >
              <img
                src="/assets/images/clasicos-en-tres-tiempos.jpg"
                alt=""
                aria-hidden="true"
                className="absolute inset-0 h-full w-full scale-125 object-cover opacity-30 blur-2xl transition duration-700 group-hover:scale-[1.35]"
              />
              <img
                src="/assets/images/clasicos-en-tres-tiempos.jpg"
                alt="Portada del álbum Clásicos en Tres Tiempos de Tony Alvarado"
                className="relative h-full max-h-[330px] w-full max-w-[330px] object-contain shadow-2xl transition duration-700 group-hover:scale-[1.025]"
              />
              <span className="absolute left-1/2 top-1/2 z-10 grid h-[74px] w-[74px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/70 bg-white/90 text-gold-dark shadow-xl transition group-hover:scale-105" aria-hidden="true"><Icon name="play" size={26} /></span>
            </a>
            <div className="relative z-10 bg-linear-to-t from-black to-[#17130f] px-7 pb-7 pt-5 text-white">
              <span className="block text-[9px] uppercase tracking-[0.12em] text-white/70">Video destacado · Tony Alvarado</span>
              <b className="mt-1 block font-serif text-2xl font-medium">Clásicos en Tres Tiempos</b>
              <p className="mt-2 max-w-xl text-[11px] leading-6 text-white/85">Disfruta de esta producción y descubre el sonido de mi arpa.</p>
              <a href="https://www.youtube.com/watch?v=1YHhIWvxJe4" target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex border-b border-gold pb-1 text-[9px] font-semibold uppercase tracking-[0.09em] text-white transition hover:text-gold">Ver video en YouTube ↗</a>
            </div>
          </article>
        </Reveal>
      </div>
    </section>
  )
}
