import { useEffect, useState } from 'react'

const JSON_HEADERS = { 'Content-Type': 'application/json', Accept: 'application/json' }

export default function FournisseursCrud() {
  const [lignes, setLignes] = useState([])
  const [nom, setNom] = useState('')
  const [ville, setVille] = useState('')
  const [message, setMessage] = useState('')
  const [editingId, setEditingId] = useState(null)

  const charger = async () => {
    const r = await fetch('/api/fournisseurs', { headers: { Accept: 'application/json' } })
    if (!r.ok) throw Error('HTTP ' + r.status)
    setLignes(await r.json())
  }
  useEffect(() => { charger().catch((e) => setMessage(e.message)) }, [])

  function preparer(row) { setEditingId(row.id); setNom(row.nom); setVille(row.ville) }

  async function enregistrer(e) {
    e.preventDefault()
    try {
      const r = await fetch(editingId ? `/api/fournisseurs/${editingId}` : '/api/fournisseurs', {
        method: editingId ? 'PUT' : 'POST',
        headers: JSON_HEADERS,
        body: JSON.stringify({ nom, ville }),
      })
      if (!r.ok) throw Error('HTTP ' + r.status)
      setNom(''); setVille(''); setEditingId(null)
      await charger()
      setMessage('Enregistrement réussi')
    } catch (err) { setMessage(err.message) }
  }

  async function supprimer(id) {
    if (!window.confirm('Confirmer la suppression ?')) return
    try {
      const r = await fetch(`/api/fournisseurs/${id}`, { method: 'DELETE', headers: { Accept: 'application/json' } })
      if (!r.ok) throw Error('HTTP ' + r.status)
      await charger()
      setMessage('Fournisseur supprimé')
    } catch (err) { setMessage(err.message) }
  }

  return (
    <>
      <form onSubmit={enregistrer}>
        <input placeholder="Nom" value={nom} onChange={(e) => setNom(e.target.value)} />
        <input placeholder="Ville" value={ville} onChange={(e) => setVille(e.target.value)} />
        <button type="submit">{editingId ? 'Modifier' : 'Ajouter'}</button>
        {editingId && <button type="button" onClick={() => { setEditingId(null); setNom(''); setVille('') }}>Annuler</button>}
      </form>
      {message && <p className="message">{message}</p>}
      <table>
        <thead><tr><th>ID</th><th>Nom</th><th>Ville</th><th>Actions</th></tr></thead>
        <tbody>
          {lignes.map((f) => (
            <tr key={f.id}>
              <td>{f.id}</td><td>{f.nom}</td><td>{f.ville}</td>
              <td>
                <button type="button" onClick={() => preparer(f)}>Modifier</button>
                <button type="button" onClick={() => supprimer(f.id)}>Supprimer</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
