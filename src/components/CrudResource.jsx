import { useCallback, useEffect, useMemo, useState } from 'react'

const HEADERS = { 'Content-Type': 'application/json', Accept: 'application/json' }

async function erreurApi(r) {
  let corps = null
  try { corps = await r.json() } catch { /* corps vide */ }
  if (r.status === 422 && corps?.errors) {
    return Object.values(corps.errors).flat().join(' ')
  }
  return corps?.message || 'Erreur HTTP ' + r.status
}

const valeursVides = (fields) => Object.fromEntries(fields.map((f) => [f.key, '']))

export default function CrudResource({ endpoint, titre, fields }) {
  const [lignes, setLignes] = useState([])
  const [options, setOptions] = useState({}) // listes des champs 'select'
  const [form, setForm] = useState(() => valeursVides(fields))
  const [editingId, setEditingId] = useState(null)
  const [message, setMessage] = useState(null) // { type: 'ok' | 'erreur', texte }
  const [chargement, setChargement] = useState(true)

  const selects = useMemo(() => fields.filter((f) => f.type === 'select'), [fields])

  const charger = useCallback(async (signal) => {
    const r = await fetch(`/api/${endpoint}`, { signal, headers: { Accept: 'application/json' } })
    if (!r.ok) throw Error(await erreurApi(r))
    setLignes(await r.json())
  }, [endpoint])

  useEffect(() => {
    const ctrl = new AbortController()
    charger(ctrl.signal)
      .catch((e) => { if (e.name !== 'AbortError') setMessage({ type: 'erreur', texte: e.message }) })
      .finally(() => { if (!ctrl.signal.aborted) setChargement(false) })

    selects.forEach((f) => {
      fetch(`/api/${f.optionsEndpoint}`, { signal: ctrl.signal, headers: { Accept: 'application/json' } })
        .then((r) => (r.ok ? r.json() : []))
        .then((data) => setOptions((o) => ({ ...o, [f.key]: data })))
        .catch(() => {})
    })
    return () => ctrl.abort()
  }, [charger, selects])

  const libelleOption = (f, row) => {
    const o = (options[f.key] || []).find((x) => String(x.id) === String(row[f.key]))
    if (o) return o[f.optionLabel]
    return row[f.key] == null ? (f.fallbackKey ? row[f.fallbackKey] : '—') : row[f.key]
  }

  function reinitialiser() { setForm(valeursVides(fields)); setEditingId(null) }

  function preparer(row) {
    setEditingId(row.id)
    setForm(Object.fromEntries(fields.map((f) => [f.key, row[f.key] ?? ''])))
    setMessage(null)
  }

  async function enregistrer(e) {
    e.preventDefault()
    try {
      const r = await fetch(editingId ? `/api/${endpoint}/${editingId}` : `/api/${endpoint}`, {
        method: editingId ? 'PUT' : 'POST',
        headers: HEADERS,
       
        body: JSON.stringify(Object.fromEntries(fields.map((f) => [f.key, f.optional && form[f.key] === '' ? null : form[f.key]]))),
      })
      if (!r.ok) throw Error(await erreurApi(r))
      reinitialiser()
      await charger()
      setMessage({ type: 'ok', texte: 'Enregistrement réussi' })
    } catch (err) { setMessage({ type: 'erreur', texte: err.message }) }
  }

  async function supprimer(id) {
    if (!window.confirm('Confirmer la suppression ?')) return
    try {
      const r = await fetch(`/api/${endpoint}/${id}`, { method: 'DELETE', headers: { Accept: 'application/json' } })
      if (!r.ok) throw Error(await erreurApi(r))
      if (editingId === id) reinitialiser()
      await charger()
      setMessage({ type: 'ok', texte: 'Suppression réussie' })
    } catch (err) { setMessage({ type: 'erreur', texte: err.message }) }
  }

  const champ = (f) => f.type === 'select' ? (
    <select key={f.key} value={form[f.key]} required={!f.optional} aria-label={f.label} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}>
      <option value="">{f.optional ? `${f.label} (aucun)` : `${f.label}…`}</option>
      {(options[f.key] || []).map((o) => <option key={o.id} value={o.id}>{o[f.optionLabel]} (#{o.id})</option>)}
    </select>
  ) : (
    <input
      key={f.key}
      type={f.type || 'text'}
      step={f.step}
      placeholder={f.label}
      aria-label={f.label}
      value={form[f.key]}
      required
      onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
    />
  )

  return (
    <section>
      <h2>{titre}</h2>
      <form onSubmit={enregistrer}>
        {fields.map(champ)}
        <button type="submit">{editingId ? 'Modifier' : 'Ajouter'}</button>
        {editingId && <button type="button" onClick={reinitialiser}>Annuler</button>}
      </form>

      {message && (
        message.type === 'erreur'
          ? <p role="alert">{message.texte}</p>
          : <p className="message">{message.texte}</p>
      )}

      {chargement ? <p>Chargement…</p> : (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              {fields.map((f) => <th key={f.key}>{f.label}</th>)}
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {lignes.length === 0 && <tr><td colSpan={fields.length + 2}>Aucun enregistrement.</td></tr>}
            {lignes.map((row) => (
              <tr key={row.id}>
                <td>{row.id}</td>
                {fields.map((f) => (
                  <td key={f.key}>{f.type === 'select' ? libelleOption(f, row) : row[f.key]}</td>
                ))}
                <td>
                  <button type="button" onClick={() => preparer(row)}>Modifier</button>
                  <button type="button" onClick={() => supprimer(row.id)}>Supprimer</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
