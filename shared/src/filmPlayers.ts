/**
 * Les réactions entre joueurs de la passion film : deviner, voter, ou réagir
 * avec une émotion. Jamais de commentaire libre, jamais de nom affiché. Une
 * réponse reste privée tant que la personne n'a pas choisi de la montrer.
 */
import { FILM_EMOTIONS, filmLines, type FilmResult } from './film.ts'
import { normalizeTitle } from './taste/films.ts'

export type FilmReactionKind = 'guess' | 'vote' | 'emotion' | 'keep' | 'top'
export interface FilmSocial {
  kind: FilmReactionKind
  /** Ce que la réponse raconte, vu par un autre joueur. */
  intro: string
  question: string
  /** Ce qui va se passer, dit à la personne qui partage. */
  note: string
  yes?: string
  no?: string
}

const emotion = (intro: string): FilmSocial => ({ kind: 'emotion', intro, question: 'Quelle est ta réaction ?', note: 'Les autres réagissent avec une émotion.' })
const guess = (intro: string): FilmSocial => ({ kind: 'guess', intro, question: 'De quel film s’agit-il ?', note: 'Les autres devinent ton film.' })
const keep = (intro: string): FilmSocial => ({ kind: 'keep', intro, question: 'Ça te donne envie ?', yes: 'Oui, je veux voir ça', no: 'Pas trop', note: 'Les autres disent si ça leur donne envie.' })
const vote = (intro: string, question: string, yes: string, no: string, note: string): FilmSocial => ({ kind: 'vote', intro, question, yes, no, note })

/** Les activités absentes restent toujours privées (une scène revue, une photo, un épisode deviné). */
const SOCIAL: Readonly<Record<string, FilmSocial>> = {
  'film-5-mal-raconte': guess('Un joueur raconte très mal un film.'),
  'film-5-cinq-mots': guess('Un joueur fait deviner un film avec cinq mots.'),
  'film-5-la-replique-culte': guess('Un joueur répète souvent cette phrase de film.'),
  'film-5-sms-au-personnage': emotion('Un joueur écrit à un personnage.'),
  'film-5-l-avocat-du-mechant': vote('Un joueur défend un méchant.', 'Tu lui pardonnes ?', 'Oui, pardonné', 'Non, coupable', 'Les autres disent s’ils pardonnent.'),
  'film-5-avis-qui-fache': vote('Un joueur dit du mal d’un film adoré.', 'Tu es d’accord ?', 'Oui, d’accord', 'Non, pas du tout', 'Les autres disent s’ils sont d’accord.'),
  'film-5-la-scene-inoubliable': emotion('Un joueur raconte une scène inoubliable.'),
  'film-5-film-doudou': keep('Le film doudou d’un joueur.'),
  'film-5-le-film-de-ta-vie': emotion('Et si la vie d’un joueur devenait un film ?'),
  'film-5-le-bon-conseil': keep('Un joueur conseille un film.'),
  'film-5-ton-top-5': { kind: 'top', intro: 'Le top 5 d’un joueur.', question: 'Lequel mérite la première place ?', note: 'Les autres votent pour leur préféré.' },
  'film-5-le-match': vote('Un joueur a comparé deux films.', 'Tu es d’accord avec le gagnant ?', 'Oui, bien vu', 'Non, c’est l’autre', 'Les autres disent s’ils sont d’accord.'),
  'film-5-ta-soiree-cine': vote('La soirée ciné d’un joueur.', 'Tu viens ?', 'Oui, j’arrive', 'Sans moi', 'Les autres disent s’ils viennent.'),
  'film-5-une-musique-de-film': emotion('La scène imaginée en écoutant une musique.'),
  'film-15-un-petit-film': keep('Un court-métrage, en trois mots.'),
  'film-15-le-debut-d-un-film': vote('Un joueur a vu le début, et devine la fin.', 'Tu y crois ?', 'Oui, sûrement', 'Non, jamais', 'Les autres disent s’ils y croient.'),
  'film-15-trois-bandes-annonces': keep('Un joueur a choisi parmi trois bandes-annonces.'),
  'film-15-les-secrets-du-tournage': vote('Un secret de tournage.', 'Tu le savais ?', 'Oui', 'Non', 'Les autres découvrent ton secret.'),
  'film-15-change-la-fin': vote('Un joueur a changé la fin d’un film.', 'Quelle fin tu préfères ?', 'Celle-ci', 'La vraie fin', 'Les autres votent : ta fin ou la vraie.'),
  'film-15-la-scene-inventee': emotion('Une scène qui n’existe pas dans le film.'),
  'film-15-invente-la-suite': vote('Un joueur a inventé la suite d’un film.', 'Tu irais la voir ?', 'Oui, au cinéma', 'Non merci', 'Les autres disent s’ils iraient la voir.'),
  'film-15-ta-critique': vote('La critique d’un joueur.', 'Tu es d’accord ?', 'Oui, d’accord', 'Non, pas du tout', 'Les autres disent s’ils sont d’accord.'),
  'film-30-un-court-documentaire': vote('Trois choses apprises dans un documentaire.', 'Tu les savais ?', 'Oui, au moins une', 'Non, aucune', 'Les autres découvrent tes trois infos.'),
  'film-30-un-premier-episode': keep('Un joueur a commencé une série.'),
  'film-30-trois-petits-films': emotion('Trois petits films, classés par un joueur.'),
  'film-30-la-premiere-scene': vote('La première scène d’un film inventé.', 'Tu regarderais la suite ?', 'Oui', 'Non', 'Les autres disent s’ils verraient la suite.'),
  'film-30-ta-journee-en-six-dessins': emotion('La journée d’un joueur, comme une BD.'),
}
export const filmSocial = (activityId: string): FilmSocial | undefined => (Object.hasOwn(SOCIAL, activityId) ? SOCIAL[activityId] : undefined)

