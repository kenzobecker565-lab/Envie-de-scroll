import { useEffect, useState } from 'react'
import type { TestersResponse } from '@scroll-up/shared'
import { api } from '../api/client.ts'
import {CarnetHeader} from '../components/CarnetHeader.tsx'
import { Screen } from '../components/Screen.tsx'
import { useNavigation } from '../state/AppState.tsx'

const date = (value: string | null) => value ? new Date(value).toLocaleString('fr-FR') : 'Non enregistrée'

export function TestersScreen() {
  const { back } = useNavigation()
  const [data, setData] = useState<TestersResponse>()
  const [page, setPage] = useState(1)
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [refresh, setRefresh] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    setLoading(true); setError('')
    api.testers(page, search).then(value => { if (active) setData(value) }).catch(e => { if (active) { setData(undefined); setError(e.message) } }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [page, search, refresh])
  return <Screen tabs className="studio-settings carnet-page harmonized-settings">
    <CarnetHeader title="Les testeurs" subtitle="Réservé à l’administrateur." pose="think" variant="banner" onBack={back}/>
    <p className="my-4 text-sm">Un clic sur un lien hors Telegram ne révèle pas l’identité : les ouvertures ci-dessous sont authentifiées par Telegram.</p>
    <button className="studio-setting-row" disabled={loading} onClick={() => setRefresh(v => v + 1)}>Actualiser</button>
    {data && <div className="my-4 grid grid-cols-3 gap-2">{([[data.summary.botStarted, 'ont démarré le bot'], [data.summary.opened, 'ont ouvert l’app'], [data.summary.registered, 'ont choisi leurs passions']] as const).map(([count, label]) => <div key={label} className="rounded-[20px] bg-[#EEE2FF] p-3 text-center"><strong className="block text-[28px] leading-none font-extrabold text-[#5624E4]">{count}</strong><span className="mt-1 block text-[12px] leading-tight">{label}</span></div>)}</div>}
    <p className="my-4 text-sm">Inscription = passions choisies. « Tutoriel terminé » inclut le tutoriel passé. Le démarrage du bot est suivi à partir de cette mise à jour ; les anciennes ouvertures sont reprises si elles ont été enregistrées.</p>
    <form className="my-4 flex gap-2" onSubmit={e => { e.preventDefault(); setPage(1); setSearch(query.trim()) }}><input className="min-w-0 flex-1 rounded-[16px] border border-[#E6D8FF] bg-white p-3" aria-label="Rechercher un testeur" placeholder="Prénom ou pseudo Telegram" value={query} onChange={e => setQuery(e.target.value)} /><button type="submit" className="rounded-[16px] bg-[#6234E7] px-4 font-bold" style={{ color: "#fff" }}>Rechercher</button></form>
    {loading ? <p role="status">Chargement…</p> : error ? <p role="alert">{error}</p> : data && <>
      <p>{data.total} profil(s){search ? ' trouvé(s)' : ' enregistré(s)'}</p>
      {!data.items.length && <p className="my-4">Aucun testeur trouvé.</p>}
      {data.items.map(user => <article key={user.id} className="my-4 rounded-[24px] border border-[#E6D8FF] bg-white p-5">
        <h2 className="text-xl font-bold">{user.firstName || 'Sans prénom'} {user.username && <span className="text-sm font-normal">@{user.username}</span>}</h2>
        <p className="text-xs">Identifiant Telegram : {user.id}</p>
        <p className="mt-3">Bot démarré : {user.botStarted ? 'Oui' : 'Non enregistré'}</p>
        <p>Application ouverte : {user.openedAt ? 'Oui' : 'Non enregistrée'}</p>
        <p>Inscription : {user.registered ? 'Passions choisies' : 'À compléter'}</p>
        <p>Tutoriel terminé : {user.tutorialCompleted ? 'Oui' : 'Non'}</p>
        <p>{user.activities} activité(s) validée(s)</p>
        <p className="mt-3 text-sm">Première ouverture : {date(user.openedAt)}<br/>Dernière séance enregistrée : {date(user.lastOpenedAt)}</p>
      </article>)}
      <div className="my-5 flex items-center justify-between"><button disabled={data.page <= 1} onClick={() => setPage(data.page - 1)}>Précédent</button><span>{data.page} / {data.pages}</span><button disabled={data.page >= data.pages} onClick={() => setPage(data.page + 1)}>Suivant</button></div>
    </>}
  </Screen>
}
