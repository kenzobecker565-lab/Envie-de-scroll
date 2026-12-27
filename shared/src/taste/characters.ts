import { MORE, TAG_LETTERS } from './moreCharacters.ts'

/**
 * La base de personnages à dessiner. Ici, ceux qui ont leurs trois repères ;
 * les autres (nom seul, « Voir un modèle » suffit) sont dans moreCharacters.ts.
 *
 * Une ligne = « Nom | difficulté 1 à 3 | repère ; repère ; repère | couleur,couleur | étiquettes ».
 * Les repères sont ce qu'il faut absolument dessiner pour qu'on reconnaisse le
 * personnage. Aucune image ni logo d'œuvre dans l'app : des noms et des mots.
 * Pour enrichir : ajouter une ligne ou un univers, les tests vérifient le reste.
 */
export const UNIVERSE_KINDS = { manga: 'Manga et anime', anim: 'Dessins animés', bd: 'BD et super-héros', jeu: 'Jeux vidéo', film: 'Films et séries', mythe: 'Mythes et contes', vivant: 'Animaux et créatures' } as const
export type UniverseKind = keyof typeof UNIVERSE_KINDS

export const CHARACTER_TAGS = {
  heros: 'les héros', mechant: 'les méchants', mignon: 'ce qui est mignon', drole: 'les personnages drôles', sombre: 'les ambiances sombres', magie: 'la magie', robot: 'les robots et la technologie',
  animal: 'les animaux', guerrier: 'les combattants', creature: 'les créatures', royal: 'les rois et les reines', aventure: 'l’aventure', nature: 'la nature', classique: 'les classiques', simple: 'les formes simples',
} as const
export type CharacterTag = keyof typeof CHARACTER_TAGS

export interface Universe { id: string; name: string; kind: UniverseKind; /** 1 à 5 : sert seulement quand on ne sait encore rien des goûts. */ fame: number }
export interface Character { id: string; name: string; universe: string; /** L'œuvre, quand l'univers en réunit plusieurs. */ work?: string; level: 1 | 2 | 3; /** Trois repères à dessiner, ou aucun. */ signs: readonly string[]; colors: readonly [string, string]; tags: readonly CharacterTag[] }

