# Istruzioni per Claude (natale)

## Lingua

Rispondi sempre in italiano, anche nei commit, nelle PR e nei commenti al codice.

## Raspberry Pi: infrastruttura condivisa

Questa app gira su un Raspberry Pi 5 insieme ad altre app (Docker + Tailscale). L'elenco di tutto ciò che è già occupato sul Pi (porte, cartelle, progetti compose, container, reti e bridge, firewall, volumi, dispositivi e percorsi Tailscale, cron, nomi dei cookie) è nel file **`INFRASTRUTTURA-PI.md` della repo `Vito-Pepe/sillabe`**:
https://raw.githubusercontent.com/Vito-Pepe/sillabe/main/INFRASTRUTTURA-PI.md

- **Leggilo prima** di scegliere o cambiare porte, nomi, reti, volumi, `tailscale serve`/funnel, cron o firewall, e prima di dare comandi da eseguire sul Pi. Non dare per libero niente di ciò che elenca; nel dubbio fai lanciare all'utente i comandi della sua sezione 9 e lavora sul loro output.
- Se non riesci a scaricarlo, aggiungi la repo `Vito-Pepe/sillabe` alla sessione e leggilo da lì.
- **Tienilo aggiornato**: se il tuo lavoro aggiunge, cambia o toglie qualcosa di infrastrutturale sul Pi, aggiorna `INFRASTRUTTURA-PI.md` nella repo `Vito-Pepe/sillabe` (aggiungila alla sessione con accesso in scrittura) con una PR, e dai all'utente il link diretto. Fallo nello stesso lavoro, non "dopo".
- Mai `tailscale serve` sull'host del Pi per una nuova app: gli indirizzi HTTPS si aggiungono nella repo `Vito-Pepe/ingressi-https`.

## Come lavorare con l'utente

- Il Pi segue `main`. Lavora su un branch e apri una PR verso `main`; l'utente la unisce su GitHub con **"Create a merge commit"** e non cancella il branch. Dai sempre il **link diretto** della PR e, prima di chiedere di unirla, verifica che sia ancora aperta.
- Claude non può fare SSH sul Pi: prepara i comandi a blocchi, da incollare uno alla volta, con l'output atteso. Segreti solo nel `.env` sul Pi, mai su git.
- Claude non può creare repo su GitHub (403): se serve una repo nuova, chiedi all'utente di crearla (Public, con "Add a README file").
- Una repo nuova che girerà sul Pi deve avere anche lei un `CLAUDE.md` con queste istruzioni (copialo da una delle repo esistenti).

## Cos'è

«Decoriamo l'albero di Natale»: attività di CAA (comunicazione con i simboli) con i pittogrammi ARASAAC. Si compone una frase toccando i simboli (IO/TU, METTERE/TOGLIERE, una delle 10 cose, un colore, DIVERTENTE) e la stanza disegnata cambia. Dall'ingranaggio in alto si scelgono i simboli della partita. Dettagli nel `README.md`.

- **Solo tailnet**: porta `127.0.0.1:8097` sul Pi, niente LAN; indirizzo `https://natale.<tailnet>.ts.net` dal dispositivo `natale` di `ingressi-https`.
- Pagina statica (`app/`) servita da nginx in un container in **sola lettura, senza root** (utente `nginx`, porta interna 8080, scrive solo in `/tmp`). Niente dati sul Pi, niente cookie.
- **Funziona senza rete** con un service worker (`app/sw.js`): salva tutti i file all'installazione e poi prova prima la rete. **Se aggiungi, togli o rinomini un file di `app/`, aggiorna l'elenco `FILE` (o `PITTOGRAMMI`) in `sw.js`**, altrimenti offline manca. Il service worker funziona solo in https (o su `localhost`).
- **Simboli della partita**: il pannello delle impostazioni (`<dialog>`) spegne e accende i simboli della griglia; IO e METTERE ci sono sempre. Si salvano i simboli **spenti** nel `localStorage` del dispositivo (chiave `natale-simboli-spenti`), così una parola nuova parte accesa. Con più di 16 simboli accesi la griglia passa a 5 colonne (non sotto i 600 px).
- **Frase corretta**: verbi coniugati con IO/TU, articoli e colori accordati con la cosa (dati in testa a `app/natale.js`). Una parola nuova va descritta lì con le sue forme.
- **CSP rigida** (in `nginx.conf`): niente script o stili in linea, niente risorse esterne. Il DOM si fa con `createElement`/`textContent`; i colori della scena passano dalle variabili CSS `--c` (colore scelto) e `--d` (colore di partenza).
- File statici con nomi propri (`natale.css`, `natale.js`): altre app sul Pi tengono in cache `style.css` e `app.js`.
- **Pittogrammi ARASAAC** in `app/pittogrammi/` (scaricati una volta da `static.arasaac.org`, 300 px): licenza CC BY-NC-SA, uso non commerciale, il credito in fondo alla pagina va lasciato. `stella.png` è il 4644 (solo contorno) riempito di giallo con ImageMagick: ARASAAC non ha una stella piena.
- Una cosa nuova vuole: la voce in `PAROLE` (`natale.js`), il disegno nella stanza (`<g id="s-<id>" class="oggetto">` in `index.html`, parti colorabili con la classe `tinta`), il pittogramma e la riga in `sw.js`; se sta sull'albero, anche in `SULL_ALBERO`.
- La pagina deve funzionare a 375 px (telefono), su iPad (verticale e orizzontale) e su PC.

## Prove

- `docker compose up -d --build` e poi `http://127.0.0.1:8097` (il service worker funziona anche lì, perché è `127.0.0.1`).
- Nel browser: IO → METTERE → LUCI → VERDE deve scrivere «Io metto le luci verdi.» e accendere luci verdi sull'albero; con la rete staccata la pagina deve ricaricarsi con tutti i pittogrammi.
