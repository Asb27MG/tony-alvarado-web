const files = import.meta.glob<string>('../fotos/*/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', {
  eager: true, import: 'default', query: '?url',
})
function images(folder: string) {
  return Object.keys(files).filter(key => key.startsWith(`../fotos/${folder}/`)).sort().map(key => files[key])
}

export const cover = images('portada')[0] ?? '/assets/images/Tony_Alvarado_Arpa_Estudio.webp'

export const performances = [
  {
    title: 'Konpa En Symphony – Arly Larivière',
    place: 'Hard Rock Live · Universal Orlando, Florida, Estados Unidos.',
    date: '9 de mayo de 2026.',
    photos: images('orlando'),
  },
  {
    title: 'Konpa En Symphony – Arly Larivière',
    place: 'Kaseya Center · Miami, Florida, Estados Unidos.',
    date: '25 de septiembre de 2026.',
    photos: images('miami'),
  },
  {
    title: 'Reynaldo Armas – El Cardenal Sabanero',
    place: 'Arpista de la Gira USA 2026.',
    date: 'Florida, Estados Unidos · Octubre de 2026.',
    photos: images('gira'),
  },
]