type Block = [id: string, name: string, kind: UniverseKind, fame: number, lines: string]
const BLOCKS: readonly Block[] = [
['one-piece','One Piece','manga',5,`
Luffy|2|chapeau de paille ; cicatrice sous l’œil gauche ; grand sourire|D93A2B,F2C94C|heros drole aventure
Zoro|3|trois sabres ; œil gauche fermé ; bandana au bras|3C8D4F,1F2933|heros guerrier aventure
Nami|2|longs cheveux ondulés ; tatouage à l’épaule ; bâton climatique|F2842B,3A7BD5|heros aventure
Chopper|1|chapeau à croix ; petits bois de renne ; nez bleu|E86A92,8B5E3C|mignon animal drole
Sanji|3|mèche sur un œil ; sourcil en spirale ; costume noir|F2C94C,1E2433|heros guerrier
Brook|2|squelette à coupe afro ; haut-de-forme ; canne-épée|2B2B38,F4EFE6|drole sombre
Franky|3|avant-bras énormes ; étoiles bleues ; chemise ouverte|3AA6D0,E4572E|robot drole`],
['naruto','Naruto','manga',5,`
Naruto|2|moustaches sur les joues ; bandeau frontal ; cheveux en épis|F58A1F,F7D154|heros guerrier
Sasuke|2|mèches qui encadrent le visage ; regard rouge ; cape sombre|2B3A67,C0392B|guerrier sombre
Sakura|2|cheveux courts roses ; bandeau dans les cheveux ; gants|F48FB1,B3203A|heros guerrier
Kakashi|2|masque sur le nez ; bandeau sur un œil ; cheveux penchés|A9B4C2,2F4B45|heros guerrier
Gaara|2|symbole rouge au front ; yeux cernés ; jarre dans le dos|B5432E,D9C08C|sombre guerrier
Itachi|3|cape à nuages rouges ; traits sous les yeux ; queue de cheval|1D1B26,C62828|sombre mechant
Kurama|3|renard à neuf queues ; oreilles longues ; sourire féroce|EE6C23,3A1712|creature animal`],
['dragon-ball','Dragon Ball','manga',5,`
Goku|2|cheveux en pics ; tenue orange ; ceinture bleue|F58A1F,2C5FAE|heros guerrier classique
Vegeta|2|cheveux dressés en flamme ; grand front ; bras croisés|2C4FA3,F4F1E8|guerrier royal
Piccolo|3|antennes ; oreilles pointues ; cape blanche|4F9D55,6A3FA0|heros guerrier
Freezer|2|crâne lisse violet ; longue queue ; lèvres sombres|E9E3F1,7B3FA0|mechant creature
Bulma|1|cheveux bleus ; foulard ; radar rond|53B7D8,F48FB1|heros robot
Majin Boo|1|corps tout rond ; antenne sur la tête ; cape courte|F29BC1,5B2C83|mechant drole simple
Shenron|3|long corps de serpent ; bois de cerf ; moustaches|3E9C54,F2C94C|creature magie`],
['pokemon','Pokémon','jeu',5,`
Pikachu|1|oreilles à bout noir ; joues rouges ; queue en éclair|F9D030,D93A2B|mignon animal simple
Dracaufeu|3|grandes ailes ; flamme au bout de la queue ; deux cornes|F08030,2A7F9E|creature
Bulbizarre|1|bulbe sur le dos ; taches ; petites oreilles|63B79B,3E8E5A|mignon creature nature
Salamèche|1|flamme sur la queue ; ventre clair ; grands yeux|F08A3C,F7D27A|mignon creature
Carapuce|1|carapace ; queue enroulée ; sourire|6BB5E0,B5763A|mignon creature
Évoli|1|collerette de fourrure ; longues oreilles ; queue touffue|B9793F,F3E3C3|mignon animal
Rondoudou|1|corps en ballon ; mèche enroulée ; immenses yeux|F7B6CC,3FA7B5|mignon simple
Ectoplasma|1|sourire géant ; pointes sur le dos ; yeux rouges|6B4A9E,D93A4E|sombre drole simple
Mewtwo|3|longue queue ; tube derrière la nuque ; trois doigts|D7D0DE,7B4FA3|creature sombre
Ronflex|1|ventre énorme ; yeux fermés ; petites oreilles|2F6D7A,F3E4C6|drole mignon simple`],
['demon-slayer','Demon Slayer','manga',4,`
Tanjiro|2|cicatrice au front ; boucles d’oreilles ; haori à damier|2F8F6B,1E1E26|heros guerrier
Nezuko|2|bambou dans la bouche ; ruban ; longs cheveux dégradés|F29BB5,E4703A|heros mignon
Zenitsu|2|coupe au bol jaune ; haori à triangles ; air paniqué|F7C531,F4F1E8|drole guerrier
Inosuke|3|tête de sanglier ; torse nu ; deux lames ébréchées|5A6C8C,B8A58B|drole guerrier animal`],
['snk','L’Attaque des Titans','manga',4,`
Eren|2|cheveux mi-longs ; regard dur ; veste à ailes|4C6B4F,6B4A33|heros sombre
Mikasa|2|écharpe rouge ; cheveux noirs courts ; harnais|B3202A,23232C|guerrier sombre
Livaï|3|cheveux rasés sur les côtés ; foulard blanc ; deux lames|2F4B45,F4F1E8|guerrier sombre
Le Titan colossal|3|muscles à nu ; dents visibles ; vapeur|B5432E,7A1F1F|creature mechant`],
['ghibli','Studio Ghibli','anim',5,`
Totoro|1|ventre à chevrons ; oreilles pointues ; parapluie|7D8794,EFE7D3|mignon creature nature simple
Chihiro|2|queue de cheval ; tunique rose ; grands yeux inquiets|E8829A,5B3A29|heros magie
Sans-Visage|1|masque blanc ; corps d’ombre ; traits violets|1F1B24,F4F1E8|sombre magie simple
Kiki|1|gros nœud rouge ; robe sombre ; balai|3B2C52,D9303E|heros magie
Jiji|1|chat noir ; oreilles immenses ; yeux ronds|23222B,F2C94C|mignon animal simple
Princesse Mononoké|3|marques rouges au visage ; cape de fourrure ; dague|D9303E,F4F1E8|guerrier nature
Calcifer|1|petite flamme ; bouche ouverte ; yeux ronds|F2642B,F9D030|drole magie simple
Ponyo|1|robe rouge ; cheveux ébouriffés ; sourire|E4433A,F59A3C|mignon nature`],
['my-hero','My Hero Academia','manga',4,`
Deku|2|cheveux verts en bataille ; taches de rousseur ; gants|2F9E6B,D9303E|heros guerrier
Bakugo|3|cheveux explosifs ; gantelets grenades ; regard furieux|F2C94C,E4703A|guerrier drole
Todoroki|2|cheveux moitié blancs moitié rouges ; cicatrice à l’œil ; glace et feu|D9303E,8FC9E8|heros
All Might|3|deux mèches en V ; sourire géant ; cape|2C4FA3,F7D154|heros classique`],
['jjk','Jujutsu Kaisen','manga',4,`
Gojo|2|bandeau sur les yeux ; cheveux blancs dressés ; col haut|2B2F4A,DDE9F2|heros magie
Yuji|2|cheveux roses ; capuche rouge ; marques sous les yeux|F29BB5,C0392B|heros guerrier
Sukuna|3|tatouages au visage ; quatre yeux ; sourire cruel|B3202A,1D1B26|mechant sombre
Megumi|2|cheveux en épines ; uniforme ; ombres de chiens|2B3A67,16161D|sombre magie`],
['sailor-moon','Sailor Moon','manga',3,`
Sailor Moon|3|deux macarons à longues couettes ; diadème ; nœud marin|F7D154,2C5FAE|heros magie classique
Luna|1|chat noir ; croissant au front ; yeux malins|2B2440,F2C94C|animal mignon simple
Tuxedo Mask|3|haut-de-forme ; masque blanc ; rose rouge|1E1E26,C0263A|heros classique`],
['carnets','Death Note et Fullmetal Alchemist','manga',3,`
L|1|assis accroupi ; cernes ; pouce à la bouche|F4F1E8,2A3A5C|sombre simple
Ryuk|3|yeux ronds fous ; épaules à plumes ; pomme|1B1A22,C0263A|sombre creature mechant
Edward Elric|2|tresse blonde ; manteau rouge ; bras de métal|F2C94C,B3202A|heros magie
Alphonse Elric|3|armure géante ; pointe sur le casque ; yeux lumineux|8D99A6,D9303E|heros robot`],
['disney','Disney','anim',5,`
Mickey|1|deux oreilles rondes ; gants blancs ; short à boutons|1E1E22,D9303E|classique simple
Donald|1|bec ; béret de marin ; queue en pointe|3A7BD5,F7C531|drole animal classique
Stitch|2|oreilles immenses ; gros nez ; griffes|3E6FC0,8FC9E8|mignon creature drole
Simba|2|crinière de feu ; regard fier ; queue à pinceau|E08A2E,A8432B|animal royal
Ariel|2|queue de sirène ; longs cheveux rouges ; coquillages|D9303E,2F9E8B|royal magie
Elsa|2|tresse sur l’épaule ; robe de glace ; flocons|8FC9E8,F3EAD2|royal magie
Olaf|1|nez carotte ; trois boules de neige ; brindilles|F1F5F9,F2842B|drole mignon simple
Maléfique|3|deux cornes ; col immense ; corbeau|2A1F3D,7AB648|mechant magie royal
Le Génie|2|barbiche ; bracelets dorés ; corps en fumée|3AA6D0,F2C94C|drole magie
Vaiana|2|collier au cœur de pierre ; cheveux bouclés ; rame|2F9E8B,E4703A|heros aventure nature`],
['pixar','Pixar','anim',4,`
Woody|2|chapeau de cow-boy ; étoile de shérif ; foulard|D9A441,6B4A33|heros classique
Buzz l’Éclair|3|casque bulle ; ailes ; boutons sur le torse|EDEFF2,7AB648|heros robot
Bob Razowski|1|un seul œil ; corps en boule ; petites cornes|8CCB3F,F4F1E8|drole simple creature
Sulli|2|fourrure à taches ; petites cornes ; gros sourcils|3FA7B5,7B4FA3|mignon creature
Wall-E|2|yeux jumelles ; chenilles ; corps en cube|D9A441,6B6F76|robot mignon
Némo|1|bandes blanches ; petite nageoire ; grands yeux|F2712B,F4F1E8|animal mignon simple
Rémy|1|grandes oreilles ; toque ; cuillère|6C7A89,E8829A|animal mignon
Tristesse|1|corps en goutte ; grosses lunettes ; col roulé|3E6FC0,8FC9E8|mignon drole simple`],
['dreamworks','Shrek et Dragons','anim',4,`
Shrek|1|oreilles trompettes ; gilet ; large sourire|8CB33F,7A5230|drole creature
L’Âne|1|grandes dents ; longues oreilles ; crinière courte|8D99A6,3B3F46|drole animal
Le Chat Potté|2|chapeau à plume ; bottes ; yeux immenses|E08A2E,1E1E26|animal drole aventure
Krokmou|2|corps noir lisse ; pupilles rondes ; demi-queue rouge|23222B,7AB648|creature mignon`],
['simpson','Les Simpson','anim',4,`
Homer|1|deux cheveux ; barbe naissante ; gros ventre|F9D030,3A7BD5|drole classique simple
Bart|1|cheveux en dents de scie ; tee-shirt ; skateboard|F9D030,E4572E|drole simple
Marge|1|chevelure très haute ; collier de perles ; robe droite|3A6FC0,7AB648|drole simple
Lisa|1|coiffure en étoile ; perles ; saxophone|F9D030,D9303E|drole simple`],
['cartoons','Dessins animés cultes','anim',4,`
Bob l’éponge|1|corps carré plein de trous ; deux grandes dents ; cravate|F7D93B,A8653A|drole simple
Patrick|1|corps en étoile ; short à fleurs ; bouche ouverte|F28FA8,8CCB3F|drole simple
Scooby-Doo|2|long museau ; collier à médaille ; taches|A5682F,3FA7B5|animal drole classique
La Panthère rose|2|silhouette très longue ; moustaches ; queue en crochet|F29BC1,F7D154|animal drole classique
Tom|2|sourcils épais ; joues claires ; moustaches|7D8FA3,F4F1E8|animal drole classique
Jerry|1|oreilles rondes ; petit ventre ; sourire|B5763A,F3E3C3|animal drole mignon
Bugs Bunny|2|longues oreilles ; dents ; carotte|A9B0B8,F2842B|animal drole classique
Finn|1|bonnet à oreilles ; yeux en points ; sac à dos|8FD0EE,8CCB3F|heros aventure simple
Jake|1|gros yeux ; joues tombantes ; bras élastiques|F2B632,6B4A33|drole animal simple
Garfield|1|rayures ; paupières lourdes ; gros ventre|F2842B,1E1E22|animal drole simple`],
['avatar','Avatar, le dernier maître de l’air','anim',3,`
Aang|1|flèche bleue sur le crâne ; tunique ; bâton|F2A33A,3A9BD5|heros magie aventure
Zuko|2|cicatrice sur l’œil ; chignon ; flammes|B3202A,2A1F1F|guerrier royal
Toph|2|gros chignon ; bandeau ; yeux clairs|7AB648,EFE3C0|guerrier drole
Appa|1|flèche sur la tête ; six pattes ; deux cornes|F4F1E8,A5763F|animal mignon creature`],
['marvel','Marvel','bd',5,`
Spider-Man|3|toile sur le masque ; grands yeux blancs ; araignée au torse|D9303E,2C4FA3|heros classique
Iron Man|3|casque à fente ; réacteur rond ; plaques|B3202A,F2C94C|heros robot
Hulk|3|muscles énormes ; mèches noires ; short déchiré|5FA843,5B3A83|heros creature
Captain America|2|bouclier à étoile ; lettre au front ; bandes|2C5FAE,D9303E|heros guerrier classique
Thor|3|marteau ; cape rouge ; casque ailé|3A7BD5,D9303E|heros guerrier classique
Black Panther|2|oreilles de félin ; collier de griffes ; combinaison noire|1E1B2E,8E6BC9|heros royal
Groot|2|écorce ; yeux ronds ; petites feuilles|8B5E3C,7AB648|creature nature mignon
Rocket Raccoon|2|masque de raton ; queue rayée ; gros canon|8B6B4E,E4703A|animal drole robot
Venom|3|langue immense ; dents ; yeux déchirés|16161D,F4F1E8|mechant creature sombre
Loki|2|cornes dorées ; sourire en coin ; cape verte|2F7D4F,D9B13B|mechant magie royal`],
['dc','DC','bd',4,`
Batman|2|oreilles pointues ; cape déchiquetée ; symbole au torse|23262F,F2C94C|heros sombre classique
Superman|2|mèche en S ; cape rouge ; bouclier au torse|2C5FAE,D9303E|heros classique
Wonder Woman|3|diadème ; bracelets ; lasso|C0263A,F2C94C|heros guerrier royal
Le Joker|2|sourire démesuré ; cheveux verts ; costume violet|6B3FA0,5FA843|mechant drole sombre
Harley Quinn|2|deux couettes de couleur ; batte ; maquillage|D9303E,3A7BD5|mechant drole
Robin|2|masque ; cape courte ; bottes|D9303E,F2C94C|heros aventure`],
['bd-franco','BD franco-belge','bd',5,`
Astérix|1|casque à ailes ; grande moustache ; petite taille|F2C94C,D9303E|heros drole classique
Obélix|1|pantalon rayé ; nattes ; menhir|3A7BD5,E08A2E|drole classique
Idéfix|1|tout petit ; taches ; oreilles dressées|F4F1E8,1E1E22|animal mignon simple
Tintin|1|houppette ; pantalon de golf ; pull|3AA6D0,E0A24A|heros aventure classique simple
Milou|1|poil blanc ; museau court ; oreilles pliées|F4F1E8,8D99A6|animal mignon simple
Capitaine Haddock|2|grosse barbe ; casquette ; ancre sur le pull|2C4FA3,1E1E22|drole aventure classique
Lucky Luke|2|chapeau ; foulard ; mèche au front|F2C94C,D9303E|heros aventure classique
Gaston|1|nez rond ; pull trop court ; espadrilles|5FA843,3A5C8C|drole classique
Le Marsupilami|2|queue interminable ; taches noires ; museau rond|F7D13B,1E1E22|animal drole nature
Un Schtroumpf|1|bonnet ; corps rond ; petite queue|3A9BD5,F4F1E8|mignon simple classique
Titeuf|1|mèche jaune géante ; petits yeux ; baskets|F9D030,D9303E|drole simple`],
['mario','Super Mario','jeu',5,`
Mario|1|casquette ; moustache ; salopette|D9303E,2C5FAE|heros classique aventure
Luigi|1|plus grand et mince ; moustache lisse ; casquette|3E9C54,2C4FA3|heros drole
Peach|2|couronne ; longue robe ; gants|F4A6C0,F7D154|royal
Yoshi|1|gros nez rond ; selle ; crête|6BBF4B,D9303E|mignon creature
Bowser|3|carapace à pointes ; cornes ; crinière|E08A2E,3E8E41|mechant creature royal
Toad|1|chapeau champignon ; gilet ; bras ouverts|F4F1E8,D9303E|mignon simple
Boo|1|boule blanche ; petites mains ; langue|F1F3F7,D9303E|mignon simple sombre`],
['zelda','Zelda','jeu',4,`
Link|2|oreilles pointues ; épée et bouclier ; cheveux clairs|3E9C54,3A7BD5|heros aventure guerrier
Princesse Zelda|3|diadème ; oreilles pointues ; robe à motifs|F3E3C3,7B4FA3|royal magie
Ganondorf|3|front large ; barbe ; bijoux dorés|2B2A33,E4703A|mechant guerrier royal
Un Korogu|1|masque en feuille ; petites mains ; hochet|7AB648,A5763F|mignon nature simple`],
['jeux-cultes','Héros de jeux vidéo','jeu',5,`
Pac-Man|1|cercle sans part ; quatre fantômes ; points|F9DC2B,2C3FA3|simple classique
Kirby|1|boule ; joues roses ; gros pieds|F7A8C4,D9303E|mignon simple
Crash Bandicoot|2|sourire énorme ; mèche ; gants|F2842B,2C5FAE|drole animal
Steve de Minecraft|1|tête en cube ; bras droits ; pioche|3FA7B5,5B4A9E|simple aventure
Un Creeper|1|visage en pixels ; corps vertical ; quatre pattes|4FA84A,1E2A1E|creature simple mechant
Lara Croft|3|tresse ; sac à dos ; piolet|3E7C74,8B5E3C|heros aventure
Cuphead|2|tête en tasse ; paille ; gants|D9303E,F4F1E8|drole classique
Hollow Knight|1|masque à deux cornes ; cape ; clou|E9EDF2,2B3A55|sombre simple guerrier
Pikmin|1|feuille sur la tête ; long nez ; corps fin|D9303E,7AB648|mignon nature simple
Un crewmate d’Among Us|1|corps en capsule ; visière ; sac à dos|D9303E,8FC9E8|simple drole
Marie d’Animal Crossing|1|chien à grelot ; chignon ; gilet|F7D154,5FA843|mignon animal`],
['combat','Combat et légendes du jeu','jeu',4,`
Ryu|3|bandeau rouge ; kimono déchiré ; gants|F4F1E8,D9303E|guerrier classique
Chun-Li|3|deux chignons ; bracelets à pointes ; robe bleue|3A7BD5,F2C94C|guerrier classique
Scorpion|3|masque ; yeux blancs ; chaîne à dard|F2B632,1E1E22|guerrier sombre
Cloud Strife|3|cheveux en pointes ; épée géante ; épaulière|F2D16B,3B3A5C|heros guerrier
Kratos|3|tatouage rouge ; barbe ; hache|E3DDD3,B3202A|guerrier sombre
Geralt de Riv|3|cheveux blancs ; deux épées ; médaillon de loup|D9DCE1,3B3F46|guerrier sombre magie`],
['star-wars','Star Wars','film',5,`
Dark Vador|2|casque évasé ; grille ; cape|1B1C22,D9303E|mechant classique sombre
Grogu|1|oreilles immenses ; grand manteau ; yeux noirs|8FB573,C8B48C|mignon creature simple
Yoda|2|oreilles horizontales ; rides ; canne|8FA85A,B59B73|heros classique creature
R2-D2|2|dôme ; trois pieds ; panneaux|EDEFF2,2C5FAE|robot mignon
Chewbacca|3|fourrure partout ; cartouchière ; petit museau|7A5230,3B2A1E|creature classique
Princesse Leia|1|deux macarons ; robe blanche ; ceinture|F4F1E8,5B3A29|heros royal classique
Un Stormtrooper|2|casque blanc ; visière noire ; tubes|F1F3F5,1E1E22|mechant classique
Le Mandalorien|3|casque en T ; cape ; épaulières|8D99A6,5B3A29|heros guerrier`],
['harry-potter','Harry Potter','film',5,`
Harry Potter|1|lunettes rondes ; éclair au front ; écharpe|8E1F2F,F2C94C|heros magie classique
Hermione|2|cheveux touffus ; baguette ; pile de livres|8E1F2F,8B5E3C|heros magie
Dobby|2|oreilles de chauve-souris ; grands yeux ; chaussette|B59B83,8FA8A0|mignon creature magie
Hagrid|2|barbe immense ; grand manteau ; parapluie rose|5B3A29,E8829A|drole magie
Voldemort|2|pas de nez ; crâne chauve ; longs doigts|DDE3DC,1F2A24|mechant magie sombre
Hedwige|2|chouette blanche ; grands yeux ; ailes ouvertes|F4F6F8,F2C94C|animal magie`],
['seigneur','Le Seigneur des anneaux','film',4,`
Gandalf|2|chapeau pointu ; longue barbe ; bâton|A9B0B8,6B7280|heros magie classique
Gollum|2|yeux énormes ; quelques cheveux ; corps maigre|C9C3A5,5B6B5A|sombre creature
Frodon|2|cheveux bouclés ; anneau en collier ; pieds nus|5B7A4A,F2C94C|heros aventure
Legolas|3|longs cheveux clairs ; oreilles pointues ; arc|EAD9A0,5B7A4A|heros guerrier nature`],
['tim-burton','Univers gothiques','film',4,`
Jack Skellington|1|crâne rond ; costume rayé ; nœud chauve-souris|1B1B22,F4F1E8|sombre classique simple
Sally|2|visage cousu ; robe en patchwork ; longs cheveux|B3303A,6B8FA8|sombre
Mercredi Addams|1|deux nattes ; col blanc ; regard fixe|16161D,F1F1F1|sombre simple classique
La Chose|1|une main coupée ; coutures ; posée sur les doigts|C9A98C,3B2F2F|sombre drole simple
Edward aux mains d’argent|3|ciseaux aux mains ; cheveux en bataille ; cicatrices|1E1E26,A9B4C2|sombre classique
Beetlejuice|2|costume à rayures ; cernes ; cheveux verts|F4F1E8,5FA843|drole sombre
Dracula|2|col montant ; canines ; cheveux plaqués|16161D,B3202A|mechant classique sombre
Frankenstein|1|crâne plat ; boulons au cou ; cicatrice|7AA66A,3B3F46|classique creature simple`],
['cinema-culte','Cinéma culte','film',4,`
Godzilla|3|plaques dorsales ; longue queue ; mâchoire ouverte|4A5B5C,3AA6D0|creature classique
King Kong|3|poings fermés ; front bas ; torse large|3B2F2B,8B5E3C|creature animal classique
E.T.|1|long cou ; doigt lumineux ; grosse tête|A5764E,F2842B|mignon creature classique
Gizmo|1|oreilles larges ; fourrure ; petites mains|B5763A,F4F1E8|mignon creature
Un Minion|1|corps en capsule ; lunettes ; salopette|F9D030,2C5FAE|drole mignon simple
Un Na’vi d’Avatar|3|yeux dorés ; oreilles hautes ; longue tresse|3A7BC0,F2C94C|nature guerrier creature
Terminator|3|crâne de métal ; œil rouge ; pistons|8D99A6,D9303E|robot mechant
Eleven de Stranger Things|1|cheveux ras ; robe ; bras tendu|F4A6C0,3A6FC0|heros magie
Le Démogorgon|3|tête en pétales ; dents ; longs bras|7A3B3B,1F2430|creature mechant sombre`],
['mythologie','Mythologie','mythe',4,`
Méduse|3|cheveux en serpents ; regard perçant ; écailles|4F9D6B,D9B13B|creature mechant classique
Pégase|3|cheval ailé ; crinière au vent ; nuages|F4F6F8,8FC9E8|animal magie classique
Anubis|2|tête de chacal ; oreilles hautes ; pagne|1E1E26,D9B13B|sombre royal classique
Le Minotaure|3|tête de taureau ; cornes ; hache|6B4330,B3202A|creature guerrier classique
Poséidon|3|trident ; barbe en vagues ; couronne|2C6FA3,8FD0C8|royal classique magie
Cerbère|3|trois têtes ; collier ; crocs|2B2A33,E4572E|creature animal sombre
Athéna|3|casque à crête ; chouette ; lance|D9B13B,F4F1E8|guerrier royal classique
Un phénix|3|ailes en flammes ; longue queue ; bec courbé|F2642B,F9C531|creature magie animal
Un kitsune|2|renard à plusieurs queues ; marques au front ; flammes|F4F1E8,D9303E|animal magie creature`],
['contes','Contes et légendes','mythe',4,`
Le Petit Chaperon rouge|1|capuche ; panier ; loup dans l’ombre|D9303E,3E6B4A|classique nature
Le Grand Méchant Loup|2|crocs ; longues oreilles ; griffes|4A4E5C,B3202A|mechant animal classique
Alice|1|serre-tête ; tablier ; grandes chaussettes|6BB5E0,F4F1E8|heros magie classique
Le Chat du Cheshire|2|sourire flottant ; rayures ; queue touffue|A24FA8,F28FB8|drole animal magie
Le Chapelier fou|2|chapeau géant ; étiquette ; tasse de thé|5FA843,E4703A|drole magie classique
Pinocchio|1|long nez ; chapeau à plume ; bras articulés|F2C94C,D9303E|classique drole
Peter Pan|2|bonnet à plume ; collants ; poings sur les hanches|5FA843,D9303E|heros aventure classique
Le Capitaine Crochet|2|crochet ; longue moustache ; chapeau à plume|B3202A,1E1E26|mechant aventure classique
La Reine de cœur|2|petite couronne ; robe à cœurs ; air furieux|D9303E,1E1E22|mechant royal
Merlin|2|longue barbe ; chapeau étoilé ; hibou|3A5CA8,F4F1E8|magie classique
Robin des Bois|2|capuche ; arc ; plume|4F8A4A,8B5E3C|heros aventure nature
Le Petit Prince|1|écharpe ; petite planète ; rose|F2C94C,6BB5E0|classique simple mignon`],
['creatures','Créatures fantastiques','vivant',4,`
Un dragon endormi|3|corps enroulé ; écailles ; fumée au nez|3E8E5A,E4703A|creature magie
Un petit fantôme|1|drap qui flotte ; deux yeux ; petits bras|F1F3F7,B9A7E8|simple mignon sombre
Une sorcière|2|chapeau tordu ; chaudron ; balai|3B2C52,7AB648|magie sombre
Un robot jardinier|2|antenne ; pot de fleurs ; roue|8D99A6,7AB648|robot nature mignon
Une licorne|2|corne torsadée ; crinière ; étoiles|F4E6F5,B48AE0|magie mignon animal
Un kraken|3|tentacules ; œil immense ; bateau|2F6D7A,E4703A|creature aventure
Un golem de pierre|2|blocs ; mousse ; yeux lumineux|7D8794,7AB648|creature nature
Une sirène des abysses|3|écailles ; lumière ; algues|1F4B66,5FD0C0|creature nature magie
Un gobelin voleur|2|oreilles longues ; sac ; sourire|7AA64A,8B5E3C|creature drole
Un chevalier minuscule|1|casque trop grand ; épée ; cape|A9B4C2,D9303E|mignon guerrier simple
Un astronaute perdu|2|casque rond ; tuyaux ; étoiles|EDEFF2,2B3A67|aventure robot
Un pirate|2|bandeau ; perroquet ; barbe|B3202A,1E1E26|aventure drole classique`],
['animaux','Animaux','vivant',4,`
Un chat qui dort|1|corps en boule ; oreilles ; queue sur le nez|E0A24A,F3E3C3|animal mignon simple
Un renard|2|museau fin ; queue touffue ; pattes sombres|E4703A,F4F1E8|animal nature
Un hibou|1|grands disques autour des yeux ; ailes repliées ; serres|8B5E3C,F2C94C|animal nature simple
Un loup|3|fourrure du cou ; oreilles droites ; regard|7D8794,2B3A55|animal sombre nature
Un panda|1|taches aux yeux ; corps rond ; bambou|1E1E22,F4F1E8|animal mignon simple
Une grenouille|1|yeux sur le dessus ; cuisses pliées ; large bouche|6BBF4B,F2C94C|animal nature simple
Un axolotl|1|branchies en plumes ; sourire ; petites pattes|F7B6CC,E85B7A|animal mignon simple
Une pieuvre|2|tête ronde ; huit bras ; ventouses|C0504A,F2A07B|animal nature
Un cerf|3|grands bois ; long cou ; oreilles|A5763F,3E6B4A|animal nature royal
Un requin|2|aileron ; dents ; branchies|5B7A94,E9EDF2|animal sombre
Un caméléon|2|œil en cône ; queue en spirale ; pattes pinces|5FB84A,F2C94C|animal nature drole
Un corgi|1|pattes courtes ; grandes oreilles ; langue|E0A04A,F4F1E8|animal mignon drole
Un lion|3|crinière ; museau large ; regard|D99A3A,7A4A23|animal royal
Un manchot|1|ventre blanc ; ailerons ; bec|23262F,F2A33A|animal mignon simple
Un T-rex|2|petits bras ; énorme tête ; longue queue|5B8A4A,B3452E|creature animal
Un tricératops|2|trois cornes ; collerette ; bec|7A8F5A,D9A441|creature animal`],
['sonic','Sonic','jeu',4,`
Sonic|2|pics vers l’arrière ; yeux qui se rejoignent ; baskets|2C5FD5,D9303E|heros animal classique`],
['lol','League of Legends et Arcane','jeu',5,`
Jinx|3|deux tresses immenses ; tatouages de nuages ; yeux roses|3AA6D0,E85B9C|mechant drole
Vi|3|cheveux rasés d’un côté ; gants géants ; tatouage à la joue|E85B7A,3A4A7A|heros guerrier`],
]

