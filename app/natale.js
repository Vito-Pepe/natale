"use strict";

// Decoriamo l'albero di Natale: un'attività di comunicazione con i simboli (CAA).
//
// Si compone una frase toccando i pittogrammi. Quando la frase ha un'azione (METTERE o
// TOGLIERE) e una cosa, la stanza cambia; un colore cambia il colore della cosa.
// La frase si scrive e si legge corretta: il verbo si coniuga con IO o TU, la cosa prende
// l'articolo e il colore si accorda con lei ("Io metto le luci verdi.").
// Dall'ingranaggio in alto si scelgono i simboli della partita (salvati nel browser).
// Tutto gira nel browser: niente dati sul Pi, niente cookie.

const PAROLE = [
  { id: "io", tipo: "soggetto", cat: "persone", parola: "io" },
  { id: "tu", tipo: "soggetto", cat: "persone", parola: "tu" },
  { id: "mettere", tipo: "verbo", cat: "azioni", forme: { nessuno: "mettere", io: "metto", tu: "metti" } },
  { id: "togliere", tipo: "verbo", cat: "azioni", forme: { nessuno: "togliere", io: "tolgo", tu: "togli" } },
  // Prima le cose che vanno sull'albero, poi quelle intorno
  { id: "albero", tipo: "cosa", cat: "cose", parola: "albero", articolo: "l'", accordo: "ms" },
  { id: "stella", tipo: "cosa", cat: "cose", parola: "stella", articolo: "la ", accordo: "fs" },
  { id: "palline", tipo: "cosa", cat: "cose", parola: "palline", articolo: "le ", accordo: "fp" },
  { id: "festoni", tipo: "cosa", cat: "cose", parola: "festoni", articolo: "i ", accordo: "mp" },
  { id: "luci", tipo: "cosa", cat: "cose", parola: "luci", articolo: "le ", accordo: "fp" },
  { id: "calza", tipo: "cosa", cat: "cose", parola: "calza", articolo: "la ", accordo: "fs" },
  { id: "regali", tipo: "cosa", cat: "cose", parola: "regali", articolo: "i ", accordo: "mp" },
  { id: "lettera", tipo: "cosa", cat: "cose", parola: "lettera", articolo: "la ", accordo: "fs" },
  { id: "elfi", tipo: "cosa", cat: "cose", parola: "elfi", articolo: "gli ", accordo: "mp" },
  { id: "slitta", tipo: "cosa", cat: "cose", parola: "slitta", articolo: "la ", accordo: "fs" },
  { id: "rosso", tipo: "colore", cat: "descrittori", forme: { ms: "rosso", fs: "rossa", mp: "rossi", fp: "rosse" } },
  { id: "verde", tipo: "colore", cat: "descrittori", forme: { ms: "verde", fs: "verde", mp: "verdi", fp: "verdi" } },
  { id: "giallo", tipo: "colore", cat: "descrittori", forme: { ms: "giallo", fs: "gialla", mp: "gialli", fp: "gialle" } },
  { id: "divertente", tipo: "divertente", cat: "descrittori", parola: "divertente" },
];

const PER_ID = Object.fromEntries(PAROLE.map((p) => [p.id, p]));

// Le decorazioni che stanno sull'albero: senza albero non ci sono
const SULL_ALBERO = ["stella", "festoni", "palline", "luci"];

// Colori della stanza. Alcune cose hanno toni propri: un albero verde più scuro delle luci
// verdi, luci più chiare perché sembrino accese.
const TINTE = { rosso: "#e53935", verde: "#2fb34a", giallo: "#fdd835" };
const TINTE_PROPRIE = {
  albero: { rosso: "#d84343", verde: "#2e8b47", giallo: "#e8c21a" },
  luci: { rosso: "#ff5252", verde: "#69f0ae", giallo: "#ffee58" },
  festoni: { giallo: "#f4c20d" },
  stella: { giallo: "#ffd21f" },
};

// ---- Impostazioni della partita ----
// Chi guida il gioco sceglie quali simboli compaiono nella griglia (IO e METTERE ci sono
// sempre, se no non si gioca). La scelta resta nel browser di questo dispositivo: si salvano
// i simboli spenti, così una parola aggiunta in futuro parte accesa.

const SEMPRE = ["io", "mettere"];
const CHIAVE_IMPOSTAZIONI = "natale-simboli-spenti";
const spenti = new Set(leggiSpenti());