/* ------------------------------ Ce qui circule ------------------------------ */

export interface FilmPostOption { id: string; label: string }
export interface FilmPostDTO {
  id: string
  activityId: string
  /** Écrite par l'app, et pas par un joueur : c'est affiché. */
  fromApp: boolean
  kind: FilmReactionKind
  intro: string
  /** Absent d'une devinette : ce serait la réponse. */
  title: string | null
  lines: { label?: string; text: string }[]
  question: string
  options: FilmPostOption[]
  /** Le film de la base, pour le ranger dans « À voir ». */
  film?: string
}
export interface FilmPostResult { counts: Record<string, number>; total: number; answer?: string }
export interface FilmEcho { completionId: string; hidden: boolean; total: number; answer?: string; options: (FilmPostOption & { count: number })[] }
export const FILM_ROUND = 5

/** Les choix d'une réponse, sauf pour une devinette : ses films viennent de la base. */
export function filmOptions(activityId: string, result: FilmResult): FilmPostOption[] {
  const social = filmSocial(activityId)
  if (!social || social.kind === 'guess') return []
  if (social.kind === 'emotion') return Object.entries(FILM_EMOTIONS).map(([id, label]) => ({ id, label }))
  if (social.kind === 'top') return result.answers.flatMap((label, index) => (label ? [{ id: `film-${index + 1}`, label }] : []))
  return [{ id: 'oui', label: social.yes! }, { id: 'non', label: social.no! }]
}

/** Les noms des cases, dits par quelqu'un d'autre que l'auteur. */
const OTHER_LABELS: Readonly<Record<string, string>> = {
  'Ce que tu as aimé': 'Ses points forts', 'Ce que tu n’as pas aimé': 'Ses points faibles', 'À qui tu le conseilles': 'Pour qui', 'Quand tu la dis': 'À quel moment',
  'L’acteur ou l’actrice qui joue ton rôle': 'Dans le rôle principal', 'Je continue ou j’arrête': 'Continuer ou arrêter',
}
export const filmPostLines = (activityId: string, result: FilmResult): { label?: string; text: string }[] => filmLines(activityId, result).map(({ label, text }) => ({ ...(label ? { label: OTHER_LABELS[label] ?? label } : {}), text }))

/* ------------------------------ Avant de montrer ------------------------------ */

export const MAX_SHARED_TEXT = 700
/** Insultes, propos haineux et mots sexuels : ils restent dans le carnet, sans partir chez les autres. */
const BAD_WORDS = /\b(put(e|es|ain|ains)|pute?s?|salop(e|es|ard|ards)?|encul\w*|enfoir\w*|connard\w*|connass\w*|fdp|ntm|pd|pede|pedes|tapette\w*|gouine\w*|tarlouz\w*|negre\w*|negro\w*|bougnoul\w*|youpin\w*|chinetoque\w*|nazi\w* ?(vaincra|en force)|heil|niqu\w*|bite|bites|couille\w*|branl\w*|porno\w*|viol(er|ee|ees)|suicide toi|bitch\w*|fuck\w*|nigg\w*|fagg?ot\w*|cunt|whore|slut)\b/
const CONTACT = /(https?:|www\.|\b[\w-]+\.(com|fr|net|org|me|io|gg|be|ch|tv)\b|@\w|(?:\+?\d[\s.-]?){9,})/i

