/**
 * Rendu des pubs, image par image, puis encodage MP4 (H.264 + AAC).
 *
 *   node render.mjs                     → build/plutot-que-scroller-15s.mp4
 *   node render.mjs --ad=pub            → build/pub/plutot-que-scroller-pub.mp4 (pub de 28 s)
 *   node render.mjs --ad=micro-ondes    → build/micro-ondes/micro-ondes.mp4 (explication en 3D)
 *   node render.mjs --ad=proces         → build/proces/proces.mp4 (affaire n°1, le maire Robin des Bois)
 *   node render.mjs --ad=affaire-02     → build/affaire-02/affaire-02.mp4 (affaire n°2, la mère justicière)
 *   node render.mjs --ad=affaire-03     → build/affaire-03/affaire-03.mp4 (affaire n°3, le boulanger)
 *   node render.mjs --ad=affaire-04     → build/affaire-04/affaire-04.mp4 (affaire n°4, mamie cannabis)
 *   node render.mjs --ad=affaire-05     → build/affaire-05/affaire-05.mp4 (affaire n°5, l'adresse)
 *   node render.mjs --stills=0.5,4.2    → <build>/stills/*.png (vérifications)
 *   node render.mjs --sheet             → <build>/planche.png (planche contact)
 *   node render.mjs --audio             → refait seulement la bande-son de la vidéo
 *   node render.mjs --from=4.9 --to=7.4 --out=x.mp4 → un seul passage, sans le son
 *                                         (pour remplacer quelques secondes sans tout refaire)
 *
 * Il faut Chromium via Playwright (`npx playwright install chromium`) et
 * ffmpeg (dans le PATH, ou désigné par la variable d'environnement FFMPEG).
 */

import { spawn } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const WIDTH = 1080
const HEIGHT = 1920
const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const FFMPEG = process.env.FFMPEG || 'ffmpeg'

const args = Object.fromEntries(
  process.argv.slice(2).map((arg) => {
    const [key, value = 'true'] = arg.replace(/^--/, '').split('=')
    return [key, value]
  }),
)

