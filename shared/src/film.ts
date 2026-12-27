/**
 * La passion film : 35 activités validées par Kenzo (docs/PASSION-FILM.md).
 *
 * Règles d'écriture : `what` dit quoi faire et commence par un verbe, `ask` dit
 * quoi écrire, `example` montre une réponse complète. La personne choisit
 * toujours son film. La durée suit le temps réel de la tâche.
 */
import type { ActivityBrief } from './activityBriefs.ts'
import { FREE_DURATION, type Activity, type Duration } from './types.ts'

export interface FilmTask {
  /** Stable : il est gardé avec chaque création. */
  id: string
  duration: Duration
  title: string
  icon: string
  what: string
  ask: string
  example: string
  /** « Quel film ? » : la question du titre, et un exemple de réponse. */
  about?: { label: string; hint: string }
  /** Les cases à remplir : leurs noms, un nombre de mots, ou 1 pour un texte libre. */
  fields: readonly string[] | number
  /** Il faut d'abord regarder ou écouter quelque chose, hors de l'app. */
  watch?: string
  /** Les trois étapes d'une création. */
  make?: readonly string[]
  /** Le temps de chacune des trois étapes. */
  minutes?: readonly number[]
  /** On peut joindre une photo (dessin, mise en scène). */
  photo?: boolean
  /** Un pari à écrire avant de regarder. */
  guess?: string
}

