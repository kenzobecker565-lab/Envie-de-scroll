// Decorative only: each action keeps its text or accessible label.
const cells = ["time","explore","gallery","book","shop","settings","gift","shuffle","bell","heart","shield","feedback","music","help","trophy","pencil","shirt","mirror","device","invite"] as const
export function ActionIcon({ name, size = 30 }: { name: typeof cells[number]; size?: number }) {
  const index = cells.indexOf(name)
  const grid = index < 16 ? 4 : 2
  const cell = index % 16
  const step = 100 / (grid - 1)
  return <i aria-hidden="true" style={{
    display: 'inline-block', flex: 'none', width: size, height: size, verticalAlign: 'middle',
    pointerEvents: 'none',
    backgroundImage: index < 16 ? 'url(/art/action-icons.webp)' : 'url(/art/action-extra.webp)',
    backgroundSize: grid * 100 + '% ' + grid * 100 + '%',
    backgroundPosition: cell % grid * step + '% ' + Math.floor(cell / grid) * step + '%',
    backgroundRepeat: 'no-repeat',
  }}/>
}