const slug = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’]/g, '-').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** Sans couleurs relevées, la carte prend une teinte qui va avec l'ambiance. */
const MOODS: readonly [CharacterTag | undefined, readonly (readonly [string, string])[]][] = [
  ['sombre', [['#2B2440', '#B48AE0'], ['#1F2A3D', '#E4703A'], ['#3A1F2B', '#F2A07B']]],
  ['nature', [['#3E8E5A', '#F2C94C'], ['#2F6D7A', '#A8D08D']]],
  ['mignon', [['#F7B6CC', '#7B5EA7'], ['#FBD38D', '#E4703A'], ['#A9DCE3', '#F48FB1']]],
  ['magie', [['#5B3FA0', '#F2C94C'], ['#3A5CA8', '#F48FB1']]],
  ['mechant', [['#7A1F2B', '#F2C94C'], ['#4A2C5E', '#7AB648']]],
  ['robot', [['#4A6076', '#6BD0E8'], ['#8D99A6', '#E4572E']]],
  ['drole', [['#F9C846', '#D93A2B'], ['#F58A1F', '#2C5FAE']]],
  ['guerrier', [['#B5432E', '#F4E3B5'], ['#2C4FA3', '#F2C94C'], ['#2F6B4F', '#F2A33A']]],
  [undefined, [['#2F6D9A', '#F2C94C'], ['#E4703A', '#FBE3C0'], ['#3C8D7A', '#F7B6CC']]],
]
const moodColors = (id: string, tags: readonly CharacterTag[]) => {
  const pairs = MOODS.find(([tag]) => !tag || tags.includes(tag))![1]
  return pairs[[...id].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % pairs.length]!
}

