// Carica i progressi salvati (o crea un array vuoto se è la prima volta)
let materie = JSON.parse(localStorage.getItem('materie-salvate')) || [];

// Funzione per salvare i progressi nel telefono
function salvaProgressi() {
  localStorage.setItem('materie-salvate', JSON.stringify(materie));
  aggiornaInterfaccia();
}

function mostraFormMateria() { document.getElementById('form-materia').classList.remove('nascosto'); }

function chiudiForm() { document.getElementById('form-materia').classList.add('nascosto'); }

function salvaMateria() {
  let nome = document.getElementById('input-nome').value;
  let cfu = parseInt(document.getElementById('input-cfu').value);
  
  if (nome && cfu >= 1 && cfu <= 18) {
    // Crea l'oggetto materia con stato "in attesa"
    materie.push({ id: Date.now(), nome: nome, cfu: cfu, stato: 'attesa', voto: null, soldi: null });
    document.getElementById('input-nome').value = '';
    document.getElementById('input-cfu').value = '';
    chiudiForm();
    salvaProgressi();
  } else {
    alert("Inserisci un nome valido e CFU tra 1 e 18");
  }
}

function segnaPromosso(id) {
  let voto = parseInt(prompt("Inserisci il voto di ammissione (da 18 a 31):"));
  if (voto >= 18 && voto <= 31) {
    let materia = materie.find(m => m.id === id);
    materia.voto = voto;
    materia.stato = 'promosso';
    
    // Formula per il guadagno
    let premio = 1 + 49.5 * (((materia.cfu - 1) / 17) + ((voto - 18) / 13));
    materia.soldi = parseFloat(premio.toFixed(2));
    
    salvaProgressi();
  } else {
    alert("Voto non valido.");
  }
}

function segnaBocciato(id) {
  let materia = materie.find(m => m.id === id);
  materia.stato = 'bocciato';
  materia.voto = null;
  
  // Formula per la perdita
  let perdita = -50 + ((40 / 17) * (materia.cfu - 1));
  materia.soldi = parseFloat(perdita.toFixed(2));
  
  salvaProgressi();
}

// --- NUOVA FUNZIONE: Elimina Materia ---
function eliminaMateria(id) {
  // Chiede una conferma prima di cancellare
  if (confirm("Sei sicuro di voler eliminare questo esame?")) {
    materie = materie.filter(m => m.id !== id);
    salvaProgressi();
  }
}
// ---------------------------------------

// Genera le card sulla Home Page
function aggiornaInterfaccia() {
  let contenitore = document.getElementById('lista-materie');
  contenitore.innerHTML = ''; // Pulisce lo schermo prima di ridisegnare
  
  materie.forEach(materia => {
    let card = document.createElement('div');
    card.className = 'card ' + (materia.stato !== 'attesa' ? materia.stato : '');
    
    // --- MODIFICATO: Inserito titolo e tasto elimina in un contenitore ---
    let contenutoHtml = `
            <div class="intestazione-card">
                <h3>${materia.nome} (${materia.cfu} CFU)</h3>
                <button class="btn-elimina" onclick="eliminaMateria(${materia.id})">✖</button>
            </div>
        `;
    
    if (materia.stato === 'attesa') {
      contenutoHtml += `
                <div class="bottoni-card">
                    <button class="btn-promosso" onclick="segnaPromosso(${materia.id})">Promosso</button>
                    <button class="btn-bocciato" onclick="segnaBocciato(${materia.id})">Bocciato</button>
                </div>
            `;
    } else if (materia.stato === 'promosso') {
      contenutoHtml += `<p>Voto: <strong>${materia.voto}</strong></p>
                              <p>Guadagno: <strong style="color: green;">+${materia.soldi} €</strong></p>`;
    } else if (materia.stato === 'bocciato') {
      contenutoHtml += `<p>Perdita: <strong style="color: red;">${materia.soldi} €</strong></p>`;
    }
    
    card.innerHTML = contenutoHtml;
    contenitore.appendChild(card);
  });
}

// Registrazione del Service Worker per renderla un'app installabile (PWA)
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js');
}

// Disegna l'interfaccia all'avvio
aggiornaInterfaccia();