/** Les pubs : page à photographier, module de bande-son, dossier et fichier de sortie. */
const ADS = {
  '15s': { page: 'promo/index.html', audio: './audio.mjs', build: 'build', out: 'plutot-que-scroller-15s.mp4' },
  pub: { page: 'promo/pub/index.html', audio: './pub/audio.mjs', build: 'build/pub', out: 'plutot-que-scroller-pub.mp4' },
  'micro-ondes': { page: 'promo/micro-ondes/index.html', audio: './micro-ondes/audio.mjs', build: 'build/micro-ondes', out: 'micro-ondes.mp4' },
  proces: { page: 'promo/proces/index.html', audio: './proces/audio.mjs', build: 'build/proces', out: 'proces.mp4' },
  'affaire-02': { page: 'promo/affaire-02/index.html', audio: './affaire-02/audio.mjs', build: 'build/affaire-02', out: 'affaire-02.mp4' },
  'affaire-03': { page: 'promo/affaire-03/index.html', audio: './affaire-03/audio.mjs', build: 'build/affaire-03', out: 'affaire-03.mp4' },
  'affaire-04': { page: 'promo/affaire-04/index.html', audio: './affaire-04/audio.mjs', build: 'build/affaire-04', out: 'affaire-04.mp4' },
  'affaire-05': { page: 'promo/affaire-05/index.html', audio: './affaire-05/audio.mjs', build: 'build/affaire-05', out: 'affaire-05.mp4' },
  'affaire-06': { page: 'promo/affaire-06/index.html', audio: './affaire-06/audio.mjs', build: 'build/affaire-06', out: 'affaire-06.mp4' },
  'affaire-05-v2': { page: 'promo/affaire-05-v2/index.html', audio: './affaire-05-v2/audio.mjs', build: 'build/affaire-05-v2', out: 'affaire-05-v2.mp4' },
  'dossier-01': { page: 'promo/dossier-01/index.html', audio: './dossier-01/audio.mjs', build: 'build/dossier-01', out: 'dossier-01.mp4' },
  'affaire-07': { page: 'promo/affaire-07/index.html', audio: './affaire-07/audio.mjs', build: 'build/affaire-07', out: 'affaire-07.mp4' },
  '1000-coupes': { page: 'promo/1000-coupes/index.html', audio: './affaire-05/audio.mjs', build: 'build/1000-coupes', out: '1000-coupes.mp4' },
  'balle-1000': { page: 'promo/balle-1000/index.html', audio: './affaire-05/audio.mjs', build: 'build/balle-1000', out: 'balle-1000.mp4' },
  pilleuse: { page: 'promo/pilleuse/index.html', audio: './pilleuse/audio.mjs', build: 'build/pilleuse', out: 'pilleuse.mp4' },
  vigile: { page: 'promo/vigile/index.html', audio: './vigile/audio.mjs', build: 'build/vigile', out: 'vigile.mp4' },
  caissiere: { page: 'promo/caissiere/index.html', audio: './caissiere/audio.mjs', build: 'build/caissiere', out: 'caissiere.mp4' },
  boulanger: { page: 'promo/boulanger/index.html', audio: './boulanger/audio.mjs', build: 'build/boulanger', out: 'boulanger.mp4' },
  technicien: { page: 'promo/technicien/index.html', audio: './technicien/audio.mjs', build: 'build/technicien', out: 'technicien.mp4' },
  cantiniere: { page: 'promo/cantiniere/index.html', audio: './cantiniere/audio.mjs', build: 'build/cantiniere', out: 'cantiniere.mp4' },
  chambre: { page: 'promo/chambre/index.html', audio: './chambre/audio.mjs', build: 'build/chambre', out: 'chambre.mp4' },
  troisieme: { page: 'promo/troisieme/index.html', audio: './troisieme/audio.mjs', build: 'build/troisieme', out: 'troisieme.mp4' },
  veilleuse: { page: 'promo/veilleuse/index.html', audio: './veilleuse/audio.mjs', build: 'build/veilleuse', out: 'veilleuse.mp4' },
  lettre: { page: 'promo/lettre/index.html', audio: './lettre/audio.mjs', build: 'build/lettre', out: 'lettre.mp4' },
  epingle: { page: 'promo/epingle/index.html', audio: './epingle/audio.mjs', build: 'build/epingle', out: 'epingle.mp4' },
  emprunt: { page: 'promo/emprunt/index.html', audio: './emprunt/audio.mjs', build: 'build/emprunt', out: 'emprunt.mp4' },
  fievre: { page: 'promo/fievre/index.html', audio: './fievre/audio.mjs', build: 'build/fievre', out: 'fievre.mp4' },
  depot: { page: 'promo/depot/index.html', audio: './depot/audio.mjs', build: 'build/depot', out: 'depot.mp4' },
  congelateur: { page: 'promo/congelateur/index.html', audio: './congelateur/audio.mjs', build: 'build/congelateur', out: 'congelateur.mp4' },
  code: { page: 'promo/code/index.html', audio: './code/audio.mjs', build: 'build/code', out: 'code.mp4' },
  embarquement: { page: 'promo/embarquement/index.html', audio: './embarquement/audio.mjs', build: 'build/embarquement', out: 'embarquement.mp4' },
  bracelet: { page: 'promo/bracelet/index.html', audio: './bracelet/audio.mjs', build: 'build/bracelet', out: 'bracelet.mp4' },
  vendredi: { page: 'promo/vendredi/index.html', audio: './vendredi/audio.mjs', build: 'build/vendredi', out: 'vendredi.mp4' },
  stylo: { page: 'promo/stylo/index.html', audio: './stylo/audio.mjs', build: 'build/stylo', out: 'stylo.mp4' },
  plateau: { page: 'promo/plateau/index.html', audio: './plateau/audio.mjs', build: 'build/plateau', out: 'plateau.mp4' },
  thermometre: { page: 'promo/thermometre/index.html', audio: './thermometre/audio.mjs', build: 'build/thermometre', out: 'thermometre.mp4' },
  agenda: { page: 'promo/agenda/index.html', audio: './agenda/audio.mjs', build: 'build/agenda', out: 'agenda.mp4' },
  colis: { page: 'promo/colis/index.html', audio: './colis/audio.mjs', build: 'build/colis', out: 'colis.mp4' },
  incendie: { page: 'promo/incendie/index.html', audio: './incendie/audio.mjs', build: 'build/incendie', out: 'incendie.mp4' },
  styles: { page: 'promo/styles/index.html', audio: './incendie/audio.mjs', build: 'build/styles', out: 'styles.mp4' }, // essais de styles : rendre avec --from=0, son monté à part
  veterinaire: { page: 'promo/veterinaire/index.html', audio: './veterinaire/audio.mjs', build: 'build/veterinaire', out: 'veterinaire.mp4' },
  feux: { page: 'promo/feux/index.html', audio: './feux/audio.mjs', build: 'build/feux', out: 'feux.mp4' },
  vol: { page: 'promo/vol/index.html', audio: './vol/audio.mjs', build: 'build/vol', out: 'vol.mp4' },
  grue: { page: 'promo/grue/index.html', audio: './grue/audio.mjs', build: 'build/grue', out: 'grue.mp4' },
  barrage: { page: 'promo/barrage/index.html', audio: './barrage/audio.mjs', build: 'build/barrage', out: 'barrage.mp4' },
  ticket: { page: 'promo/ticket/index.html', audio: './ticket/audio.mjs', build: 'build/ticket', out: 'ticket.mp4' },
  interprete: { page: 'promo/interprete/index.html', audio: './interprete/audio.mjs', build: 'build/interprete', out: 'interprete.mp4' },
  'sonnette-1': { page: 'promo/sonnette-1/index.html', audio: './sonnette-1/audio.mjs', build: 'build/sonnette-1', out: 'sonnette-1.mp4' },
  'sonnette-2': { page: 'promo/sonnette-2/index.html', audio: './sonnette-2/audio.mjs', build: 'build/sonnette-2', out: 'sonnette-2.mp4' },
  'sonnette-3': { page: 'promo/sonnette-3/index.html', audio: './sonnette-3/audio.mjs', build: 'build/sonnette-3', out: 'sonnette-3.mp4' },
  pont: { page: 'promo/pont/index.html', audio: './pont/audio.mjs', build: 'build/pont', out: 'pont.mp4' },
  'verdict-cantiniere': { page: 'promo/verdict-cantiniere/index.html', audio: './verdict-cantiniere/audio.mjs', build: 'build/verdict-cantiniere', out: 'verdict-cantiniere.mp4' },
  'verdict-sophie': { page: 'promo/verdict-sophie/index.html', audio: './verdict-sophie/audio.mjs', build: 'build/verdict-sophie', out: 'verdict-sophie.mp4' },
  gardienne: { page: 'promo/gardienne/index.html', audio: './gardienne/audio.mjs', build: 'build/gardienne', out: 'gardienne.mp4' },
  auxiliaire: { page: 'promo/auxiliaire/index.html', audio: './auxiliaire/audio.mjs', build: 'build/auxiliaire', out: 'auxiliaire.mp4' },
  proprietaire: { page: 'promo/proprietaire/index.html', audio: './proprietaire/audio.mjs', build: 'build/proprietaire', out: 'proprietaire.mp4' },
  preparatrice: { page: 'promo/preparatrice/index.html', audio: './preparatrice/audio.mjs', build: 'build/preparatrice', out: 'preparatrice.mp4' },
  nageur: { page: 'promo/nageur/index.html', audio: './nageur/audio.mjs', build: 'build/nageur', out: 'nageur.mp4' },
  secretaire: { page: 'promo/secretaire/index.html', audio: './secretaire/audio.mjs', build: 'build/secretaire', out: 'secretaire.mp4' },
  angela: { page: 'promo/angela/index.html', audio: './angela/audio.mjs', build: 'build/angela', out: 'angela.mp4' },
  garagiste: { page: 'promo/garagiste/index.html', audio: './garagiste/audio.mjs', build: 'build/garagiste', out: 'garagiste.mp4' },
  bus: { page: 'promo/bus/index.html', audio: './bus/audio.mjs', build: 'build/bus', out: 'bus.mp4' },
  infirmiere: { page: 'promo/infirmiere/index.html', audio: './infirmiere/audio.mjs', build: 'build/infirmiere', out: 'infirmiere.mp4' },
  boulangere: { page: 'promo/boulangere/index.html', audio: './boulangere/audio.mjs', build: 'build/boulangere', out: 'boulangere.mp4' },
  doudou: { page: 'promo/doudou/index.html', audio: './doudou/audio.mjs', build: 'build/doudou', out: 'doudou.mp4' },
  prenom: { page: 'promo/prenom/index.html', audio: './prenom/audio.mjs', build: 'build/prenom', out: 'prenom.mp4' },
  maire: { page: 'promo/maire/index.html', audio: './maire/audio.mjs', build: 'build/maire', out: 'maire.mp4' },
  ambulanciere: { page: 'promo/ambulanciere/index.html', audio: './ambulanciere/audio.mjs', build: 'build/ambulanciere', out: 'ambulanciere.mp4' },
  factrice: { page: 'promo/factrice/index.html', audio: './factrice/audio.mjs', build: 'build/factrice', out: 'factrice.mp4' },
  serveuse: { page: 'promo/serveuse/index.html', audio: './serveuse/audio.mjs', build: 'build/serveuse', out: 'serveuse.mp4' },
  nounou: { page: 'promo/nounou/index.html', audio: './nounou/audio.mjs', build: 'build/nounou', out: 'nounou.mp4' },
  invendus: { page: 'promo/invendus/index.html', audio: './invendus/audio.mjs', build: 'build/invendus', out: 'invendus.mp4' },
  laverie: { page: 'promo/laverie/index.html', audio: './laverie/audio.mjs', build: 'build/laverie', out: 'laverie.mp4' },
  maitresse: { page: 'promo/maitresse/index.html', audio: './maitresse/audio.mjs', build: 'build/maitresse', out: 'maitresse.mp4' },
  surveillant: { page: 'promo/surveillant/index.html', audio: './surveillant/audio.mjs', build: 'build/surveillant', out: 'surveillant.mp4' },
  voisine: { page: 'promo/voisine/index.html', audio: './voisine/audio.mjs', build: 'build/voisine', out: 'voisine.mp4' },
  niveaux: { page: 'promo/niveaux/index.html', audio: './niveaux/audio.mjs', build: 'build/niveaux', out: 'niveaux.mp4' },
  frere: { page: 'promo/frere/index.html', audio: './frere/audio.mjs', build: 'build/frere', out: 'sauf-moi.mp4' },
  'cantiniere-3d': { page: 'promo/cantiniere-3d/index.html', audio: './cantiniere-3d/audio.mjs', build: 'build/cantiniere-3d', out: 'cantiniere-3d.mp4' },
  compteur: { page: 'promo/compteur/index.html', audio: './compteur/audio.mjs', build: 'build/compteur', out: 'compteur.mp4' },
  gymnase: { page: 'promo/gymnase/index.html', audio: './gymnase/audio.mjs', build: 'build/gymnase', out: 'gymnase.mp4' },
  casino: { page: 'promo/casino/index.html', audio: './casino/audio.mjs', build: 'build/casino', out: 'casino.mp4' },
  'frere-hq': { page: 'promo/frere/hq.html', audio: './frere/audio.mjs', build: 'build/frere-hq', out: 'sauf-moi-hq.mp4' },
  bijoutier: { page: 'promo/bijoutier/index.html', audio: './bijoutier/audio.mjs', build: 'build/bijoutier', out: 'bijoutier.mp4' },
  promesse: { page: 'promo/promesse/index.html', audio: './promesse/audio.mjs', build: 'build/promesse', out: 'promesse.mp4' },
  'lbd-01': { page: 'promo/lbd-01/index.html', audio: './lbd-01/audio.mjs', build: 'build/lbd-01', out: 'lbd-01.mp4' },
  'lbd-02': { page: 'promo/lbd-02/index.html', audio: './lbd-02/audio.mjs', build: 'build/lbd-02', out: 'lbd-02.mp4' },
  sanglier: { page: 'promo/sanglier/index.html', audio: './sanglier/audio.mjs', build: 'build/sanglier', out: 'sanglier.mp4' },
  'sanglier-court': { page: 'promo/sanglier-court/index.html', audio: './sanglier-court/audio.mjs', build: 'build/sanglier-court', out: 'sanglier-court.mp4' },
  'chez-lui': { page: 'promo/chez-lui/index.html', audio: './chez-lui/audio.mjs', build: 'build/chez-lui', out: 'chez-lui.mp4' },
  gifle: { page: 'promo/gifle/index.html', audio: './gifle/audio.mjs', build: 'build/gifle', out: 'gifle.mp4' },
  blocage: { page: 'promo/blocage/index.html', audio: './blocage/audio.mjs', build: 'build/blocage', out: 'blocage.mp4' },
  piege: { page: 'promo/piege/index.html', audio: './piege/audio.mjs', build: 'build/piege', out: 'piege.mp4' },
  permis: { page: 'promo/permis/index.html', audio: './permis/audio.mjs', build: 'build/permis', out: 'permis.mp4' },
  boucher: { page: 'promo/boucher/index.html', audio: './boucher/audio.mjs', build: 'build/boucher', out: 'boucher.mp4' },
  controleur: { page: 'promo/controleur/index.html', audio: './controleur/audio.mjs', build: 'build/controleur', out: 'controleur.mp4' },
  chien: { page: 'promo/chien/index.html', audio: './chien/audio.mjs', build: 'build/chien', out: 'chien.mp4' },
  rer: { page: 'promo/rer/index.html', audio: './rer/audio.mjs', build: 'build/rer', out: 'rer.mp4' },
  cagnotte: { page: 'promo/cagnotte/index.html', audio: './cagnotte/audio.mjs', build: 'build/cagnotte', out: 'cagnotte.mp4' },
  prank: { page: 'promo/prank/index.html', audio: './prank/audio.mjs', build: 'build/prank', out: 'prank.mp4' },
  voiture: { page: 'promo/voiture/index.html', audio: './voiture/audio.mjs', build: 'build/voiture', out: 'voiture.mp4' },
  thiais: { page: 'promo/thiais/index.html', audio: './thiais/audio.mjs', build: 'build/thiais', out: 'thiais.mp4' },
  piolet: { page: 'promo/piolet/index.html', audio: './piolet/audio.mjs', build: 'build/piolet', out: 'piolet.mp4' },
  'hook-rodeo': { page: 'promo/hooks/rodeo.html', audio: './hooks/audio.mjs', build: 'build/hooks', out: 'rodeo.mp4' },
  'hook-prank': { page: 'promo/hooks/prank.html', audio: './hooks/audio.mjs', build: 'build/hooks', out: 'prank.mp4' },
  'hook-rer': { page: 'promo/hooks/rer.html', audio: './hooks/audio.mjs', build: 'build/hooks', out: 'rer.mp4' },
  'hook-cagnotte': { page: 'promo/hooks/cagnotte.html', audio: './hooks/audio.mjs', build: 'build/hooks', out: 'cagnotte.mp4' },
  'casse-01': { page: 'promo/casse-01/index.html', audio: './casse-01/audio.mjs', build: 'build/casse-01', out: 'casse-01.mp4' },
  'demo-v2': { page: 'promo/demo-v2/index.html', audio: './affaire-05/audio.mjs', build: 'build/demo-v2', out: 'demo-v2.mp4' },
  'demo-v3': { page: 'promo/demo-v3/index.html', audio: './affaire-05/audio.mjs', build: 'build/demo-v3', out: 'demo-v3.mp4' },
  'proto-flat': { page: 'promo/prototypes/flat/index.html', audio: './affaire-05/audio.mjs', build: 'build/proto-flat', out: 'proto-flat.mp4' },
  'proto-bd': { page: 'promo/prototypes/bd/index.html', audio: './affaire-05/audio.mjs', build: 'build/proto-bd', out: 'proto-bd.mp4' },
  'proto-noir': { page: 'promo/prototypes/noir/index.html', audio: './affaire-05/audio.mjs', build: 'build/proto-noir', out: 'proto-noir.mp4' },
  'proto-cartoon': { page: 'promo/prototypes/cartoon/index.html', audio: './affaire-05/audio.mjs', build: 'build/proto-cartoon', out: 'proto-cartoon.mp4' },
  'proto-diorama': { page: 'promo/prototypes/diorama/index.html', audio: './affaire-05/audio.mjs', build: 'build/proto-diorama', out: 'proto-diorama.mp4' },
  'proto-tiltshift': { page: 'promo/prototypes/tiltshift/index.html', audio: './affaire-05/audio.mjs', build: 'build/proto-tiltshift', out: 'proto-tiltshift.mp4' },
  'proto-decor3d': { page: 'promo/prototypes/decor3d/index.html', audio: './affaire-05/audio.mjs', build: 'build/proto-decor3d', out: 'proto-decor3d.mp4' },
  'proto-dossier': { page: 'promo/prototypes/dossier/index.html', audio: './affaire-05/audio.mjs', build: 'build/proto-dossier', out: 'proto-dossier.mp4' },
}
const AD = ADS[args.ad ?? '15s']
if (!AD) throw new Error(`Pub inconnue : ${args.ad} (au choix : ${Object.keys(ADS).join(', ')})`)
const build = path.join(here, AD.build)

