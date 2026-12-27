/** Un décor de l'app pour chaque film, selon son genre. Jamais d'affiche ni d'image de film. */
import type { Film, FilmGenre } from '@scroll-up/shared'

const SCENES: Readonly<Record<FilmGenre, readonly string[]>> = {
  sf: ['star-wars', 'evangelion', 'overwatch', 'jeux-cultes'], fan: ['seigneur', 'sao', 'black-clover', 'zelda', 'sailor-moon'], av: ['fortnite', 'digimon', 'one-piece', 'looney', 'hxh'],
  act: ['marvel', 'tokyo-revengers', 'chainsaw-man', 'sonic'], hor: ['tim-burton', 'dc'], thr: ['tokyo-ghoul', 'dc', 'chainsaw-man'], pol: ['conan', 'tokyo-ghoul', 'marvel'],
  com: ['simpson', 'pixar', 'haikyu', 'spy-family'], rom: ['series', 'jojo', 'sanrio'], dra: ['animation-us', 'classiques-anime', 'sonic', 'marvel'], anim: ['mario', 'cartoons', 'dreamworks', 'contes', 'disney'],
  hist: ['one-punch-man', 'saint-seiya', 'mythologie', 'snk'], bio: ['autres-manga', 'animation-us', 'cinema-culte'], mus: ['cinema-culte', 'jeux-cultes', 'spy-family'], wes: ['looney', 'dragon-ball'], gue: ['one-punch-man', 'chainsaw-man', 'saint-seiya'], fam: ['mlp', 'simpson', 'contes'],
}
const COUNTRY: Readonly<Record<string, readonly string[]>> = { jp: ['ghibli', 'rumiko', 'sakura', 'bleach', 'city-hunter', 'genshin'], fr: ['animation-fr', 'comics-autres', 'series', 'bd-franco', 'spy-family'] }

export function filmScene(film: Film): string {
  const dark = film.genres.some((genre) => genre === 'hor' || genre === 'thr' || genre === 'sf')
  const list = (!dark && film.country && COUNTRY[film.country]) || SCENES[film.genres[0]!]
  return list[[...film.id].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 9973, 7) % list.length]!
}