export const FILM_TASKS: readonly FilmTask[] = [
  // 5 minutes
  { id: 'film-5-mal-raconte', duration: 5, title: 'Mal raconté', icon: 'laugh', what: 'Résume un film de façon ridicule, pour le faire deviner.', ask: 'Ton résumé ridicule, sans donner le titre', example: 'Un poisson perd son fils et dérange tout l’océan. (Le Monde de Nemo)', about: { label: 'Quel film ?', hint: 'Le Monde de Nemo' }, fields: 1 },
  { id: 'film-5-cinq-mots', duration: 5, title: 'Cinq mots', icon: 'message-circle', what: 'Fais deviner un film avec seulement cinq mots.', ask: 'Tes cinq mots, sans donner le titre', example: 'requin, plage, bateau, été, panique (Les Dents de la mer)', about: { label: 'Quel film ?', hint: 'Les Dents de la mer' }, fields: 5 },
  { id: 'film-5-sms-au-personnage', duration: 5, title: 'SMS au personnage', icon: 'send', what: 'Envoie un message à un personnage juste avant qu’il fasse une bêtise.', ask: 'Ton message', example: 'À Blanche-Neige : ne mange pas la pomme, cette vieille dame est bizarre.', about: { label: 'Quel personnage, dans quel film ?', hint: 'Blanche-Neige' }, fields: 1 },
  { id: 'film-5-l-avocat-du-mechant', duration: 5, title: 'L’avocat du méchant', icon: 'scale', what: 'Choisis un méchant et trouve trois raisons de lui pardonner.', ask: 'Tes trois raisons', example: 'Scar, dans Le Roi lion : toute sa vie, on a préféré son frère.', about: { label: 'Quel méchant, dans quel film ?', hint: 'Scar, dans Le Roi lion' }, fields: ['Première raison', 'Deuxième raison', 'Troisième raison'] },
  { id: 'film-5-avis-qui-fache', duration: 5, title: 'Avis qui fâche', icon: 'flame', what: 'Dis du mal d’un film que tout le monde adore.', ask: 'Pourquoi tu ne l’aimes pas', example: 'Titanic : trois heures, et on connaît déjà la fin.', about: { label: 'Quel film ?', hint: 'Titanic' }, fields: 1 },
  { id: 'film-5-la-scene-inoubliable', duration: 5, title: 'La scène inoubliable', icon: 'heart', what: 'Raconte une scène qui t’a fait pleurer, rire ou sursauter.', ask: 'Ce qui se passe, et ce que tu as ressenti', example: 'Le début de Là-haut : ils vieillissent ensemble, et j’ai pleuré au bout de dix minutes.', about: { label: 'Quel film ?', hint: 'Là-haut' }, fields: 1 },
  { id: 'film-5-la-replique-culte', duration: 5, title: 'La réplique culte', icon: 'quote', what: 'Écris une phrase de film que tu répètes souvent.', ask: 'La phrase, et quand tu la dis', example: '« Vers l’infini et au-delà ! » Je la dis quand je pars en retard.', about: { label: 'De quel film ?', hint: 'Toy Story' }, fields: ['La phrase', 'Quand tu la dis'] },
  { id: 'film-5-film-doudou', duration: 5, title: 'Film doudou', icon: 'cloud', what: 'Parle du film que tu regardes quand tu n’as pas le moral.', ask: 'Pourquoi il te fait du bien', example: 'Paddington : tout le monde finit par être gentil.', about: { label: 'Quel film ?', hint: 'Paddington' }, fields: 1 },
  { id: 'film-5-le-film-de-ta-vie', duration: 5, title: 'Le film de ta vie', icon: 'clapperboard', what: 'Imagine que ta vie devient un film.', ask: 'Invente ton film', example: 'Titre : Encore cinq minutes. Au début, un réveil sonne pour la quatrième fois.', fields: ['Le titre du film', 'L’acteur ou l’actrice qui joue ton rôle', 'Ce qu’on voit au début'] },
  { id: 'film-5-le-bon-conseil', duration: 5, title: 'Le bon conseil', icon: 'gift', what: 'Conseille un film à une personne que tu connais.', ask: 'À qui, et pourquoi ça va lui plaire', example: 'À ma sœur : elle adore les enquêtes, et là, on ne devine pas le coupable.', about: { label: 'Quel film ?', hint: 'À couteaux tirés' }, fields: ['À qui ?', 'Pourquoi ça va lui plaire'] },
  { id: 'film-5-ton-top-5', duration: 5, title: 'Ton top 5', icon: 'list-ordered', what: 'Classe tes cinq films préférés sur un thème.', ask: 'Tes cinq films, du meilleur au cinquième', example: 'Thème : les films qui font peur. En premier : Sixième Sens.', about: { label: 'Quel thème ?', hint: 'Les films qui font peur' }, fields: ['En premier', 'En deuxième', 'En troisième', 'En quatrième', 'En cinquième'] },
  { id: 'film-5-le-match', duration: 5, title: 'Le match', icon: 'swords', what: 'Compare deux films et dis lequel est le meilleur.', ask: 'Pour chaque ligne, écris le nom du film qui gagne', example: 'Meilleure musique : Le Roi lion.', about: { label: 'Quels sont les deux films ?', hint: 'Le Roi lion et Aladdin' }, fields: ['Meilleure histoire', 'Meilleurs personnages', 'Meilleure musique', 'Le grand gagnant'] },
  { id: 'film-5-ta-soiree-cine', duration: 5, title: 'Ta soirée ciné', icon: 'popcorn', what: 'Choisis trois films à regarder à la suite avec tes amis.', ask: 'Tes trois films, dans l’ordre', example: 'D’abord Shrek, pour rire. Ensuite Jurassic Park. Et Coco pour finir.', fields: ['Le premier film', 'Le deuxième film', 'Le troisième film'] },
  { id: 'film-5-une-scene-en-anglais', duration: 5, title: 'Une scène en anglais', icon: 'languages', what: 'Revois en anglais une scène de 3 minutes que tu connais déjà.', ask: 'Écris trois mots anglais que tu as compris', example: 'father, ship, run', about: { label: 'Quelle scène vas-tu revoir ?', hint: 'La fin de Shrek' }, fields: 3, watch: 'Mets le film en anglais et regarde la scène.', minutes: [1, 3, 1] },
  { id: 'film-5-une-scene-sans-le-son', duration: 5, title: 'Une scène sans le son', icon: 'volume-x', what: 'Revois sans le son une scène de 3 minutes que tu connais.', ask: 'Qu’as-tu vu que tu n’avais jamais remarqué ?', example: 'Derrière eux, un homme fait tomber son sac.', about: { label: 'Quelle scène vas-tu revoir ?', hint: 'Le bateau, dans Titanic' }, fields: 1, watch: 'Coupe le son et regarde la scène.', minutes: [1, 3, 1] },
  { id: 'film-5-une-scene-d-un-vieux-film', duration: 5, title: 'Une scène d’un vieux film', icon: 'calendar', what: 'Regarde une scène de 3 minutes d’un film sorti avant ta naissance.', ask: 'Donne ton avis sur la scène', example: 'Les costumes font vieux, mais les blagues sont encore drôles.', about: { label: 'Quel vieux film ?', hint: 'Les Temps modernes' }, fields: ['Ce qui fait vieux', 'Ce qui est encore bien'], watch: 'Regarde une seule scène.', minutes: [1, 3, 1] },
  { id: 'film-5-une-musique-de-film', duration: 5, title: 'Une musique de film', icon: 'headphones', what: 'Écoute la musique d’un film en fermant les yeux.', ask: 'Quelle scène as-tu imaginée ?', example: 'Une course sous la pluie, au ralenti.', about: { label: 'La musique de quel film ?', hint: 'Interstellar' }, fields: 1, watch: 'Ferme les yeux et écoute.', minutes: [1, 3, 1] },
  { id: 'film-5-un-generique-de-debut', duration: 5, title: 'Un générique de début', icon: 'play', what: 'Regarde le générique de début d’une série ou d’un animé.', ask: 'Que peux-tu deviner de l’histoire ?', example: 'Le héros va perdre son frère : on ne le voit plus à la fin.', about: { label: 'Quelle série ou quel animé ?', hint: 'One Piece' }, fields: 1, watch: 'Regarde le générique, deux fois si tu veux.', minutes: [1, 2, 2] },
  // 15 minutes
  { id: 'film-15-un-petit-film', duration: 15, title: 'Un petit film', icon: 'ticket', what: 'Regarde un court-métrage de 10 minutes environ.', ask: 'Décris-le en trois mots', example: 'drôle, bizarre, triste', about: { label: 'Quel court-métrage vas-tu regarder ?', hint: 'Un titre, ou « je cherche »' }, fields: 3, watch: 'Regarde-le en entier.', minutes: [2, 10, 3] },
  { id: 'film-15-un-episode-court', duration: 15, title: 'Un épisode court', icon: 'tv', what: 'Regarde un épisode de 12 minutes maximum, d’une série ou d’un animé.', ask: 'Quel moment as-tu préféré ?', example: 'Quand le chat vole la clé, tout à la fin.', about: { label: 'Quel épisode vas-tu regarder ?', hint: 'Le nom de la série' }, fields: 1, watch: 'Regarde ton épisode.', minutes: [1, 12, 2] },
  { id: 'film-15-le-debut-d-un-film', duration: 15, title: 'Le début d’un film', icon: 'hourglass', what: 'Regarde les dix premières minutes d’un film que tu n’as jamais vu.', ask: 'À ton avis, comment l’histoire va finir ?', example: 'Je pense que le voisin est le voleur.', about: { label: 'Quel film vas-tu commencer ?', hint: 'Le titre du film' }, fields: 1, watch: 'Regarde dix minutes, puis arrête.', minutes: [2, 10, 3] },
  { id: 'film-15-trois-bandes-annonces', duration: 15, title: 'Trois bandes-annonces', icon: 'trophy', what: 'Regarde trois bandes-annonces et choisis le film qui te donne le plus envie.', ask: 'Quel film as-tu choisi, et pourquoi ?', example: 'Suzume, parce que la musique m’a donné des frissons.', about: { label: 'Quels films vas-tu comparer ?', hint: 'Trois titres' }, fields: ['Le film choisi', 'Pourquoi'], watch: 'Regarde les trois bandes-annonces.', minutes: [3, 8, 4] },
  { id: 'film-15-les-secrets-du-tournage', duration: 15, title: 'Les secrets du tournage', icon: 'wand-sparkles', what: 'Regarde une vidéo de 10 minutes qui montre comment un film a été fabriqué.', ask: 'Qu’est-ce que tu as appris ?', example: 'La tempête, c’était un gros ventilateur et du sable.', about: { label: 'Sur quel film ?', hint: 'Le Seigneur des anneaux' }, fields: 1, watch: 'Cherche « making-of » et le nom du film.', minutes: [2, 10, 3] },
  { id: 'film-15-change-la-fin', duration: 15, title: 'Change la fin', icon: 'shuffle', what: 'Écris une autre fin pour un film que tu connais.', ask: 'Ce qui se passe dans ta fin', example: 'Dans Titanic, Jack trouve une deuxième planche. Ils ouvrent un restaurant.', about: { label: 'La fin de quel film ?', hint: 'Titanic' }, fields: 1, make: ['Repense à la vraie fin.', 'Écris la tienne.', 'Relis et améliore une phrase.'], minutes: [3, 9, 3] },
  { id: 'film-15-la-scene-inventee', duration: 15, title: 'La scène inventée', icon: 'scissors', what: 'Invente une scène qui n’existe pas dans un film que tu aimes.', ask: 'Raconte ta scène', example: 'Dans la voiture, Woody et Buzz s’excusent enfin.', about: { label: 'Dans quel film ?', hint: 'Toy Story' }, fields: ['Où ça se passe', 'Qui est là', 'Ce qui arrive'], make: ['Choisis un lieu et des personnages.', 'Écris ta scène.', 'Relis et améliore une phrase.'], minutes: [3, 9, 3] },
  { id: 'film-15-invente-la-suite', duration: 15, title: 'Invente la suite', icon: 'sparkles', what: 'Imagine le deuxième film d’un film que tu aimes.', ask: 'Ton film numéro 2', example: 'Dix ans plus tard, Coco devient chanteuse à son tour.', about: { label: 'La suite de quel film ?', hint: 'Coco' }, fields: ['Le titre', 'L’histoire en cinq phrases', 'Ce qu’on voit sur l’affiche'], make: ['Imagine ce qui a changé depuis le premier film.', 'Écris ton histoire.', 'Trouve un bon titre.'], minutes: [3, 9, 3] },
  { id: 'film-15-ta-critique', duration: 15, title: 'Ta critique', icon: 'pencil-line', what: 'Donne ton avis complet sur un film que tu as vu.', ask: 'Ton avis, partie par partie', example: 'Le film parle d’un rat qui cuisine. J’ai aimé les images de Paris.', about: { label: 'Quel film ?', hint: 'Ratatouille' }, fields: ['De quoi ça parle', 'Ce que tu as aimé', 'Ce que tu n’as pas aimé', 'À qui tu le conseilles'], make: ['Repense au film et à ce que tu as ressenti.', 'Écris ton avis.', 'Relis comme si tu ne l’avais pas vu.'], minutes: [3, 9, 3] },
  { id: 'film-15-la-photo-de-film', duration: 15, title: 'La photo de film', icon: 'camera', what: 'Refais une scène de film en photo, avec ce que tu as chez toi.', ask: 'Raconte ta photo', example: 'E.T. dans le panier du vélo, avec ma peluche sous une couverture.', about: { label: 'Quelle scène, dans quel film ?', hint: 'E.T. dans le panier du vélo' }, fields: 1, make: ['Choisis une scène facile à reconnaître.', 'Trouve les objets et installe-les.', 'Prends ta photo.'], minutes: [3, 9, 3], photo: true },
  // 30 minutes
  { id: 'film-30-un-court-documentaire', duration: 30, title: 'Un court documentaire', icon: 'globe', what: 'Regarde un documentaire de 20 minutes sur un sujet qui t’intéresse.', ask: 'Écris trois choses que tu as apprises', example: 'Les pieuvres ont trois cœurs.', about: { label: 'Que vas-tu regarder ?', hint: 'Un titre, ou juste ton sujet' }, fields: 3, watch: 'Regarde ton documentaire.', minutes: [3, 20, 7] },
  { id: 'film-30-un-premier-episode', duration: 30, title: 'Un premier épisode', icon: 'tv', what: 'Regarde le premier épisode d’une série ou d’un animé que tu ne connais pas.', ask: 'Tu continues la série, ou tu arrêtes ?', example: 'Je continue : je veux savoir qui a envoyé la lettre.', about: { label: 'Quelle série vas-tu découvrir ?', hint: 'Un épisode de 20 à 25 minutes' }, fields: ['Je continue ou j’arrête', 'Pourquoi'], watch: 'Regarde l’épisode en entier.', minutes: [2, 24, 4] },
  { id: 'film-30-trois-petits-films', duration: 30, title: 'Trois petits films', icon: 'ticket', what: 'Regarde trois courts-métrages de 7 minutes environ, puis classe-les.', ask: 'Ton classement', example: 'En premier : celui du robot, parce qu’il m’a surpris.', about: { label: 'Quels courts-métrages vas-tu regarder ?', hint: 'Trois titres, ou « je cherche »' }, fields: ['Mon préféré, et pourquoi', 'Le deuxième', 'Le troisième'], watch: 'Regarde les trois, l’un après l’autre.', minutes: [4, 21, 5] },
  { id: 'film-30-devine-l-episode', duration: 30, title: 'Devine l’épisode', icon: 'dice-5', what: 'Écris ce qui va se passer dans un épisode. Regarde-le, puis vérifie.', ask: 'Alors, tu avais deviné ?', example: 'J’avais deviné la dispute, mais pas le retour du frère.', about: { label: 'Quel épisode vas-tu regarder ?', hint: 'Un épisode de 20 à 25 minutes' }, fields: ['Ce que tu avais deviné', 'Ce qui t’a surpris'], watch: 'Regarde l’épisode en entier.', minutes: [3, 23, 4], guess: 'D’après toi, que va-t-il se passer ?' },
  { id: 'film-30-l-affiche', duration: 30, title: 'L’affiche', icon: 'palette', what: 'Dessine l’affiche d’un film que tu aimes, sur une feuille.', ask: 'Explique ton affiche', example: 'J’ai dessiné la maison de Là-haut, toute petite, au milieu d’un ciel immense.', about: { label: 'Quel film ?', hint: 'Là-haut' }, fields: 1, make: ['Choisis une image qui résume le film.', 'Dessine-la et écris le titre en grand.', 'Ajoute deux ou trois couleurs.'], minutes: [4, 18, 8], photo: true },
  { id: 'film-30-la-premiere-scene', duration: 30, title: 'La première scène', icon: 'clapperboard', what: 'Écris le début d’un film que tu inventes.', ask: 'Écris ta scène', example: 'Deux sœurs, une voiture en panne, la nuit. L’une dit : « Tu as entendu ? »', fields: ['Le lieu', 'Les personnages', 'Ce qu’ils font et ce qu’ils se disent'], make: ['Choisis un lieu et deux personnages.', 'Écris ce qu’ils font et ce qu’ils se disent.', 'Relis ta scène à voix haute.'], minutes: [5, 20, 5] },
  { id: 'film-30-ta-journee-en-six-dessins', duration: 30, title: 'Ta journée en six dessins', icon: 'grid-3x3', what: 'Raconte un moment de ta journée en six petits dessins, comme une BD.', ask: 'Raconte ta BD en une phrase', example: 'Mon réveil sonne six fois, et c’est le chat qui gagne.', fields: 1, make: ['Choisis un moment de ta journée.', 'Dessine tes six cases sur une feuille.', 'Ajoute les bulles et les détails.'], minutes: [4, 20, 6], photo: true },
]

