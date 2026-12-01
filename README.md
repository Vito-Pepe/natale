# Decoriamo l'albero di Natale

Attività di CAA (comunicazione aumentativa alternativa) con i pittogrammi ARASAAC: si compone una frase toccando i simboli e la stanza disegnata cambia.

Indirizzo: **`https://natale.<tailnet>.ts.net`**, solo dai dispositivi della tailnet (riquadro «Albero di Natale» nella homepage in https).

## Come si usa

- In alto la **striscia della frase**: i simboli toccati si mettono in fila nell'ordine giusto, e sotto c'è la frase scritta. **PARLA** la legge con la voce del dispositivo; **CANCELLA** svuota la frase (le decorazioni restano).
- Al centro la **stanza** con l'albero; sotto (o a fianco, su iPad in orizzontale e su PC) la **griglia** di 18 simboli, colorati per categoria:
  - giallo, le persone: IO, TU
  - verde, le azioni: METTERE, TOGLIERE
  - arancione, le cose: ALBERO, STELLA (in cima all'albero), PALLINE, FESTONI, LUCI, CALZA, REGALI, LETTERA (per Babbo Natale, ai piedi dell'albero), ELFI, SLITTA
  - azzurro, i descrittori: ROSSO, VERDE, GIALLO, DIVERTENTE
- **Azione + cosa** cambia la stanza: «Io metto le luci» accende le luci sull'albero, «Tu togli i regali» li toglie. Poi **un colore** cambia il colore della cosa: «Io metto le luci verdi».
- **La frase è sempre corretta**: con IO i verbi diventano METTO e TOLGO, con TU METTI e TOGLI (anche le etichette della griglia); la cosa prende l'articolo e il colore si accorda (ROSSO → ROSSA, ROSSI, ROSSE). Ogni simbolo toccato si sente da solo; PARLA legge tutta la frase.
- Dopo una frase finita, IO o TU ne cominciano una nuova; un verbo ne comincia una nuova con la stessa persona; un'altra cosa prende il posto della prima («Io metto le palline», poi ELFI → «Io metto gli elfi»).
- Togliere l'albero toglie anche stella, luci, palline e festoni; rimettere una di queste rimette anche l'albero.
- **DIVERTENTE** aggiunge «È divertente!» e fa brillare delle stelline.
- «Ricomincia con l'albero spoglio», in fondo, toglie tutte le decorazioni.

## Simboli della partita (impostazioni)

Con l'**ingranaggio** in alto a destra si sceglie quali simboli compaiono nella griglia in questa partita: per esempio solo STELLA, PALLINE e FESTONI, oppure senza TU e senza i colori. Si tocca un simbolo per spegnerlo o riaccenderlo (quelli spenti diventano grigi e tratteggiati); «Tutte»/«Nessuna» e «Tutti»/«Nessuno» per fare prima. IO e METTERE ci sono sempre. Un simbolo spento esce anche dalla frase in corso; la stanza resta com'è.

La scelta resta salvata nel browser di quel dispositivo (anche chiudendo l'app), finché non la si cambia. Con più di 16 simboli accesi, sugli schermi larghi la griglia passa a 5 colonne.

## Senza rete, come app

Su iPad e iPhone: Safari → Condividi → **Aggiungi alla schermata Home**. Si apre a tutto schermo e funziona anche **senza rete** (o con Tailscale spento): un service worker (`app/sw.js`) salva pagina, stile, script, icone e pittogrammi alla prima apertura, e poi prova sempre prima la rete per prendere gli aggiornamenti. Su Android e su PC (Chrome, Edge) si installa dal menu del browser.

La voce è la sintesi vocale del dispositivo: su iPad e iPhone le voci italiane funzionano anche offline; su Android dipende dalla voce installata.

## Sul Raspberry Pi

Pagina statica servita da nginx (`nginx:alpine`, multi-arch), in un container **in sola lettura e senza root**, porta **`127.0.0.1:8097`** (niente LAN). Niente dati sul Pi, niente cookie. Il dispositivo Tailscale `natale` è nella repo `ingressi-https`, il controllo che la tiene accesa nella repo `guardiano` (`app.conf`).

Prima installazione:

```bash
cd ~
git clone https://github.com/Vito-Pepe/natale.git
cd natale
docker compose up -d --build
docker compose ps
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8097/
```

Aggiornamento automatico ogni 5 minuti (senza sudo):

```bash
(crontab -l 2>/dev/null; echo "*/5 * * * * cd $HOME/natale && ./update.sh >> $HOME/natale/update.log 2>&1") | crontab -
```

## File

- `app/index.html`: pagina e disegno della stanza (SVG).
- `app/natale.js`: simboli, grammatica (coniugazioni, articoli, accordi), scena e voce.
- `app/natale.css`: stile e colori della stanza.
- `app/sw.js`: funzionamento senza rete. **Se aggiungi o rinomini un file di `app/`, aggiornane l'elenco qui.**
- `app/pittogrammi/`: i 18 pittogrammi ARASAAC (300 px).
- `app/icone/`, `app/natale.webmanifest`: icona e dati per la schermata Home.

## Crediti

Pittogrammi: Sergio Palao. Origine: ARASAAC (https://arasaac.org). Licenza: CC (BY-NC-SA). Proprietà: Governo di Aragona (Spagna). Uso non commerciale. La STELLA è il pittogramma 4644 («stella», solo contorno) riempito di giallo; la LETTERA è il 36356 («lettera a Babbo Natale»).

Il disegno della stanza è fatto apposta per questa app.
