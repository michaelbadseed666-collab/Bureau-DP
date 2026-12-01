// Navigation entre les sections
function showSection(sectionId) {
  // Masquer toutes les sections
  document.querySelectorAll('main > section').forEach(section => {
    section.style.display = 'none';
  });
  // Afficher la section demandée
  document.getElementById(sectionId).style.display = 'block';
  // Recharger la carte si nécessaire
  if (sectionId.includes('-carte')) {
    const territory = sectionId.split('-')[0];
    initTerritoryMap(territory);
  } else if (sectionId === 'dashboard') {
    initGlobalMap();
  }
}

// Gestion des liens de navigation
document.querySelectorAll('nav a').forEach(link => {
  link.addEventListener('click', function(e) {
    e.preventDefault();
    const sectionId = this.getAttribute('href').substring(1);
    showSection(sectionId);
    // Mettre à jour l'URL sans recharger la page
    history.pushState(null, null, `#${sectionId}`);
  });
});

// Gestion des onglets dans les territoires
function openTab(tabName) {
  const territory = tabName.split('-')[0];
  const tabContents = document.querySelectorAll(`#${territory} .tab-content`);
  tabContents.forEach(content => content.classList.remove('active'));
  document.getElementById(tabName).classList.add('active');

  const tabButtons = document.querySelectorAll(`#${territory} .tab-button`);
  tabButtons.forEach(button => button.classList.remove('active'));
  event.target.classList.add('active');
}

// Charger les notes depuis localStorage
function loadNotes() {
  const notes = JSON.parse(localStorage.getItem('bureau-dp-notes')) || [];
  const notesContainer = document.getElementById('saved-notes');
  notesContainer.innerHTML = '<h3>Notes sauvegardées :</h3>';
  if (notes.length === 0) {
    notesContainer.innerHTML += '<p>Aucune note sauvegardée.</p>';
  } else {
    notes.forEach((note, index) => {
      notesContainer.innerHTML += `
        <div style="background: #f5f5f5; padding: 0.5rem; margin-bottom: 0.5rem; border-radius: 4px;">
          <p>${note}</p>
          <button onclick="deleteNote(${index})" style="background: #ff4444; color: white; border: none; border-radius: 4px; cursor: pointer;">Supprimer</button>
        </div>
      `;
    });
  }
}

// Sauvegarder une note dans localStorage
function saveNote() {
  const noteInput = document.getElementById('note-input');
  const note = noteInput.value.trim();
  if (note) {
    const notes = JSON.parse(localStorage.getItem('bureau-dp-notes')) || [];
    notes.push(note);
    localStorage.setItem('bureau-dp-notes', JSON.stringify(notes));
    noteInput.value = '';
    loadNotes();
  }
}

// Supprimer une note
function deleteNote(index) {
  const notes = JSON.parse(localStorage.getItem('bureau-dp-notes')) || [];
  notes.splice(index, 1);
  localStorage.setItem('bureau-dp-notes', JSON.stringify(notes));
  loadNotes();
}

// Analyser les notes avec Mistral AI
function analyzeWithMistral() {
  const notes = JSON.parse(localStorage.getItem('bureau-dp-notes')) || [];
  if (notes.length === 0) {
    alert("Aucune note à analyser !");
    return;
  }
  const notesText = notes.join("\n\n---\n\n");
  const prompt = `Analyse ces notes et génère un compte-rendu structuré avec :
1. **Contexte** : [résumé en 2-3 lignes]
2. **Points abordés** : [liste des sujets]
3. **Décisions** : [liste des décisions prises]
4. **Actions** : [tableau avec : Action | Responsable | Échéance]

Notes :
${notesText}`;

  // Copier le prompt dans le presse-papiers
  navigator.clipboard.writeText(prompt).then(() => {
    alert("✅ Prompt copié dans le presse-papiers !\n\nCollez-le dans le chat Mistral AI pour obtenir une analyse.");
  }).catch(() => {
    // Fallback pour les navigateurs qui ne supportent pas clipboard
    prompt("Copiez ce texte et collez-le dans le chat Mistral AI :", prompt);
  });
}