const BY_ID = new Map(FILM_TASKS.map((task) => [task.id, task]))
export const filmTask = (id: string): FilmTask | undefined => BY_ID.get(id)

/** Une phrase, avec son point quand elle n'en a pas. */
const sentence = (text: string) => (/[.!?]$/.test(text) ? text : `${text}.`)

export const FILM_ACTIVITIES: readonly Activity[] = FILM_TASKS.map((task, index) => ({
  id: task.id, passion: 'cinema', duration: task.duration, number: 101 + index, text: `${sentence(task.what)} ${sentence(task.ask)}`,
}))
/** Un film en entier, en temps libre : le film choisi est gardé avec la séance. */
export const FREE_FILM_ID = 'film-libre'
const FREE_FILM: Activity = { id: FREE_FILM_ID, passion: 'cinema', duration: FREE_DURATION, number: 200, text: 'Regarde un film en entier, à ton rythme.' }
const ACTIVITY_BY_ID = new Map([...FILM_ACTIVITIES, FREE_FILM].map((activity) => [activity.id, activity]))
export const filmActivity = (id: string): Activity | undefined => ACTIVITY_BY_ID.get(id)

/** Les étapes affichées, avec leur temps : regarder puis répondre, ou créer. */
export function filmSteps(task: FilmTask): { text: string; minutes?: number }[] {
  const texts = task.watch
    ? [task.guess ? 'Choisis ton épisode et écris ce qui va se passer.' : 'Écris ce que tu vas regarder.', task.watch, `Reviens ici et réponds : ${sentence(task.ask.charAt(0).toLowerCase() + task.ask.slice(1))}`]
    : task.make
  return (texts ?? []).map((text, index) => ({ text, ...(task.minutes ? { minutes: task.minutes[index] } : {}) }))
}

