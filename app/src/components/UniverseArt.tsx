// Fixed row order of the three 4 × 6 sheets, independent of catalogue sorting.
const tiles = 'one-piece naruto dragon-ball pokemon demon-slayer snk ghibli my-hero jjk sailor-moon carnets disney pixar dreamworks simpson cartoons avatar marvel dc bd-franco mario zelda jeux-cultes combat star-wars harry-potter seigneur tim-burton cinema-culte mythologie contes creatures animaux sonic lol bleach hxh chainsaw-man spy-family fairy-tail jojo one-punch-man tokyo-ghoul haikyu saint-seiya city-hunter evangelion black-clover tokyo-revengers yu-gi-oh digimon conan sakura rumiko black-butler seven-deadly-sins sao slam-dunk classiques-anime autres-manga animation-us animation-fr looney ice-age mlp comics-autres overwatch genshin fortnite series sanrio'.split(' ')

export function UniverseArt({ id, priority }: { id: string; priority?: "high" | "low" }) {
  const index = tiles.indexOf(id)
  const cell = index < 0 ? 71 : index
  // Inset each edge slightly so fractional pixels never show a neighbouring tile.
  const position = (n: number, count: number) =>
    ((n + .5) * 104 - 50) * 100 / (count * 104 - 100)
  return <div aria-hidden="true" className="universe-art" style={{
    backgroundImage: 'url(/art/univers-' + Math.floor(cell / 24) + '.webp)',
    backgroundSize: '416% 624%',
    backgroundPosition: position(cell % 4, 4) + '% ' + position(Math.floor(cell / 4) % 6, 6) + '%',
  }}>
    {priority && index >= 0 && <img
      key={id}
      src={`/art/landscapes/${id}.webp`}
      alt=""
      fetchPriority={priority}
      decoding="async"
      onError={event => { event.currentTarget.hidden = true }}
    />}
  </div>
}
