/**
 * Contrat de l'API REST entre la Mini App et le serveur.
 *
 * Authentification : chaque requête porte l'en-tête
 *   Authorization: tma <initData brut de Telegram>
 * que le serveur vérifie avec le token du bot.
 */

import type { ActivityRating, AppEventName } from './feedback.ts'
import type { ScrollMoment } from './reminders.ts'
import type { Skills } from './skills.ts'
import type { AppTheme } from './themes.ts'
import type { ActivityExtra, SessionDuration, MoodId, PassionId, SkillLevel } from './types.ts'

export interface UserDTO {
  atelier?: import('./scrollFlow.ts').AtelierAppearance
  id: string
  firstName: string
  passions: PassionId[]
  /** Vrai une fois les passions choisies. */
  onboarded: boolean
  /** Tutoriel terminé ou passé, mémorisé pour tout le compte. */
  tutorialCompleted: boolean
  completedGuides?: import('./onboardingGuides.ts').DiscoveryGuide[]
  /** Thème choisi dans l'app. */
  theme: AppTheme
  /** Relances du bot (au plus une par jour). */
  remindersEnabled: boolean
  /** Le moment où la personne scrolle le plus : la relance arrive juste avant (sinon vers 19 h). */
  scrollMoment: ScrollMoment | null
  /** Heure locale choisie, en minutes depuis minuit ; sinon ancien moment ou 19 h. */
  reminderTime?: number | null
  /** Le niveau déclaré dans les passions qui le demandent (Piano). */
  skills: Skills
}

/** Ce qu'une personne a fait dans une passion : de quoi calculer son niveau et sa collection. */
export interface PassionStatsDTO {
  passion: PassionId
  /** Minutes écoulées dans les séances enregistrées, plafonnées à leur durée choisie. */
  minutes: number
  /** Minutons gagnés dans la passion, indépendamment de la durée. */
  coins: number
  /** Activités validées dans la passion. */
  activities: number
  /** Identifiants des activités déjà faites au moins une fois (la collection, sans les étapes de parcours). */
  tried: string[]
  /** Étapes de parcours réussies (voir paths.ts). */
  steps: string[]
  /** Dessin : créations avec une photo. */
  drawings: number
  /** Écriture : mots écrits en tout. */
  words: number
  /** Musique, Cinéma : titres explorés notés. */
  explored: number
}

export interface StatsDTO {
  /** Minutons gagnés en tout. */
  totalCoins: number
  totalMinutes: number
  totalActivities: number
  /** Activités et minutons du mois en cours (fuseau horaire de l'utilisateur). */
  monthActivities: number
  monthCoins: number
  monthMinutes: number
  /** Par passion, seulement celles où une activité a été validée. */
  byPassion: PassionStatsDTO[]
  /** Les mots du jour faits ce mois-ci (identifiants `defi-<passion>-<jour>`, voir monthly.ts). */
  challenge: string[]
}

export interface ProposalDTO {
  timerTracked?: boolean
  activeSeconds?: number
  activeSince?: string | null
  external?: boolean
  id: string
  activityId: string
  passion: PassionId
  /** L’humeur éventuellement choisie ; null pour les parcours sans humeur. */
  mood: MoodId | null
  duration: SessionDuration
  /** Texte de l'activité (typographie française appliquée). */
  text: string
  /** Introduction dont le ton dépend du mood (pour une leçon : une phrase d'encouragement). */
  intro: string
  extra: ActivityExtra | null
  createdAt: string
  /** À partir de quand valider sans preuve est possible (voir rules.ts). */
  unlockAt: string
}

export interface CompletionDTO {
  sport?: import('./sport.ts').SportResult | null
  workshop?: import('./workshops.ts').WorkshopResult | null
  film?: import('./film.ts').FilmResult | null
  /** Film : la personne a choisi de montrer sa réponse aux autres joueurs. */
  shared?: boolean
  id: string
  activityId: string
  passion: PassionId
  mood: MoodId | null
  duration: SessionDuration
  activityText: string
  extra: ActivityExtra | null
  coins: number
  /** Écriture : le texte produit. */
  text: string | null
  /** Musique, Cinéma : ce qui a été exploré (facultatif). */
  exploredTitle: string | null
  /** Dessin : URL signée de la photo. */
  photoUrl: string | null
  /** Dessin enregistré sans photo : une photo envoyée au bot viendra s'y ranger. */
  photoPending: boolean
  /** Ce que l'utilisateur a pensé de l'activité, s'il l'a noté. */
  rating: ActivityRating | null
  /** Le projet où la création est rangée, s'il y en a un. */
  projectId: string | null
  createdAt: string
}

/** Un projet : des créations d'une passion rangées ensemble, avec un objectif si on veut. */
export interface ProjectDTO {
  id: string
  passion: PassionId
  name: string
  /** Objectif : nombre de créations (null : sans objectif). */
  goal: number | null
  creations: number
  /** Minutons gagnés avec les créations du projet. */
  minutes: number
  /** Écriture : mots écrits dans le projet. */
  words: number
  /** Dessin : la dernière photo du projet, en couverture. */
  coverUrl: string | null
  createdAt: string
  finishedAt: string | null
}

/* ------------------------------- Requêtes -------------------------------- */

export interface UpdateThemeRequest {
  theme: AppTheme
}