export function filmBrief(id: string): ActivityBrief | undefined {
  if (id === FREE_FILM_ID) return { title: 'Un film en entier', outcome: 'Regarde un film, puis donne-lui une note.', materials: 'Une télé, un ordinateur ou un téléphone.', steps: [{ title: 'Choisir', text: 'Choisis un film qui te tente.' }, { title: 'Regarder', text: 'Regarde-le jusqu’au bout, sans toucher à ton téléphone.' }, { title: 'Noter', text: 'Donne une note et garde ton ticket.' }] }
  const task = filmTask(id)
  if (!task) return undefined
  const steps = filmSteps(task)
  return {
    title: task.title,
    outcome: task.what,
    materials: task.watch ? 'De quoi regarder ou écouter : télé, ordinateur ou téléphone.' : task.photo ? 'Une feuille, un crayon ou quelques objets.' : 'Juste ton téléphone et tes souvenirs.',
    steps: steps.length
      ? steps.map((step, index) => ({ title: ['Préparer', task.watch ? 'Regarder' : 'Créer', task.watch ? 'Répondre' : 'Finir'][index]!, text: step.text, ...(step.minutes ? { minutes: step.minutes } : {}) }))
      : [{ title: 'Choisir', text: 'Pense à un film que tu connais.' }, { title: 'Écrire', text: sentence(task.ask) }, { title: 'Garder', text: 'Ton ticket rejoint ton carnet de cinéma.' }],
  }
}

