import { useState } from 'react'
import CrudResource from './components/CrudResource'
import { modules } from './modules'
import './App.css'


export default function App() {
  const [page, setPage] = useState('fournisseurs')
  const m = modules[page]

  return (
    <main>
      <h1>Gestion commerciale — ISMAGI</h1>
      <nav>
        {Object.keys(modules).map((p) => (
          <button key={p} type="button" className={p === page ? 'active' : ''} onClick={() => setPage(p)}>
            {modules[p].titre}
          </button>
        ))}
      </nav>
      {}
      <CrudResource key={page} endpoint={page} titre={m.titre} fields={m.fields} />
    </main>
  )
}
