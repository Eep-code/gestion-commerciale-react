export const modules = {
  fournisseurs: {
    titre: 'Fournisseurs',
    fields: [
      { key: 'nom', label: 'Nom' },
      { key: 'ville', label: 'Ville' },
    ],
  },
  articles: {
    titre: 'Articles',
    fields: [
      { key: 'designation', label: 'Désignation' },
      { key: 'prix', label: 'Prix', type: 'number', step: '0.01' },
      { key: 'stock', label: 'Stock', type: 'number', step: '1' },
      { key: 'fournisseur_id', label: 'Fournisseur', type: 'select', optionsEndpoint: 'fournisseurs', optionLabel: 'nom', optional: true },
    ],
  },
  clients: {
    titre: 'Clients',
    fields: [
      { key: 'nom', label: 'Nom' },
      { key: 'ville', label: 'Ville' },
      { key: 'email', label: 'Email', type: 'email' },
    ],
  },
  commandes: {
    titre: 'Commandes',
    fields: [
      { key: 'numero', label: 'Numéro' },
      { key: 'client_id', label: 'Client', type: 'select', optionsEndpoint: 'clients', optionLabel: 'nom', fallbackKey: 'client' },
      { key: 'date', label: 'Date', type: 'date' },
      { key: 'total', label: 'Total', type: 'number', step: '0.01' },
    ],
  },
}