/* ------------------------------ La réponse ------------------------------ */

/** Dans ces activités, on parle d'un film qu'on a vu et plutôt aimé : l'app s'en sert pour les propositions. */
export const FILM_MENTIONS: readonly string[] = ['film-5-mal-raconte', 'film-5-cinq-mots', 'film-5-la-scene-inoubliable', 'film-5-la-replique-culte', 'film-5-film-doudou', 'film-5-le-bon-conseil', 'film-5-une-scene-en-anglais', 'film-5-une-scene-sans-le-son', 'film-5-une-musique-de-film', 'film-15-la-scene-inventee', 'film-15-invente-la-suite', 'film-15-la-photo-de-film', 'film-30-l-affiche']

export const FILM_EMOTIONS = { drole: 'Drôle', touche: 'Touché', wow: 'Wow', enerve: 'Énervé', bof: 'Bof' } as const
export type FilmEmotion = keyof typeof FILM_EMOTIONS

export interface FilmSubmission { title?: string; answers: string[]; guess?: string; rating?: number; emotion?: FilmEmotion }
/** Ce qui est gardé avec la création. `answers` suit l'ordre des cases de l'activité. */
export interface FilmResult { version: 1; title: string | null; answers: string[]; guess?: string; rating?: number; emotion?: FilmEmotion }