function leggiSpenti() {
  try {
    const salvati = JSON.parse(localStorage.getItem(CHIAVE_IMPOSTAZIONI) || "[]");
    return Array.isArray(salvati) ? salvati.filter((id) => PER_ID[id] && !SEMPRE.includes(id)) : [];
  } catch {
    return [];
  }
}

function salvaSpenti() {
  try {
    localStorage.setItem(CHIAVE_IMPOSTAZIONI, JSON.stringify([...spenti]));
  } catch {
    // Navigazione privata o memoria del sito bloccata: la scelta vale finché la pagina è aperta
  }
}

function accendi(id, acceso) {
  if (SEMPRE.includes(id)) return;
  if (acceso) spenti.delete(id);
  else spenti.add(id);
}

// La frase che si sta componendo: un posto per ogni tipo di parola, così l'ordine è sempre
// quello giusto anche se i simboli si toccano in un altro ordine.
const frase = { soggetto: null, verbo: null, cosa: null, colore: null, divertente: false };
let ultimaToccata = null;

// La stanza: per ogni cosa, se c'è e di che colore (null = colore di partenza)
const scena = {};

function stanzaIniziale() {
  for (const p of PAROLE) {
    if (p.tipo === "cosa") scena[p.id] = { presente: p.id === "albero", colore: null };
  }
}

// ---- Grammatica ----

// La parola come va scritta adesso: verbo coniugato, colore accordato con la cosa scelta
function forma(id) {
  const p = PER_ID[id];
  if (p.tipo === "verbo") return p.forme[frase.soggetto || "nessuno"];
  if (p.tipo === "colore") return p.forme[frase.cosa ? PER_ID[frase.cosa].accordo : "ms"];
  return p.parola;
}

function conArticolo(id) {
  const p = PER_ID[id];
  return p.articolo + p.parola;
}

function maiuscola(testo) {
  return testo.charAt(0).toUpperCase() + testo.slice(1);
}

function testoFrase() {
  const pezzi = [];
  if (frase.soggetto) pezzi.push(forma(frase.soggetto));
  if (frase.verbo) pezzi.push(forma(frase.verbo));
  if (frase.cosa) pezzi.push(conArticolo(frase.cosa));
  if (frase.colore) pezzi.push(forma(frase.colore));
  let testo = pezzi.length ? maiuscola(pezzi.join(" ")) + "." : "";
  if (frase.divertente) testo += (testo ? " " : "") + "È divertente!";
  return testo;
}

function paroleDellaFrase() {
  const ids = [frase.soggetto, frase.verbo, frase.cosa, frase.colore];
  if (frase.divertente) ids.push("divertente");
  return ids.filter(Boolean);
}

// ---- Tocchi ----

function svuotaFrase() {
  frase.soggetto = null;
  frase.verbo = null;
  frase.cosa = null;
  frase.colore = null;
  frase.divertente = false;
}

function tocca(id) {
  const p = PER_ID[id];
  const completa = Boolean(frase.verbo && frase.cosa);

  if (p.tipo === "soggetto") {
    // Dopo una frase finita, IO o TU ne cominciano una nuova
    if (completa) svuotaFrase();
    frase.soggetto = id;
  } else if (p.tipo === "verbo") {
    // Dopo una frase finita, un verbo ne comincia una nuova con la stessa persona
    if (completa) {
      const soggetto = frase.soggetto;
      svuotaFrase();
      frase.soggetto = soggetto;
    }
    frase.verbo = id;
    if (frase.cosa) agisci();
  } else if (p.tipo === "cosa") {
    // Un'altra cosa prende il posto della prima: il colore era per quella
    if (frase.cosa && frase.cosa !== id) frase.colore = null;
    frase.cosa = id;
    if (frase.verbo) agisci();
  } else if (p.tipo === "colore") {
    frase.colore = id;
    colora();
  } else {
    frase.divertente = true;
    festa();
  }

  ultimaToccata = id;
  aggiorna();
  dici(forma(id));
}

function agisci() {
  const id = frase.cosa;
  const stato = scena[id];
  if (frase.verbo === "mettere") {
    // Le decorazioni dell'albero si appendono all'albero: se non c'è, torna
    if (SULL_ALBERO.includes(id)) scena.albero.presente = true;
    const cera = stato.presente;
    stato.presente = true;
    if (frase.colore) stato.colore = frase.colore;
    disegnaStanza();
    if (cera) sobbalza(id);
  } else {
    stato.presente = false;
    stato.colore = null;
    if (id === "albero") {
      for (const d of SULL_ALBERO) {
        scena[d].presente = false;
        scena[d].colore = null;
      }
    }
    disegnaStanza();
  }
}