/** Pourquoi une réponse ne peut pas être montrée, ou `undefined` si tout va bien. */
export function sharingProblem(activityId: string, result: FilmResult): string | undefined {
  const social = filmSocial(activityId)
  if (!social) return 'Cette activité reste dans ton carnet.'
  const lines = filmLines(activityId, result).map(({ text }) => text), all = [result.title ?? '', ...lines].join('\n')
  if (social.kind === 'guess') {
    if (!result.title) return 'Écris le titre du film, pour que les autres puissent le deviner.'
    const title = normalizeTitle(result.title)
    if (title && ` ${normalizeTitle(lines.join(' '))} `.includes(` ${title} `)) return 'Ta réponse contient le titre du film. Enlève-le, sinon ce sera trop facile.'
  }
  if (social.kind === 'top' && result.answers.filter(Boolean).length < 2) return 'Écris au moins deux films, pour que les autres puissent voter.'
  if (all.length > MAX_SHARED_TEXT) return `Ta réponse est un peu longue pour les autres joueurs (${MAX_SHARED_TEXT} caractères au maximum).`
  if (CONTACT.test(all)) return 'Enlève le lien, l’adresse, le pseudo ou le numéro avant de montrer ta réponse.'
  if (BAD_WORDS.test(normalizeTitle(all.replaceAll('\n', ' ')))) return 'Il y a un mot qu’on ne montre pas aux autres joueurs. Change-le, ou garde ta réponse juste pour toi.'
  return undefined
}

/* ---------------------------- Les réponses de l'app ---------------------------- */

export interface AppFilmPost { id: string; activityId: string; result: FilmResult }
const post = (id: string, activityId: string, title: string | null, ...answers: string[]): AppFilmPost => ({ id: `minuton-${id}`, activityId, result: { version: 1, title, answers } })
/** Écrites par l'app et signées Minuton : il y a toujours de quoi jouer, même avec peu de joueurs. */
export const APP_FILM_POSTS: readonly AppFilmPost[] = [
  post('rat', 'film-5-mal-raconte', 'Ratatouille', 'Il tire les cheveux d’un commis pour cuisiner à sa place. Le restaurant a de très bonnes critiques.'),
  post('poisson', 'film-5-mal-raconte', 'Le Monde de Nemo', 'Un père trop inquiet dérange tout un océan. Il demande son chemin à quelqu’un qui oublie tout.'),
  post('bateau', 'film-5-mal-raconte', 'Titanic', 'Deux inconnus se rencontrent en croisière. L’organisation du voyage laisse à désirer.'),
  post('reveil', 'film-5-cinq-mots', 'Inception', 'rêve', 'toupie', 'ascenseur', 'valise', 'réveil'),
  post('parc', 'film-5-cinq-mots', 'Jurassic Park', 'île', 'moustique', 'clôture', 'cuisine', 'pluie'),
  post('ogre', 'film-5-cinq-mots', 'Shrek', 'marais', 'âne', 'oignon', 'dragon', 'mariage'),
  post('infini', 'film-5-la-replique-culte', 'Toy Story', 'Vers l’infini et au-delà !', 'Quand je pars en retard.'),
  post('force', 'film-5-la-replique-culte', 'Star Wars, épisode IV : Un nouvel espoir', 'Que la Force soit avec toi.', 'Avant un contrôle de maths.'),
  post('simba', 'film-5-sms-au-personnage', 'Simba, dans Le Roi lion', 'Ton oncle ment. Rentre à la maison, ta mère t’attend.'),
  post('requin', 'film-5-l-avocat-du-mechant', 'Le requin des Dents de la mer', 'Il était chez lui.', 'Les baigneurs sont entrés sans frapper.', 'Personne ne lui a proposé autre chose à manger.'),
  post('planche', 'film-5-avis-qui-fache', 'Titanic', 'Il y avait largement la place pour deux sur cette planche.'),
  post('titanic', 'film-15-change-la-fin', 'Titanic', 'Jack trouve une deuxième planche. Ils ouvrent un restaurant de poisson.'),
  post('paddington', 'film-5-film-doudou', 'Paddington', 'Tout le monde finit par être gentil. Et il y a de la marmelade.'),
  post('soiree', 'film-5-ta-soiree-cine', null, 'Shrek', 'Jurassic Park', 'Coco'),
  post('animation', 'film-5-ton-top-5', 'Les films d’animation', 'Le Voyage de Chihiro', 'Coco', 'Là-haut', 'Le Roi lion', 'Shrek'),
]
