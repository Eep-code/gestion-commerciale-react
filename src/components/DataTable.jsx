
export default function DataTable({ colonnes, lignes }) {
  return (
    <table>
      <thead>
        <tr>{colonnes.map((c) => <th key={c.key}>{c.label}</th>)}</tr>
      </thead>
      <tbody>
        {lignes.map((r, i) => (
          <tr key={r.id ?? i}>{colonnes.map((c) => <td key={c.key}>{r[c.key]}</td>)}</tr>
        ))}
      </tbody>
    </table>
  )
}