function colora() {
  const id = frase.cosa;
  if (!id || frase.verbo === "togliere" || !scena[id].presente) return;
  scena[id].colore = frase.colore;
  disegnaStanza();
}

// ---- Disegno ----

const elGriglia = document.getElementById("griglia");
const elParole = document.getElementById("parole");
const elScritta = document.getElementById("scritta");
const elStanza = document.getElementById("stanza");
const celle = {};

function creaGriglia() {
  for (const p of PAROLE) {
    const cella = document.createElement("button");
    cella.type = "button";
    cella.className = "cella " + p.cat;
    const etichetta = document.createElement("span");
    etichetta.className = "etichetta";
    const img = document.createElement("img");
    img.src = "pittogrammi/" + p.id + ".png";
    img.alt = "";
    img.draggable = false;
    cella.append(etichetta, img);
    cella.addEventListener("click", () => tocca(p.id));
    elGriglia.append(cella);
    celle[p.id] = { cella, etichetta };
  }
}

function aggiorna() {
  const nellaFrase = paroleDellaFrase();

  for (const p of PAROLE) {
    const { cella, etichetta } = celle[p.id];
    etichetta.textContent = forma(p.id).toUpperCase();
    cella.classList.toggle("scelta", nellaFrase.includes(p.id));
    cella.hidden = spenti.has(p.id);
  }
  // Con più di 16 simboli, su schermi larghi, la griglia passa a 5 colonne
  elGriglia.classList.toggle("larga", PAROLE.length - spenti.size > 16);

  const tessere = nellaFrase.map((id) => {
    const p = PER_ID[id];
    const li = document.createElement("li");
    li.className = "tessera " + p.cat + (id === ultimaToccata ? " nuova" : "");
    const img = document.createElement("img");
    img.src = "pittogrammi/" + id + ".png";
    img.alt = "";
    const nome = document.createElement("span");
    nome.textContent = forma(id).toUpperCase();
    li.append(img, nome);
    return li;
  });
  elParole.replaceChildren(...tessere);
  elParole.scrollLeft = elParole.scrollWidth;

  elScritta.textContent = testoFrase();
}

function tinta(id, colore) {
  return (TINTE_PROPRIE[id] && TINTE_PROPRIE[id][colore]) || TINTE[colore];
}

function disegnaStanza() {
  for (const [id, stato] of Object.entries(scena)) {
    const gruppo = document.getElementById("s-" + id);
    if (!gruppo) continue;
    gruppo.classList.toggle("visibile", stato.presente);
    if (stato.colore) gruppo.style.setProperty("--c", tinta(id, stato.colore));
    else gruppo.style.removeProperty("--c");
  }
  elStanza.setAttribute("aria-label", descriviStanza());
}

function descriviStanza() {
  const cose = Object.entries(scena)
    .filter(([, stato]) => stato.presente)
    .map(([id, stato]) => {
      let testo = conArticolo(id);
      if (stato.colore) testo += " " + PER_ID[stato.colore].forme[PER_ID[id].accordo];
      return testo;
    });
  if (!cose.length) return "La stanza è vuota.";
  const elenco = cose.length > 1 ? cose.slice(0, -1).join(", ") + " e " + cose[cose.length - 1] : cose[0];
  return "Nella stanza: " + elenco + ".";
}

// Fa ripartire un'animazione CSS anche se la classe c'era già
function rianima(el, classe, durata) {
  el.classList.remove(classe);
  void el.getBoundingClientRect();
  el.classList.add(classe);
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.remove(classe), durata);
}

function sobbalza(id) {
  const gruppo = document.getElementById("s-" + id);
  if (gruppo) rianima(gruppo, "sobbalzo", 500);
}

function festa() {
  rianima(document.getElementById("s-festa"), "attiva", 2800);
}

// ---- Pannello delle impostazioni ----

const elPannello = document.getElementById("impostazioni");
const caselle = {};

// Il nome di base del simbolo, come nel dizionario: TOGLIERE, ROSSO
function nomeBase(p) {
  return (p.parola || p.forme.nessuno || p.forme.ms).toUpperCase();
}

function creaPannello() {
  for (const p of PAROLE) {
    if (SEMPRE.includes(p.id)) continue;
    const scelta = document.createElement("label");
    scelta.className = "scelta-simbolo " + p.cat;
    const casella = document.createElement("input");
    casella.type = "checkbox";
    casella.addEventListener("change", () => {
      accendi(p.id, casella.checked);
      dopoImpostazioni();
    });
    const riquadro = document.createElement("span");
    riquadro.className = "riquadro";
    const img = document.createElement("img");
    img.src = "pittogrammi/" + p.id + ".png";
    img.alt = "";
    const nome = document.createElement("span");
    nome.className = "nome";
    nome.textContent = nomeBase(p);
    riquadro.append(img, nome);
    scelta.append(casella, riquadro);
    document.getElementById(p.tipo === "cosa" ? "scelte-cose" : "scelte-altri").append(scelta);
    caselle[p.id] = casella;
  }
}