// ------------------------------------------------ petit serveur de fichiers

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  // src/lib/pictos.ts, partagé avec l'app, est écrit sans annotation de type
  '.ts': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.json': 'application/json',
  '.wav': 'audio/wav',
  '.gltf': 'model/gltf+json',
  '.glb': 'model/gltf-binary',
}

function serve() {
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    const file = path.join(root, url)
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404).end()
      return
    }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' })
    fs.createReadStream(file).pipe(res)
  })
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)))
}

// --------------------------------------------------------------- utilitaires

function run(cmd, cmdArgs, { input } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, cmdArgs, { stdio: [input ? 'pipe' : 'ignore', 'pipe', 'pipe'] })
    let stderr = ''
    child.stderr.on('data', (d) => (stderr += d))
    child.stdout.on('data', () => {})
    child.on('error', reject)
    child.on('close', (code) => (code === 0 ? resolve(stderr) : reject(new Error(`${cmd} a échoué (${code})\n${stderr.slice(-3000)}`))))
    if (input) input(child.stdin)
  })
}

/**
 * Ouvre `count` onglets sur la pub. Chaque image ne dépend que de son instant :
 * plusieurs onglets peuvent donc rendre des images différentes en parallèle.
 * La page donne sa durée et sa cadence (window.__promo).
 */