export const MAX_FILM_TITLE = 80
export const MAX_FILM_ANSWER = 1500
export const filmFieldCount = (task: FilmTask): number => (typeof task.fields === 'number' ? task.fields : task.fields.length)

function clean(value: unknown, max: number, name: string): string {
  if (value === undefined || value === null) return ''
  if (typeof value !== 'string') throw new Error(`${name} invalide.`)
  const text = value.trim()
  if (text.length > max) throw new Error(`${name} trop long (${max} caractères au maximum).`)
  return text
}

/** Contrôle la réponse envoyée. Une seule case remplie suffit : on n'oblige pas à tout finir. */
export function validateFilm(id: string, input: unknown): FilmResult {
  const task = filmTask(id)
  if (!task) throw new Error('Activité film inconnue.')
  const raw = (input ?? {}) as Partial<Record<keyof FilmSubmission, unknown>>
  if (!Array.isArray(raw.answers) || raw.answers.length > filmFieldCount(task)) throw new Error('Réponse invalide.')
  const answers = Array.from({ length: filmFieldCount(task) }, (_, index) => clean((raw.answers as unknown[])[index], MAX_FILM_ANSWER, 'Réponse'))
  if (!answers.some(Boolean)) throw new Error('Écris au moins un petit quelque chose.')
  const guess = task.guess ? clean(raw.guess, 300, 'Pari') : ''
  return { version: 1, title: (task.about ? clean(raw.title, MAX_FILM_TITLE, 'Titre') : '') || null, answers, ...(guess ? { guess } : {}) }
}

