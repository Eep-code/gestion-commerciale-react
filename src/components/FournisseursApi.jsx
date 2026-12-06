import { useEffect, useState } from 'react'
import DataTable from './DataTable'

export default function FournisseursApi() {
  const [lignes, setLignes] = useState([])
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    const ctrl = new AbortController()
    fetch('/api/fournisseurs', { signal: ctrl.signal, headers: { Accept: 'application/json' } })
      .then((r) => { if (!r.ok) throw Error('HTTP ' + r.status); return r.json() })
      .then(setLignes)
      .catch((e) => { if (e.name !== 'AbortError') setErreur(e.message) })
    return () => ctrl.abort()
  }, [])

  const colonnes = [{ key: 'id', label: 'ID' }, { key: 'nom', label: 'Nom' }, { key: 'ville', label: 'Ville' }]
  return erreur ? <p role="alert">{erreur}</p> : <DataTable colonnes={colonnes} lignes={lignes} />
}