function aggiornaPannello() {
  for (const [id, casella] of Object.entries(caselle)) casella.checked = !spenti.has(id);
  const nessunaCosa = PAROLE.every((p) => p.tipo !== "cosa" || spenti.has(p.id));
  document.getElementById("avviso-cose").hidden = !nessunaCosa;
}

function dopoImpostazioni() {
  salvaSpenti();
  // Un simbolo spento esce anche dalla frase
  for (const posto of ["soggetto", "verbo", "cosa", "colore"]) {
    if (frase[posto] && spenti.has(frase[posto])) frase[posto] = null;
  }
  if (spenti.has("divertente")) frase.divertente = false;
  ultimaToccata = null;
  aggiorna();
  aggiornaPannello();
}

function tuttoIlGruppo(cose, acceso) {
  for (const p of PAROLE) {
    if ((p.tipo === "cosa") === cose) accendi(p.id, acceso);
  }
  dopoImpostazioni();
}

function apriPannello() {
  aggiornaPannello();
  if (typeof elPannello.showModal === "function") elPannello.showModal();
  else elPannello.setAttribute("open", "");
}

function chiudiPannello() {
  if (typeof elPannello.close === "function") elPannello.close();
  else elPannello.removeAttribute("open");
}

document.getElementById("apri-impostazioni").addEventListener("click", apriPannello);
document.getElementById("chiudi-impostazioni").addEventListener("click", chiudiPannello);
document.getElementById("cose-tutte").addEventListener("click", () => tuttoIlGruppo(true, true));
document.getElementById("cose-nessuna").addEventListener("click", () => tuttoIlGruppo(true, false));
document.getElementById("altri-tutti").addEventListener("click", () => tuttoIlGruppo(false, true));
document.getElementById("altri-nessuno").addEventListener("click", () => tuttoIlGruppo(false, false));
// Un tocco fuori dal pannello (sullo sfondo scuro) lo chiude
elPannello.addEventListener("click", (evento) => {
  if (evento.target === elPannello) chiudiPannello();
});

// ---- Voce ----
// La sintesi vocale del dispositivo (iPad e iPhone hanno voci italiane anche senza rete)

const puoParlare = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

function voceItaliana() {
  const voci = speechSynthesis.getVoices().filter((v) => /^it([-_]|$)/i.test(v.lang));
  return (
    voci.find((v) => v.localService && /^it[-_]IT/i.test(v.lang)) ||
    voci.find((v) => v.localService) ||
    voci[0] ||
    null
  );
}

function dici(testo) {
  if (!testo || !puoParlare) return;
  const enunciato = new SpeechSynthesisUtterance(testo);
  enunciato.lang = "it-IT";
  const voce = voceItaliana();
  if (voce) enunciato.voice = voce;
  enunciato.rate = 0.9;
  // Interrompe solo se sta già parlando: su Safari cancel() seguito subito da speak() a
  // volte fa perdere la frase nuova
  if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();
  speechSynthesis.speak(enunciato);
}

if (puoParlare) {
  // Alcuni browser caricano l'elenco delle voci dopo
  speechSynthesis.getVoices();
  speechSynthesis.addEventListener?.("voiceschanged", () => speechSynthesis.getVoices());
}

// ---- Avvio ----

document.getElementById("parla").addEventListener("click", () => {
  const testo = testoFrase();
  if (!testo) return;
  rianima(elScritta, "letta", 1000);
  dici(testo);
});

document.getElementById("cancella").addEventListener("click", () => {
  svuotaFrase();
  ultimaToccata = null;
  aggiorna();
});

document.getElementById("ricomincia").addEventListener("click", () => {
  svuotaFrase();
  ultimaToccata = null;
  stanzaIniziale();
  aggiorna();
  disegnaStanza();
});

stanzaIniziale();
creaGriglia();
creaPannello();
aggiorna();
disegnaStanza();

// Funziona anche senza rete: il service worker tiene una copia di pagina, stile e pittogrammi
// (solo in https, cioè da https://natale.<tailnet>.ts.net)
if ("serviceWorker" in navigator && window.isSecureContext) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}