/** Après un film entier : une note, et si on veut une émotion et une phrase. */
export function validateFreeFilm(title: string, input: unknown): FilmResult {
  const raw = (input ?? {}) as Partial<Record<keyof FilmSubmission, unknown>>
  if (!Number.isInteger(raw.rating) || (raw.rating as number) < 1 || (raw.rating as number) > 5) throw new Error('Donne une note au film.')
  if (raw.emotion !== undefined && !(typeof raw.emotion === 'string' && Object.hasOwn(FILM_EMOTIONS, raw.emotion))) throw new Error('Émotion inconnue.')
  const phrase = clean(Array.isArray(raw.answers) ? raw.answers[0] : undefined, MAX_FILM_ANSWER, 'Phrase')
  return { version: 1, title, answers: phrase ? [phrase] : [], rating: raw.rating as number, ...(raw.emotion ? { emotion: raw.emotion as FilmEmotion } : {}) }
}

/** Les cases remplies, avec leur nom quand elles en ont un. */
export function filmLines(id: string, result: FilmResult): { label?: string; text: string }[] {
  const task = filmTask(id), labels = task && typeof task.fields !== 'number' ? task.fields : undefined
  return [
    ...(result.guess ? [{ label: 'Mon pari', text: result.guess }] : []),
    ...result.answers.flatMap((text, index) => (text ? [{ ...(labels?.[index] ? { label: labels[index] } : {}), text }] : [])),
  ]
}

/** Le même contenu en texte simple : aperçus, partage et recherche. */
export function filmText(id: string, result: FilmResult): string {
  const lines = filmLines(id, result)
  return lines.some((line) => line.label) ? lines.map(({ label, text }) => (label ? `${label} : ${text}` : text)).join('\n') : lines.map(({ text }) => text).join(', ')
}