interface Named { universe: string; name: string; work?: string; level: 1 | 2 | 3; tags: CharacterTag[] }
const universes = new Map<string, Universe>(BLOCKS.map(([id, name, kind, fame]) => [id, { id, name, kind, fame }]))
const named = MORE.trim().split('\n').flatMap((line): Named[] => {
  const [universe, title, kind, fame, entries] = line.split('|') as [string, string, string, string, string]
  const known = universes.get(universe)
  universes.set(universe, known ? { ...known, name: title || known.name } : { id: universe, name: title, kind: kind as UniverseKind, fame: Number(fame) })
  let work: string | undefined
  // « , » sépare les personnages ; un titre d'œuvre peut donc contenir tout le reste.
  return entries.split(', ').flatMap((entry) => {
    if (entry.startsWith('@')) { work = entry.slice(1); return [] }
    const [, name, own, level, letters] = /^(.+?)(?: \(([^)]+)\))?:([123])([a-z]*)$/.exec(entry)!
    const from = own ?? work
    return [{ universe, name: name!, ...(from ? { work: from } : {}), level: Number(level) as 1 | 2 | 3, tags: [...letters!].map((letter) => TAG_LETTERS[letter]!) }]
  })
})

export const UNIVERSES: readonly Universe[] = [...universes.values()]
export const CHARACTERS: readonly Character[] = [
  ...BLOCKS.flatMap(([universe, , , , lines]) => lines.trim().split('\n').map((line): Character => {
    const [name, level, signs, colors, tags] = line.split('|').map((part) => part.trim()) as [string, string, string, string, string]
    const [first, second] = colors.split(',').map((color) => `#${color}`) as [string, string]
    return { id: `${universe}.${slug(name)}`, name, universe, level: Number(level) as 1 | 2 | 3, signs: signs.split(' ; '), colors: [first, second], tags: tags.split(' ') as CharacterTag[] }
  })),
  ...named.map((character): Character => {
    const id = `${character.universe}.${slug(character.name)}`
    return { id, ...character, signs: [], colors: moodColors(id, character.tags) }
  }),
]

const BY_ID = new Map(CHARACTERS.map((character) => [character.id, character]))
const UNIVERSE_BY_ID = new Map(UNIVERSES.map((universe) => [universe.id, universe]))
/** Rangés ailleurs depuis : les dessins déjà faits gardent leur nom. */
const MOVED: Readonly<Record<string, string>> = { 'jeux-cultes.sonic': 'sonic.sonic', 'combat.jinx-d-arcane': 'lol.jinx', 'combat.vi-d-arcane': 'lol.vi' }
export const getCharacter = (id: string): Character | undefined => BY_ID.get(MOVED[id] ?? id)
export const getUniverse = (id: string): Universe => UNIVERSE_BY_ID.get(id)!
/** D'où il vient : l'œuvre exacte si on la connaît, sinon l'univers. */
export const originOf = (character: Character): string => character.work ?? getUniverse(character.universe).name
