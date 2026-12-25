# Figuraccia

Party game multiplayer da telefono, in italiano, per 3–10 giocatori. Umorismo per adulti.
Nome, grafica e carte sono originali.

## Versione HTML, senza server

`index.html` è il gioco intero in un file. Va messo online su un hosting statico in https
(per esempio Netlify Drop o GitHub Pages) e aperto da tutti allo stesso indirizzo.
La partita vive nel telefono di chi crea la stanza, che deve tenere la pagina aperta; se la ricarica, la partita riprende.
I messaggi passano da tre broker MQTT pubblici e gratuiti (Eclipse, HiveMQ, EMQX), cifrati con una chiave ricavata dal
codice stanza: va bene per un gioco, non per dati riservati. In parallelo si tenta il
collegamento diretto WebRTC tramite PeerJS. Basta che una di queste vie funzioni.
Dopo una modifica a carte, regole o grafica: `node html/build.js`.

## Versione con server

Serve solo Node.js 18 o successivo, nessuna dipendenza da installare.

    node server.js

Il terminale mostra l'indirizzo da aprire dai telefoni collegati alla stessa rete Wi-Fi.
Per giocare a distanza, pubblica la cartella su un hosting Node con comando di avvio `npm start`
(la porta si legge da `PORT`). Usa **una sola istanza**: le partite vivono in memoria e un riavvio le chiude.

## Come si gioca

1. Uno crea la stanza e manda il link o il codice di 4 lettere.
2. Ogni turno un giocatore è il giudice; gli altri completano la frase con le proprie carte.
3. Il giudice scopre le risposte anonime e sceglie la migliore: un punto a chi l'ha giocata.
4. Vince chi arriva per primo ai punti stabiliti.

In lobby ognuno può aggiungere fino a 8 carte sul proprio gruppo. Con 1 punto si cambia tutta la mano.
Chi perde la connessione rientra riaprendo il link; dopo 30 secondi il gioco va avanti senza aspettarlo.
L'host può saltare un turno bloccato.

## Modifiche

Le carte sono in `cards.js`, una per riga. Test: `npm test`.

## Pubblicare la versione con server

`render.yaml` è pronto per Render: https://render.com/deploy?repo=https://github.com/franccol56-creator/figuraccia