/** Le niveau dans une passion qui le demande (page « Ton niveau »). */
export interface UpdateSkillRequest {
  passion: PassionId
  level: SkillLevel
}

export interface UpdateSettingsRequest {
  tutorialCompleted?: true
  remindersEnabled?: boolean
  scrollMoment?: ScrollMoment
  reminderTime?: number
}

/** Un avis écrit, envoyé depuis l'app. */
export interface FeedbackRequest {
  message: string
  /** D'où vient l'avis (écran, activité…), pour le relire dans son contexte. */
  context?: string
}

export interface RateCompletionRequest {
  rating: ActivityRating
}

export interface EventRequest {
  name: AppEventName
  /** Détails sans texte libre (identifiants, nombres). */
  data?: Record<string, string | number | boolean>
}

export interface UpdatePassionsRequest {
  passions: PassionId[]
}

export interface CreateProposalRequest {
  external?: boolean
  passion: PassionId
  /** Facultatif : le parcours envie de scroller ne demande plus l’humeur. */
  mood?: MoodId
  duration: SessionDuration
  /** « Une autre idée » : la proposition affichée, à remplacer. */
  replacing?: string
  /** Une étape de parcours à jouer (sa passion et sa durée doivent correspondre). */
  /** An explicitly selected catalog activity, a lesson, or a daily word. */
  step?: string
  /** « Pas de son autour de toi » : seulement des activités qui se font sans écouter. */
  quiet?: boolean
  /** Séance libre au cinéma : le film qu'on va regarder. */
  film?: { title: string; id?: string }
}

/**
 * Validation d'une activité. Envoyée en JSON, ou en multipart/form-data
 * quand une photo (champ `photo`) accompagne un dessin.
 */
export interface CompleteRequest {
  /** Voluntary practice outside the interactive exercise; no mandatory upload. */
  external?: boolean
  sport?: import('./sport.ts').SportSubmission
  workshop?: import('./workshops.ts').WorkshopSubmission
  film?: import('./film.ts').FilmSubmission
  proposalId: string
  text?: string
  exploredTitle?: string
  /** Leçon de piano : la mélodie a été jouée jusqu'au bout sur le clavier de l'appli (elle vaut preuve, sans attendre). */
  played?: boolean
  /** Ranger tout de suite la création dans ce projet. */
  projectId?: string
}

export interface CreateProjectRequest {
  passion: PassionId
  name: string
  goal?: number | null
}

export interface UpdateProjectRequest {
  name?: string
  goal?: number | null
  /** Terminer (true) ou rouvrir (false) le projet. */
  finished?: boolean
}

/** Ranger une création dans un projet (null : la sortir de son projet). */
export interface AssignProjectRequest {
  projectId: string | null
}

/* ------------------------------- Réponses -------------------------------- */

export interface TestersResponse {
  total: number
  page: number
  pages: number
  summary: { botStarted: number; opened: number; registered: number }
  items: { id: string; firstName: string; username: string | null; openedAt: string | null; lastOpenedAt: string | null; botStarted: boolean; registered: boolean; tutorialCompleted: boolean; activities: number }[]
}

export interface MeResponse {
  isAdmin?: boolean
  shop?: import('./shop.ts').ShopState
  user: UserDTO
  stats: StatsDTO
  /** Activité proposée mais pas encore validée, à reprendre. */
  openProposal: ProposalDTO | null
  serverTime: string
  /** Identifiant du bot (pour les liens d'invitation), s'il est connu. */
  botUsername: string | null
  projects: ProjectDTO[]
  /** Montrer une réponse aux autres joueurs : pas sans serveur, ni en invité. */
  canShare?: boolean
}

export interface UserResponse {
  user: UserDTO
}

export interface ProposalResponse {
  proposal: ProposalDTO
  serverTime: string
}

export interface CompleteResponse {
  completion: CompletionDTO
  coinsEarned: number
  stats: StatsDTO
}

export interface CompletionResponse {
  completion: CompletionDTO
}

export interface ProjectsResponse {
  projects: ProjectDTO[]
}

export interface ProjectDetailResponse {
  project: ProjectDTO
  /** Les créations du projet, de la plus ancienne à la plus récente. */
  items: CompletionDTO[]
}

/** Ranger une création renvoie la création et la liste des projets à jour. */
export interface AssignProjectResponse {
  completion: CompletionDTO
  projects: ProjectDTO[]
}

/** Ce qui fait la signature d'une passion (détail de la progression). */
export interface PassionDetailResponse {
  passion: PassionId
  /** Dessin : le premier et le dernier dessin en photo (avant / après). */
  firstDrawing: CompletionDTO | null
  lastDrawing: CompletionDTO | null
  /** Écriture : le texte le plus long (en mots). */
  longestText: { words: number; completion: CompletionDTO } | null
  /** Musique, Cinéma : les titres explorés, du plus récent au plus ancien. */
  titles: { title: string; createdAt: string }[]
}

export interface CompletionsPage {
  items: CompletionDTO[]
  nextCursor: string | null
}

export type ApiErrorCode =
  | 'unauthorized'
  | 'locked'
  | 'no_quiet'
  | 'invalid_request'
  | 'not_found'
  | 'already_completed'
  | 'too_early'
  | 'proof_required'
  | 'photo_failed'
  | 'internal'

export interface ApiErrorBody {
  error: { code: ApiErrorCode; message: string }
}
