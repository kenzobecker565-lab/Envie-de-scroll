/**
 * Un film par ligne : titre | année | minutes | genres | ambiances | notoriété (1 à 5) | pays | réalisateur | âge | film précédent.
 * Source : Wikidata (CC0), relu et corrigé à la main. Un film « 16 » se cherche et compte dans les goûts, mais n'est jamais proposé.
 */
export const FILM_DATA = `
300|2007|116|gue act hist|reflechir vibrer pleurer|5||Zack Snyder|12
8 Mile|2002|106|mus dra|vibrer|5||Curtis Hanson
Aladdin|1992|91|anim mus fan|rever|5
Alibi.com|2017|90|com|rire|5|fr|Philippe Lacheau
Alien|1979|117|hor sf|trembler|5||Ridley Scott|12
Anastasia|1997|94|anim mus fan|rever|5
Arrête-moi si tu peux|2002|140|com pol bio|rire reflechir vibrer|5||Steven Spielberg
Arthur et les Minimoys|2006|100|anim fan av|rever vibrer|5|fr|Luc Besson
Astérix et Obélix contre César|1999|105|com av|rire|5|fr|Claude Zidi
Astérix : Le Domaine des dieux|2014|85|anim com av|rire|5|fr
Astérix : Le Secret de la potion magique|2018|85|anim com av|rire|5|fr
Avatar|2009|162|sf av act|rever vibrer|5||James Cameron
Avengers|2012|142|act sf av|vibrer rire|5||Joss Whedon
Avengers : Endgame|2019|181|act av|vibrer|5||||avengers-infinity-war-2018
Avengers : Infinity War|2018|149|sf act av|vibrer rever|5||||avengers-l-ere-d-ultron-2015
Avengers : L’Ère d’Ultron|2015|141|sf act|vibrer|5||Joss Whedon||avengers-2012
Barbie|2023|114|com fan|rire reflechir|5||Greta Gerwig
Batman Begins|2005|140|act pol thr|vibrer|5||Christopher Nolan
Black Panther|2018|134|act sf|vibrer|5||Ryan Coogler
Black Swan|2010|108|thr dra|trembler reflechir|5||Darren Aronofsky
Blade Runner|1982|112|sf act pol|vibrer reflechir|5||Ridley Scott
Braveheart|1995|177|gue act bio|reflechir vibrer pleurer|5||Mel Gibson
Captain America : First Avenger|2011|124|sf act av|vibrer rever|5||Joe Johnston
Cars|2006|116|anim com|rire rever|5
Coco|2017|109|anim fan mus|pleurer rever|5
Coraline|2009|101|anim fan hor|trembler rever|5||Henry Selick
Cyrano de Bergerac|1990|138|rom com dra|pleurer rire|5|fr|Jean-Paul Rappeneau
Deadpool|2016|108|act com|rire vibrer|5||Tim Miller|12
Deadpool & Wolverine|2024|127|act com|rire vibrer|5||Shawn Levy|12|deadpool-2-2018
Dirty Dancing|1987|96|rom mus dra|rever|5||Emile Ardolino
Django Unchained|2012|165|wes act hist|vibrer|5||Quentin Tarantino|12
Dune : Deuxième partie|2024|165|sf av act|rever vibrer|5||Denis Villeneuve||dune-2021
Edge of Tomorrow|2014|113|sf act|vibrer|5||Doug Liman
Edward aux mains d’argent|1990|105|fan rom|pleurer rever|5||Tim Burton
Encanto : La fantastique famille Madrigal|2021|109|anim mus fan|rever pleurer|5
Eternal Sunshine of the Spotless Mind|2004|104|rom sf dra|pleurer rever|5||Michel Gondry
Fight Club|1999|139|thr dra|reflechir vibrer|5||David Fincher|16
Forrest Gump|1994|142|dra com rom|pleurer rire|5||Robert Zemeckis
Get Out|2017|104|hor thr|trembler reflechir|5||Jordan Peele|12
Ghost|1990|122|rom fan dra|pleurer|5||Jerry Zucker
Gladiator|2000|155|act hist dra|vibrer pleurer|5||Ridley Scott
Gone Girl|2014|149|thr pol|reflechir trembler|5||David Fincher
Gravity|2013|91|sf thr|vibrer trembler|5||Alfonso Cuarón
Grease|1978|110|mus com rom|rire rever|5||Randal Kleiser
Green Book : Sur les routes du Sud|2018|130|dra com bio|rire pleurer|5||Peter Farrelly
Harry Potter et la Chambre des secrets|2002|161|fan av fam|rever|5||Chris Columbus||harry-potter-a-l-ecole-des-sorciers-2001
Harry Potter et la Coupe de feu|2005|151|fan av|rever vibrer|5||Mike Newell||harry-potter-et-le-prisonnier-d-azkaban-2004
Harry Potter et le Prince de sang-mêlé|2009|147|fan|rever|5||David Yates||harry-potter-et-l-ordre-du-phenix-2007
Harry Potter et le Prisonnier d’Azkaban|2004|141|sf fan av|rever|5||Alfonso Cuarón||harry-potter-et-la-chambre-des-secrets-2002
Harry Potter et les Reliques de la Mort, partie 1|2010|147|fan act av|rever vibrer|5||David Yates||harry-potter-et-le-prince-de-sang-mele-2009
Harry Potter et les Reliques de la Mort, partie 2|2011|130|fan av|rever|5||David Yates||harry-potter-et-les-reliques-de-la-mort-partie-1-2010
Harry Potter et l’Ordre du Phénix|2007|133|fan fam|rever|5||David Yates||harry-potter-et-la-coupe-de-feu-2005
Harry Potter à l’école des sorciers|2001|152|fan av|rever|5||Chris Columbus
Hatchi|2009|93|dra fam|pleurer|5||Lasse Hallström
Hercule|1997|92|anim mus fan|rever|5
Il faut sauver le soldat Ryan|1998|169|gue act dra|reflechir pleurer vibrer|5||Steven Spielberg
Inception|2010|148|sf act|reflechir vibrer|5||Christopher Nolan
Inglourious Basterds|2009|153|gue act|vibrer rire|5||Quentin Tarantino|12
Interstellar|2014|169|sf dra|rever reflechir pleurer|5||Christopher Nolan
Into the Wild|2007|148|av dra bio|reflechir rever|5||Sean Penn
Intouchables|2011|112|com dra|rire pleurer|5|fr
Iron Man|2008|126|sf act av|vibrer rever|5||Jon Favreau
Iron Man 2|2010|124|sf act av|vibrer rever|5||Jon Favreau||iron-man-2008
John Wick|2014|101|act|vibrer|5|||12
Jojo Rabbit|2019|108|com gue dra|rire pleurer|5||Taika Waititi
Joker|2019|122|dra thr|reflechir|5||Todd Phillips|12
Jurassic Park|1993|127|sf av|trembler vibrer|5||Steven Spielberg
Kill Bill : Volume 1|2003|110|act|vibrer|5||Quentin Tarantino|16
Kirikou et la Sorcière|1998|71|anim fan av|rever|5|fr|Michel Ocelot
Kung Fu Panda|2008|92|anim act com|vibrer rire rever|5
La Belle et la Bête|1991|84|anim mus fan|rever|5
La Cité de la peur|1994|99|com pol|rire|5|fr|Alain Berbérian
La Grande Vadrouille|1966|125|com gue|rire|5|fr|Gérard Oury
La La Land|2016|128|mus rom|rever pleurer|5||Damien Chazelle
La Ligne verte|1999|189|dra fan|pleurer|5||Frank Darabont|12
La Liste de Schindler|1993|195|gue hist dra|pleurer reflechir|5||Steven Spielberg
La Momie|1999|124|av fan act|vibrer rire|5||Stephen Sommers
La Petite Sirène|1989|83|anim mus fan|rever|5
La Princesse et la Grenouille|2009|91|anim mus fan|rever|5
La Reine des neiges|2013|101|anim mus fan|rever|5
La Reine des neiges 2|2019|103|anim mus fan|rever|5||||la-reine-des-neiges-2013
La vie est belle|1997|116|dra com gue|pleurer rire|5||Roberto Benigni
Le Bossu de Notre-Dame|1996|91|anim mus fan|rever|5
Le Cercle des poètes disparus|1989|123|dra|pleurer reflechir|5||Peter Weir
Le Cinquième Élément|1997|126|sf act|vibrer rire|5|fr|Luc Besson
Le Comte de Monte-Cristo|2024|173|av dra hist|vibrer pleurer|5|fr
Le Discours d’un roi|2010|118|bio hist dra|reflechir|5||Tom Hooper
Le Fabuleux Destin d’Amélie Poulain|2001|122|com rom|rever rire|5|fr|Jean-Pierre Jeunet
Le Hobbit : Un voyage inattendu|2012|169|fan act av|rever vibrer|5||Peter Jackson
Le Loup de Wall Street|2013|180|com bio dra|rire|5||Martin Scorsese|12
Le Monde de Narnia : Le Lion, la Sorcière blanche et l’Armoire magique|2005|143|fan av fam|rever|5||Andrew Adamson
Le Monde de Nemo|2003|100|anim com av|rire rever|5
Le Parrain|1972|175|pol dra|reflechir|5||Francis Ford Coppola|12
Le Pianiste|2002|149|hist dra mus|pleurer reflechir|5||Roman Polanski
Le Prestige|2006|125|thr fan|reflechir|5||Christopher Nolan
Le Roi lion|1994|88|anim mus av|rever pleurer|5
Le Secret de Brokeback Mountain|2005|134|rom dra|pleurer reflechir|5||Ang Lee
Le Seigneur des anneaux : La Communauté de l’anneau|2001|208|fan act av|rever vibrer|5||Peter Jackson
Le Seigneur des anneaux : Le Retour du roi|2003|201|fan av act|rever vibrer|5||Peter Jackson||le-seigneur-des-anneaux-les-deux-tours-2002
Le Seigneur des anneaux : Les Deux Tours|2002|223|fan act av|rever vibrer|5||Peter Jackson||le-seigneur-des-anneaux-la-communaute-de-l-anneau-2001
Le Silence des agneaux|1991|118|thr pol|trembler|5||Jonathan Demme|16
Le Tombeau des lucioles|1988|93|anim dra gue|pleurer|5|jp|Isao Takahata
Le Voyage de Chihiro|2001|125|anim fan|rever pleurer|5|jp|Hayao Miyazaki
Le père Noël est une ordure|1982|88|com|rire|5|fr|Jean-Marie Poiré
Les Aventures de Rabbi Jacob|1973|94|com|rire|5|fr|Gérard Oury
Les Aventuriers de l’arche perdue|1981|115|av act|vibrer rire|5||Steven Spielberg
Les Bronzés font du ski|1979|90|com|rire|5|fr|Patrice Leconte||les-bronzes-1978
Les Dents de la mer|1975|124|thr av|trembler|5||Steven Spielberg|12
Les Douze Travaux d’Astérix|1976|82|anim com av|rire|5|fr
Les Gardiens de la Galaxie|2014|121|sf com act|rire vibrer|5||James Gunn
Les Goonies|1985|112|av com|vibrer rire|5||Richard Donner
Les Indestructibles|2004|111|anim act com|vibrer rire|5||Brad Bird
Les Infiltrés|2006|151|pol thr hist|reflechir trembler|5||Martin Scorsese
Les Minions|2015|91|anim com|rire|5
Les Mondes de Ralph|2012|101|anim com av|rire rever|5||Rich Moore
Les Nouveaux Héros|2014|102|anim sf fan|rever|5
Les Simpson, le film|2007|83|anim com|rire|5||David Silverman
Les Visiteurs|1993|107|com fan|rire|5|fr|Jean-Marie Poiré
Les Évadés|1994|142|dra pol|pleurer reflechir|5||Frank Darabont
Là-haut|2009|96|anim av com|pleurer rire|5
Léon|1994|110|act dra|vibrer pleurer|5|fr|Luc Besson|12
L’Exorciste|1973|122|hor|trembler|5||William Friedkin|12
L’Âge de glace|2002|81|anim fan com|rever rire|5
Mad Max : Fury Road|2015|120|act sf|vibrer|5||George Miller
Madagascar|2005|86|anim com av|rire rever|5
Madagascar 2|2008|89|anim com fam|rire rever|5||||madagascar-2005
Madame Doubtfire|1993|125|com fam|rire pleurer|5||Chris Columbus
Maman, j’ai raté l’avion !|1990|103|com av fam|rire rever|5||Chris Columbus
Matrix|1999|136|sf act|reflechir vibrer|5
Moi, moche et méchant|2010|95|anim com|rire|5
Monstres et Cie|2001|92|anim fan com|rever rire|5
Mulan|1998|88|anim av mus|vibrer rever|5
Nos jours heureux|2006|103|com|rire|5|fr
Nos étoiles contraires|2014|126|rom dra|pleurer|5||Josh Boone
OSS 117 : Rio ne répond plus|2009|101|com av|rire|5|fr|Michel Hazanavicius||oss-117-le-caire-nid-d-espions-2006
Oppenheimer|2023|180|hist bio dra|reflechir|5||Christopher Nolan
Parasite|2019|132|thr dra com|reflechir trembler|5|kr|Bong Joon-ho
Pirates des Caraïbes : Jusqu’au bout du monde|2007|168|fan act com|rever vibrer rire|5||Gore Verbinski||pirates-des-caraibes-le-secret-du-coffre-maudit-2006
Pirates des Caraïbes : La Malédiction du Black Pearl|2003|137|fan act com|rever vibrer rire|5||Gore Verbinski
Pirates des Caraïbes : Le Secret du coffre maudit|2006|145|fan act com|rever vibrer rire|5||Gore Verbinski||pirates-des-caraibes-la-malediction-du-black-pearl-2003
Piège de cristal|1988|131|act pol thr|vibrer|5||John McTiernan
Pocahontas : Une légende indienne|1995|81|anim mus fan|rever|5
Pulp Fiction|1994|154|pol com|rire vibrer|5||Quentin Tarantino|12
Qu’est-ce qu’on a fait au Bon Dieu ?|2014|97|com|rire|5|fr|Philippe de Chauveron
Rain Man|1988|128|com dra|rire reflechir pleurer|5||Barry Levinson
Raiponce|2010|100|anim mus fan|rever|5
Rasta Rockett|1993|98|com|rire vibrer|5||Jon Turteltaub
Ratatouille|2007|110|anim com|rire rever|5
Ready Player One|2018|140|sf av act|vibrer|5||Steven Spielberg
Retour vers le futur|1985|115|sf com av|rire vibrer|5||Robert Zemeckis
Retour vers le futur 2|1989|108|sf com av|rire vibrer|5||Robert Zemeckis||retour-vers-le-futur-1985
Rocky|1976|119|dra|vibrer pleurer|5||John G. Avildsen
Rox et Rouky|1981|83|anim com fam|rire rever|5
SOS Fantômes|1984|105|com fan|rire|5||Ivan Reitman
Scream|1996|111|hor|trembler|5||Wes Craven|12
Seul au monde|2000|143|av dra|pleurer reflechir|5||Robert Zemeckis
Seven|1995|127|thr pol|trembler|5||David Fincher|12
Shining|1980|119|hor|trembler|5||Stanley Kubrick|12
Shrek|2001|90|anim com fan|rire|5
Shrek 2|2004|93|anim com fan|rire|5||||shrek-2001
Shutter Island|2010|138|thr pol|reflechir trembler|5||Martin Scorsese|12
Skyfall|2012|143|act thr|vibrer|5||Sam Mendes||casino-royale-2006
Slumdog Millionaire|2008|120|dra rom|vibrer pleurer|5
Spider-Man|2002|121|act sf|vibrer|5||Sam Raimi
Spider-Man : Across the Spider-Verse|2023|140|anim act sf|vibrer|5||||spider-man-new-generation-2018
Spider-Man : Homecoming|2017|133|act|vibrer|5||Jon Watts
Spider-Man : New Generation|2018|116|anim act sf|vibrer rire|5
Star Wars, épisode III : La Revanche des Sith|2005|140|sf fan act|rever vibrer reflechir|5||George Lucas||star-wars-episode-ii-l-attaque-des-clones-2002
Star Wars, épisode II : L’Attaque des clones|2002|142|sf fan act|rever vibrer|5||George Lucas||star-wars-episode-i-la-menace-fantome-1999
Star Wars, épisode IV : Un nouvel espoir|1977|121|sf act av|vibrer rever|5||George Lucas
Star Wars, épisode I : La Menace fantôme|1999|133|sf fan act|rever vibrer|5||George Lucas
Star Wars, épisode VII : Le Réveil de la Force|2015|138|sf fan act|rever vibrer|5||J. J. Abrams||star-wars-episode-vi-le-retour-du-jedi-1983
Star Wars, épisode VI : Le Retour du Jedi|1983|130|sf fan act|rever vibrer|5||Richard Marquand||star-wars-episode-v-l-empire-contre-attaque-1980
Star Wars, épisode V : L’Empire contre-attaque|1980|122|sf fan act|rever vibrer|5||Irvin Kershner||star-wars-episode-iv-un-nouvel-espoir-1977
Tarzan|1999|88|anim mus av|rever vibrer|5
Taxi|1998|86|com act|rire vibrer|5|fr|Gérard Pirès
Terminator|1984|107|sf act|vibrer trembler|5||James Cameron
Terminator 2 : Le Jugement dernier|1991|137|sf act|vibrer|5||James Cameron|12|terminator-1984
The Dark Knight : Le Chevalier noir|2008|155|act pol thr|vibrer|5||Christopher Nolan||batman-begins-2005
The Greatest Showman|2017|105|mus dra|rever vibrer|5||Michael Gracey
The Mask|1994|97|com fan|rire|5||Chuck Russell
The Social Network|2010|121|bio dra|reflechir|5||David Fincher
Thor|2011|114|sf fan act|rever vibrer|5||Kenneth Branagh
Titanic|1997|194|rom dra hist|pleurer rever|5||James Cameron
Top Gun : Maverick|2022|130|act|vibrer pleurer|5||Joseph Kosinski||top-gun-1986
Toy Story|1995|80|anim com av|rire rever|5||John Lasseter
Toy Story 2|1999|92|anim com av|rire rever|5||||toy-story-1995
Toy Story 3|2010|102|anim com av|pleurer rire|5||Lee Unkrich||toy-story-2-1999
Toy Story 4|2019|100|anim com av|rire pleurer|5||Josh Cooley||toy-story-3-2010
Troie|2004|155|gue act hist|reflechir vibrer pleurer|5||Wolfgang Petersen
Twelve Years a Slave|2013|133|bio dra|reflechir|5||Steve McQueen
Twilight, chapitre I : Fascination|2008|121|rom fan|rever|5||Catherine Hardwicke
Un homme d’exception|2001|135|bio dra|reflechir|5||Ron Howard
Un p’tit truc en plus|2024|99|com|rire pleurer|5|fr|Artus
Usual Suspects|1995|106|thr pol|reflechir|5||Bryan Singer
V pour Vendetta|2005|132|sf act thr|reflechir vibrer|5||James McTeigue
Vaiana : La Légende du bout du monde|2016|107|anim av mus|rever vibrer|5
Vice-versa|2015|94|anim com|rire pleurer reflechir|5
WALL-E|2008|98|anim sf|rever pleurer|5||Andrew Stanton
Whiplash|2014|106|dra mus|vibrer reflechir|5||Damien Chazelle
Your Name|2016|107|anim rom fan|rever pleurer|5|jp|Makoto Shinkai
Zootopie|2016|108|anim com pol|rire vibrer|5
À couteaux tirés|2019|130|pol com|rire reflechir|5||Rian Johnson
Ça|2017|135|hor|trembler|5||Andrés Muschietti|12
007 Spectre|2015|148|act thr av|vibrer|4||Sam Mendes||skyfall-2012
1 001 Pattes|1998|96|anim com av|rire rever|4
120 Battements par minute|2017|140|dra|pleurer reflechir|4|fr|Robin Campillo
127 Heures|2010|94|bio av dra|reflechir|4||Danny Boyle
1917|2019|119|gue dra|reflechir pleurer|4||Sam Mendes
2 Fast 2 Furious|2003|107|act pol thr|vibrer|4||John Singleton||fast-and-furious-2001
2001, l’Odyssée de l’espace|1968|143|sf|rever reflechir|4||Stanley Kubrick
2012|2009|158|sf av|rever vibrer|4||Roland Emmerich
3 Idiots|2009|164|mus com rom|rever rire vibrer|4||Rajkumar Hirani
3 h 10 pour Yuma|2007|117|wes pol dra|vibrer reflechir|4||James Mangold
58 Minutes pour vivre|1990|124|act pol thr|vibrer|4||Renny Harlin||piege-de-cristal-1988
A Star Is Born|2018|135|mus rom dra|rever pleurer vibrer|4||Bradley Cooper
A.I. Intelligence artificielle|2001|145|sf dra|pleurer reflechir|4||Steven Spielberg
Ace Ventura, détective chiens et chats|1994|83|act com|vibrer rire|4||Tom Shadyac
Adieu les cons|2020|87|com dra|rire pleurer|4|fr|Albert Dupontel
Akira|1988|124|anim sf act|vibrer reflechir|4|jp|Katsuhiro Ōtomo
Aladdin|2019|128|fan act rom|rever vibrer|4||Guy Ritchie
Alerte rouge|2022|100|anim fan com|rever rire|4||Domee Shi
Alexandre|2004|175|gue act bio|reflechir vibrer pleurer|4||Oliver Stone
Alice au pays des merveilles|1951|75|fan av|rever|4
Alice au pays des merveilles|2010|109|fan|rever|4||Tim Burton
Aliens, le retour|1986|137|hor sf act|trembler vibrer|4||James Cameron|12|alien-1979
Alita : Battle Angel|2019|122|sf act|vibrer|4||Robert Rodriguez
Alphaville, une étrange aventure de Lemmy Caution|1965|89|sf pol dra|reflechir|4|fr|Jean-Luc Godard
Alvin et les Chipmunks|2007|92|mus fan com|rever rire|4||Tim Hill
Amadeus|1984|160|mus bio hist|reflechir rever vibrer|4||Miloš Forman
Amarcord|1973|127|com dra|rire reflechir pleurer|4||Federico Fellini
American Bluff|2013|138|com pol dra|rire reflechir vibrer|4||David O. Russell
American Gangster|2007|158|pol bio dra|vibrer reflechir|4||Ridley Scott
American History X|1998|114|pol dra|reflechir|4||Tony Kaye|12
American Sniper|2014|132|gue act bio|reflechir vibrer pleurer|4||Clint Eastwood
Anatomie d’une chute|2023|150|dra thr|reflechir|4|fr|Justine Triet
Anges et Démons|2009|146|thr pol|reflechir trembler|4||Ron Howard
Angry Birds|2016|95|anim fan act|rever vibrer|4
Annie Hall|1977|91|com rom dra|rire|4||Woody Allen
Ant-Man|2015|117|sf act com|vibrer rire|4||Peyton Reed
Ant-Man et la Guêpe|2018|118|sf act com|vibrer rire|4||Peyton Reed||ant-man-2015
Apocalypse Now|1979|183|gue dra|reflechir|4||Francis Ford Coppola
Apollo 13|1995|134|bio hist av|reflechir|4||Ron Howard
Aquaman|2018|143|sf fan act|rever vibrer|4||James Wan
Argo|2012|120|thr hist|trembler reflechir|4||Ben Affleck
Armageddon|1998|150|sf fan act|rever vibrer|4||Michael Bay
Astérix aux Jeux olympiques|2008|120|com av|rire|4|fr
Astérix et Cléopâtre|1968|73|anim com av|rire|4|fr
Astérix et Obélix : Au service de Sa Majesté|2012|111|com av|rire|4|fr|Laurent Tirard
Astérix et Obélix : Mission Cléopâtre|2002|107|com av|rire|4|fr|Alain Chabat
Atlantide, l’empire perdu|2001|95|anim av sf|rever vibrer|4
Au revoir les enfants|1987|105|gue dra|reflechir pleurer|4|fr|Louis Malle
Au revoir là-haut|2017|117|dra com hist|rever pleurer|4|fr|Albert Dupontel
Au service secret de Sa Majesté|1969|142|act pol thr|vibrer|4||Peter Hunt
Avatar 3|2025|197|sf act|vibrer|4||James Cameron||avatar-la-voie-de-l-eau-2022
Avatar : La Voie de l’eau|2022|192|sf act hist|vibrer reflechir rever|4||James Cameron||avatar-2009
Aviator|2004|170|thr bio hist|reflechir trembler|4||Martin Scorsese
Azur et Asmar|2006|99|anim fan av|rever|4|fr|Michel Ocelot
Babel|2006|142|dra|reflechir pleurer|4||Alejandro González Iñárritu
Baby Boss|2017|97|anim com fam|rire rever|4||Tom McGrath
Baby Driver|2017|113|act pol mus|vibrer|4||Edgar Wright
Babysitting|2014|85|com|rire|4|fr
Bac Nord|2021|105|pol act|vibrer|4|fr|Cédric Jimenez
Baisers volés|1968|87|com rom dra|rire|4|fr|François Truffaut
Ballerina|2016|89|anim mus com|rever rire|4|fr
Banlieue 13|2004|84|act|vibrer|4|fr|Pierre Morel|12
Barry Lyndon|1975|181|gue hist av|reflechir pleurer|4||Stanley Kubrick
Batman|1989|126|act fan|vibrer|4||Tim Burton
Batman Forever|1995|121|fan act pol|rever vibrer|4||Joel Schumacher
Batman v Superman : L’Aube de la justice|2016|151|act|vibrer|4||Zack Snyder
Bee Movie : Drôle d’abeille|2007|90|anim com av|rire rever|4
Beetlejuice|1988|92|com fan|rire|4||Tim Burton
Belle et Sébastien|2013|104|av fam|rever pleurer|4|fr|Nicolas Vanier
Bienvenue chez les Ch’tis|2008|106|com|rire|4|fr|Dany Boon
Bienvenue chez les Robinson|2007|95|anim sf fan|rever|4||Stephen J. Anderson
Bienvenue à Zombieland|2009|88|hor sf com|trembler rire|4||Ruben Fleischer
Big Fish|2003|120|fan dra av|rever pleurer|4||Tim Burton
Black Panther : Wakanda Forever|2022|161|act|vibrer|4||Ryan Coogler||black-panther-2018
Black Widow|2021|133|sf act thr|vibrer reflechir|4||Cate Shortland
Blade Runner 2049|2017|164|sf thr|reflechir rever|4||Denis Villeneuve||blade-runner-1982
Blood Diamond|2006|143|gue act thr|reflechir vibrer pleurer|4||Edward Zwick
Bohemian Rhapsody|2018|134|mus bio dra|reflechir rever vibrer|4||Bryan Singer
Bonnie et Clyde|1967|107|act pol bio|vibrer reflechir|4||Arthur Penn
Bons Baisers de Bruges|2008|108|act com pol|vibrer rire|4||Martin McDonagh
Bons Baisers de Russie|1963|115|act|vibrer|4||Terence Young
Borat|2006|84|com|rire|4||Larry Charles
Boîte noire|2021|129|thr|reflechir trembler|4|fr|Yann Gozlan
Braquage à l’italienne|2003|111|act pol thr|vibrer|4||F. Gary Gray
Breakfast Club|1985|93|com dra|reflechir rire|4||John Hughes
Brice de Nice|2005|98|com|rire|4|fr|James Huth
Bruce tout-puissant|2003|101|fan com rom|rever rire|4||Tom Shadyac
Buzz l’Éclair|2022|100|anim sf com|rever rire|4||Angus MacLane
Call Me by Your Name|2017|132|rom dra|pleurer reflechir|4||Luca Guadagnino
Camping|2006|95|com|rire|4|fr|Fabien Onteniente
Capitaine Phillips|2013|134|act thr bio|vibrer reflechir|4||Paul Greengrass
Captain America : Civil War|2016|147|act|vibrer|4||||captain-america-le-soldat-de-l-hiver-2014
Captain America : Le Soldat de l’hiver|2014|136|sf act av|vibrer rever|4|||12|captain-america-first-avenger-2011
Captain Marvel|2019|123|sf act av|vibrer rever|4
Cars 2|2011|107|anim act pol|vibrer rever|4||||cars-2006
Casino|1995|178|pol thr bio|reflechir trembler|4||Martin Scorsese|12
Casino Royale|2006|144|act pol thr|vibrer|4||Martin Campbell
Casper|1995|100|fan com fam|rever rire|4||Brad Silberling
Cendrillon|2015|105|fan rom av|rever pleurer|4||Kenneth Branagh
Charlie et la Chocolaterie|2005|115|mus fan com|rever rire|4||Tim Burton
Chicago|2002|113|mus com pol|rire rever vibrer|4||Rob Marshall
Chicken Little|2005|81|anim mus sf|rever vibrer|4||Mark Dindal
Chicken Run|2000|81|anim fan com|rever rire|4
Chinatown|1974|131|pol thr dra|reflechir trembler|4||Roman Polanski|12
Cinema Paradiso|1988|155|dra|reflechir pleurer|4||Giuseppe Tornatore
Cléo de 5 à 7|1962|90|dra|reflechir pleurer|4|fr|Agnès Varda
Collatéral|2004|120|act pol thr|vibrer|4||Michael Mann
Comme des bêtes|2016|87|anim com av|rire rever|4
Comme des bêtes 2|2019|86|anim com av|rire|4||Chris Renaud||comme-des-betes-2016
Conjuring : Les Dossiers Warren|2013|112|hor thr|trembler|4||James Wan|12
Contact|1997|149|sf dra|reflechir pleurer|4||Robert Zemeckis
Coup de foudre à Notting Hill|1999|119|com rom dra|rire|4||Roger Michell
Da Vinci Code|2006|148|thr pol|reflechir|4||Ron Howard
Dallas Buyers Club|2013|117|bio dra|reflechir|4||Jean-Marc Vallée
Dangereusement vôtre|1985|131|act thr av|vibrer|4||John Glen
Danish Girl|2015|120|rom bio dra|pleurer reflechir|4||Tom Hooper
Dans la chaleur de la nuit|1967|109|pol dra|reflechir|4||Norman Jewison
Dans la maison|2012|102|pol thr com|reflechir rire|4|fr|François Ozon
Danse avec les loups|1990|181|wes gue av|vibrer|4||Kevin Costner
Deadpool 2|2018|119|sf act com|vibrer rire|4||David Leitch|12|deadpool-2016
Delicatessen|1991|95|com sf|rire|4|fr
Demain ne meurt jamais|1997|119|act thr|vibrer|4||Roger Spottiswoode
Demon Slayer : Kimetsu no Yaiba - Le Film : Le train de l’infini|2020|117|anim act fan|vibrer pleurer|4|jp|Haruo Sotozaki
Demon Slayer : Kimetsu no Yaiba : La Forteresse infinie|2025|155|anim act fan|vibrer|4|jp|Haruo Sotozaki|12|demon-slayer-kimetsu-no-yaiba-le-film-le-train-de-l-infini-2020
Dernier Train pour Busan|2016|118|hor act|trembler vibrer pleurer|4|kr|Yeon Sang-ho|12
Dersou Ouzala|1975|141|bio av dra|reflechir|4||Akira Kurosawa
Des hommes et des dieux|2010|122|gue hist dra|reflechir pleurer|4|fr|Xavier Beauvois
Destination finale|2000|98|hor fan thr|trembler|4||James Wong|12
Dheepan|2015|109|pol dra|reflechir|4|fr|Jacques Audiard
Diamants sur canapé|1961|110|com rom dra|rire|4||Blake Edwards
Die Hard 4 : Retour en enfer|2007|128|act pol thr|vibrer|4||Len Wiseman||une-journee-en-enfer-1995
Dinosaure|2000|82|anim av|rever vibrer|4
District 9|2009|112|hor sf act|trembler vibrer reflechir|4||Neill Blomkamp
Dix Bonnes Raisons de te larguer|1999|97|com rom dra|rire|4||Gil Junger
Docteur Folamour|1964|93|gue com|rire pleurer reflechir|4||Stanley Kubrick
Doctor Strange|2016|115|sf fan act|rever vibrer|4||Scott Derrickson
Doctor Strange in the Multiverse of Madness|2022|126|hor sf fan|trembler rever|4||Sam Raimi||doctor-strange-2016
Domicile conjugal|1970|93|com rom dra|rire|4|fr|François Truffaut
Donnie Darko|2001|113|sf dra thr|reflechir|4||Richard Kelly
Dracula|1992|128|hor fan thr|trembler|4||Francis Ford Coppola|12
Dragon Ball Super : Broly|2018|100|anim act|vibrer|4|jp|Tatsuya Nagamine
Dragons|2010|98|anim av fan|rever vibrer|4
Du silence et des ombres|1962|129|pol dra|reflechir|4||Robert Mulligan
Dune|2021|155|sf av|rever|4||Denis Villeneuve
Dune|1984|137|act|vibrer|4||David Lynch
Dunkerque|2017|106|gue hist dra|reflechir pleurer|4||Christopher Nolan
Démineurs|2008|131|gue act thr|reflechir vibrer pleurer|4||Kathryn Bigelow
E.T., l’extra-terrestre|1982|115|sf av|rever pleurer|4||Steven Spielberg
Elephant Man|1980|124|bio dra|reflechir|4||David Lynch
Empire du soleil|1987|152|gue dra|reflechir pleurer|4||Steven Spielberg
En avant|2020|103|anim fan com|rire pleurer|4||Dan Scanlon
En fanfare|2024|103|com dra mus|pleurer rire|4|fr|Emmanuel Courcol
Entre les murs|2008|128|com dra|rire reflechir pleurer|4|fr|Laurent Cantet
Entretien avec un vampire|1994|123|hor fan rom|trembler rever|4||Neil Jordan|12
Erin Brockovich, seule contre tous|2000|130|bio dra|reflechir|4||Steven Soderbergh
Ernest et Célestine|2012|77|anim av fam|rever|4|fr
Et pour quelques dollars de plus|1965|132|wes act|vibrer|4||Sergio Leone
Everything Everywhere All at Once|2022|139|sf com act|rire pleurer reflechir|4
Expendables : Unité spéciale|2010|104|act thr|vibrer|4||Sylvester Stallone|12
Fantasia 2000|1999|75|anim mus fan|rever|4
Fantastic Mr. Fox|2009|87|anim act com|vibrer rire rever|4||Wes Anderson
Fantomas|1964|99|com pol thr|rire reflechir|4|fr|André Hunebelle
Fantomas contre Scotland Yard|1967|104|com pol thr|rire reflechir|4|fr|André Hunebelle||fantomas-se-dechaine-1965
Fantomas se déchaîne|1965|94|com pol thr|rire reflechir|4|fr|André Hunebelle||fantomas-1964
Fargo|1996|98|pol com|rire reflechir|4|||12
Fast and Furious|2001|106|act pol thr|vibrer|4||Rob Cohen
Fast and Furious 4|2009|102|act thr|vibrer|4||Justin Lin||fast-and-furious-tokyo-drift-2006
Fast and Furious 5|2011|131|act pol thr|vibrer|4||Justin Lin||fast-and-furious-4-2009
Fast and Furious 6|2013|130|act pol thr|vibrer|4||Justin Lin||fast-and-furious-5-2011
Fast and Furious 7|2015|137|act com pol|vibrer rire|4||James Wan||fast-and-furious-6-2013
Fast and Furious 8|2017|136|act pol|vibrer|4||F. Gary Gray||fast-and-furious-7-2015
Fast and Furious : Tokyo Drift|2006|104|act pol thr|vibrer|4||Justin Lin||2-fast-2-furious-2003
Flow|2024|80|anim av|rever reflechir|4||Gints Zilbalodis
Fourmiz|1997|83|anim fan com|rever rire|4
French Connection|1971|104|act pol thr|vibrer|4||William Friedkin
Frère des ours|2003|85|anim fan av|rever pleurer|4
Full Metal Jacket|1987|116|gue dra|reflechir pleurer|4||Stanley Kubrick|12
Fury|2014|135|gue act dra|reflechir pleurer vibrer|4||David Ayer|12
Gandhi|1982|181|bio hist dra|reflechir|4||Richard Attenborough
Gangs of New York|2002|167|act pol hist|vibrer|4||Martin Scorsese|12
Gatsby le Magnifique|2013|142|rom hist dra|pleurer reflechir rever|4||Baz Luhrmann
GoldenEye|1995|130|act thr|vibrer|4||Martin Campbell
Goldfinger|1964|109|act|vibrer|4||Guy Hamilton
Good Bye, Lenin !|2003|125|com dra|rire reflechir pleurer|4||Wolfgang Becker
Gran Torino|2008|116|pol dra|reflechir|4||Clint Eastwood
Gremlins|1984|106|com hor fan|trembler rire|4||Joe Dante
Halloween : La Nuit des masques|1978|92|hor|trembler|4||John Carpenter|12
Happiness Therapy|2012|122|com rom dra|rire|4||David O. Russell
Happy Feet|2006|108|anim mus com|rever rire|4||George Miller
Harvey Milk|2008|128|bio dra|reflechir|4||Gus Van Sant
Heat|1995|170|act pol thr|vibrer reflechir|4||Michael Mann
Her|2013|126|sf rom dra|reflechir pleurer|4||Spike Jonze
Hook ou la Revanche du capitaine Crochet|1991|141|fan av fam|rever|4||Steven Spielberg
Hors normes|2019|114|dra com|pleurer reflechir|4|fr
Horton|2008|86|anim fam|rever|4
Hugo Cabret|2011|126|av fam dra|rever|4||Martin Scorsese
Huit Femmes|2002|111|mus com pol|rire rever vibrer|4|fr|François Ozon
Huit et demi|1963|138|fan com dra|rever rire|4||Federico Fellini
Hunger Games|2012|142|sf fan act|rever vibrer reflechir|4||Gary Ross
Hunger Games : L’Embrasement|2013|146|sf act av|vibrer reflechir rever|4||Francis Lawrence||hunger-games-2012
Hôtel Rwanda|2004|121|bio dra|reflechir|4||Terry George
Hôtel Transylvanie|2012|91|anim fan com|rever rire|4||Genndy Tartakovsky
I, Robot|2004|115|sf act pol|vibrer reflechir|4||Alex Proyas
Il était une fois dans l’Ouest|1968|165|wes act rom|vibrer pleurer|4||Sergio Leone
Il était une fois en Amérique|1984|227|act pol thr|vibrer reflechir|4||Sergio Leone|12
Imitation Game|2014|114|gue bio hist|reflechir pleurer|4||Morten Tyldum
Impitoyable|1992|130|wes pol dra|vibrer reflechir|4||Clint Eastwood
Independence Day|1996|144|sf act|vibrer|4||Roland Emmerich
Indiana Jones et la Dernière Croisade|1989|127|act com av|vibrer rire|4||Steven Spielberg||les-aventuriers-de-l-arche-perdue-1981
Indiana Jones et le Royaume du crâne de cristal|2008|123|act av|vibrer|4||Steven Spielberg||indiana-jones-et-la-derniere-croisade-1989
Indiana Jones et le Temple maudit|1984|114|act av|vibrer|4||Steven Spielberg||les-aventuriers-de-l-arche-perdue-1981
Indochine|1992|154|gue rom dra|pleurer reflechir|4|fr|Régis Wargnier
Insaisissables|2013|116|thr pol|vibrer reflechir|4||Louis Leterrier
Iron Man 3|2013|130|sf act com|vibrer rire|4||Shane Black||iron-man-2-2010
James Bond 007 contre Dr No|1962|105|act thr av|vibrer|4||Terence Young
Je suis une légende|2007|100|sf hor|trembler|4||Francis Lawrence
Jean de Florette|1986|118|dra|pleurer|4|fr|Claude Berri
Jeanne d’Arc|1999|158|gue bio hist|reflechir pleurer|4|fr|Luc Besson
Jerry Maguire|1996|138|com rom dra|rire vibrer|4||Cameron Crowe
Jeux d’enfants|2003|93|com rom dra|rire|4|fr|Yann Samuell
John Wick : Chapitre 2|2017|122|act|vibrer|4||Chad Stahelski|12|john-wick-2014
Johnny English|2003|87|act com|vibrer rire|4||Peter Howitt
Joyeux Noël|2005|116|gue hist dra|reflechir pleurer|4|fr|Christian Carion
Jules et Jim|1962|105|rom dra|pleurer reflechir|4|fr|François Truffaut
Jumanji|1995|101|fan act com|rever vibrer rire|4||Joe Johnston
Jumanji : Bienvenue dans la jungle|2017|119|fan act com|rever vibrer rire|4||Jake Kasdan
Juno|2007|96|com rom dra|rire|4||Jason Reitman
Jurassic Park 3|2001|92|sf act av|vibrer rever|4||Joe Johnston||le-monde-perdu-jurassic-park-1997
Jurassic World|2015|124|sf act av|vibrer rever|4||Colin Trevorrow||jurassic-park-3-2001
Jurassic World : Fallen Kingdom|2018|128|sf act av|vibrer rever|4||Juan Antonio Bayona||jurassic-world-2015
Jurassic World : Le Monde d’après|2022|146|sf fan act|rever vibrer|4||Colin Trevorrow||jurassic-world-fallen-kingdom-2018
Justice League|2017|120|sf fan act|rever vibrer|4||Zack Snyder
KPop Demon Hunters|2025|95|anim fan act|rever vibrer|4
Kaamelott : Premier Volet|2021|120|com fan av|rire|4|fr|Alexandre Astier
Kiki la petite sorcière|1989|103|anim fan fam|rever|4|jp|Hayao Miyazaki
Kill Bill : Volume 2|2004|137|act|vibrer|4||Quentin Tarantino|12|kill-bill-volume-1-2003
King Kong|2005|187|av act|vibrer pleurer|4||Peter Jackson
Kingdom of Heaven|2005|144|gue act hist|reflechir vibrer pleurer|4||Ridley Scott
Kingsman : Services secrets|2014|129|act com pol|vibrer rire|4||Matthew Vaughn
Kramer contre Kramer|1979|100|dra|reflechir pleurer|4||Robert Benton
Kung Fu Panda 2|2011|91|anim com|rire rever|4||Jennifer Yuh Nelson||kung-fu-panda-2008
Kuzco, l’empereur mégalo|2000|75|anim mus com|rever rire|4||Mark Dindal
L.A. Confidential|1997|132|act pol thr|vibrer|4||Curtis Hanson
LOL|2009|103|com rom|rire|4|fr|Lisa Azuelos
La Belle et la Bête|2017|129|mus fan rom|rever pleurer|4||Bill Condon
La Boum|1980|110|com rom|rire rever|4|fr|Claude Pinoteau
La Chute|2004|155|gue bio hist|reflechir pleurer|4||Oliver Hirschbiegel
La Chute du faucon noir|2001|144|gue act thr|reflechir vibrer pleurer|4||Ridley Scott|12
La Chèvre|1981|90|com av|rire|4|fr|Francis Veber
La Cité de Dieu|2002|128|pol dra|reflechir|4|||16
La Cité des enfants perdus|1995|112|sf fan|rever reflechir|4|fr
La Couleur des sentiments|2011|146|com dra|rire reflechir pleurer|4||Tate Taylor
La Famille Addams|1991|95|com fan|rire|4||Barry Sonnenfeld
La Folie des grandeurs|1971|132|com|rire|4|fr|Gérard Oury
La Forme de l’eau|2017|123|fan thr rom|rever pleurer trembler|4||Guillermo del Toro
La Garçonnière|1960|125|com rom dra|rire|4||Billy Wilder
La Gloire de mon père|1990|105|com fam|rever rire|4|fr|Yves Robert
La Guerre des mondes|2005|117|sf thr|trembler vibrer|4||Steven Spielberg
La Haine|1995|96|dra|reflechir vibrer|4|fr|Mathieu Kassovitz
La Horde sauvage|1969|145|wes act pol|vibrer|4||Sam Peckinpah|12
La Ligne rouge|1998|170|gue dra|reflechir pleurer|4||Terrence Malick
La Marche de l’empereur|2005|84|fam av|rever|4|fr|Luc Jacquet
La Momie : La Tombe de l’empereur Dragon|2008|112|hor fan act|trembler rever vibrer|4||Rob Cohen||le-retour-de-la-momie-2001
La Mort dans la peau|2004|108|act thr|vibrer|4||Paul Greengrass||la-memoire-dans-la-peau-2002
La Mélodie du bonheur|1965|174|mus rom bio|rever vibrer pleurer|4||Robert Wise
La Mémoire dans la peau|2002|119|act pol thr|vibrer reflechir|4||Doug Liman
La Môme|2007|140|bio mus dra|pleurer|4|fr|Olivier Dahan
La Nuit américaine|1973|115|com dra|rire reflechir pleurer|4|fr|François Truffaut
La Nuit au musée|2006|105|fan act com|rever vibrer rire|4||Shawn Levy
La Nuit du 12|2022|115|pol thr|reflechir trembler|4|fr|Dominik Moll
La Plage|2000|119|av dra|vibrer reflechir|4||Danny Boyle
La Planète au trésor : Un nouvel univers|2002|91|anim sf|rever|4
La Planète des singes : Les Origines|2011|105|sf act dra|reflechir vibrer|4||Rupert Wyatt
La Planète des singes : L’Affrontement|2014|130|sf act|vibrer|4||Matt Reeves||la-planete-des-singes-les-origines-2011
La Proposition|2009|107|com rom|rire|4||Anne Fletcher
La Soupe aux choux|1981|94|com sf|rire|4|fr|Jean Girault
La Vengeance dans la peau|2007|115|act pol thr|vibrer|4||Paul Greengrass||la-mort-dans-la-peau-2004
La Vie des autres|2006|137|dra thr|reflechir pleurer|4||Florian Henckel von Donnersmarck
La Vie scolaire|2019|111|com dra|rire reflechir|4|fr
La dolce vita|1960|174|com dra|rire reflechir pleurer|4||Federico Fellini
Lawrence d’Arabie|1962|216|gue bio hist|reflechir pleurer|4||David Lean
Le Batman|2022|176|act pol thr|vibrer|4||Matt Reeves
Le Bon, la Brute et le Truand|1966|161|wes gue act|vibrer|4||Sergio Leone
Le Chant du loup|2019|116|thr act|vibrer trembler|4|fr|Antonin Baudry
Le Chat potté|2011|90|anim fan act|rever vibrer|4||Chris Miller
Le Château ambulant|2004|119|anim fan rom|rever|4|jp|Hayao Miyazaki
Le Château dans le ciel|1986|124|anim sf fan|rever|4|jp|Hayao Miyazaki
Le Corniaud|1965|110|com|rire|4|fr|Gérard Oury
Le Dernier Empereur|1987|165|bio hist dra|reflechir|4||Bernardo Bertolucci
Le Dernier Samouraï|2003|154|gue act hist|reflechir vibrer pleurer|4||Edward Zwick
Le Docteur Jivago|1965|197|gue rom dra|pleurer reflechir|4||David Lean
Le Dîner de cons|1998|80|com|rire|4|fr|Francis Veber
Le Garçon au pyjama rayé|2008|94|dra gue|pleurer|4||Mark Herman
Le Garçon et le Héron|2023|124|anim fan av|rever reflechir|4|jp|Hayao Miyazaki
Le Gendarme de Saint-Tropez|1964|89|com|rire|4|fr|Jean Girault
Le Grand Bleu|1988|132|dra av|rever|4|fr|Luc Besson
Le Géant de fer|1999|86|anim sf|pleurer rever|4||Brad Bird
Le Hobbit : La Bataille des Cinq Armées|2014|144|fan act av|rever vibrer|4||Peter Jackson||le-hobbit-la-desolation-de-smaug-2013
Le Hobbit : La Désolation de Smaug|2013|161|fan act av|rever vibrer|4||Peter Jackson||le-hobbit-un-voyage-inattendu-2012
Le Jour d’après|2004|123|sf act av|vibrer rever|4||Roland Emmerich
Le Kid|1921|68|com dra|rire pleurer|4||Charlie Chaplin
Le Labyrinthe|2014|113|sf act thr|vibrer trembler|4||Wes Ball
Le Labyrinthe de Pan|2006|119|fan dra gue|rever trembler pleurer|4||Guillermo del Toro|12
Le Livre de la jungle|1967|78|anim mus com|rever rire|4||Wolfgang Reitherman
Le Livre de la jungle|2016|107|fan act av|rever vibrer|4
Le Lorax|2012|86|anim mus sf|rever reflechir vibrer|4
Le Magnifique|1973|95|com av|rire vibrer|4|fr|Philippe de Broca
Le Monde de Dory|2016|97|anim com av|rire rever|4||||le-monde-de-nemo-2003
Le Monde perdu : Jurassic Park|1997|128|sf act av|vibrer rever|4||Steven Spielberg||jurassic-park-1993
Le Mépris|1963|102|dra|reflechir pleurer|4|fr|Jean-Luc Godard
Le Nom de la rose|1986|131|pol hist thr|reflechir trembler|4||Jean-Jacques Annaud
Le Pacte des loups|2001|137|sf act thr|vibrer trembler reflechir|4|fr|Christophe Gans|12
Le Parrain 2|1974|165|pol dra|reflechir|4||Francis Ford Coppola||le-parrain-1972
Le Parrain 3|1990|162|pol dra|reflechir|4||Francis Ford Coppola||le-parrain-2-1974
Le Patient anglais|1996|162|gue act rom|pleurer vibrer reflechir|4||Anthony Minghella
Le Petit Nicolas|2009|90|com fam|rire|4|fr|Laurent Tirard
Le Petit Prince|2015|108|anim fan av|rever pleurer|4|fr|Mark Osborne
Le Pont des espions|2015|142|gue pol bio|reflechir|4||Steven Spielberg
Le Prince d’Égypte|1998|99|anim mus rom|rever|4
Le Professionnel|1981|108|act thr|vibrer|4|fr|Georges Lautner
Le Prénom|2012|109|com|rire|4|fr
Le Retour de la momie|2001|129|av fan act|vibrer rire|4||Stephen Sommers||la-momie-1999
Le Robot sauvage|2024|102|anim sf av|pleurer rever|4||Chris Sanders
Le Roi et l’Oiseau|1980|81|anim fan|rever|4|fr|Paul Grimault
Le Roi lion|2019|118|anim mus com|rever rire|4||Jon Favreau
Le Règne animal|2023|128|fan dra av|rever reflechir|4|fr|Thomas Cailley
Le Samouraï|1967|98|pol dra|reflechir|4|fr|Jean-Pierre Melville
Le Scaphandre et le Papillon|2007|112|bio dra|reflechir|4|fr|Julian Schnabel
Le Temps d’un week-end|1992|150|dra|reflechir pleurer|4||Martin Brest
Le Terminal|2004|128|com dra|rire reflechir pleurer|4||Steven Spielberg
Le Transporteur|2002|92|act pol thr|vibrer|4|fr
Le Transporteur 2|2005|87|act thr|vibrer|4|fr|Louis Leterrier||le-transporteur-2002
Le Transporteur 3|2008|104|act thr|vibrer|4|fr|Olivier Megaton||le-transporteur-2-2005
Le Voyage d’Arlo|2015|94|anim fan com|rever rire|4||Peter Sohn
Le diable s’habille en Prada|2006|109|com dra|rire reflechir pleurer|4||David Frankel
Le monde ne suffit pas|1999|128|act|vibrer|4||Michael Apted
Le sens de la fête|2017|115|com|rire|4|fr
Les 101 Dalmatiens|1961|79|anim mus fan|rever|4
Les Affranchis|1990|145|pol thr bio|reflechir trembler|4||Martin Scorsese|16
Les Animaux fantastiques|2016|133|fan av dra|rever|4||David Yates
Les Animaux fantastiques : Les Crimes de Grindelwald|2018|134|fan av dra|rever|4||David Yates||les-animaux-fantastiques-2016
Les Aristochats|1970|78|anim mus fan|rever|4||Wolfgang Reitherman
Les Aventures de Bernard et Bianca|1977|76|anim mus fan|rever|4
Les Aventures de Tintin : Le Secret de La Licorne|2011|107|anim fan act|rever vibrer|4||Steven Spielberg
Les Aventures extraordinaires d’Adèle Blanc-Sec|2010|107|fan av|rever|4|fr|Luc Besson
Les Bad Guys|2022|100|anim com pol|rire rever|4||Pierre Perifel
Les Bronzés|1978|92|com|rire|4|fr|Patrice Leconte
Les Chariots de feu|1981|118|bio hist dra|reflechir|4||Hugh Hudson
Les Choristes|2004|93|dra mus|pleurer rever|4|fr|Christophe Barratier
Les Couloirs du temps : Les Visiteurs 2|1998|109|com fan|rire|4|fr|Jean-Marie Poiré||les-visiteurs-1993
Les Croods|2013|101|anim fan com|rever rire|4
Les Demoiselles de Rochefort|1967|122|mus|rever vibrer|4|fr|Jacques Demy
Les Dimanches de Ville-d’Avray|1962|110|dra fam|reflechir pleurer|4|fr|Serge Bourguignon
Les Enfants du Temps|2019|112|anim rom fan|rever|4|jp|Makoto Shinkai
Les Gardiens de la Galaxie Vol. 2|2017|136|sf com av|rire rever vibrer|4||James Gunn||les-gardiens-de-la-galaxie-2014
Les Gardiens de la Galaxie Vol. 3|2023|150|sf fan act|rever vibrer|4||James Gunn||les-gardiens-de-la-galaxie-vol-2-2017
Les Griffes de la nuit|1984|91|hor|trembler|4||Wes Craven|12
Les Huit Salopards|2015|167|wes act pol|vibrer|4||Quentin Tarantino|12
Les Incognitos|2019|102|anim act com|vibrer rire rever|4
Les Incorruptibles|1987|119|act pol thr|vibrer reflechir|4||Brian De Palma
Les Indestructibles 2|2018|118|anim act com|vibrer rire rever|4||Brad Bird||les-indestructibles-2004
Les Minions 2 : Il était une fois Gru|2022|88|anim act com|vibrer rire rever|4||Kyle Balda||les-minions-2015
Les Misérables|2019|103|dra|reflechir|4|fr|Ladj Ly
Les Mitchell contre les machines|2021|113|anim com sf|rire vibrer|4
Les Nerfs à vif|1991|128|hor pol thr|trembler reflechir|4||Martin Scorsese|12
Les Noces funèbres|2005|76|anim mus fan|rever|4
Les Oiseaux|1963|119|hor thr|trembler|4||Alfred Hitchcock|12
Les Parapluies de Cherbourg|1964|91|mus rom dra|pleurer rever|4|fr|Jacques Demy
Les Profs|2013|88|com|rire|4|fr|Pierre-François Martin-Laval
Les Quatre Fantastiques|2005|102|sf fan act|rever vibrer|4||Tim Story
Les Rebelles de la forêt|2006|86|anim mus com|rever rire|4
Les Schtroumpfs|2011|102|fan com fam|rever rire|4||Raja Gosnell
Les Sept Mercenaires|1960|128|wes act dra|vibrer|4||John Sturges
Les Trois Frères|1995|105|com|rire|4|fr
Les Trois Mousquetaires : D’Artagnan|2023|121|av act hist|vibrer|4|fr|Martin Bourboulon
Les Trois Mousquetaires : Milady|2023|115|av act hist|vibrer|4|fr|Martin Bourboulon||les-trois-mousquetaires-d-artagnan-2023
Les Tuche|2011|95|com|rire|4|fr|Olivier Baroux
Les diamants sont éternels|1971|120|act thr av|vibrer|4||Guy Hamilton
Les Éternels|2021|156|sf fan act|rever vibrer|4||Chloé Zhao
Lilo et Stitch|2002|85|anim sf com|rever rire|4
Lincoln|2012|150|gue pol bio|reflechir|4||Steven Spielberg
Logan|2017|137|sf act av|vibrer reflechir rever|4||James Mangold|12|x-men-2000
Lolita malgré moi|2004|97|com rom|rire|4||Mark Waters
Lord of War|2005|117|act pol dra|vibrer reflechir|4||Andrew Niccol|12
Lost in Translation|2003|97|dra rom|rever reflechir|4||Sofia Coppola
Love Actually|2003|135|com rom fam|rire|4||Richard Curtis
Lucy|2014|89|sf act|vibrer|4|fr|Luc Besson
L’Aile ou la Cuisse|1976|101|com|rire|4|fr|Claude Zidi
L’Amour en fuite|1979|89|rom dra|pleurer reflechir|4|fr|François Truffaut
L’Amour ouf|2024|166|rom dra pol|pleurer vibrer|4|fr|Gilles Lellouche
L’Armée des douze singes|1995|131|sf pol|reflechir|4||Terry Gilliam
L’Armée des ombres|1969|138|gue dra|reflechir pleurer|4|fr|Jean-Pierre Melville
L’Arnaque|1973|129|com pol dra|rire reflechir vibrer|4||George Roy Hill
L’As des as|1982|96|com av|rire|4|fr|Gérard Oury
L’Associé du diable|1997|144|thr fan|trembler reflechir|4||Taylor Hackford|12
L’Auberge espagnole|2002|121|com rom|rire rever|4|fr|Cédric Klapisch
L’Effet papillon|2004|113|sf thr|reflechir|4|||12
L’Espion qui m’aimait|1977|125|act thr av|vibrer|4||Lewis Gilbert
L’Homme au pistolet d’or|1974|125|act thr av|vibrer|4||Guy Hamilton
L’Homme de Rio|1964|110|av com|vibrer rire|4|fr|Philippe de Broca
L’Incroyable Hulk|2008|112|sf act av|vibrer rever|4||Louis Leterrier
L’Inspecteur Harry|1971|102|act pol thr|vibrer|4||Don Siegel|12
L’Odyssée de Pi|2012|127|fan av dra|rever|4||Ang Lee
L’Âge de glace 2|2006|86|anim fan com|rever rire|4||Carlos Saldanha||l-age-de-glace-2002
L’Âge de glace 3 : Le Temps des dinosaures|2009|94|anim fan com|rever rire|4||||l-age-de-glace-2-2006
L’Âge de glace 4 : La Dérive des continents|2012|88|anim fan com|rever rire|4||||l-age-de-glace-3-le-temps-des-dinosaures-2009
L’Étrange Histoire de Benjamin Button|2008|166|fan rom dra|rever pleurer|4||David Fincher
L’Étrange Noël de monsieur Jack|1993|73|anim mus fan|rever|4||Henry Selick
Ma nuit chez Maud|1969|110|dra|reflechir pleurer|4|fr|Éric Rohmer
Ma vie de Courgette|2016|66|anim dra|pleurer|4|fr|Claude Barras
Macadam Cowboy|1969|108|dra|reflechir pleurer|4||John Schlesinger|12
Mad Max|1979|88|act sf|vibrer|4||George Miller|12
Madagascar 3 : Bons Baisers d’Europe|2012|93|anim com fam|rire rever|4||||madagascar-2-2008
Maléfique|2014|97|fan act rom|rever vibrer|4||Robert Stromberg
Maman, j’ai encore raté l’avion !|1992|120|com pol fam|rire|4||Chris Columbus||maman-j-ai-rate-l-avion-1990
Mamma Mia !|2008|108|mus com rom|rever rire vibrer|4||Phyllida Lloyd
Man of Steel|2013|143|sf act thr|vibrer reflechir|4||Zack Snyder
Manon des sources|1986|113|dra|pleurer|4|fr|Claude Berri||jean-de-florette-1986
Mary Poppins|1964|140|mus fan com|rever rire|4||Robert Stevenson
Matilda|1996|98|com fan fam|rire rever|4||Danny DeVito
Matrix Reloaded|2003|138|sf act|vibrer|4||||matrix-1999
Matrix Revolutions|2003|129|sf act|vibrer|4||||matrix-reloaded-2003
Memento|2000|113|thr|reflechir|4||Christopher Nolan
Memories of Murder|2003|132|pol thr|reflechir trembler|4|kr|Bong Joon-ho
Men in Black|1997|94|sf act com|vibrer rire|4||Barry Sonnenfeld
Men in Black 2|2002|84|sf act com|vibrer rire|4||Barry Sonnenfeld||men-in-black-1997
Merlin l’enchanteur|1963|75|anim mus fan|rever|4||Wolfgang Reitherman
Meurs un autre jour|2002|133|act av|vibrer|4||Lee Tamahori
Million Dollar Baby|2004|132|dra|pleurer|4||Clint Eastwood
Minority Report|2002|145|sf act thr|reflechir vibrer|4||Steven Spielberg
Minuit à Paris|2011|94|sf fan com|rever rire|4||Woody Allen
Miraculous, le film|2023|105|anim act fan|vibrer rever|4|fr|Jeremy Zag
Miss Daisy et son chauffeur|1989|99|com dra|rire reflechir pleurer|4||Bruce Beresford
Mission impossible|1996|110|act pol thr|vibrer|4||Brian De Palma
Mission impossible - Fallout|2018|147|act thr av|vibrer|4||Christopher McQuarrie
Mission impossible 2|2000|124|act thr|vibrer|4||John Woo||mission-impossible-1996
Mission impossible 3|2006|126|act thr av|vibrer|4||J. J. Abrams||mission-impossible-2-2000
Mission impossible : Protocole Fantôme|2011|132|act thr|vibrer|4||Brad Bird
Moi, moche et méchant 2|2013|98|anim sf com|rever rire|4||||moi-moche-et-mechant-2010
Moi, moche et méchant 3|2017|90|anim com|rire rever|4||Pierre Coffin||moi-moche-et-mechant-2-2013
Moi, moche et méchant 4|2024|95|anim com|rire rever|4||Chris Renaud||moi-moche-et-mechant-3-2017
Mon voisin Totoro|1988|86|anim fan|rever|4|jp|Hayao Miyazaki
Monstres Academy|2013|104|anim fan com|rever rire|4||Dan Scanlon
Monty Python : La Vie de Brian|1979|93|com|rire|4||Terry Jones
Monty Python : Sacré Graal !|1975|91|fan com av|rever rire|4
Moonlight|2016|111|dra|reflechir pleurer|4||Barry Jenkins
Moonraker|1979|126|sf fan act|rever vibrer|4||Lewis Gilbert
Moscou ne croit pas aux larmes|1980|140|rom com dra|rire pleurer|4||Vladimir Menchov
Moulin rouge|2001|127|mus rom dra|pleurer rever|4||Baz Luhrmann
Mourir peut attendre|2021|163|act thr av|vibrer|4||Cary Joji Fukunaga||007-spectre-2015
Mr. et Mrs. Smith|2005|120|act com rom|vibrer rire|4||Doug Liman
Munich|2005|163|act thr dra|vibrer reflechir|4||Steven Spielberg
My Fair Lady|1964|171|mus com rom|rever rire vibrer|4||George Cukor
Mystic River|2003|137|pol thr dra|reflechir|4||Clint Eastwood|12
Nausicaä de la vallée du vent|1984|117|anim sf fan|rever|4|jp|Hayao Miyazaki
Neuilly sa mère !|2009|90|com|rire|4|fr
Nikita|1990|117|act thr dra|vibrer reflechir|4|fr|Luc Besson
No Country for Old Men|2007|122|thr pol|trembler reflechir|4|||12
Nos voisins, les hommes|2006|83|anim sf com|rever vibrer rire|4
Noé|2014|138|sf fan av|rever|4||Darren Aronofsky
N’oublie jamais|2004|123|rom dra|pleurer reflechir|4||Nick Cassavetes
Ocean’s Eleven|2001|112|act com pol|vibrer rire|4||Steven Soderbergh
Octopussy|1983|127|act thr av|vibrer|4||John Glen
Old Boy|2003|116|act pol thr|vibrer|4|kr|Park Chan-wook|16
On ne vit que deux fois|1967|117|act thr av|vibrer|4||Lewis Gilbert
Once Upon a Time in… Hollywood|2019|161|com dra|rire|4||Quentin Tarantino|12
Opération Tonnerre|1965|130|act thr|vibrer|4||Terence Young
Orgueil et Préjugés|2005|127|rom dra hist|rever|4||Joe Wright
Out of Africa|1985|157|rom bio av|rever pleurer reflechir|4||Sydney Pollack
Paddington|2014|95|com fam av|rire|4||Paul King
Paddington 2|2017|103|com fam av|rire pleurer|4||Paul King||paddington-2014
Papy fait de la résistance|1983|100|com gue|rire|4|fr|Jean-Marie Poiré
Passengers|2015|116|sf rom av|rever|4||Morten Tyldum
Patients|2017|110|dra com|pleurer rire|4|fr
Patton|1970|170|gue bio dra|reflechir pleurer|4||Franklin Schaffner
Pearl Harbor|2001|183|gue rom dra|pleurer reflechir|4||Michael Bay
Permis de tuer|1989|133|act|vibrer|4||John Glen
Persepolis|2007|95|anim dra hist|reflechir rire|4|fr
Philadelphia|1993|125|pol dra|reflechir|4||Jonathan Demme
Pierrot le fou|1965|110|com pol rom|rire|4|fr|Jean-Luc Godard
Pirates des Caraïbes : La Fontaine de Jouvence|2011|136|av fan act|vibrer rire|4||Rob Marshall||pirates-des-caraibes-jusqu-au-bout-du-monde-2007
Pirates des Caraïbes : La Vengeance de Salazar|2017|129|fan com av|rever rire|4||||pirates-des-caraibes-la-fontaine-de-jouvence-2011
Platoon|1986|115|gue act dra|reflechir pleurer vibrer|4||Oliver Stone|12
Plein soleil|1960|115|pol dra|reflechir|4|fr|René Clément
Polisse|2011|127|dra pol|pleurer reflechir|4|fr|Maïwenn
Ponyo sur la falaise|2008|101|anim fan av|rever|4|jp|Hayao Miyazaki
Porco Rosso|1992|92|anim fan av|rever|4|jp|Hayao Miyazaki
Portrait de la jeune fille en feu|2019|121|dra rom hist|pleurer reflechir|4|fr|Céline Sciamma
Pour le pire et pour le meilleur|1997|138|com rom dra|rire|4||James L. Brooks
Pour une poignée de dollars|1964|99|wes act|vibrer|4
Predator|1987|107|act sf hor|trembler vibrer|4||John McTiernan|12
Premier Contact|2016|116|sf dra|reflechir rever|4||Denis Villeneuve
Pretty Woman|1990|119|com rom|rire|4||Garry Marshall
Princess Bride|1987|94|fan av com|rire rever|4||Rob Reiner
Princesse Mononoké|1997|128|anim fan av|rever vibrer|4|jp|Hayao Miyazaki
Prisoners|2013|153|pol thr|trembler reflechir|4||Denis Villeneuve|12
Prometheus|2012|124|hor sf act|trembler vibrer|4||Ridley Scott|12
Psychose|1960|109|hor thr|trembler|4||Alfred Hitchcock|12
Public Enemies|2009|140|act pol thr|vibrer|4||Michael Mann
Quantum of Solace|2008|106|act av|vibrer|4||Marc Forster||casino-royale-2006
Qui veut la peau de Roger Rabbit|1988|100|com anim pol|rire|4||Robert Zemeckis
RRRrrrr !!!|2004|94|com|rire|4|fr|Alain Chabat
Ralph 2.0|2018|112|anim fan act|rever vibrer|4||||les-mondes-de-ralph-2012
Rambo|1982|93|gue act thr|reflechir vibrer pleurer|4||Ted Kotcheff
Rambo 2 : La Mission|1985|96|act thr dra|vibrer reflechir|4||George Cosmatos||rambo-1982
Rambo 3|1988|102|gue act thr|reflechir vibrer pleurer|4||Peter MacDonald||rambo-2-la-mission-1985
Rango|2011|107|anim wes com|rire rever vibrer|4||Gore Verbinski
Raya et le Dernier Dragon|2021|107|anim fan com|rever rire|4
Rebelle|2012|94|anim av fan|rever|4
Reservoir Dogs|1992|99|pol act|vibrer|4||Quentin Tarantino|16
Resident Evil|2002|100|hor sf act|trembler vibrer|4||Paul W. S. Anderson|12
Retour vers le futur 3|1990|118|wes sf com|vibrer rire|4||Robert Zemeckis||retour-vers-le-futur-2-1989
Reviens-moi|2007|118|gue rom dra|pleurer reflechir|4||Joe Wright
Rien à déclarer|2010|108|com|rire|4|fr|Dany Boon
Rio|2011|95|anim mus fan|rever|4||Carlos Saldanha
Robin des Bois|1973|83|anim mus fan|rever|4||Wolfgang Reitherman
Robin des Bois|2010|140|act hist av|vibrer|4||Ridley Scott
RoboCop|1987|102|hor sf act|trembler vibrer reflechir|4||Paul Verhoeven|12
Robots|2005|91|anim sf fan|rever|4
Rogue One : A Star Wars Story|2016|133|sf fan act|rever vibrer|4||Gareth Edwards
Room|2015|118|dra|reflechir pleurer|4||Lenny Abrahamson
Sans un bruit|2018|90|hor sf|trembler|4||John Krasinski|12
Scarface|1983|170|act pol thr|vibrer|4||Brian De Palma|12
Scary Movie|2000|88|com|rire|4||Keenen Ivory Wayans|12
Scream 2|1997|120|hor|trembler|4||Wes Craven|12|scream-1996
Seul sur Mars|2015|141|sf av|rire vibrer|4||Ridley Scott
Shakespeare in Love|1998|123|com rom bio|rire|4||John Madden
Sherlock Holmes|2009|128|act pol thr|vibrer|4||Guy Ritchie
Sherlock Holmes : Jeu d’ombres|2011|128|act pol thr|vibrer|4||Guy Ritchie||sherlock-holmes-2009
Shrek 4 : Il était une fin|2010|93|anim com fan|rire|4||Mike Mitchell||shrek-le-troisieme-2007
Shrek le troisième|2007|89|anim com fan|rire|4||||shrek-2-2004
Silent Voice|2016|129|anim dra rom|pleurer reflechir|4|jp|Naoko Yamada
Sin City|2005|124|act pol thr|vibrer|4|||12
Sixième Sens|1999|107|thr fan|trembler pleurer|4||M. Night Shyamalan|12
Sleepy Hollow|1999|101|fan hor pol|trembler|4||Tim Burton|12
Snatch : Tu braques ou tu raques|2000|104|com pol act|rire vibrer|4||Guy Ritchie
Solaris|1972|160|sf av dra|reflechir rever vibrer|4||Andreï Tarkovski
Solo : A Star Wars Story|2018|135|wes sf fan|vibrer rever|4||Ron Howard
Sonic 2, le film|2022|122|sf act com|vibrer rire|4||Jeff Fowler||sonic-le-film-2020
Sonic, le film|2020|99|sf fan act|rever vibrer|4||Jeff Fowler
Soul|2020|101|anim fan av|rever|4||Pete Docter
Space Jam|1996|87|anim fan com|rever rire|4
Spartacus|1960|197|gue act rom|pleurer vibrer reflechir|4||Stanley Kubrick
Speed|1994|116|act pol thr|vibrer|4||Jan de Bont
Spider-Man 2|2004|122|sf act thr|vibrer reflechir|4||Sam Raimi||spider-man-2002
Spider-Man 3|2007|139|sf act thr|vibrer reflechir|4||Sam Raimi||spider-man-2-2004
Spider-Man : Far from Home|2019|129|sf fan act|rever vibrer|4||Jon Watts||spider-man-homecoming-2017
Spider-Man : No Way Home|2021|148|sf fan act|rever vibrer|4||Jon Watts||spider-man-far-from-home-2019
Spotlight|2015|128|bio dra|reflechir|4||Tom McCarthy
Stalingrad|2001|130|gue act rom|pleurer vibrer reflechir|4||Jean-Jacques Annaud
Stalker|1979|163|sf dra|reflechir|4||Andreï Tarkovski
Stand by Me|1986|89|dra av|pleurer|4||Rob Reiner
Star Trek|2009|120|sf act av|vibrer rever|4||J. J. Abrams
Star Trek Into Darkness|2013|129|sf act av|vibrer rever|4||J. J. Abrams||star-trek-2009
Star Trek : Premier Contact|1996|111|sf act av|vibrer rever|4||Jonathan Frakes
Star Wars, épisode IX : l’Ascension de Skywalker|2019|142|sf fan act|rever vibrer|4||J. J. Abrams||star-wars-episode-viii-les-derniers-jedi-2017
Star Wars, épisode VIII : Les Derniers Jedi|2017|152|sf fan act|rever vibrer|4||Rian Johnson||star-wars-episode-vii-le-reveil-de-la-force-2015
Stargate, la porte des étoiles|1994|121|sf act|vibrer|4||Roland Emmerich
Suicide Squad|2016|123|sf fan act|rever vibrer|4||David Ayer
Super 8|2011|112|sf av|vibrer|4||J. J. Abrams
Super Mario Bros. le film|2023|92|anim fan com|rever rire|4
SuperGrave|2007|114|com|rire|4||Greg Mottola
Superman|1978|143|sf act|vibrer|4||Richard Donner
Sur la route de Madison|1995|134|rom dra|pleurer reflechir|4||Clint Eastwood
Suzume|2022|121|anim fan av|rever pleurer|4|jp|Makoto Shinkai
Sweeney Todd : Le Diabolique Barbier de Fleet Street|2007|116|hor mus pol|trembler|4||Tim Burton|12
Taken|2008|93|act pol thr|vibrer|4|fr|Pierre Morel|12
Taken 2|2012|98|act pol thr|vibrer|4|fr|Olivier Megaton||taken-2008
Taxi 2|2000|85|com act|rire vibrer|4|fr|Gérard Krawczyk||taxi-1998
Taxi 3|2003|82|com act|rire|4|fr|Gérard Krawczyk||taxi-2-2000
Taxi Driver|1976|114|dra thr|reflechir|4||Martin Scorsese|12
Tenet|2020|150|sf act thr|vibrer reflechir|4||Christopher Nolan
Terminator 3 : Le Soulèvement des machines|2003|105|sf act thr|reflechir vibrer|4||Jonathan Mostow||terminator-2-le-jugement-dernier-1991
The Amazing Spider-Man|2012|136|sf act thr|vibrer reflechir|4||Marc Webb
The Amazing Spider-Man : Le Destin d’un héros|2014|142|sf act thr|vibrer reflechir|4||Marc Webb||the-amazing-spider-man-2012
The Artist|2011|100|com rom|rever rire|4|fr|Michel Hazanavicius
The Big Lebowski|1998|117|com pol|rire|4
The Dark Knight Rises|2012|164|act pol thr|vibrer|4||Christopher Nolan||the-dark-knight-le-chevalier-noir-2008
The Grand Budapest Hotel|2014|99|com av|rire rever|4||Wes Anderson
The Hours|2002|114|dra|reflechir pleurer|4||Stephen Daldry
The Irishman|2019|209|pol thr bio|reflechir trembler|4||Martin Scorsese
The Patriot : Le Chemin de la liberté|2000|164|gue act hist|reflechir vibrer pleurer|4||Roland Emmerich
The Revenant|2015|157|wes thr bio|vibrer reflechir trembler|4||Alejandro González Iñárritu|12
The Suicide Squad|2021|132|act com sf|vibrer rire|4||James Gunn
The Thing|1982|109|hor sf act|trembler vibrer|4||John Carpenter|12
The Truman Show|1998|99|dra com sf|reflechir rire|4||Peter Weir
Thor : Le Monde des ténèbres|2013|112|sf fan act|rever vibrer|4||Alan Taylor||thor-2011
Thor : Love and Thunder|2022|119|sf act av|vibrer rever|4||Taika Waititi||thor-ragnarok-2017
Thor : Ragnarok|2017|130|sf fan act|rever vibrer|4||Taika Waititi||thor-le-monde-des-tenebres-2013
Tigre et Dragon|2000|115|act av rom|rever vibrer|4||Ang Lee
Tom et Jerry|2021|101|com fam|rire|4||Tim Story
Tootsie|1982|112|com rom dra|rire reflechir|4||Sydney Pollack
Top Gun|1986|109|act rom dra|pleurer vibrer|4||Tony Scott
Total Recall|1990|113|sf act|vibrer|4||Paul Verhoeven|12
Tous en scène|2016|108|anim mus com|rever rire|4||Garth Jennings
Tout ce qui brille|2010|100|com dra|rire|4|fr
Tout sur ma mère|1999|104|com dra|rire reflechir pleurer|4||Pedro Almodóvar
Transformers|2007|143|sf act|vibrer|4||Michael Bay
Trois Billboards : Les Panneaux de la vengeance|2017|115|pol com dra|reflechir rire|4||Martin McDonagh
Trois Hommes et un couffin|1985|106|com|rire|4|fr|Coline Serreau
True Grit|2010|110|wes av dra|vibrer|4
Tu ne tueras point|2016|131|gue bio dra|reflechir pleurer|4||Mel Gibson|12
Tuer n’est pas jouer|1987|130|act thr|vibrer|4||John Glen
Twilight, chapitre III : Hésitation|2010|124|rom fan|rever|4||David Slade||twilight-chapitre-ii-tentation-2009
Twilight, chapitre II : Tentation|2009|130|rom fan|rever|4||Chris Weitz||twilight-chapitre-i-fascination-2008
Twilight, chapitre IV : Révélation, partie 1|2011|117|fan rom dra|rever pleurer|4||Bill Condon||twilight-chapitre-iii-hesitation-2010
Un Indien dans la ville|1994|90|com av|rire|4|fr|Hervé Palud
Un homme et une femme|1966|102|rom dra|pleurer|4|fr|Claude Lelouch
Un jour sans fin|1993|101|com fan rom|rire reflechir|4||Harold Ramis
Un long dimanche de fiançailles|2004|128|rom gue dra|pleurer|4|fr|Jean-Pierre Jeunet
Un monstre à Paris|2011|90|anim av mus|rever|4|fr|Éric Bergeron
Une bataille après l’autre|2025|162|act thr|vibrer|4||Paul Thomas Anderson
Une journée en enfer|1995|128|act pol thr|vibrer|4||John McTiernan||58-minutes-pour-vivre-1990
Une merveilleuse histoire du temps|2014|123|rom bio hist|pleurer reflechir rever|4||James Marsh
Valérian et la Cité des mille planètes|2017|137|sf act av|vibrer rever|4|fr|Luc Besson
Van Helsing|2004|131|act fan hor|vibrer trembler|4||Stephen Sommers
Vanilla Sky|2001|136|sf thr rom|reflechir pleurer trembler|4||Cameron Crowe
Venom|2018|112|act sf|vibrer|4||Ruben Fleischer
Very Bad Trip|2009|100|com|rire|4||Todd Phillips
Vivre et laisser mourir|1973|121|act|vibrer|4||Guy Hamilton
Vivre sa vie|1962|83|dra|reflechir pleurer|4|fr|Jean-Luc Godard
Vol au-dessus d’un nid de coucou|1975|133|dra|pleurer reflechir|4||Miloš Forman
Volt, star malgré lui|2008|96|anim com av|rire rever|4
Voyage au bout de l’enfer|1978|182|gue hist dra|reflechir pleurer|4||Michael Cimino|12
Walkyrie|2008|120|gue thr bio|reflechir|4||Bryan Singer
Wallace et Gromit : Le Mystère du lapin-garou|2005|85|anim fan com|rever rire|4
Watchmen : Les Gardiens|2009|186|sf act pol|vibrer reflechir|4||Zack Snyder|12
West Side Story|1961|150|mus pol rom|rever vibrer reflechir|4
Wicked|2024|160|mus fan|rever|4||Jon M. Chu
Will Hunting|1997|126|dra|pleurer reflechir|4||Gus Van Sant
Wolverine : Le Combat de l’immortel|2013|138|sf fan act|rever vibrer|4||James Mangold||x-men-2000
Wonder|2017|113|dra fam|pleurer|4||Stephen Chbosky
Wonder Woman|2017|141|gue fan act|rever vibrer pleurer|4||Patty Jenkins
Wonka|2023|116|mus fan com|rever rire|4||Paul King
World War Z|2013|116|hor sf act|trembler vibrer|4||Marc Forster|12
X-Men|2000|104|sf fan act|rever vibrer|4||Bryan Singer
X-Men 2|2003|133|sf fan act|rever vibrer|4||Bryan Singer||x-men-2000
X-Men Origins : Wolverine|2009|107|sf act|vibrer|4||Gavin Hood
X-Men : Apocalypse|2016|131|sf fan act|rever vibrer|4||Bryan Singer||x-men-days-of-future-past-2014
X-Men : Days of Future Past|2014|131|sf act thr|reflechir vibrer|4||Bryan Singer||x-men-le-commencement-2011
X-Men : Le Commencement|2011|131|sf fan act|rever vibrer|4||Matthew Vaughn
X-Men : L’Affrontement final|2006|104|sf fan act|rever vibrer|4||Brett Ratner||x-men-2-2003
Zodiac|2007|157|pol thr|reflechir trembler|4||David Fincher
Zootopie 2|2025|108|anim com pol|rire rever|4||||zootopie-2016
À bout de souffle|1960|87|pol dra|reflechir|4|fr|Jean-Luc Godard
À la recherche du bonheur|2006|113|bio dra|reflechir|4||Gabriele Muccino
Ça : Chapitre 2|2019|169|hor|trembler|4||Andrés Muschietti|12|ca-2017
(500) jours ensemble|2009|95|com rom dra|rire|3||Marc Webb
1492 : Christophe Colomb|1992|149|bio hist av|reflechir|3||Ridley Scott
17 ans encore|2009|102|fan com rom|rever rire|3||Burr Steers
21 Grammes|2003|125|pol dra|reflechir|3||Alejandro González Iñárritu|12
21 Jump Street|2012|109|act com pol|vibrer rire|3
27 Robes|2008|107|com rom|rire|3||Anne Fletcher
28 Ans plus tard|2025|115|hor sf thr|trembler|3||Danny Boyle|16
28 Jours plus tard|2002|113|hor sf act|trembler vibrer|3||Danny Boyle|16
28 Semaines plus tard|2007|99|hor sf|trembler|3||Juan Carlos Fresnadillo|12|28-jours-plus-tard-2002
300 : La Naissance d’un empire|2014|102|gue act hist|reflechir vibrer pleurer|3||Noam Murro
5 centimètres par seconde|2007|63|anim rom dra|rever pleurer|3|jp|Makoto Shinkai
60 Secondes chrono|2000|117|act pol thr|vibrer|3||Dominic Sena
9 mois ferme|2013|82|com|rire|3|fr|Albert Dupontel
A History of Violence|2005|96|act pol thr|vibrer|3||David Cronenberg|12
Abominable|2019|92|anim fan act|rever vibrer|3
Abyss|1989|139|sf pol av|reflechir rever vibrer|3||James Cameron
Ace Ventura en Afrique|1995|94|com|rire|3||Steve Oedekerk
Ad Astra|2019|123|sf thr hist|reflechir trembler rever|3||James Gray
Adaline|2015|112|fan rom dra|rever pleurer|3||Lee Toland Krieger
Adaptation|2002|110|com dra|rire reflechir pleurer|3||Spike Jonze
Agents très spéciaux : Code UNCLE|2015|116|act com pol|vibrer rire|3||Guy Ritchie
Agora|2009|126|bio hist dra|reflechir|3||Alejandro Amenábar
Aguirre, la colère de Dieu|1972|91|av dra|vibrer reflechir pleurer|3||Werner Herzog
Air Force One|1997|124|act thr|vibrer|3||Wolfgang Petersen
Alerte !|1995|128|thr av dra|trembler reflechir vibrer|3||Wolfgang Petersen
Alice au pays des Merveilles 2|2016|113|fan|rever|3||James Bobin||alice-au-pays-des-merveilles-2010
Alien 3|1992|114|hor sf act|trembler vibrer|3||David Fincher|12|aliens-le-retour-1986
Alien, la résurrection|1997|108|hor sf act|trembler vibrer|3||Jean-Pierre Jeunet|12|alien-3-1992
Alien : Covenant|2017|122|hor sf act|trembler vibrer|3||Ridley Scott|12|prometheus-2012
American Graffiti|1973|108|com rom dra|rire|3||George Lucas
Amistad|1997|152|pol dra|reflechir|3||Steven Spielberg
Amour|2012|127|dra|reflechir pleurer|3||Michael Haneke
Amour et Amnésie|2004|95|com rom|rire|3||Peter Segal
Andreï Roublev|1966|185|bio hist|reflechir|3||Andreï Tarkovski
Angry Birds : Copains comme cochons|2019|97|anim com|rire rever|3||Thurop Van Orman||angry-birds-2016
Anna Karénine|2012|130|com rom dra|rire|3||Joe Wright
Anna et le Roi|1999|148|rom bio hist|reflechir pleurer rever|3||Andy Tennant
Annabelle|2014|99|hor|trembler|3||John R. Leonetti|12
Annabelle 2|2017|109|hor pol thr|trembler|3||David F. Sandberg|12|annabelle-2014
Annabelle : La Maison du mal|2019|102|hor fan pol|trembler rever|3||Gary Dauberman|12|annabelle-2-2017
Annihilation|2018|115|hor sf act|trembler vibrer|3||Alex Garland|12
Ant-Man et la Guêpe : Quantumania|2023|124|sf fan act|rever vibrer|3||Peyton Reed||ant-man-et-la-guepe-2018
Aquaman et le Royaume perdu|2023|124|sf fan act|rever vibrer|3||James Wan||aquaman-2018
Arizona Junior|1987|91|act com pol|vibrer rire|3
Arnaques, Crimes et Botanique|1998|105|pol com|rire reflechir vibrer|3||Guy Ritchie
Arrietty, le petit monde des chapardeurs|2010|94|anim fan fam|rever|3|jp|Hiromasa Yonebayashi
Arsène Lupin|2004|131|av pol|vibrer|3|fr|Jean-Paul Salomé
Arthur et la Vengeance de Maltazard|2009|112|fan|rever|3|fr|Luc Besson||arthur-et-les-minimoys-2006
Ascenseur pour l’échafaud|1958|88|pol dra|reflechir|3|fr|Louis Malle
Assassins|1995|132|act pol thr|vibrer|3||Richard Donner
Assurance sur la mort|1944|107|pol dra|reflechir|3||Billy Wilder
Astérix et le Coup du menhir|1989|81|anim com hist|rire rever|3|fr|Philippe Grimond
Au nom de la terre|2019|103|dra|pleurer|3|fr|Édouard Bergeon
Au nom du père|1993|133|pol bio dra|reflechir|3||Jim Sheridan
Austin Powers 2 : L’Espion qui m’a tirée|1999|95|act com|vibrer rire|3||Jay Roach
Australia|2008|165|gue rom dra|pleurer reflechir|3||Baz Luhrmann
Autant en emporte le vent|1939|238|gue rom hist|pleurer reflechir|3
Avant toi|2016|123|rom dra|pleurer reflechir|3||Thea Sharrock
Babe, le cochon devenu berger|1995|92|com dra|rire reflechir pleurer|3||Chris Noonan
Baby Boss 2 : Une affaire de famille|2021|107|anim fan com|rever rire|3||Tom McGrath||baby-boss-2017
Bad Boys|1995|114|act com pol|vibrer rire|3||Michael Bay
Bad Teacher|2011|92|com rom|rire|3||Jake Kasdan
Bambi|1942|69|anim mus fan|rever|3
Barton Fink|1991|116|com pol thr|rire reflechir|3
Basil, détective privé|1986|75|anim pol|rever|3
Batman : Le Défi|1992|126|act fan|vibrer|3||Tim Burton||batman-1989
Battle Royale|2000|113|hor sf act|trembler vibrer reflechir|3|jp|Kinji Fukasaku|16
Bean|1997|95|com|rire|3||Mel Smith
Before Sunrise|1995|97|rom dra|pleurer reflechir|3||Richard Linklater
Ben-Hur|1959|222|act hist dra|vibrer reflechir|3||William Wyler
Benjamin Gates et le Livre des secrets|2007|124|act thr av|vibrer|3||Jon Turteltaub||benjamin-gates-et-le-tresor-des-templiers-2004
Benjamin Gates et le Trésor des Templiers|2004|126|act pol thr|vibrer|3||Jon Turteltaub
Bienvenue à Gattaca|1997|101|sf dra|reflechir|3||Andrew Niccol
Big|1988|104|fan com rom|rever rire|3||Penny Marshall
Big Eyes|2014|106|pol rom bio|reflechir|3||Tim Burton
Billy Elliot|2000|111|dra mus|pleurer vibrer|3||Stephen Daldry
Bird Box|2018|124|hor sf thr|trembler|3||Susanne Bier|12
Birdman|2014|119|com dra|reflechir rire|3||Alejandro González Iñárritu
Birds of Prey et la fantabuleuse histoire de Harley Quinn|2020|109|act pol av|vibrer|3||Cathy Yan|12
BlacKkKlansman|2018|135|pol bio dra|reflechir|3||Spike Lee
Black Adam|2022|124|sf fan act|rever vibrer|3||Jaume Collet-Serra
Blade|1998|120|hor sf fan|trembler rever|3||Stephen Norrington|12
Blade 2|2002|117|hor sf fan|trembler rever|3||Guillermo del Toro|12|blade-1998
Blade : Trinity|2004|113|hor sf fan|trembler rever|3||David S. Goyer|12|blade-2-2002
Blanche-Neige et le Chasseur|2012|127|fan act dra|rever vibrer|3||Rupert Sanders
Blanche-Neige et les Sept Nains|1937|83|anim mus fan|rever|3
Blessures secrètes|1993|115|bio dra|reflechir|3||Michael Caton-Jones
Blue Jasmine|2013|98|com dra|rire reflechir pleurer|3||Woody Allen
Bob l’éponge, le film|2004|90|anim com fam|rire rever|3
Bob l’éponge, le film : Un héros sort de l’eau|2015|93|anim sf av|rever vibrer|3
Bob l’éponge, le film : Éponge en eaux troubles|2020|83|com|rire|3||Tim Hill
Bodyguard|1992|129|pol thr rom|reflechir trembler|3||Mick Jackson
Boulevard du crépuscule|1950|110|pol dra|reflechir|3||Billy Wilder
Boyhood|2014|165|dra|reflechir pleurer|3||Richard Linklater
Brazil|1985|140|sf fan com|rever reflechir rire|3||Terry Gilliam
Brooklyn|2015|112|rom dra|pleurer|3||John Crowley
Bullet Train|2022|126|act com thr|vibrer rire|3||David Leitch|12
Bumblebee|2018|113|sf act av|vibrer rever|3||Travis Knight
Burn After Reading|2008|96|act com pol|vibrer rire|3
Butch Cassidy et le Kid|1969|105|wes bio com|vibrer rire reflechir|3||George Roy Hill
Cabaret|1972|122|mus dra|rever reflechir pleurer|3||Bob Fosse
Camille Claudel|1988|168|rom bio hist|reflechir pleurer rever|3|fr|Bruno Nuytten
Capharnaüm|2018|126|dra|reflechir pleurer|3||Nadine Labaki
Capitaine Superslip|2017|89|anim act com|vibrer rire rever|3||David Soren
Captain America : New World Order|2025|118|sf act av|vibrer rever|3||Julius Onah||captain-america-civil-war-2016
Carnets de voyage|2004|120|bio av dra|reflechir|3||Walter Salles
Carol|2015|118|rom dra fam|pleurer rever|3||Todd Haynes
Carrie au bal du diable|1976|98|hor fan thr|trembler|3||Brian De Palma|12
Cars 3|2017|109|anim fan com|rever rire|3||Brian Fee||cars-2-2011
Casablanca|1942|102|gue pol rom|reflechir pleurer|3||Michael Curtiz
Case départ|2011|94|com|rire|3|fr
Casse-tête chinois|2013|117|com rom|rire|3|fr|Cédric Klapisch||les-poupees-russes-2005
Ce que pensent les hommes|2009|129|com rom dra|rire pleurer|3||Ken Kwapis
Ce que veulent les femmes|2000|127|sf fan com|rever rire|3||Nancy Meyers
Cendrillon|1950|74|anim mus fan|rever|3
Certains l’aiment chaud|1959|120|mus com pol|rire rever vibrer|3||Billy Wilder
Chacal|1973|145|thr dra|reflechir trembler|3||Fred Zinnemann
Chair de poule, le film|2015|103|hor fan act|trembler rever|3||Rob Letterman
Chambre 1408|2007|104|hor thr dra|trembler reflechir|3||Mikael Håfström|12
Chantons sous la pluie|1952|103|mus com rom|rever rire vibrer|3
Chappie|2015|120|sf act com|vibrer reflechir rire|3||Neill Blomkamp
Charade|1963|113|com pol thr|rire reflechir|3||Stanley Donen
Charlie et ses drôles de dames|2000|98|act com|vibrer rire|3||McG
Chennai Express|2013|141|act com rom|vibrer rire|3||Rohit Shetty
Cheval de guerre|2011|146|gue dra|reflechir pleurer|3||Steven Spielberg
Chevalier|2001|132|act com rom|vibrer rire|3||Brian Helgeland
Citizen Kane|1941|119|pol bio dra|reflechir|3||Orson Welles
Clerks : Les Employés modèles|1994|92|com dra|rire reflechir pleurer|3||Kevin Smith
Click : Télécommandez votre vie|2006|107|sf fan com|rever rire|3||Frank Coraci
Cliffhanger : Traque au sommet|1993|113|act thr av|vibrer|3||Renny Harlin
Cloud Atlas|2012|172|sf fan pol|reflechir rever|3
Cloverfield|2008|85|hor sf fan|trembler rever reflechir|3||Matt Reeves
Coco avant Chanel|2009|106|rom bio dra|pleurer reflechir|3|fr|Anne Fontaine
Coda|2021|111|mus com dra|rire rever vibrer|3||Sian Heder
Collision|2004|112|dra|reflechir pleurer|3||Paul Haggis
Comancheria|2016|102|wes fan pol|vibrer rever|3||David Mackenzie
Commando|1985|90|gue act thr|reflechir vibrer pleurer|3||Mark L. Lester|12
Comme Cendrillon|2004|96|com rom fam|rire|3||Mark Rosman
Comment tuer son boss ?|2011|98|com|rire|3||Seth Gordon
Conan le Barbare|1982|129|fan act av|rever vibrer|3||John Milius
Conclave|2024|121|pol thr dra|reflechir trembler|3||Edward Berger
Conjuring 2 : Le Poltergeist d’Enfield|2016|134|hor thr|trembler|3||James Wan|12|conjuring-les-dossiers-warren-2013
Constantine|2005|116|hor fan act|trembler rever vibrer|3||Francis Lawrence|12
Contagion|2011|106|act thr av|vibrer|3||Steven Soderbergh
Conversation secrète|1974|109|pol thr dra|reflechir|3||Francis Ford Coppola
Coup de torchon|1981|128|com pol dra|rire reflechir|3|fr|Bertrand Tavernier
Cours, Lola, cours|1998|81|thr act|vibrer|3||Tom Tykwer
Crazy, Stupid, Love|2011|118|com rom dra|rire|3
Creed : L’Héritage de Rocky Balboa|2015|133|dra|reflechir vibrer pleurer|3||Ryan Coogler||rocky-1976
Crocodile Dundee|1986|98|com rom av|rire rever|3||Peter Faiman
Cruella|2021|134|com pol av|rire|3||Craig Gillespie
Cube|1997|90|hor sf|trembler reflechir|3||Vincenzo Natali|12
Cœur de dragon|1996|103|fan act av|rever vibrer|3||Rob Cohen
C’est la fin|2013|107|sf fan com|rever rire|3
Dancer in the Dark|2000|140|mus pol dra|reflechir rever|3||Lars von Trier
Dans la ligne de mire|1993|123|act pol thr|vibrer reflechir|3||Wolfgang Petersen
Dans la peau de John Malkovich|1999|108|fan com dra|rever rire|3||Spike Jonze
Dans ses yeux|2009|129|pol thr rom|pleurer reflechir trembler|3||Juan José Campanella
Dark Shadows|2012|113|hor fan com|trembler rever rire|3||Tim Burton
Daylight|1996|114|act av|vibrer|3||Rob Cohen
Dead Man|1995|116|wes fan av|vibrer rever|3||Jim Jarmusch
Deep Impact|1998|120|sf av dra|reflechir rever vibrer|3||Mimi Leder
Demolition Man|1993|110|sf act|vibrer reflechir|3||Marco Brambilla
Des gens comme les autres|1980|124|dra|reflechir pleurer|3||Robert Redford
Des hommes d’honneur|1992|138|pol thr dra|reflechir|3||Rob Reiner
Des hommes d’influence|1997|97|com dra|rire reflechir pleurer|3||Barry Levinson
Desperado|1995|100|wes fan act|vibrer rever|3||Robert Rodriguez|12
Destination finale 2|2003|90|hor|trembler|3||David Richard Ellis|12|destination-finale-2000
Destination finale 3|2006|93|hor|trembler|3||James Wong|12|destination-finale-2-2003
Destination finale 5|2011|92|hor|trembler|3||Steven Quale|12|destination-finale-3-2006
Deux Sœurs pour un roi|2008|115|rom bio hist|reflechir pleurer rever|3||Justin Chadwick
Devdas|2002|185|mus rom dra|rever pleurer vibrer|3||Sanjay Leela Bhansali
Devine qui vient dîner…|1967|108|com dra|reflechir rire|3||Stanley Kramer
Dilili à Paris|2018|95|anim av|rever|3|fr|Michel Ocelot
Dilwale Dulhania Le Jayenge|1995|245|mus com rom|rever rire vibrer|3||Aditya Chopra
Dingo et Max|1995|78|anim mus fan|rever|3||Kevin Lima
Disjoncté|1996|96|com pol thr|rire reflechir|3||Ben Stiller
Diva|1981|114|thr dra|trembler reflechir pleurer|3|fr|Jean-Jacques Beineix
Divergente|2014|139|sf act thr|reflechir vibrer|3||Neil Burger
Dogma|1999|128|fan com av|rever rire|3||Kevin Smith
Donnie Brasco|1997|123|pol thr bio|reflechir trembler|3||Mike Newell
Don’t Look Up : Déni cosmique|2021|138|sf com pol|reflechir rire|3||Adam McKay
Doute|2008|104|dra|reflechir pleurer|3||John Patrick Shanley
Douze Hommes en colère|1957|95|pol dra|reflechir|3||Sidney Lumet
Dracula|1931|75|hor fan dra|trembler rever|3|||12
Dragons|2025|125|fan act av|rever vibrer|3||Dean DeBlois
Dragons 2|2014|105|anim fan act|rever vibrer|3||Dean DeBlois||dragons-2010
Dragons 3 : Le Monde caché|2019|104|anim fan fam|rever|3||Dean DeBlois||dragons-2-2014
Drive|2011|100|pol thr dra|reflechir trembler|3||Nicolas Winding Refn|12
Drunk|2020|117|com dra|rire reflechir pleurer|3||Thomas Vinterberg
Du rififi chez les hommes|1955|115|pol thr dra|reflechir trembler vibrer|3|fr|Jules Dassin
Dumb and Dumber|1994|109|com av|rire|3
Dumbo|1941|64|anim mus fan|rever|3
Dumbo|2019|112|fan av fam|rever|3||Tim Burton
Déjà vu|2006|126|sf act pol|vibrer reflechir|3||Tony Scott
Easy Girl|2010|92|com rom|rire|3||Will Gluck
Easy Rider|1969|95|av dra|vibrer reflechir pleurer|3||Dennis Hopper|12
Ed Wood|1994|127|com bio dra|rire reflechir|3||Tim Burton
Elfe|2003|97|fan com fam|rever rire|3||Jon Favreau
Elizabeth|1998|124|bio dra|reflechir|3||Shekhar Kapur
Elizabeth : L’Âge d’or|2007|114|bio dra|reflechir|3||Shekhar Kapur||elizabeth-1998
Elvis|2022|159|mus bio dra|reflechir rever vibrer|3||Baz Luhrmann
Elysium|2013|109|sf act thr|reflechir vibrer|3||Neill Blomkamp
Emilia Pérez|2024|132|mus com pol|rire rever vibrer|3||Jacques Audiard
En cloque, mode d’emploi|2007|129|com rom dra|rire|3||Judd Apatow
En corps|2022|118|dra com mus|vibrer rever|3|fr|Cédric Klapisch
En eaux troubles|2018|113|hor sf act|trembler vibrer|3||Jon Turteltaub
En route !|2015|94|anim mus sf|rever vibrer|3||Tim Johnson
Ennemi d’État|1998|132|act thr|vibrer reflechir|3||Tony Scott
Enola Holmes|2020|123|pol|reflechir|3||Harry Bradbeer
Entre deux rives|2006|95|sf fan rom|rever pleurer|3||Alejandro Agresti
Epic : La Bataille du royaume secret|2013|102|fan act com|rever vibrer rire|3||Chris Wedge
Equalizer|2014|132|act pol thr|vibrer|3||Antoine Fuqua|12
Equilibrium|2002|107|sf act thr|reflechir vibrer|3||Kurt Wimmer
Esther|2009|123|hor pol thr|trembler|3||Jaume Collet-Serra|12
Everest|2015|121|act thr bio|vibrer reflechir|3||Baltasar Kormákur
Evita|1996|129|mus bio dra|reflechir rever vibrer|3||Alan Parker
Ex Machina|2014|108|sf thr dra|reflechir trembler|3||Alex Garland
Expendables 2 : Unité spéciale|2012|103|act thr|vibrer|3||Simon West|12|expendables-unite-speciale-2010
Extrêmement fort et incroyablement près|2011|129|dra|reflechir pleurer|3||Stephen Daldry
F1|2025|155|act|vibrer|3||Joseph Kosinski
Fahrenheit 451|1966|109|sf dra|reflechir|3||François Truffaut
Fanny et Alexandre|1982|188|hist dra fam|reflechir|3||Ingmar Bergman
Fantasia|1940|120|anim mus fan|rever|3
Fast & Furious : Hobbs & Shaw|2019|137|act thr|vibrer|3||David Leitch
Fast and Furious 9|2021|143|act|vibrer|3||Justin Lin||fast-and-furious-8-2017
Fast and Furious X|2023|141|act|vibrer|3||Louis Leterrier||fast-and-furious-9-2021
Fenêtre sur cour|1954|112|pol thr dra|reflechir|3||Alfred Hitchcock
Ferdinand|2017|108|anim com av|rire rever|3||Carlos Saldanha
Fighter|2010|115|bio dra|reflechir|3||David O. Russell
First Man : Le Premier Homme sur le lune|2018|141|bio dra|reflechir|3||Damien Chazelle
Frankenstein|1931|71|hor sf|trembler|3||James Whale
Frankenstein Junior|1974|106|com|rire|3||Mel Brooks
Frankenweenie|2012|87|anim sf fan|rever|3||Tim Burton
Free Guy|2021|115|sf fan act|rever vibrer|3||Shawn Levy
Frida|2002|123|bio dra|reflechir|3||Julie Taymor
Frost/Nixon : L’Heure de vérité|2008|122|bio dra|reflechir|3||Ron Howard
Furiosa|2024|148|sf act av|vibrer reflechir rever|3||George Miller|12
Gang de requins|2004|90|anim com pol|rire rever|3
Gangster Squad|2013|113|act pol thr|vibrer|3||Ruben Fleischer|12
Gilbert Grape|1993|118|com dra|rire reflechir pleurer|3||Lasse Hallström
Gladiator 2|2024|148|act hist av|vibrer|3||Ridley Scott|12|gladiator-2000
Godzilla|2014|123|sf act|vibrer|3||Gareth Edwards
Godzilla|1998|138|hor sf act|trembler vibrer|3||Roland Emmerich
Godzilla|1954|100|hor sf act|trembler vibrer|3|jp|Ishirō Honda
Godzilla II : Roi des monstres|2019|132|sf act|vibrer|3||Michael Dougherty||godzilla-2014
Godzilla vs Kong|2021|153|sf act thr|vibrer reflechir|3||Adam Wingard||godzilla-ii-roi-des-monstres-2019
Good Morning, Vietnam|1987|121|gue com dra|reflechir pleurer rire|3||Barry Levinson
Good Night and Good Luck|2005|93|bio hist dra|reflechir|3||George Clooney
Grand Hotel|1932|113|rom dra|pleurer reflechir|3||Edmund Goulding
Hairspray|2007|117|mus com rom|rever rire vibrer|3||Adam Shankman
Hancock|2008|92|sf fan act|rever vibrer|3||Peter Berg
Hannah Montana, le film|2009|102|mus com rom|rever rire vibrer|3||Peter Chelsom
Hannah et ses sœurs|1986|103|com rom dra|rire|3||Woody Allen
Hannibal|2001|132|hor act pol|trembler vibrer|3||Ridley Scott|12
Hansel et Gretel : Witch Hunters|2013|88|hor fan act|trembler rever vibrer|3||Tommy Wirkola|12
Hellboy|2004|132|hor sf fan|trembler rever|3||Guillermo del Toro
Hellboy 2|2008|120|hor sf fan|trembler rever|3||Guillermo del Toro||hellboy-2004
Hero|2002|99|act dra|vibrer reflechir pleurer|3||Zhang Yimou
Hibernatus|1969|82|com|rire|3|fr|Édouard Molinaro
Hier, aujourd’hui et demain|1963|118|com|rire|3||Vittorio De Sica
High School Musical 3|2008|112|mus com rom|rever rire vibrer|3||Kenny Ortega
Highlander|1986|110|fan act thr|rever vibrer|3||Russell Mulcahy
Hiroshima, mon amour|1959|90|rom dra|pleurer reflechir|3|fr|Alain Resnais
Hitch, expert en séduction|2005|118|com rom|rire|3||Andy Tennant
Hop|2011|95|fan com fam|rever rire|3||Tim Hill
Hunger Games : La Révolte, partie 1|2014|123|sf act dra|vibrer reflechir|3||Francis Lawrence||hunger-games-l-embrasement-2013
Hunger Games : La Révolte, partie 2|2015|137|sf act dra|reflechir vibrer|3||Francis Lawrence||hunger-games-la-revolte-partie-1-2014
Hôtel Transylvanie 2|2015|89|anim fan com|rever rire|3||Genndy Tartakovsky||hotel-transylvanie-2012
Hôtel Transylvanie 3 : Des vacances monstrueuses|2018|97|anim fan com|rever rire|3||Genndy Tartakovsky||hotel-transylvanie-2-2015
Hôtel Transylvanie 4|2022|87|anim fan com|rever rire|3||||hotel-transylvanie-3-des-vacances-monstrueuses-2018
Ida|2013|80|dra|reflechir pleurer|3||Paweł Pawlikowski
Idiocracy|2006|84|sf com|rire reflechir|3||Mike Judge
Il était temps|2013|123|sf fan com|rever rire|3||Richard Curtis
Il était une fois|2007|107|mus fan com|rever rire|3||Kevin Lima
Il était une fois au Mexique… Desperado 2|2003|102|wes fan act|vibrer rever|3||Robert Rodriguez|12
Il était une fois le Bronx|1993|120|act com pol|vibrer rire pleurer|3||Robert De Niro
In the Air|2009|109|com rom dra|rire|3||Jason Reitman
In the Mood for Love|2000|98|rom dra|pleurer reflechir|3||Wong Kar-wai
Incassable|2000|106|hor sf fan|trembler rever|3||M. Night Shyamalan
Indiana Jones et le Cadran de la destinée|2023|154|act av|vibrer|3||James Mangold||indiana-jones-et-la-derniere-croisade-1989
Indigènes|2006|119|gue dra|reflechir pleurer|3|fr|Rachid Bouchareb
Inferno|2016|121|pol thr dra|reflechir trembler|3||Ron Howard
Insaisissables 2|2016|129|act com pol|vibrer rire|3||Jon M. Chu||insaisissables-2013
Insidious|2010|102|hor fan pol|trembler reflechir rever|3||James Wan|12
Insomnia|2002|118|pol thr dra|reflechir trembler|3||Christopher Nolan
Interstella 5555 : The Story of the Secret Star System|2003|68|anim mus sf|rever|3|fr|Leiji Matsumoto
Into the Woods|2014|125|mus fan|rever|3||Rob Marshall
Invasion Los Angeles|1988|94|sf act thr|reflechir vibrer|3||John Carpenter
Invictus|2009|134|bio hist dra|reflechir|3||Clint Eastwood
Ip Man|2008|106|act bio hist|vibrer reflechir|3||Wilson Yip
Ivan Vassilievitch change de profession|1973|88|sf com av|rire rever vibrer|3||Leonid Gaïdaï
J. Edgar|2011|137|bio dra|reflechir|3||Clint Eastwood
JFK|1991|189|pol thr bio|reflechir|3||Oliver Stone
Jack Reacher|2012|130|act pol thr|vibrer|3||Christopher McQuarrie
Jackie Brown|1997|154|pol thr dra|reflechir trembler vibrer|3||Quentin Tarantino
Jamais plus jamais|1983|128|act|vibrer|3||Irvin Kershner
Jason Bourne 5|2016|123|act pol thr|vibrer|3||Paul Greengrass||jason-bourne-l-heritage-2012
Jason Bourne : L’Héritage|2012|135|act thr av|vibrer|3||Tony Gilroy||la-vengeance-dans-la-peau-2007
Jeu d’enfant|1988|83|hor pol|trembler reflechir|3||Tom Holland|12
Jeux interdits|1952|86|gue dra|reflechir pleurer|3|fr|René Clément
Jimmy Neutron, un garçon génial|2001|83|anim sf com|rever rire|3||John A. Davis
John Carter|2012|132|sf fan act|rever vibrer|3||Andrew Stanton
John Rambo|2008|90|hor gue act|trembler vibrer|3||Sylvester Stallone|12|rambo-3-1988
John Wick : Chapitre 3 – Parabellum|2019|131|act pol thr|vibrer|3||Chad Stahelski|12|john-wick-chapitre-2-2017
John Wick : Chapitre 4|2023|169|act pol thr|vibrer|3||Chad Stahelski|12|john-wick-chapitre-3-parabellum-2019
Johnny English 3|2018|89|act com|vibrer rire|3||David Kerr||johnny-english-le-retour-2011
Johnny English, le retour|2011|101|act com|vibrer rire|3||Oliver Parker||johnny-english-2003
Joker : Folie à Deux|2024|138|mus pol thr|reflechir rever trembler|3||Todd Phillips|12|joker-2019
Joy|2015|124|com bio dra|rire reflechir|3||David O. Russell
Jugement à Nuremberg|1961|188|hist dra|reflechir|3||Stanley Kramer
Julie et Julia|2009|123|com rom bio|rire|3||Nora Ephron
Jumanji : Next Level|2019|122|act com av|vibrer rire|3||Jake Kasdan||jumanji-bienvenue-dans-la-jungle-2017
Jumeaux|1988|102|sf com|rire|3||Ivan Reitman
Jumper|2008|89|sf act thr|vibrer reflechir|3||Doug Liman
Jurassic World : Renaissance|2025|133|sf act av|vibrer rever|3||Gareth Edwards||jurassic-world-le-monde-d-apres-2022
Juste la fin du monde|2016|97|dra|reflechir pleurer|3|fr|Xavier Dolan
J’ai perdu mon corps|2019|81|anim dra fan|pleurer reflechir|3|fr|Jérémy Clapin
K-19 : Le Piège des profondeurs|2002|132|thr hist av|trembler reflechir|3||Kathryn Bigelow
K-PAX : L’Homme qui vient de loin|2001|120|sf dra|reflechir pleurer|3||Iain Softley
Karaté Kid|2010|140|act com dra|vibrer rire|3||Harald Zwart
Karaté Kid|1984|126|act rom dra|vibrer pleurer|3||John G. Avildsen
Katyń|2007|118|gue hist dra|reflechir pleurer|3||Andrzej Wajda
Kick-Ass|2010|117|act com|vibrer rire|3||Matthew Vaughn
Killers of the Flower Moon|2023|206|wes pol thr|vibrer reflechir trembler|3||Martin Scorsese
King Kong|1933|100|hor sf fan|trembler rever|3
Kingsman : Le Cercle d’or|2017|141|act com pol|vibrer rire|3||Matthew Vaughn||kingsman-services-secrets-2014
Kolya|1996|101|com dra|rire reflechir pleurer|3||Jan Svěrák
Kong : Skull Island|2017|118|fan act|rever vibrer|3||Jordan Vogt-Roberts
Kung Fu Panda 3|2016|95|anim act com|vibrer rire rever|3||||kung-fu-panda-2-2011
Kung Fu Panda 4|2024|94|anim act com|vibrer rire rever|3||||kung-fu-panda-3-2016
La Belle au bois dormant|1959|75|anim mus fan|rever|3
La Belle et la Bête|1946|90|fan dra|rever reflechir pleurer|3|fr
La Belle et la Bête|2014|112|fan rom dra|rever pleurer|3|fr|Christophe Gans
La Belle et le Clochard|1955|75|anim mus fan|rever|3
La Boum 2|1982|109|com rom|rire rever|3|fr|Claude Pinoteau||la-boum-1980
La Cabane dans les bois|2012|95|hor sf fan|trembler rever|3||Drew Goddard|12
La Chasse|2012|111|dra|reflechir pleurer|3||Thomas Vinterberg
La Chatte sur un toit brûlant|1958|104|dra|reflechir pleurer|3||Richard Brooks
La Chevauchée fantastique|1939|97|wes act dra|vibrer|3||John Ford
La Chute de Londres|2016|99|act thr|vibrer|3||Babak Najafi|12
La Chute de la Maison-Blanche|2013|120|act thr|vibrer reflechir|3||Antoine Fuqua|12
La Cité des anges|1998|114|fan rom dra|rever pleurer|3||Brad Silberling
La Corde|1948|80|pol thr dra|reflechir|3||Alfred Hitchcock
La Couleur pourpre|1985|154|hist dra|reflechir pleurer|3||Steven Spielberg
La Cérémonie|1995|111|dra|reflechir pleurer|3|fr|Claude Chabrol
La Dame de fer|2011|105|bio dra|reflechir|3||Phyllida Lloyd
La Dernière Marche|1995|122|pol dra|reflechir|3||Tim Robbins
La Déchirure|1984|139|bio dra|reflechir|3||Roland Joffé
La Famille Bélier|2014|106|com dra mus|rire pleurer|3|fr|Éric Lartigau
La Famille Tenenbaum|2001|108|com dra|rire reflechir pleurer|3||Wes Anderson
La Famille indienne|2001|210|mus com rom|rever rire vibrer|3||Karan Johar
La Favorite|2018|120|bio dra|reflechir|3||Yórgos Lánthimos
La Femme d’à côté|1981|106|dra|reflechir pleurer|3|fr|François Truffaut
La Fièvre du samedi soir|1977|118|dra|reflechir pleurer|3||John Badham
La Folle Histoire de l’espace|1987|96|sf com av|rire rever vibrer|3||Mel Brooks
La Folle Journée de Ferris Bueller|1986|102|com dra|rire reflechir pleurer|3||John Hughes
La Fureur de vivre|1955|106|dra|reflechir pleurer|3||Nicholas Ray
La Grande Aventure Lego|2014|101|anim sf fan|rever reflechir|3
La Grande Illusion|1937|124|dra|reflechir pleurer|3|fr|Jean Renoir
La Grande Évasion|1963|165|gue thr hist|reflechir pleurer trembler|3||John Sturges
La Guerre du feu|1981|105|fan dra|rever reflechir pleurer|3|fr|Jean-Jacques Annaud
La Guerre selon Charlie Wilson|2007|102|act bio dra|reflechir vibrer|3||Mike Nichols
La Jeune Fille à la perle|2003|95|rom bio hist|reflechir pleurer rever|3||Peter Webber
La Leçon de piano|1993|120|rom dra|pleurer reflechir|3||Jane Campion
La Légende de Baahubali - 1re partie|2015|129|act|vibrer|3||S. S. Rajamouli
La Machine à explorer le temps|2002|92|sf act|vibrer reflechir|3||Simon Wells
La Mort aux trousses|1959|136|act pol thr|vibrer|3||Alfred Hitchcock
La Mouche|1986|92|hor sf thr|trembler|3||David Cronenberg|12
La Neuvième Porte|1999|133|hor fan pol|trembler reflechir rever|3||Roman Polanski
La Nonne|2018|96|hor pol thr|trembler|3||Corin Hardy|12
La Nuit au musée 2|2009|105|fan act com|rever vibrer rire|3||Shawn Levy||la-nuit-au-musee-2006
La Nuit au musée : Le Secret des Pharaons|2014|97|fan act com|rever vibrer rire|3||Shawn Levy||la-nuit-au-musee-2-2009
La Panthère rose|1963|113|com pol|rire|3||Blake Edwards
La Passion de Dodin-Bouffant|2023|134|rom hist dra|pleurer reflechir rever|3|fr|Trần Anh Hùng
La Paysanne aux pieds nus|1960|100|gue dra|reflechir pleurer|3||Vittorio De Sica
La Planète des singes|1968|112|sf|reflechir|3||Franklin Schaffner
La Planète des singes|2001|120|sf fan act|rever vibrer reflechir|3||Tim Burton
La Planète des singes : Le Nouveau Royaume|2024|145|sf act av|vibrer rever|3||Wes Ball||la-planete-des-singes-suprematie-2017
La Planète des singes : Suprématie|2017|140|sf act dra|reflechir vibrer|3||Matt Reeves||la-planete-des-singes-l-affrontement-2014
La Prisonnière du désert|1956|119|wes gue dra|vibrer reflechir pleurer|3||John Ford
La Rafle|2010|115|hist dra gue|pleurer|3|fr|Roselyne Bosch
La Revanche d’une blonde|2001|92|com|rire|3||Robert Luketic
La Rose pourpre du Caire|1985|82|fan com rom|rever rire|3||Woody Allen
La Route d’Eldorado|2000|90|anim mus fan|rever|3
La Ruée vers l’or|1925|96|com av|rire|3||Charlie Chaplin
La Règle du jeu|1939|110|rom dra|pleurer reflechir|3|fr|Jean Renoir
La Taupe|2011|127|act pol thr|vibrer|3||Tomas Alfredson
La Tortue rouge|2016|80|anim fan|rever reflechir|3|fr|Michaël Dudok de Wit
La Tour infernale|1974|158|av thr|vibrer trembler|3||John Guillermin
La Valse des pantins|1982|109|com pol bio|rire reflechir|3||Martin Scorsese
La Véritable Histoire du Petit Chaperon rouge|2005|80|anim mus fan|rever|3
La Zone d’intérêt|2023|105|gue hist dra|reflechir pleurer|3||Jonathan Glazer
La ferme se rebelle|2004|73|anim wes mus|rever vibrer|3
La grande bellezza|2013|142|com dra|rire reflechir pleurer|3||Paolo Sorrentino
La mort vous va si bien|1992|99|hor fan com|trembler rever rire|3||Robert Zemeckis
La strada|1954|104|dra|reflechir pleurer|3||Federico Fellini
La vie est belle|1946|125|fan com rom|rever rire|3||Frank Capra
Lady Bird|2017|93|com dra|rire reflechir pleurer|3||Greta Gerwig
Lagaan|2001|224|mus rom dra|rever pleurer vibrer|3||Ashutosh Gowariker
Laisse parler ton cœur|1998|178|com rom dra|rire|3||Karan Johar
Lara Croft : Tomb Raider|2001|100|sf fan act|rever vibrer|3||Simon West
Lara Croft : Tomb Raider, le berceau de la vie|2003|113|fan act av|rever vibrer|3||Jan de Bont
Las Vegas Parano|1998|118|com dra|rire reflechir pleurer|3||Terry Gilliam|12
Last Action Hero|1993|130|fan act com|rever vibrer rire|3||John McTiernan
Le 13e Guerrier|1999|103|fan act thr|rever vibrer|3||John McTiernan
Le Bateau|1981|149|gue hist dra|reflechir pleurer|3||Wolfgang Petersen
Le Cercle|2002|116|hor pol thr|trembler reflechir|3||Gore Verbinski|12
Le Chacal|1997|124|act pol thr|vibrer|3||Michael Caton-Jones
Le Charme discret de la bourgeoisie|1972|96|fan com dra|rever rire|3||Luis Buñuel
Le Chat potté 2 : La Dernière Quête|2022|100|anim fan act|rever vibrer|3||Joel Crawford||le-chat-potte-2011
Le Chocolat|2000|121|rom com dra|pleurer rire|3||Lasse Hallström
Le Choix de Sophie|1982|144|dra|reflechir pleurer|3||Alan J. Pakula
Le Château de l’araignée|1957|105|act dra|vibrer reflechir pleurer|3|jp|Akira Kurosawa
Le Château de ma mère|1990|98|com fam|rever pleurer|3|fr|Yves Robert||la-gloire-de-mon-pere-1990
Le Cirque|1928|69|com|rire|3||Charlie Chaplin
Le Crime de l’Orient-Express|1974|128|pol dra|reflechir|3||Sidney Lumet
Le Crime de l’Orient-Express|2017|114|pol dra|reflechir|3||Kenneth Branagh
Le Cygne et la Princesse|1994|90|anim mus fan|rever|3||Richard Rich
Le Dernier Métro|1980|131|dra hist rom|reflechir|3|fr|François Truffaut
Le Dernier Roi d’Écosse|2006|121|dra|reflechir pleurer|3||Kevin Macdonald|12
Le Dernier des Mohicans|1992|112|gue rom dra|pleurer reflechir|3||Michael Mann
Le Dictateur|1940|125|gue com dra|reflechir pleurer rire|3||Charlie Chaplin
Le Drôle de Noël de Scrooge|2009|96|anim fan com|rever rire|3||Robert Zemeckis
Le Facteur|1994|108|rom dra|pleurer reflechir|3||Michael Radford
Le Faucon maltais|1941|101|pol av dra|reflechir vibrer|3||John Huston
Le Flic de Beverly Hills|1984|105|act com pol|vibrer rire|3||Martin Brest
Le Flingueur|2011|100|act thr|vibrer|3||Simon West|12
Le Fugitif|1993|130|act pol thr|vibrer|3||Andrew Davis
Le Garde du corps|1961|110|dra|reflechir pleurer|3|jp|Akira Kurosawa
Le Gendarme et les Gendarmettes|1982|99|com|rire|3|fr
Le Goût des autres|2000|112|com dra|rire reflechir pleurer|3|fr|Agnès Jaoui
Le Grand Blond avec une chaussure noire|1972|91|com|rire|3|fr|Yves Robert
Le Grinch|2000|105|mus fan com|rever rire|3||Ron Howard
Le Grinch|2018|86|anim com fam|rire rever|3
Le Guépard|1963|183|dra|reflechir pleurer|3||Luchino Visconti
Le Jouet|1976|95|com dra|rire reflechir|3|fr|Francis Veber
Le Jour le plus long|1962|180|gue act hist|reflechir vibrer pleurer|3
Le Jour où la Terre s’arrêta|2008|103|sf act av|vibrer rever|3||Scott Derrickson
Le Journal de Bridget Jones|2001|97|com rom fam|rire|3||Sharon Maguire
Le Juge|2014|141|pol com dra|reflechir rire|3||David Dobkin
Le Labyrinthe : La Terre brûlée|2015|131|sf fan act|rever vibrer reflechir|3||Wes Ball||le-labyrinthe-2014
Le Lauréat|1967|102|com rom dra|reflechir|3||Mike Nichols
Le Livre d’Eli|2010|118|sf act thr|vibrer reflechir|3
Le Magicien d’Oz|1939|98|mus fan av|rever vibrer|3
Le Mans 66|2019|152|act bio dra|vibrer reflechir|3||James Mangold
Le Marginal|1983|100|act pol|vibrer|3|fr|Jacques Deray
Le Mariage de mon meilleur ami|1997|104|com rom|rire|3||Paul John Hogan
Le Masque de Zorro|1998|137|wes act pol|vibrer|3||Martin Campbell
Le Miroir|1975|108|bio dra|reflechir|3||Andreï Tarkovski
Le Monde de Charlie|2012|103|rom dra|pleurer reflechir|3||Stephen Chbosky
Le Monde de Narnia : Le Prince Caspian|2008|140|fan act av|rever vibrer|3||Andrew Adamson||le-monde-de-narnia-le-lion-la-sorciere-blanche-et-l-armoire-magique-2005
Le Monde de Narnia : L’Odyssée du Passeur d’Aurore|2010|123|fan act|rever vibrer|3||Michael Apted||le-monde-de-narnia-le-prince-caspian-2008
Le Monde fantastique d’Oz|2013|127|fan com av|rever rire|3||Sam Raimi
Le Mytho|2011|116|com rom|rire|3||Dennis Dugan
Le Nouveau Stagiaire|2015|121|com rom dra|rire pleurer|3||Nancy Meyers
Le Parfum|2006|147|hor fan pol|trembler reflechir rever|3||Tom Tykwer
Le Petit Dinosaure et la Vallée des merveilles|1988|70|anim av|rever pleurer|3||Don Bluth
Le Petit Monde de Charlotte|2006|97|com fam|rire|3||Gary Winick
Le Peuple migrateur|2001|98|fam av|rever|3|fr
Le Placard|2001|84|com|rire|3|fr|Francis Veber
Le Poison|1945|101|pol dra|reflechir|3||Billy Wilder
Le Pont de la rivière Kwaï|1957|156|gue dra|reflechir pleurer|3||David Lean
Le Projet Blair Witch|1999|81|hor pol|trembler reflechir|3|||12
Le Pôle express|2004|96|anim mus fan|rever|3||Robert Zemeckis
Le Quai des brumes|1938|91|pol rom dra|reflechir pleurer|3|fr|Marcel Carné
Le Retour de Mary Poppins|2018|130|mus fam|rever vibrer|3||Rob Marshall||mary-poppins-1964
Le Roi scorpion|2002|92|fan act com|rever vibrer rire|3||Chuck Russell
Le Royaume des chats|2002|75|anim fan av|rever|3|jp|Hiroyuki Morita
Le Ruban blanc|2009|144|pol hist dra|reflechir|3||Michael Haneke
Le Sacrifice|1986|149|dra|reflechir pleurer|3||Andreï Tarkovski
Le Salaire de la peur|1953|148|av dra|vibrer reflechir pleurer|3|fr|Henri-Georges Clouzot
Le Secret de Terabithia|2007|95|av dra fam|rever vibrer|3||Gábor Csupó
Le Septième Sceau|1957|96|fan dra|rever reflechir pleurer|3||Ingmar Bergman
Le Sommet des dieux|2021|95|anim av|rever vibrer|3|fr|Patrick Imbert
Le Sourire de Mona Lisa|2003|117|com rom dra|rire|3||Mike Newell
Le Stratège|2011|133|dra bio|reflechir|3||Bennett Miller
Le Talentueux Mr Ripley|1999|139|pol thr dra|reflechir|3||Anthony Minghella
Le Temps de l’innocence|1993|139|rom hist dra|pleurer reflechir rever|3||Martin Scorsese
Le Temps d’un automne|2002|98|rom dra|pleurer reflechir|3||Adam Shankman
Le Tour du monde en quatre-vingts jours|1956|184|fan act com|rever vibrer rire|3
Le Tour du monde en quatre-vingts jours|2004|120|act com av|vibrer rire|3||Frank Coraci
Le Troisième Homme|1949|104|pol thr av|reflechir trembler|3||Carol Reed
Le Village|2004|108|hor fan act|trembler rever vibrer|3||M. Night Shyamalan
Le Voleur de bicyclette|1948|90|dra|reflechir pleurer|3||Vittorio De Sica
Le crime était presque parfait|1954|101|act pol thr|vibrer reflechir|3||Alfred Hitchcock
Le train sifflera trois fois|1952|85|wes|vibrer|3||Fred Zinnemann
Le vent se lève|2013|126|anim bio dra|reflechir rever|3|jp|Hayao Miyazaki
Lego Batman, le film|2017|105|anim fan act|rever vibrer|3||Chris McKay
Les 101 Dalmatiens|1996|103|fan com fam|rever rire|3||Stephen Herek
Les 39 Marches|1935|86|act pol thr|vibrer|3||Alfred Hitchcock
Les Adieux à la reine|2012|100|bio dra|reflechir|3|fr|Benoît Jacquot
Les Ailes de l’enfer|1997|115|act thr|vibrer|3||Simon West|12
Les Ailes du désir|1987|128|fan dra|rever reflechir pleurer|3||Wim Wenders
Les Amants du Pont-Neuf|1991|125|rom dra|pleurer reflechir|3|fr|Leos Carax
Les Animaux fantastiques : Les Secrets de Dumbledore|2022|142|fan av dra|rever|3||David Yates||les-animaux-fantastiques-les-crimes-de-grindelwald-2018
Les As de la jungle|2017|97|anim com act|rire|3|fr|David Alaux
Les Autres|2001|101|hor thr|trembler reflechir|3||Alejandro Amenábar|12
Les Aventures de Winnie l’ourson|1977|74|anim fam|rever|3
Les Blues Brothers|1980|148|mus com|rire rever vibrer|3||John Landis
Les Cinq Légendes|2012|97|anim fan av|rever|3||Peter Ramsey
Les Compères|1983|92|com|rire|3|fr|Francis Veber
Les Croods 2 : Une nouvelle ère|2020|95|anim com av|rire rever|3||Joel Crawford||les-croods-2013
Les Deux Papes|2019|125|bio hist dra|reflechir|3||Fernando Meirelles
Les Diaboliques|1954|114|pol thr dra|reflechir trembler|3|fr|Henri-Georges Clouzot
Les Dix Commandements|1956|220|hist av dra|reflechir rever vibrer|3||Cecil B. DeMille
Les Désastreuses Aventures des orphelins Baudelaire|2004|108|fan com av|rever rire|3||Brad Silberling
Les Enfants du paradis|1945|190|rom dra|pleurer reflechir|3|fr|Marcel Carné
Les Enfants loups, Ame et Yuki|2012|117|anim fan dra|pleurer rever|3|jp|Mamoru Hosoda
Les Figures de l’ombre|2016|127|bio dra|reflechir|3||Theodore Melfi
Les Filles du docteur March|2019|134|dra|reflechir pleurer|3||Greta Gerwig
Les Fils de l’homme|2006|106|sf thr dra|reflechir|3||Alfonso Cuarón
Les Fous du roi|1950|109|pol dra|reflechir|3||Robert Rossen
Les Fraises sauvages|1957|92|dra|reflechir pleurer|3||Ingmar Bergman
Les Frères Grimm|2005|119|hor fan com|trembler rever rire|3||Terry Gilliam
Les Fugitifs|1986|89|com|rire pleurer|3|fr|Francis Veber
Les Garçons et Guillaume, à table !|2013|85|com|rire|3|fr|Guillaume Gallienne
Les Heures sombres|2017|125|gue bio dra|reflechir pleurer|3||Joe Wright
Les Hommes du président|1976|138|pol thr hist|reflechir|3||Alan J. Pakula
Les Looney Tunes passent à l’action|2003|91|sf fan act|rever vibrer|3||Joe Dante
Les Lumières de la ville|1931|87|com rom dra|rire|3||Charlie Chaplin
Les Miller, une famille en herbe|2013|110|com pol av|rire|3||Rawson Marshall Thurber
Les Misérables|2012|158|mus rom dra|rever pleurer vibrer|3||Tom Hooper
Les Muppets, le retour|2011|103|mus com|rire rever vibrer|3||James Bobin
Les Noces rebelles|2008|119|rom dra|pleurer reflechir|3||Sam Mendes
Les Nouveaux Mutants|2020|94|hor sf act|trembler vibrer|3||Josh Boone|12
Les Nuits de Cabiria|1957|111|dra|reflechir pleurer|3||Federico Fellini
Les Pingouins de Madagascar|2014|92|anim act com|vibrer rire rever|3
Les Pleins Pouvoirs|1997|121|thr|trembler reflechir|3||Clint Eastwood
Les Plus Belles Années de notre vie|1946|172|gue dra|reflechir pleurer|3||William Wyler
Les Poupées russes|2005|128|com rom|rire|3|fr|Cédric Klapisch||l-auberge-espagnole-2002
Les Quatre Cents Coups|1959|99|pol dra|reflechir|3|fr|François Truffaut
Les Quatre Fantastiques et le Surfer d’argent|2007|92|sf fan act|rever vibrer|3||Tim Story||les-quatre-fantastiques-2005
Les Raisins de la colère|1940|128|dra|reflechir pleurer|3||John Ford
Les Ripoux|1984|107|com pol|rire|3|fr|Claude Zidi
Les Rois de la glisse|2007|86|anim com|rire rever reflechir|3
Les Roseaux sauvages|1994|110|dra|reflechir pleurer|3|fr|André Téchiné
Les Révoltés du Bounty|1935|132|pol hist av|reflechir|3||Frank Lloyd
Les Sentiers de la gloire|1957|88|gue pol|reflechir pleurer|3||Stanley Kubrick
Les Sentiers de la perdition|2002|117|pol dra|reflechir|3||Sam Mendes
Les Sept Samouraïs|1954|207|act hist av|vibrer|3|jp|Akira Kurosawa
Les Temps modernes|1936|99|com|rire reflechir|3||Charlie Chaplin
Les Triplettes de Belleville|2003|77|anim com|rever rire|3|fr|Sylvain Chomet
Les Trolls|2016|88|anim fan|rever|3||Mike Mitchell
Les Vacances de Mr Bean|2007|90|com av fam|rire rever|3||Steve Bendelack
Les Vacances de monsieur Hulot|1953|99|com|rire|3|fr|Jacques Tati
Les Vestiges du jour|1993|134|dra|reflechir pleurer|3||James Ivory
Les deux Anglaises et le continent|1971|120|rom dra|pleurer reflechir|3|fr|François Truffaut
Les dieux sont tombés sur la tête|1980|109|act com av|vibrer rire|3||Jamie Uys
Les hommes préfèrent les blondes|1953|88|mus com rom|rever rire vibrer|3||Howard Hawks
Lettres d’Iwo Jima|2006|140|gue hist dra|reflechir pleurer|3||Clint Eastwood
Limitless|2011|105|sf act thr|vibrer reflechir|3||Neil Burger
Lion|2015|118|bio dra|reflechir|3||Garth Davis
Little Miss Sunshine|2006|98|com dra|rire pleurer|3
Lone Ranger : Naissance d’un héros|2013|149|wes act com|vibrer rire|3||Gore Verbinski
Looper|2012|119|sf act pol|vibrer reflechir|3||Rian Johnson
Love, Simon|2018|110|com rom dra|rire|3||Greg Berlanti
Lovely Bones|2009|135|hor fan pol|trembler rever|3||Peter Jackson
Luca|2021|95|anim fan com|rever rire|3||Enrico Casarosa
Légendes d’automne|1994|128|wes gue rom|vibrer pleurer reflechir|3||Edward Zwick
Léviathan|2014|142|pol dra|reflechir|3||Andreï Zviaguintsev
L’Agence|2011|109|sf fan act|rever vibrer|3||George Nolfi
L’Apprenti sorcier|2010|109|fan act com|rever vibrer rire|3||Jon Turteltaub
L’Arme fatale|1987|109|act pol thr|vibrer|3||Richard Donner|12
L’Arme fatale 2|1989|114|act pol thr|vibrer|3||Richard Donner||l-arme-fatale-1987
L’Atalante|1934|89|rom dra|pleurer reflechir|3|fr|Jean Vigo
L’Enfance d’Ivan|1962|95|gue dra|reflechir pleurer|3||Andreï Tarkovski
L’Enfant|2005|95|dra|reflechir pleurer|3|fr
L’Extravagant Voyage du jeune et prodigieux T. S. Spivet|2013|105|av dra|vibrer reflechir pleurer|3|fr|Jean-Pierre Jeunet
L’Homme au masque de fer|1998|133|act com hist|vibrer rire|3||Randall Wallace
L’Homme tranquille|1952|129|com rom dra|rire vibrer|3||John Ford
L’Illusionniste|2006|110|fan pol thr|rever reflechir pleurer|3||Neil Burger
L’Immortel|2010|117|act pol|vibrer|3|fr|Richard Berry|12
L’Interview qui tue !|2014|112|act com av|vibrer rire|3
L’Odyssée de l’African Queen|1951|105|com rom dra|rire|3||John Huston
L’Ombre d’un doute|1943|108|act pol thr|vibrer reflechir|3||Alfred Hitchcock
L’Ours|1988|95|av dra|vibrer reflechir pleurer|3|fr|Jean-Jacques Annaud
L’Âge de glace : Les Lois de l’Univers|2016|94|anim sf com|rever rire|3||||l-age-de-glace-4-la-derive-des-continents-2012
L’Échange|2008|141|pol dra|reflechir|3||Clint Eastwood
L’Étau|1969|120|thr|trembler reflechir|3||Alfred Hitchcock
L’Étoffe des héros|1983|184|hist av dra|reflechir rever vibrer|3||Philip Kaufman
L’Évadé d’Alcatraz|1979|111|act dra|vibrer reflechir pleurer|3||Don Siegel
L’Île aux chiens|2018|101|anim sf com|rever rire|3||Wes Anderson
L’Œuvre de Dieu, la Part du Diable|1999|126|rom dra|pleurer reflechir|3||Lasse Hallström
M le maudit|1931|117|pol thr dra|reflechir trembler|3||Fritz Lang
M. Peabody et Sherman : Les Voyages dans le temps|2014|92|anim sf fan|rever|3||Rob Minkoff
Mad Max 2 : Le Défi|1981|95|sf act thr|reflechir vibrer|3||George Miller||mad-max-1979
Mad Max : Au-delà du dôme du tonnerre|1985|107|sf act av|vibrer reflechir rever|3
Madame Miniver|1942|134|gue rom dra|pleurer reflechir|3||William Wyler
Mafia Blues|1999|99|com pol|rire|3||Harold Ramis
Magnolia|1999|188|dra|reflechir pleurer|3||Paul Thomas Anderson
Maléfique : Le Pouvoir du mal|2019|119|fan act rom|rever pleurer vibrer|3||Joachim Rønning||malefique-2014
Maman, je m’occupe des méchants !|1997|102|act com fam|rire vibrer|3||Raja Gosnell||maman-j-ai-encore-rate-l-avion-1992
Mamma Mia ! Here We Go Again|2018|114|mus com rom|rever rire vibrer|3||Ol Parker||mamma-mia-2008
Man on Fire|2004|141|act pol dra|vibrer reflechir|3||Tony Scott|12
Manchester by the Sea|2016|135|dra|reflechir pleurer|3||Kenneth Lonergan
Mange, prie, aime|2010|140|com rom bio|rire|3||Ryan Murphy
Manhattan|1979|96|com rom dra|rire|3||Woody Allen
Mar adentro|2004|125|bio dra|reflechir|3||Alejandro Amenábar
Mariage à la grecque|2002|95|com rom|rire|3||Joel Zwick
Marley et moi|2008|120|com rom dra|rire|3||David Frankel
Marriage Story|2019|136|rom com dra|rire pleurer|3||Noah Baumbach
Mars Attacks !|1996|106|sf com|rire|3||Tim Burton
Marty|1955|91|rom dra|pleurer reflechir|3||Delbert Mann
Mary à tout prix|1998|114|com rom|rire|3
Master and Commander : De l’autre côté du monde|2003|133|gue act hist|reflechir vibrer pleurer|3||Peter Weir
Match Point|2005|124|pol rom dra|reflechir pleurer|3||Woody Allen
Matrix Resurrections|2021|148|sf act|vibrer|3||||matrix-revolutions-2003
Mean Streets|1973|112|pol thr rom|reflechir trembler|3||Martin Scorsese|12
Megamind|2010|96|anim sf act|vibrer rever|3||Tom McGrath
Melancholia|2011|130|sf dra|reflechir|3||Lars von Trier
Men in Black 3|2012|106|sf act com|vibrer rire|3||Barry Sonnenfeld||men-in-black-2-2002
Men in Black : International|2019|114|sf act com|vibrer rire|3||F. Gary Gray||men-in-black-3-2012
Mensonges d’État|2008|128|act thr dra|vibrer reflechir|3||Ridley Scott
Menteur, menteur|1997|83|fan com pol|rever rire reflechir|3||Tom Shadyac
Mes meilleures amies|2011|125|com rom|rire|3||Paul Feig
Metropolis|1927|153|sf dra|reflechir|3||Fritz Lang
Migration|2023|82|anim com av|rire rever|3||Benjamin Renner
Miller’s Crossing|1990|115|act com pol|vibrer rire|3|||12
Minecraft, le film|2025|101|fan act com|rever vibrer rire|3||Jared Hess
Minuscule - La vallée des fourmis perdues|2013|82|anim av|rever|3|fr
Misery|1990|103|hor pol thr|trembler reflechir|3||Rob Reiner|12
Miss Détective|2000|109|com pol|rire|3||Donald Petrie
Mission|1986|126|hist dra|reflechir pleurer|3||Roland Joffé
Mission impossible 8|2025|169|act|vibrer|3||Christopher McQuarrie||mission-impossible-dead-reckoning-partie-1-2023
Mission : Impossible – Dead Reckoning Partie 1|2023|163|act|vibrer|3||Christopher McQuarrie
Mission : Impossible – Rogue Nation|2015|131|act thr|vibrer|3||Christopher McQuarrie
Mississippi Burning|1988|127|pol dra|reflechir|3||Alan Parker
Moi, Tonya|2017|119|bio com dra|reflechir rire|3||Craig Gillespie
Mon beau-père et moi|2000|103|com rom|rire|3||Jay Roach
Mon beau-père et nous|2010|98|com fam|rire|3||Paul Weitz||mon-beau-pere-mes-parents-et-moi-2004
Mon beau-père, mes parents et moi|2004|110|com|rire|3||Jay Roach||mon-beau-pere-et-moi-2000
Mon nom est Tsotsi|2005|94|pol dra|reflechir|3||Gavin Hood
Mon oncle|1958|117|com|rire|3|fr|Jacques Tati
Mon oncle d’Amérique|1980|125|dra|reflechir pleurer|3|fr|Alain Resnais
Mon roi|2015|130|rom dra|pleurer|3|fr|Maïwenn
Mongol|2007|120|gue bio hist|reflechir pleurer|3||Sergueï Bodrov
Monsieur Schmidt|2002|125|com dra|rire reflechir pleurer|3||Alexander Payne
Monster House|2006|91|anim fan pol|rever|3||Gil Kenan
Monstres contre Aliens|2009|94|anim sf fan|rever|3
Monuments Men|2014|118|gue bio dra|reflechir pleurer|3||George Clooney
Moonrise Kingdom|2012|95|com rom dra|rire|3||Wes Anderson
Mort ou vif|1995|103|wes|vibrer|3||Sam Raimi
Mortal Engines|2018|128|sf fan av|rever reflechir|3||Christian Rivers
Mr. Nobody|2009|141|sf fan com|rever reflechir rire|3||Jaco Van Dormael
Mr. Wolff|2016|128|act pol thr|vibrer|3||Gavin O’Connor
Mulan|2020|115|gue act av|vibrer pleurer reflechir|3||Niki Caro
Mulholland Drive|2001|147|thr|reflechir|3||David Lynch
Mune, le Gardien de la Lune|2014|86|anim fan av|rever|3|fr
My Name Is Khan|2010|155|act pol thr|vibrer|3||Karan Johar
My Week with Marilyn|2011|99|bio dra|reflechir|3||Simon Curtis
Mémoires d’une geisha|2005|145|rom dra|pleurer reflechir|3||Rob Marshall
Napoléon|2023|158|gue bio hist|reflechir pleurer|3||Ridley Scott
Network|1976|121|com rom dra|rire reflechir|3||Sidney Lumet
Neverland|2004|97|fan bio dra|rever reflechir|3||Marc Forster
New York 1997|1981|98|sf act thr|reflechir vibrer|3||John Carpenter
New York-Miami|1934|105|com rom|rire|3||Frank Capra
Night and Day|2010|109|act com av|vibrer rire|3||James Mangold
Nightcrawler|2014|117|pol thr dra|reflechir trembler|3||Dan Gilroy
No Man’s Land|2001|98|gue com dra|reflechir pleurer rire|3||Danis Tanović
Nomadland|2020|107|av dra|vibrer reflechir pleurer|3||Chloé Zhao
Nosferatu le vampire|1922|94|hor fan dra|trembler rever|3||Friedrich Wilhelm Murnau
Nostalghia|1983|121|dra|reflechir pleurer|3||Andreï Tarkovski
Nous étions soldats|2002|106|gue dra|reflechir pleurer|3||Randall Wallace|12
Nouvelle Vague|2025|105|dra|reflechir pleurer|3|fr|Richard Linklater
Nuits blanches à Seattle|1993|105|com rom dra|rire|3||Nora Ephron
Né un 4 juillet|1989|138|gue bio dra|reflechir pleurer|3||Oliver Stone
OSS 117 : Le Caire, nid d’espions|2006|99|com av|rire|3|fr|Michel Hazanavicius
Oblivion|2013|125|sf act thr|reflechir vibrer|3||Joseph Kosinski
Ocean’s 8|2018|110|act com pol|vibrer rire|3||Gary Ross
Ocean’s Thirteen|2007|122|act com pol|vibrer rire|3||Steven Soderbergh||ocean-s-twelve-2004
Ocean’s Twelve|2004|120|act com pol|vibrer rire|3||Steven Soderbergh||ocean-s-eleven-2001
Océans|2010|99|fam av|rever|3|fr
Oliver et Compagnie|1988|72|anim mus av|rire|3||George Scribner
Opération Dragon|1973|98|act thr|vibrer|3||Robert Clouse
Orfeu Negro|1959|107|mus fan com|rever rire|3||Marcel Camus
Oscar|1967|85|com|rire|3|fr|Édouard Molinaro
O’Brother|2000|103|mus com pol|rire rever vibrer|3
PK|2014|153|mus fan com|rever rire|3||Rajkumar Hirani
Pacific Rim|2013|131|sf fan act|rever vibrer reflechir|3||Guillermo del Toro
Panic Room|2002|112|pol thr dra|reflechir trembler|3||David Fincher
Papillon|1973|144|bio dra|reflechir|3||Franklin Schaffner
Paranormal Activity|2007|87|hor thr|trembler|3||Oren Peli
Paris, Texas|1984|147|dra|pleurer reflechir|3||Wim Wenders
Parle avec elle|2002|112|rom dra|pleurer reflechir|3||Pedro Almodóvar
Pauvres Créatures|2023|141|sf fan pol|reflechir rever|3||Yórgos Lánthimos
Pentagon Papers|2017|115|thr bio hist|reflechir trembler|3||Steven Spielberg
Percy Jackson : Le Voleur de foudre|2010|120|fan act av|rever vibrer|3||Chris Columbus
Peter Pan|1953|76|anim mus fan|rever|3
Petit Paysan|2017|90|dra thr|reflechir|3|fr|Hubert Charuel
Peur primale|1996|129|pol thr dra|reflechir|3||Gregory Hoblit
Phantom Thread|2017|130|rom dra|pleurer reflechir|3||Paul Thomas Anderson
Phone Game|2002|81|act pol thr|vibrer reflechir|3||Joel Schumacher
Pinocchio|1940|88|anim mus fan|rever|3
Planes|2013|92|anim act com|vibrer rire rever|3||Klay Hall
Planète 51|2009|91|anim sf fan|rever|3
Podium|2004|95|com mus|rire|3|fr|Yann Moix
Pokémon : Détective Pikachu|2019|104|sf fan act|rever vibrer|3||Rob Letterman
Police Academy|1984|96|com pol|rire|3||Hugh Wilson
Poltergeist|1982|110|hor fan thr|trembler|3||Tobe Hooper|16
Predator 2|1990|107|hor sf fan|trembler rever|3||Stephen Hopkins|12|predator-1987
Predators|2010|107|hor sf act|trembler vibrer|3||Nimród Antal|12
Presque célèbre|2000|122|mus com dra|rire rever vibrer|3||Cameron Crowe
Princesse malgré elle|2001|115|com rom dra|rire|3||Garry Marshall
Prédictions|2009|121|sf act pol|vibrer reflechir|3||Alex Proyas
Quand Harry rencontre Sally|1989|90|com rom fam|rire|3||Rob Reiner
Quatre mariages et un enterrement|1994|113|com rom dra|rire|3||Mike Newell
Quatre mois, trois semaines, deux jours|2007|113|dra|reflechir pleurer|3||Cristian Mungiu
Qu’elle était verte ma vallée|1941|118|dra|reflechir pleurer|3||John Ford
RRR|2022|181|act|vibrer|3||S. S. Rajamouli
Raging Bull|1980|129|bio dra|reflechir|3||Martin Scorsese
Raison et Sentiments|1995|136|com rom dra|rire|3||Ang Lee
Ran|1985|157|gue dra|reflechir pleurer|3|jp|Akira Kurosawa
Rashōmon|1950|88|act pol hist|vibrer|3|jp|Akira Kurosawa
Ray|2004|152|mus bio dra|reflechir rever vibrer|3||Taylor Hackford
Rebecca|1940|126|thr rom|trembler reflechir|3||Alfred Hitchcock
Red|2010|111|act com pol|vibrer rire|3||Robert Schwentke
Rencontre avec Joe Black|1998|173|fan rom dra|rever pleurer|3||Martin Brest
Rencontres du troisième type|1977|134|sf fan thr|rever reflechir trembler|3||Steven Spielberg
Retour à Cold Mountain|2003|150|gue rom dra|pleurer reflechir|3||Anthony Minghella
Ridicule|1996|102|com hist dra|rire reflechir|3|fr|Patrice Leconte
Rien que pour vos yeux|1981|127|act thr|vibrer|3||John Glen
Rio 2|2014|101|anim mus fan|rever|3||Carlos Saldanha||rio-2011
Robin des Bois, prince des voleurs|1991|143|act rom hist|vibrer|3||Kevin Reynolds
Rocco et ses frères|1960|177|pol dra|reflechir vibrer|3||Luchino Visconti
Rock|1996|127|act pol thr|vibrer|3||Michael Bay
Rock Academy|2003|108|mus com|rire rever vibrer|3||Richard Linklater
Rocky 2|1979|119|act dra|vibrer|3||Sylvester Stallone||rocky-1976
Rocky 3|1982|99|act dra|vibrer|3||Sylvester Stallone||rocky-2-1979
Rocky 4|1985|90|act dra fam|vibrer|3||Sylvester Stallone||rocky-3-1982
Rocky Balboa|2006|102|act dra|vibrer|3||Sylvester Stallone||rocky-1976
Roma|2018|135|dra|reflechir pleurer|3||Alfonso Cuarón
Roméo + Juliette|1996|113|act rom dra|vibrer pleurer|3||Baz Luhrmann
Ronin|1998|122|act pol thr|vibrer|3||John Frankenheimer
Rosemary’s Baby|1968|137|hor fan thr|trembler|3||Roman Polanski
Rosetta|1999|90|dra|reflechir pleurer|3|fr
Running Man|1987|101|sf act|vibrer reflechir|3||Paul Michael Glaser|12
Rush|2013|123|act bio dra|vibrer reflechir|3||Ron Howard
Rush Hour|1998|97|act pol|vibrer|3||Brett Ratner
Rush Hour 2|2001|92|act com pol|vibrer rire|3||Brett Ratner||rush-hour-1998
Rush Hour 3|2007|91|act com pol|vibrer rire|3||Brett Ratner||rush-hour-2-2001
Révélations|1999|157|thr bio dra|reflechir trembler|3||Michael Mann
SOS Fantômes|2016|117|hor sf fan|trembler rever|3||Paul Feig
SOS Fantômes 2|1989|104|hor sf fan|trembler rever|3||Ivan Reitman||sos-fantomes-1984
SOS Fantômes : L’Héritage|2021|124|hor sf fan|trembler rever|3||Jason Reitman||sos-fantomes-2-1989
Sabrina|1954|113|com rom dra|rire|3||Billy Wilder
Salt|2010|101|act pol thr|vibrer|3||Phillip Noyce
Sam, je suis Sam|2001|127|com pol dra|reflechir rire|3||Jessie Nelson
Samba|2014|118|com dra|rire pleurer|3|fr
San Andreas|2015|114|act av|vibrer|3||Brad Peyton
Sans Identité|2011|113|act pol dra|vibrer reflechir|3||Jaume Collet-Serra
Sans filtre|2022|149|com dra|rire reflechir pleurer|3||Ruben Östlund
Sans plus attendre|2007|97|com dra|rire reflechir pleurer|3||Rob Reiner
Saving Mr. Banks|2013|125|bio dra|reflechir|3||John Lee Hancock
Scary Movie 2|2001|82|com|rire|3||Keenen Ivory Wayans|12|scary-movie-2000
Scary Movie 3|2003|84|com|rire|3||David Zucker||scary-movie-2-2001
Scary Movie 4|2006|83|com|rire|3||David Zucker||scary-movie-3-2003
Scooby-Doo|2002|83|hor fan pol|trembler rever|3||Raja Gosnell
Scott Pilgrim|2010|113|fan act com|rever vibrer rire|3||Edgar Wright
Scream 3|2000|117|hor pol|trembler|3||Wes Craven|12|scream-2-1997
Scream 4|2011|111|hor com pol|trembler rire|3||Wes Craven|12|scream-3-2000
Sept Ans au Tibet|1997|129|gue bio dra|reflechir pleurer|3||Jean-Jacques Annaud
Sept Vies|2008|123|fan rom dra|rever pleurer|3||Gabriele Muccino
Sex and the City, le film|2008|145|com rom|rire|3||Michael Patrick King
Sexy Dance|2006|98|mus pol rom|rever vibrer reflechir|3||Anne Fletcher
Shang-Chi et la Légende des Dix Anneaux|2021|132|act|vibrer|3||Destin Cretton
Shanghai Kid|2000|106|wes act com|vibrer rire|3||Tom Dey
Shanghai Kid 2|2003|114|wes act com|vibrer rire|3||David Dobkin||shanghai-kid-2000
Shaun of the Dead|2004|95|hor com rom|trembler rire|3||Edgar Wright|12
Shazam !|2019|132|fan act com|rever vibrer rire|3||David F. Sandberg
She’s the Man|2006|102|com rom|rire|3||Andy Fickman
Sholay|1975|204|wes act com|vibrer rire|3||Ramesh Sippy
Shooter, tireur d’élite|2007|121|act pol thr|vibrer reflechir|3||Antoine Fuqua
Sicario|2015|121|act pol thr|vibrer|3||Denis Villeneuve|12
Sideways|2004|127|com rom dra|rire|3||Alexander Payne
Signes|2002|102|hor sf fan|trembler rever|3||M. Night Shyamalan
Silence|2016|161|hist dra|reflechir pleurer|3||Martin Scorsese
Silent Hill|2006|125|hor fan|trembler rever|3||Christophe Gans|12
Sils Maria|2014|124|dra|reflechir pleurer|3|fr|Olivier Assayas
Simples Secrets|1996|98|dra|reflechir pleurer|3||Jerry Zaks
Sinbad : La Légende des sept mers|2003|86|anim fan com|rever rire|3||Tim Johnson
Sinners|2025|137|hor fan thr|trembler|3||Ryan Coogler|12
Slevin|2006|109|act pol thr|vibrer|3||Paul McGuigan
Snoopy et les Peanuts|2015|93|anim av fam|rever|3||Steve Martino
Snowpiercer, le Transperceneige|2013|126|sf act thr|reflechir vibrer|3||Bong Joon-ho|12
Soleil trompeur|1994|145|gue hist dra|reflechir pleurer|3||Nikita Mikhalkov
Sonic 3, le film|2024|110|anim sf act|vibrer rever|3||Jeff Fowler||sonic-2-le-film-2022
Source Code|2011|93|sf fan act|rever vibrer|3||Duncan Jones
Souris City|2006|84|anim com av|rire rever|3
Sous le plus grand chapiteau du monde|1952|152|dra|reflechir pleurer|3||Cecil B. DeMille
Souviens-toi… l’été dernier|1997|100|hor thr|trembler|3||Jim Gillespie|12
Spirit, l’étalon des plaines|2002|80|anim wes mus|rever vibrer|3
Split|2016|116|hor sf fan|trembler rever reflechir|3||M. Night Shyamalan|12
Stand by Me Doraemon|2014|96|anim av|rever vibrer|3|jp|Takashi Yamazaki
Star Trek 2 : La Colère de Khan|1982|110|sf act thr|vibrer reflechir|3||Nicholas Meyer
Star Trek 3 : À la recherche de Spock|1984|105|sf act av|vibrer rever|3||Leonard Nimoy||star-trek-2-la-colere-de-khan-1982
Star Trek 4 : Retour sur Terre|1986|119|sf com av|rire rever vibrer|3||Leonard Nimoy||star-trek-3-a-la-recherche-de-spock-1984
Star Trek 6 : Terre inconnue|1991|110|sf act av|vibrer rever|3||Nicholas Meyer||star-trek-5-l-ultime-frontiere-1989
Star Trek Beyond|2016|122|sf act thr|vibrer reflechir|3||Justin Lin||star-trek-into-darkness-2013
Star Trek, le film|1979|131|sf av|rever vibrer|3||Robert Wise
Star Trek : Générations|1994|118|sf act av|vibrer rever|3||David Carson
Star Trek : Insurrection|1998|103|sf act av|vibrer rever|3||Jonathan Frakes
Star Trek : Nemesis|2002|116|sf act av|vibrer rever|3||Stuart Baird
Stardust|2007|127|hor fan av|trembler rever|3||Matthew Vaughn
Starship Troopers|1997|129|sf act thr|reflechir vibrer trembler|3||Paul Verhoeven|12
Steve Jobs|2015|122|bio dra|reflechir|3||Danny Boyle
Stuart Little|1999|84|com fam|rire|3||Rob Minkoff
Sueurs froides|1958|128|pol thr rom|reflechir pleurer trembler|3||Alfred Hitchcock
Sully|2016|96|bio dra|reflechir|3||Clint Eastwood
Superman|2025|129|sf fan act|rever vibrer|3||James Gunn
Superman 2|1980|127|sf fan act|rever vibrer|3||||superman-1978
Superman Returns|2006|148|sf act|vibrer|3||Bryan Singer
Sur les quais|1954|108|pol thr dra|reflechir trembler|3||Elia Kazan
Taare Zameen Par|2007|165|mus dra fam|rever vibrer|3
Tanguy|2001|108|com|rire|3|fr|Étienne Chatiliez
Tant qu’il y aura des hommes|1953|118|gue rom dra|pleurer reflechir|3||Fred Zinnemann
Taram et le Chaudron magique|1985|77|anim fan av|rever|3
Tarzan|2016|109|act av|vibrer|3||David Yates
Taxi 4|2007|93|com act|rire|3|fr|Gérard Krawczyk||taxi-3-2003
Ted|2012|106|fan com fam|rever rire|3||Seth MacFarlane
Ted 2|2015|115|fan com|rever rire|3||Seth MacFarlane||ted-2012
Tempête de boulettes géantes|2009|90|anim sf fan|rever|3
Tendres Passions|1983|130|com rom dra|rire|3||James L. Brooks
Terminator : Dark Fate|2019|128|sf act thr|vibrer reflechir|3||Tim Miller||terminator-genesis-2015
The Big Short : Le Casse du siècle|2015|130|pol bio com|reflechir rire|3||Adam McKay
The Blind Side|2009|128|bio com dra|reflechir rire|3||John Lee Hancock
The Brutalist|2024|215|hist dra|reflechir pleurer|3||Brady Corbet
The Constant Gardener|2005|128|thr dra|reflechir trembler|3||Fernando Meirelles
The Crow|1994|102|act fan|vibrer|3||Alex Proyas|12
The Descendants|2011|115|com dra|rire reflechir pleurer|3||Alexander Payne
The Dictator|2012|83|com|rire|3||Larry Charles
The Fantastic Four : First Steps|2025|114|sf act av|vibrer rever|3||Matt Shakman
The Father|2020|97|dra|reflechir pleurer|3||Florian Zeller
The Flash|2023|144|sf act av|vibrer rever|3||Andrés Muschietti
The Full Monty|1997|90|com dra|rire reflechir pleurer|3||Peter Cattaneo
The Gentlemen|2019|113|act com pol|vibrer rire|3||Guy Ritchie
The Ghost Writer|2010|128|pol thr dra|reflechir|3||Roman Polanski
The Hit Girls|2012|112|mus com rom|rever rire vibrer|3||Jason Moore
The Holiday|2006|135|com rom fam|rire|3||Nancy Meyers
The Impossible|2012|113|thr av dra|trembler reflechir vibrer|3||Juan Antonio Bayona
The Island|2005|136|sf act|vibrer reflechir|3||Michael Bay
The Lobster|2015|118|sf com rom|rire reflechir rever|3||Yórgos Lánthimos
The Machinist|2004|98|thr dra|reflechir trembler|3||Brad Anderson|12
The Mist|2007|126|hor sf dra|trembler|3||Frank Darabont|12
The Nice Guys|2016|116|com pol|rire|3||Shane Black
The Power of the Dog|2021|126|wes dra|reflechir vibrer pleurer|3||Jane Campion
The Queen|2006|97|bio dra|reflechir|3||Stephen Frears
The Tourist|2010|103|act com pol|vibrer rire pleurer|3||Florian Henckel von Donnersmarck
The Town|2010|124|pol thr dra|reflechir trembler vibrer|3||Ben Affleck
The Tree of Life|2011|138|sf fan dra|rever reflechir|3||Terrence Malick
The Wall|1982|95|mus dra|rever reflechir pleurer|3||Alan Parker
The Whale|2022|117|dra|reflechir pleurer|3||Darren Aronofsky
The Wild|2006|89|anim com av|rire rever|3||Steve Williams
The Wrestler|2008|105|dra|reflechir vibrer pleurer|3||Darren Aronofsky
Thelma et Louise|1991|129|act pol av|vibrer|3||Ridley Scott
There Will Be Blood|2007|158|dra hist|reflechir|3||Paul Thomas Anderson
Thunderbolts*|2025|126|sf act pol|vibrer reflechir|3||Jake Schreier||avengers-endgame-2019
Time Out|2011|109|sf fan act|rever vibrer reflechir|3||Andrew Niccol
Tirez sur le pianiste|1960|79|pol com dra|reflechir rire|3|fr|François Truffaut
Tom Jones|1963|128|com hist av|rire|3||Tony Richardson
Tom et Jerry, le film|1992|81|anim mus com|rever rire|3||Phil Roman
Tonnerre sous les tropiques|2008|107|act com|vibrer rire|3||Ben Stiller
Tous en scène 2|2021|110|anim mus com|rever rire|3||Garth Jennings||tous-en-scene-2016
Traffic|2000|141|pol thr dra|reflechir|3||Steven Soderbergh
Training Day|2001|118|act com pol|vibrer rire|3||Antoine Fuqua|12
Transcendance|2014|119|sf act thr|reflechir vibrer|3||Wally Pfister
Trois Couleurs : Bleu|1993|100|dra|reflechir pleurer|3||Krzysztof Kieślowski
Trois Couleurs : Rouge|1994|99|pol rom dra|reflechir pleurer|3||Krzysztof Kieślowski
Tron|1982|96|sf act av|vibrer rever|3||Steven Lisberger
Tron : L’Héritage|2010|127|sf act|vibrer|3||Joseph Kosinski||tron-1982
True Lies|1994|141|act com thr|vibrer rire|3||James Cameron
True Romance|1993|120|act pol thr|vibrer|3||Tony Scott|16
Truman Capote|2005|110|pol bio dra|reflechir|3||Bennett Miller
Turbo|2013|96|anim mus com|rever rire|3||David Soren
Twilight, chapitre V : Révélation, partie 2|2012|115|fan rom dra|rever pleurer|3||Bill Condon||twilight-chapitre-iv-revelation-partie-1-2011
Témoin à charge|1957|116|pol|reflechir|3||Billy Wilder
Un Américain à Paris|1951|108|mus|rever vibrer|3||Vincente Minnelli
Un après-midi de chien|1975|125|pol dra|reflechir|3||Sidney Lumet
Un fauteuil pour deux|1983|116|com fam|rire|3||John Landis
Un flic à la maternelle|1990|107|act com pol|vibrer rire|3||Ivan Reitman
Un homme pour l’éternité|1966|118|pol bio dra|reflechir|3||Fred Zinnemann
Un poisson nommé Wanda|1988|108|pol com|rire reflechir vibrer|3
Un prince à New York|1988|116|com rom|rire|3||John Landis
Un prophète|2009|150|pol thr dra|reflechir trembler|3|fr|Jacques Audiard|12
Un tramway nommé Désir|1951|120|dra|reflechir pleurer|3||Elia Kazan
Uncharted|2022|116|act av|vibrer|3||Ruben Fleischer
Underground|1995|163|gue com dra|reflechir pleurer rire|3||Emir Kusturica
Underworld|2003|121|hor fan act|trembler rever|3||Len Wiseman|12
Une grande année|2006|118|com rom dra|rire|3||Ridley Scott
Une séparation|2011|123|dra|reflechir pleurer|3||Asghar Farhadi
Une vie volée|1999|122|bio dra|reflechir|3||James Mangold
Vacances romaines|1953|118|com rom dra|rire|3||William Wyler
Vaiana 2|2024|100|anim mus fan|rever|3||||vaiana-la-legende-du-bout-du-monde-2016
Valentine’s Day|2010|125|com rom|rire|3||Garry Marshall
Valeur sentimentale|2025|133|dra|reflechir pleurer|3||Joachim Trier
Venom : Let There Be Carnage|2021|97|act|vibrer|3||Andy Serkis|12|venom-2018
Venom : The Last Dance|2024|109|sf act thr|vibrer reflechir|3||Kelly Marcel||venom-let-there-be-carnage-2021
Very Bad Trip 2|2011|102|act com|vibrer rire|3||Todd Phillips||very-bad-trip-2009
Very Bad Trip 3|2013|100|com|rire|3||Todd Phillips||very-bad-trip-2-2011
Vice-versa 2|2024|96|anim com dra|rire rever|3||Kelsey Mann||vice-versa-2015
Vingt Dieux|2024|90|com dra|rire pleurer|3|fr|Louise Courvoisier
Vivre|1952|143|dra|reflechir pleurer|3|jp|Akira Kurosawa
Volte-face|1997|138|act pol thr|vibrer|3||John Woo|12
Volver|2006|121|com dra|rire reflechir pleurer|3||Pedro Almodóvar
Vous avez un message|1998|114|com rom fam|rire|3||Nora Ephron
Vous ne l’emporterez pas avec vous|1938|126|com rom|rire|3||Frank Capra
Voyage à Tokyo|1953|136|dra|reflechir pleurer|3|jp|Yasujirō Ozu
Walk the Line|2005|136|mus bio dra|reflechir rever vibrer|3||James Mangold
Wall Street|1987|122|pol dra|reflechir|3||Oliver Stone
Wanted : Choisis ton destin|2008|110|act thr|vibrer|3||Timur Bekmambetov
Warcraft : Le Commencement|2016|123|fan act av|rever vibrer|3||Duncan Jones
Waterworld|1995|136|sf act|vibrer reflechir|3||Kevin Reynolds
West Side Story|2021|156|mus rom|rever vibrer pleurer|3||Steven Spielberg
White House Down|2013|131|act thr dra|vibrer reflechir|3||Roland Emmerich
Winnie l’ourson|2011|64|anim fam|rever|3
Winter Sleep|2014|196|dra|reflechir pleurer|3||Nuri Bilge Ceylan
Witness|1985|112|pol thr dra|reflechir trembler|3||Peter Weir
Wonder Woman 1984|2020|151|gue fan act|rever vibrer pleurer|3||Patty Jenkins||wonder-woman-2017
Working Girl|1988|109|com rom dra|rire|3||Mike Nichols
X-Men : Dark Phoenix|2019|113|sf act av|vibrer rever|3||Simon Kinberg||x-men-apocalypse-2016
Y a-t-il un pilote dans l’avion ?|1980|88|com rom av|rire rever|3
Yes Man|2008|104|com rom|rire|3||Peyton Reed
Z|1969|127|thr dra|reflechir trembler|3||Costa-Gavras
Zack Snyder’s Justice League|2021|242|sf act|vibrer|3||Zack Snyder
Zathura : Une aventure spatiale|2005|96|sf fan act|rever vibrer|3||Jon Favreau
Zero Dark Thirty|2012|157|gue act thr|reflechir vibrer pleurer|3||Kathryn Bigelow
Zoolander|2001|89|com|rire|3||Ben Stiller
Zorba le Grec|1964|142|mus dra|rever reflechir pleurer|3||Michael Cacoyannis
À la croisée des mondes : La Boussole d’or|2007|109|sf fan act|rever vibrer|3||Chris Weitz
À la poursuite de demain|2015|130|sf fan act|rever vibrer|3||Brad Bird
À la poursuite du diamant vert|1984|102|act com rom|vibrer rire|3||Robert Zemeckis
À la poursuite d’Octobre rouge|1990|129|gue act thr|reflechir vibrer pleurer|3||John McTiernan
À l’Ouest, rien de nouveau|1930|136|gue dra|reflechir pleurer|3||Lewis Milestone
À l’Ouest, rien de nouveau|2022|147|gue hist dra|reflechir pleurer|3||Edward Berger
À nous quatre|1998|127|com rom dra|rire|3||Nancy Meyers
Ève|1950|138|com dra|rire reflechir pleurer|3||Joseph L. Mankiewicz
Élémentaire|2023|102|anim sf fan|rever|3||Peter Sohn
Été 85|2020|100|rom dra|pleurer reflechir|3|fr|François Ozon
Évasion|2013|115|act thr|vibrer|3||Mikael Håfström
A Serious Man|2009|105|com dra|rire reflechir pleurer|2
Albator, Corsaire de l’Espace|2013|115|anim sf act|vibrer rever|2|jp|Shinji Aramaki
American Nightmare|2013|85|hor sf thr|trembler reflechir|2||James DeMonaco|12
American Nightmare 2 : Anarchy|2014|103|hor sf act|trembler vibrer reflechir|2||James DeMonaco|12|american-nightmare-2013
Angel-A|2005|90|rom com fan|rever|2|fr|Luc Besson
Arizona Dream|1993|142|fan av com|rever rire|2||Emir Kusturica
Aucun autre choix|2025|139|pol thr com|reflechir rire|2|kr|Park Chan-wook|12
Barberousse|1965|185|dra|reflechir pleurer|2|jp|Akira Kurosawa
Bridget Jones : L’Âge de raison|2004|104|com rom dra|rire|2||Beeban Kidron||le-journal-de-bridget-jones-2001
Burning|2018|148|thr dra|trembler reflechir pleurer|2|kr|Lee Chang-dong
Caché|2005|117|thr dra|trembler reflechir pleurer|2||Michael Haneke
Carnage|2011|80|com dra|rire reflechir pleurer|2||Roman Polanski
Chaplin|1992|138|bio com dra|reflechir rire|2||Richard Attenborough
Chien enragé|1949|122|pol dra|reflechir|2|jp|Akira Kurosawa
Chute libre|1993|107|act pol thr|vibrer|2||Joel Schumacher|12
Cold War|2018|84|rom dra|pleurer reflechir|2||Paweł Pawlikowski
Departures|2008|131|mus dra|rever reflechir pleurer|2|jp|Yōjirō Takita
Don’t Breathe|2016|98|hor pol thr|trembler|2||Fede Alvarez|16
Douleur et Gloire|2019|108|dra|reflechir pleurer|2||Pedro Almodóvar
Drive My Car|2021|179|dra|reflechir pleurer|2|jp|Ryūsuke Hamaguchi
Entre le ciel et l’enfer|1963|143|pol dra|reflechir|2|jp|Akira Kurosawa
Final Fantasy VII : Advent Children|2005|101|anim sf fan|rever|2|jp|Tetsuya Nomura
Frères de sang|2004|143|gue act hist|reflechir vibrer pleurer|2|kr|Kang Je-gyu|12
Furyo|1983|116|dra fam|reflechir pleurer|2|jp|Nagisa Ōshima
Ghost in the Shell|1995|79|anim sf fan|rever|2|jp|Mamoru Oshii
Ghost in the Shell 2 : Innocence|2004|95|anim sf|rever|2|jp|Mamoru Oshii||ghost-in-the-shell-1995
Godzilla Minus One|2023|125|hor sf act|trembler vibrer|2|jp|Takashi Yamazaki
Hana-bi|1997|103|pol dra|reflechir|2|jp|Takeshi Kitano
Hara-kiri|1962|135|act hist dra|vibrer reflechir|2|jp|Masaki Kobayashi
Hot Fuzz|2007|121|act com pol|vibrer rire|2||Edgar Wright
Inside Llewyn Davis|2013|105|mus com dra|rire rever vibrer|2
Jackie|2016|99|bio dra|reflechir|2||Pablo Larraín
Kagemusha, l’Ombre du guerrier|1980|179|gue dra|reflechir pleurer|2|jp|Akira Kurosawa
King Kong contre Godzilla|1962|98|hor sf fan|trembler rever|2|jp|Ishirō Honda|12
La Ballade de Narayama|1983|130|com dra|rire reflechir pleurer|2|jp|Shōhei Imamura
La Bande à Picsou, le film : Le Trésor de la lampe perdue|1990|74|anim fan av|rever|2||Bob Hathcock
La Bataille d’Alger|1966|117|gue hist|reflechir|2||Gillo Pontecorvo|12
La Colline aux coquelicots|2011|91|anim rom dra|rever pleurer|2|jp|Gorō Miyazaki
La Femme des sables|1964|123|dra|reflechir pleurer|2|jp|Hiroshi Teshigahara
La Forteresse cachée|1958|139|av dra|vibrer reflechir pleurer|2|jp|Akira Kurosawa
La Main au collet|1955|106|pol rom|rever|2||Alfred Hitchcock
La Mort de Staline|2017|106|com dra|rire reflechir pleurer|2||Armando Iannucci
La Soupe au canard|1933|68|com|rire|2||Leo McCarey
La Tour au-delà des nuages|2004|91|anim sf rom|rever|2|jp|Makoto Shinkai
La Traversée du temps|2006|100|anim sf rom|rever|2|jp|Mamoru Hosoda
Le Château de Cagliostro|1979|110|anim act com|vibrer rire rever|2|jp|Hayao Miyazaki
Le Client|2016|123|dra thr|reflechir|2||Asghar Farhadi
Le Conformiste|1970|111|pol dra|reflechir|2||Bernardo Bertolucci
Le Conte de la princesse Kaguya|2013|137|anim fan dra|rever|2|jp|Isao Takahata
Le Festin de Babette|1987|103|mus rom dra|rever pleurer vibrer|2||Gabriel Axel
Le Trésor de la Sierra Madre|1948|126|av wes|vibrer|2||John Huston
Le garçon et la bête|2015|119|anim fan dra|rever|2|jp|Mamoru Hosoda
Le vent se lève|2006|127|gue rom dra|pleurer reflechir|2||Ken Loach
Les Contes de Terremer|2006|115|anim fan|rever|2|jp|Gorō Miyazaki
Les Contes de la lune vague après la pluie|1953|96|fan dra|rever reflechir pleurer|2|jp|Kenji Mizoguchi
Les Enchaînés|1946|102|thr rom|trembler|2||Alfred Hitchcock
Les salauds dorment en paix|1960|151|pol dra|reflechir|2|jp|Akira Kurosawa
Little Buddha|1993|140|dra|reflechir pleurer|2||Bernardo Bertolucci
Locataires|2004|90|pol dra|reflechir|2|kr|Kim Ki-duk
L’Année dernière à Marienbad|1961|94|dra|reflechir pleurer|2||Alain Resnais
L’Homme qui en savait trop|1956|120|thr|trembler|2||Alfred Hitchcock
L’Idiot|1951|166|dra|reflechir pleurer|2|jp|Akira Kurosawa
L’Inconnu du Nord-Express|1951|101|thr|trembler|2||Alfred Hitchcock
L’Intendant Sansho|1954|120|dra|reflechir pleurer|2|jp|Kenji Mizoguchi
L’Interprète|2005|128|pol thr dra|reflechir|2||Sydney Pollack
L’avventura|1960|145|dra|reflechir pleurer|2||Michelangelo Antonioni
Madadayo|1993|134|com dra|rire reflechir pleurer|2|jp|Akira Kurosawa
Magic in the Moonlight|2014|98|com rom dra|rire|2||Woody Allen
Malavita|2013|111|act com pol|vibrer rire|2||Luc Besson
Marie-Antoinette|2006|123|bio dra|reflechir|2||Sofia Coppola
Mes voisins les Yamada|1999|104|anim|rever|2|jp|Isao Takahata
Millennium Actress|2001|83|anim fan dra|rever|2|jp|Satoshi Kon
Miraï, ma petite sœur|2018|100|anim sf dra|rever reflechir|2|jp|Mamoru Hosoda
Moi, Daniel Blake|2016|100|dra|reflechir pleurer|2||Ken Loach
Monsieur Smith au Sénat|1939|129|dra com|reflechir|2||Frank Capra
My Sassy Girl|2001|123|com rom|rire|2|kr|Kwak Jae-yong
Nosferatu, fantôme de la nuit|1979|96|fan dra|rever reflechir pleurer|2||Werner Herzog
Paprika|2006|90|anim sf thr|reflechir rever trembler|2|jp|Satoshi Kon
Perfect Days|2023|123|dra|reflechir pleurer|2|jp|Wim Wenders
Philomena|2013|98|bio dra|reflechir|2||Stephen Frears
Pinocchio|2022|114|anim mus fan|rever|2
Pokémon 2 : Le pouvoir est en toi|1999|81|anim fan av|rever|2|jp|Kunihiko Yuyama
Pokémon, le film : Mewtwo contre-attaque|1998|75|anim sf fan|rever|2|jp|Kunihiko Yuyama
Pompoko|1994|118|anim fan com|rever rire|2|jp|Isao Takahata
Printemps tardif|1949|108|dra|reflechir pleurer|2|jp|Yasujirō Ozu
Printemps, été, automne, hiver… et printemps|2003|103|dra|reflechir pleurer|2|kr|Kim Ki-duk
Rhapsodie en août|1991|98|dra|reflechir pleurer|2|jp|Akira Kurosawa
Rimbaud Verlaine|1995|111|bio dra|reflechir|2||Agnieszka Holland
Ring|1998|95|hor fan thr|trembler|2|jp|Hideo Nakata|12
RocknRolla|2008|114|act com pol|vibrer rire|2||Guy Ritchie
Sacré Robin des Bois|1993|104|act com|vibrer rire|2||Mel Brooks
Sanjuro|1962|96|gue dra|reflechir pleurer|2|jp|Akira Kurosawa
Scream|2022|114|hor com|trembler rire|2|||16|scream-4-2011
Shaun le mouton, le film|2015|85|anim com av|rire rever|2
Si tu tends l’oreille|1995|111|anim rom av|rever|2|jp|Yoshifumi Kondō
Snowden|2016|134|act thr bio|vibrer reflechir|2||Oliver Stone
Souvenirs de Marnie|2014|103|anim pol dra|reflechir rever|2|jp|Hiromasa Yonebayashi
Souvenirs goutte à goutte|1991|118|anim dra|rever reflechir pleurer|2|jp|Isao Takahata
Still Alice|2014|101|dra|reflechir pleurer|2
Summer Wars|2009|114|anim sf rom|rever|2|jp|Mamoru Hosoda
The Host|2006|119|hor sf com|trembler rire|2|kr|Bong Joon-ho
The Square|2017|152|com dra|rire reflechir pleurer|2||Ruben Östlund
Tokyo Godfathers|2003|88|anim com av|rire rever|2|jp
Tout va bien ! The Kids Are All Right|2010|106|com dra|rire reflechir pleurer|2||Lisa Cholodenko
Trois Couleurs : Blanc|1994|91|rom dra|pleurer reflechir|2||Krzysztof Kieślowski
Une affaire de famille|2018|121|dra|reflechir pleurer|2|jp|Hirokazu Kore-eda
Une histoire vraie|1999|108|bio av dra|reflechir|2||David Lynch
Vol 93|2006|110|bio av dra|reflechir|2||Paul Greengrass
Voyage vers Agartha|2011|116|anim rom dra|rever pleurer|2|jp|Makoto Shinkai
10 000|2008|109|sf fan act|rever vibrer|1||Roland Emmerich
After Earth|2013|100|sf act av|vibrer rever|1||M. Night Shyamalan
Alien vs. Predator|2004|100|hor sf act|trembler vibrer|1||Paul W. S. Anderson
Alvin et les Chipmunks 2|2009|88|mus fan com|rever rire|1||Betty Thomas||alvin-et-les-chipmunks-2007
Alvin et les Chipmunks 3|2011|87|mus fan com|rever rire|1||Mike Mitchell||alvin-et-les-chipmunks-2-2009
Alvin et les Chipmunks : À fond la caisse|2015|92|mus fan com|rever rire|1||Walt Becker||alvin-et-les-chipmunks-3-2011
Anaconda, le prédateur|1997|89|hor act thr|trembler vibrer|1||Luis Llosa
Anacondas : À la poursuite de l’orchidée de sang|2004|93|hor act|trembler vibrer|1||Dwight H. Little
Assassin’s Creed|2016|115|sf fan act|rever vibrer|1||Justin Kurzel|12
Astérix et Obélix : l’Empire du Milieu|2023|111|com av|rire|1|fr|Guillaume Canet
Avalonia, l’étrange voyage|2022|102|anim sf fan|rever|1||Don Hall
Batman et Robin|1997|125|sf act|vibrer|1||Joel Schumacher
Battleship|2012|131|sf fan act|rever vibrer|1||Peter Berg
Baywatch|2017|119|act com|vibrer rire|1||Seth Gordon
Bernard et Bianca au pays des kangourous|1990|77|anim fan pol|rever|1
Blanche-Neige|2025|109|mus fan rom|rever|1||Marc Webb
Catwoman|2004|104|fan act thr|rever vibrer|1||Pitof
Conan le Destructeur|1984|97|fan act|rever vibrer|1||Richard Fleischer
Daredevil|2003|103|act pol thr|vibrer|1||Mark Steven Johnson|12
Die Hard : Belle journée pour mourir|2013|98|act pol thr|vibrer|1||John Moore||die-hard-4-retour-en-enfer-2007
Eragon|2006|104|fan act av|rever vibrer|1||Stefen Fangmeier
Evan tout-puissant|2007|96|fan com|rever rire|1||Tom Shadyac
Exodus|2014|150|fan act|rever vibrer|1||Ridley Scott
Expendables 3|2014|126|act thr|vibrer|1||Patrick Hughes||expendables-2-unite-speciale-2012
G.I. Joe : Conspiration|2013|125|sf act thr|vibrer reflechir|1||Jon M. Chu
G.I. Joe : Le Réveil du Cobra|2009|118|sf act|vibrer|1||Stephen Sommers
Garfield|2024|101|com anim fam|rire|1||Mark Dindal
Garfield|2004|77|com|rire|1||Peter Hewitt
Ghost Rider|2007|110|hor fan act|trembler rever vibrer|1||Mark Steven Johnson
Ghost Rider 2 : L’Esprit de vengeance|2012|95|hor fan act|trembler rever vibrer|1|||12|ghost-rider-2007
Ghost in the Shell|2017|107|sf act pol|vibrer reflechir|1||Rupert Sanders
Green Lantern|2011|114|sf fan act|rever vibrer|1||Martin Campbell
Hercule|2014|98|fan act|rever vibrer|1||Brett Ratner
Hulk|2003|133|sf act dra|vibrer reflechir|1||Ang Lee
Jack le chasseur de géants|2013|114|fan act av|rever vibrer|1||Bryan Singer
Judge Dredd|1995|92|sf fan act|rever vibrer reflechir|1||Danny Cannon|12
Jupiter : Le Destin de l’univers|2015|127|sf act av|vibrer rever|1
La Colère des Titans|2012|99|fan act|rever vibrer|1||Jonathan Liebesman
La Grande Muraille|2016|103|sf fan act|rever vibrer|1||Zhang Yimou
La Légende de Beowulf|2007|113|fan act av|rever vibrer|1||Robert Zemeckis
La Momie|2017|110|hor fan act|trembler rever vibrer|1||Alex Kurtzman
La Petite Sirène|2023|135|mus fan rom|rever|1||Rob Marshall
Le Choc des Titans|2010|102|fan act dra|rever vibrer|1||Louis Leterrier
Le Dernier Maître de l’air|2010|99|fan act fam|rever vibrer|1||M. Night Shyamalan
Le Petit Monde de Charlotte|1973|94|anim mus|rever|1
Le Roi Arthur|2004|126|gue act hist|reflechir vibrer pleurer|1||Antoine Fuqua
Les Quatre Fantastiques|2015|100|sf fan act|rever vibrer|1||Josh Trank
Les Schtroumpfs 2|2013|105|fan com fam|rever rire|1||Raja Gosnell||les-schtroumpfs-2011
Les Schtroumpfs et le Village perdu|2017|90|anim fan fam|rever|1||Kelly Asbury
Max la Menace|2008|110|act|vibrer|1||Peter Segal
Morbius|2022|104|hor sf fan|trembler rever|1||Daniel Espinosa
Mortal Kombat|1995|101|fan act av|rever vibrer|1||Paul W. S. Anderson
Mortal Kombat|2021|110|hor fan act|trembler rever vibrer|1||Simon McQuoid
Pixels|2015|105|sf act com|vibrer rire|1||Chris Columbus
Planes 2|2014|83|anim com fam|rire rever|1||Bobs Gannaway||planes-2013
Prince of Persia : Les Sables du Temps|2010|116|sf fan act|rever vibrer|1||Mike Newell
Ratchet & Clank|2016|94|sf act com|vibrer rire|1
Resident Evil : Afterlife|2010|96|hor sf act|trembler vibrer|1||Paul W. S. Anderson|12|resident-evil-extinction-2007
Resident Evil : Apocalypse|2004|94|hor sf act|trembler vibrer|1||Alexander Witt|12|resident-evil-2002
Resident Evil : Chapitre Final|2016|106|hor sf act|trembler vibrer|1||Paul W. S. Anderson|12|resident-evil-retribution-2012
Resident Evil : Extinction|2007|94|hor wes sf|trembler vibrer|1||Russell Mulcahy|12|resident-evil-apocalypse-2004
Resident Evil : Retribution|2012|96|hor sf act|trembler vibrer|1||Paul W. S. Anderson|12|resident-evil-afterlife-2010
RoboCop|2014|117|sf act pol|vibrer reflechir|1||José Padilha
Rocky 5|1990|104|act dra|vibrer|1||John G. Avildsen||rocky-4-1985
Space Jam : Nouvelle Ère|2021|115|anim sf fan|rever vibrer|1
Star Trek 5 : L’Ultime Frontière|1989|107|sf act av|vibrer rever|1||William Shatner||star-trek-4-retour-sur-terre-1986
Star Wars : The Clone Wars|2008|98|anim sf act|vibrer rever|1||Dave Filoni
Superman 3|1983|120|sf act com|vibrer rire|1||Richard Lester||superman-2-1980
Taxi 5|2018|102|com act|rire|1|fr|Franck Gastambide||taxi-4-2007
Terminator Renaissance|2009|115|sf act thr|reflechir vibrer|1||McG||terminator-3-le-soulevement-des-machines-2003
Terminator : Génésis|2015|126|sf fan act|rever vibrer reflechir|1||Alan Taylor||terminator-renaissance-2009
The King’s Man : Première Mission|2021|131|act com hist|vibrer rire|1||Matthew Vaughn
The Marvels|2023|105|sf act av|vibrer rever|1||Nia DaCosta||captain-marvel-2019
Tomb Raider|2018|118|act av|vibrer|1||Roar Uthaug
Total Recall : Mémoires programmées|2012|118|sf act thr|reflechir vibrer|1||Len Wiseman
Transformers 2 : La Revanche|2009|149|sf act|vibrer|1||Michael Bay||transformers-2007
Transformers 3 : La Face cachée de la Lune|2011|154|sf act thr|vibrer reflechir|1||Michael Bay||transformers-2-la-revanche-2009
Transformers : L’Âge de l’extinction|2014|165|sf act com|vibrer rire|1||Michael Bay
Transformers : The Last Knight|2017|154|sf act|vibrer|1||Michael Bay
Wasabi|2001|94|act com|vibrer rire|1|fr|Gérard Krawczyk
Wild Wild West|1999|102|wes act com|vibrer rire|1||Barry Sonnenfeld
Wish : Asha et la Bonne Étoile|2023|95|anim mus fan|rever|1
Youbi, le petit pingouin|1995|74|anim mus fan|rever|1
`