async function openPages(count = 1) {
  const server = await serve()
  // CHROMIUM : chemin d'un Chromium déjà installé (sinon celui de Playwright).
  // WebGL (pub en 3D) : rendu logiciel SwiftShader, identique sur toutes les machines.
  // Un navigateur par onglet : c'est lui qui encode les captures, à la file.
  // Partagé, il bride tous les onglets à un seul cœur.
  const browsers = []
  const launch = async () => {
    const b = await chromium.launch({
      executablePath: process.env.CHROMIUM || undefined,
      args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
    })
    browsers.push(b)
    return b
  }
  const errors = []
  const close = async () => {
    await Promise.all(browsers.map((b) => b.close()))
    server.close()
  }
  const shots = []
  let meta = {}
  for (let k = 0; k < count; k++) {
    const page = await (await launch()).newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 })
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    await page.goto(`http://127.0.0.1:${server.address().port}/${AD.page}?render`)
    try {
      await page.waitForFunction(() => window.__promo, null, { timeout: 120000 })
      await page.evaluate(() => window.__promo.ready)
      meta = await page.evaluate(() => ({ duration: window.__promo.duration, fps: window.__promo.fps }))
    } catch (error) {
      errors.push(error.message)
    }
    // PNG sans perte, compressé vite : ffmpeg le relit aussitôt.
    const cdp = await page.context().newCDPSession(page)
    shots.push(async (t) => {
      await page.evaluate((time) => {
        window.__promo.seek(time)
        return new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)))
      }, t)
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true })
      return Buffer.from(data, 'base64')
    })
  }
  if (errors.length) {
    await close()
    throw new Error(`Erreurs dans la page :\n${errors.join('\n')}`)
  }
  return { shots, shot: shots[0], close, ...meta }
}

