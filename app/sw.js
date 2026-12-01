"use strict";

// Service worker: fa funzionare l'albero anche senza rete (iPad o telefono fuori casa, o con
// Tailscale spento). All'installazione salva tutti i file dell'app; poi ogni richiesta prova
// prima la rete (così si vedono subito gli aggiornamenti) e, se la rete non c'è o non risponde
// entro qualche secondo, usa la copia salvata.
//
// Se aggiungi, togli o rinomini un file dell'app, aggiorna l'elenco FILE qui sotto: il browser
// vede che sw.js è cambiato e rifà la copia.

const CACHE = "natale-v2";

const PITTOGRAMMI = [
  "io", "tu", "mettere", "togliere",
  "albero", "stella", "palline", "festoni", "luci", "calza", "regali", "lettera", "elfi", "slitta",
  "rosso", "verde", "giallo", "divertente",
];

const FILE = [
  "./",
  "natale.css",
  "natale.js",
  "natale.webmanifest",
  "icone/icona-192.png",
  "icone/icona-512.png",
  "icone/apple-touch-icon.png",
  ...PITTOGRAMMI.map((p) => "pittogrammi/" + p + ".png"),
];

const ATTESA_RETE = 3500;

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILE.map((f) => new Request(f, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((nomi) => Promise.all(nomi.filter((n) => n.startsWith("natale-") && n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (evento) => {
  const richiesta = evento.request;
  if (richiesta.method !== "GET") return;
  const url = new URL(richiesta.url);
  if (url.origin !== self.location.origin) return;
  evento.respondWith(primaLaRete(richiesta, url));
});

async function primaLaRete(richiesta, url) {
  const cache = await caches.open(CACHE);
  // La pagina si salva sempre come "./", qualunque indirizzo abbia usato il browser
  const chiave = richiesta.mode === "navigate" ? new URL("./", self.registration.scope).href : url.href;
  try {
    const risposta = await entroIlTempo(fetch(richiesta, { cache: "no-cache" }), ATTESA_RETE);
    if (risposta.ok && risposta.type === "basic") await cache.put(chiave, risposta.clone());
    return risposta;
  } catch {
    const copia = await cache.match(chiave, { ignoreSearch: true });
    return copia || Response.error();
  }
}

function entroIlTempo(promessa, ms) {
  return new Promise((risolvi, rifiuta) => {
    const timer = setTimeout(() => rifiuta(new Error("rete lenta")), ms);
    promessa.then(
      (valore) => {
        clearTimeout(timer);
        risolvi(valore);
      },
      (errore) => {
        clearTimeout(timer);
        rifiuta(errore);
      }
    );
  });
}