// Initialiser la carte globale
function initGlobalMap() {
  const map = L.map('global-map').setView([48.4, 2.7], 10);

  L.tileLayer('https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  }).addTo(map);

  // Données des structures pour tous les territoires
  const allStructures = [
    // Nemours
    { nom: "École J. Ferry", type: "École", lat: 48.2781, lng: 2.6952, territoire: "nemours" },
    { nom: "Mairie de Nemours", type: "Mairie", lat: 48.2761, lng: 2.6921, territoire: "nemours" },
    { nom: "Association Solidarité", type: "Association", lat: 48.2750, lng: 2.6900, territoire: "nemours" },
    // Avon
    { nom: "Lycée d'Avon", type: "École", lat: 48.4158, lng: 2.7006, territoire: "avon" },
    { nom: "Mairie d'Avon", type: "Mairie", lat: 48.4100, lng: 2.7100, territoire: "avon" },
    // Champagne-sur-Seine
    { nom: "Usine X", type: "Industrie", lat: 48.4333, lng: 2.7333, territoire: "champagne" },
    { nom: "Mairie de Champagne", type: "Mairie", lat: 48.4300, lng: 2.7300, territoire: "champagne" },
    // Souppes-sur-Loing
    { nom: "Ferme Y", type: "Agriculture", lat: 48.4833, lng: 2.9667, territoire: "souppes" },
    { nom: "Mairie de Souppes", type: "Mairie", lat: 48.4800, lng: 2.9600, territoire: "souppes" }
  ];

  // Ajouter les marqueurs
  allStructures.forEach(structure => {
    const marker = L.marker([structure.lat, structure.lng]).addTo(map);
    marker.bindPopup(`
      <h3>${structure.nom}</h3>
      <p><strong>Type :</strong> ${structure.type}</p>
      <p><strong>Territoire :</strong> ${structure.territoire}</p>
      <p><a href="#${structure.territoire}" onclick="showSection('${structure.territoire}'); openTab('${structure.territoire}-carte')">Voir le territoire</a></p>
    `);
  });
}

// Initialiser la carte pour un territoire spécifique
function initTerritoryMap(territoire) {
  const territoryCenters = {
    nemours: [48.2761, 2.6921],
    avon: [48.4158, 2.7006],
    champagne: [48.4333, 2.7333],
    souppes: [48.4833, 2.9667]
  };

  const map = L.map(`${territoire}-map`).setView(territoryCenters[territoire], 13);

  L.tileLayer('https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  }).addTo(map);

  // Données des structures pour le territoire
  const territoryStructures = {
    nemours: [
      { nom: "École J. Ferry", type: "École", lat: 48.2781, lng: 2.6952 },
      { nom: "Mairie de Nemours", type: "Mairie", lat: 48.2761, lng: 2.6921 },
      { nom: "Association Solidarité", type: "Association", lat: 48.2750, lng: 2.6900 }
    ],
    avon: [
      { nom: "Lycée d'Avon", type: "École", lat: 48.4158, lng: 2.7006 },
      { nom: "Mairie d'Avon", type: "Mairie", lat: 48.4100, lng: 2.7100 }
    ],
    champagne: [
      { nom: "Usine X", type: "Industrie", lat: 48.4333, lng: 2.7333 },
      { nom: "Mairie de Champagne", type: "Mairie", lat: 48.4300, lng: 2.7300 }
    ],
    souppes: [
      { nom: "Ferme Y", type: "Agriculture", lat: 48.4833, lng: 2.9667 },
      { nom: "Mairie de Souppes", type: "Mairie", lat: 48.4800, lng: 2.9600 }
    ]
  };

  // Ajouter les marqueurs
  territoryStructures[territoire].forEach(structure => {
    const iconUrl = getIconUrl(structure.type);
    const icon = L.icon({
      iconUrl: iconUrl,
      iconSize: [25, 25],
      iconAnchor: [12, 25]
    });

    const marker = L.marker([structure.lat, structure.lng], { icon: icon }).addTo(map);
    marker.bindPopup(`
      <h3>${structure.nom}</h3>
      <p><strong>Type :</strong> ${structure.type}</p>
    `);
  });
}

// Retourne l'URL de l'icône en fonction du type
function getIconUrl(type) {
  const icons = {
    "École": "https://cdn-icons-png.flaticon.com/512/3767/3767032.png",
    "Mairie": "https://cdn-icons-png.flaticon.com/512/2975/2975175.png",
    "Association": "https://cdn-icons-png.flaticon.com/512/2975/2975186.png",
    "Industrie": "https://cdn-icons-png.flaticon.com/512/2975/2975181.png",
    "Agriculture": "https://cdn-icons-png.flaticon.com/512/2975/2975180.png"
  };
  return icons[type] || "https://cdn-icons-png.flaticon.com/512/252/252025.png";
}

// Afficher un CR dans une modale
function showCR(crId) {
  const crData = {
    "reunion-securite": {
      title: "CR Réunion Sécurité - Nemours (25/11/2026)",
      content: `
        <p><strong>Contexte :</strong> Réunion de coordination avec la mairie et les forces de l'ordre pour préparer la fête du 10/12.</p>
        <p><strong>Points abordés :</strong></p>
        <ul>
          <li>Sécurité lors de l'événement (contrôle d'accès, secours).</li>
          <li>Budget alloué : 20 000 €.</li>
          <li>Coordination avec les pompiers.</li>
        </ul>
        <p><strong>Décisions :</strong></p>
        <ul>
          <li>Validation du budget.</li>
          <li>Recrutement de 5 agents de sécurité supplémentaires.</li>
        </ul>
        <p><strong>Actions :</strong></p>
        <table>
          <tr>
            <th>Action</th>
            <th>Responsable</th>
            <th>Échéance</th>
          </tr>
          <tr>
            <td>Contacter les pompiers</td>
            <td>Moi</td>
            <td>01/12/2026</td>
          </tr>
          <tr>
            <td>Valider le budget</td>
            <td>Sous-préfet</td>
            <td>05/12/2026</td>
          </tr>
        </table>
      `
    },
    "budget-2026": {
      title: "Note Budget 2026 - Nemours",
      content: `
        <p><strong>Contexte :</strong> Préparation du budget pour les projets 2026.</p>
        <p><strong>Points clés :</strong></p>
        <ul>
          <li>Rénovation des écoles : 500 000 €.</li>
          <li>Sécurité : 200 000 €.</li>
          <li>Événements culturels : 100 000 €.</li>
        </ul>
        <p><strong>Décisions :</strong> Validation en attente du préfet.</p>
      `
    }
  };

  document.getElementById('cr-title').textContent = crData[crId].title;
  document.getElementById('cr-content').innerHTML = crData[crId].content;
  document.getElementById('cr-modal').style.display = 'block';
}

// Fermer la modale des CR
function closeCR() {
  document.getElementById('cr-modal').style.display = 'none';
}

// Initialisation au chargement de la page
window.onload = function() {
  // Afficher le tableau de bord par défaut
  showSection('dashboard');
  // Initialiser la carte globale
  initGlobalMap();
  // Charger les notes
  loadNotes();
  // Gérer le retour en arrière/avant
  window.addEventListener('popstate', function() {
    const hash = window.location.hash.substring(1);
    if (hash) {
      showSection(hash);
    }
  });
};