// -------------------------------------------------------------------- modes

async function stills(times) {
  const dir = path.join(build, 'stills')
  fs.mkdirSync(dir, { recursive: true })
  const { shot, close } = await openPages()
  for (const t of times) {
    const file = path.join(dir, `t${t.toFixed(3).padStart(6, '0')}.png`)
    fs.writeFileSync(file, await shot(t))
    console.log(file)
  }
  await close()
}

async function sheet() {
  const dir = path.join(build, 'sheet')
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const { shot, close, duration } = await openPages()
  const step = Number(args.step ?? 0.25)
  let i = 0
  for (let t = 0; t < duration; t += step) fs.writeFileSync(path.join(dir, `${String(i++).padStart(3, '0')}.png`), await shot(t))
  await close()
  const cols = 10
  const rows = Math.ceil(i / cols)
  await run(FFMPEG, ['-y', '-loglevel', 'error', '-i', path.join(dir, '%03d.png'), '-vf', `scale=216:384,tile=${cols}x${rows}:padding=6:color=0x222222`, '-frames:v', '1', path.join(build, 'planche.png')])
  console.log(path.join(build, 'planche.png'))
}

/** Bande-son (musique, bruitages, voix off) + filtre de sonie visant −14 LUFS. */
async function makeAudio() {
  fs.mkdirSync(build, { recursive: true })
  const wav = path.join(build, 'audio.wav')
  const { writeAudio } = await import(AD.audio)
  writeAudio(wav)
  console.log(`Bande-son : ${wav}`)
  // Mesure de la sonie, pour viser −14 LUFS (standard des réseaux sociaux).
  const measure = await run(FFMPEG, ['-hide_banner', '-i', wav, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'])
  const stats = JSON.parse(measure.slice(measure.lastIndexOf('{'), measure.lastIndexOf('}') + 1))
  const loudnorm = `loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${stats.input_i}:measured_TP=${stats.input_tp}:measured_LRA=${stats.input_lra}:measured_thresh=${stats.input_thresh}:offset=${stats.target_offset}:linear=true`
  return { wav, audioArgs: ['-af', `${loudnorm},aresample=48000`, '-c:a', 'aac', '-b:a', '192k'] }
}

/** Remplace seulement la piste son d'une vidéo déjà rendue (sans refaire les images). */
async function remux() {
  const video = path.join(build, args.out ?? AD.out)
  if (!fs.existsSync(video)) throw new Error(`Aucune vidéo à ${video} : lance d'abord « npm run render ».`)
  const { wav, audioArgs } = await makeAudio()
  const tmp = `${video}.tmp.mp4`
  await run(FFMPEG, ['-y', '-hide_banner', '-loglevel', 'error', '-i', video, '-i', wav, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', ...audioArgs, '-movflags', '+faststart', '-shortest', tmp])
  fs.renameSync(tmp, video)
  console.log(`Nouvelle bande-son → ${video}`)
}

async function video() {
  const { wav, audioArgs } = await makeAudio()
  const out = path.join(build, args.out ?? AD.out)
  const workers = Number(args.workers ?? 3)
  const { shots, close, duration, fps: pageFps } = await openPages(workers)
  const fps = Number(args.fps ?? pageFps)
  // --from / --to : ne rend qu'un passage (sans le son), à recoller ensuite dans la vidéo.
  const first = args.from ? Math.round(Number(args.from) * fps) : 0
  const partial = Boolean(args.from || args.to)
  const frames = (args.to ? Math.round(Number(args.to) * fps) : Math.round(duration * fps)) - first
  const started = Date.now()
  await run(
    FFMPEG,
    [
      '-y', '-hide_banner', '-loglevel', 'error',
      '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'png', '-i', '-',
      ...(partial ? [] : ['-i', wav]),
      '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-profile:v', 'high', '-tune', 'animation',
      '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
      ...(partial ? ['-an'] : audioArgs),
      '-movflags', '+faststart', '-shortest', out,
    ],
    {
      input: async (stdin) => {
        // Les onglets rendent en parallèle ; les images partent vers ffmpeg dans l'ordre.
        const ready = new Map()
        let next = 0
        let written = 0
        let writing = Promise.resolve()
        const pump = () =>
          (writing = writing.then(async () => {
            while (ready.has(written)) {
              const png = ready.get(written)
              ready.delete(written)
              if (!stdin.write(png)) await new Promise((r) => stdin.once('drain', r))
              written++
              if (written % 60 === 0) process.stdout.write(`\rImage ${written}/${frames}`)
            }
          }))
        const worker = async (shot) => {
          for (;;) {
            const i = next++
            if (i >= frames) return
            while (i - written > workers * 4) await new Promise((r) => setTimeout(r, 10))
            ready.set(i, await shot((first + i) / fps))
            pump()
          }
        }
        await Promise.all(shots.map(worker))
        await pump()
        stdin.end()
      },
    },
  )
  await close()
  console.log(`\rTerminé en ${((Date.now() - started) / 1000).toFixed(0)} s → ${out}`)
}

if (args.stills) await stills(args.stills.split(',').map(Number))
else if (args.sheet) await sheet()
else if (args.audio) await remux()
else await video()
