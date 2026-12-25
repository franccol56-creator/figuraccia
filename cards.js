// Carte originali di Figuraccia. Nelle domande "___" è lo spazio da riempire (1 o 2 per carta).
// Le risposte sono gruppi nominali in minuscolo: evita spazi dopo "di", "a", "da", "in", "su",
// perché con l'articolo suonerebbero male ("di il...").
const lines = s => s.trim().split('\n').map(x => x.trim()).filter(Boolean);

exports.questions = lines(`
Il medico è stato chiaro: devo smettere con ___.
Al mio funerale voglio solo una cosa: ___.
Il segreto di un matrimonio felice? ___.
Mia nonna ha superato la guerra, ma non supererà ___.
Cosa ho trovato nel cassetto dei miei genitori? ___.
Sul mio profilo di incontri ho scritto: «Cerco ___».
Il prete ha interrotto la predica per ___.
Il mio terapeuta si è messo a piangere quando ho nominato ___.
La riunione poteva essere un'email. Invece è stata ___.
Cosa mi tiene sveglio alle tre di notte? ___.
Il nuovo reality di prima serata: dieci sconosciuti, una villa e ___.
Niente rovina un pranzo di Natale come ___.
Il testamento dello zio parla chiaro: a me resta ___.
Ho mollato il lavoro per dedicarmi a tempo pieno a una passione: ___.
Il primo appuntamento andava benissimo, poi è spuntato fuori un dettaglio: ___.
La polizia ha fatto irruzione e ha trovato soltanto ___.
Il mio animale guida è ___.
Cosa si nasconde davvero sotto il letto? ___.
Il bonus del governo che nessuno aveva chiesto: ___.
La maestra ha convocato i miei genitori per ___.
Il piatto forte dello chef stellato: ___ con riduzione di aceto balsamico.
Per il mio compleanno niente regali. Mi basta ___.
L'ultima frase del mio diario segreto: «E poi, finalmente, ___».
Il gruppo WhatsApp della famiglia è esploso per ___.
La crociera era tutto incluso, compreso ___.
Che cos'è quell'odore? ___.
Gli alieni sono atterrati, hanno visto ___ e sono ripartiti.
Il curriculum diceva «ottime capacità relazionali». Intendeva ___.
Il nuovo tatuaggio di mamma raffigura ___.
La mia ex mi ha lasciato per ___.
In paese si mormora ancora per ___.
Il wedding planner sconsiglia vivamente ___.
Durante il lockdown ho scoperto il piacere più proibito: ___.
Il sesto senso di mia suocera serve a una cosa sola: individuare ___.
Il nuovo profumo per uomo sa di maschio, di mare e di una nota finale: ___.
L'assicurazione non copre ___.
Il motivo per cui siamo stati banditi da quell'agriturismo: ___.
La mia parola di sicurezza è «___».
Il mio talento nascosto? ___, ma solo dopo il terzo spritz.
Prima di andare a letto, una sola regola: mai senza ___.
Ho barattato ___ con ___ e lo rifarei.
Una coppia perfetta: ___ e ___.
Pensavo fosse amore, invece era ___. Pazienza, ho ancora ___.
Il corso prematrimoniale prevede due moduli: ___ e ___.
La ricetta di famiglia: si prende ___, si aggiunge ___ e si nega tutto.
Prima ___. Poi ___. E così ho perso la patente.
`);

exports.answers = lines(`
un perizoma dimenticato in sagrestia
lo zio che dopo due bicchieri si toglie la camicia
una colonscopia in diretta streaming
il senso di colpa in formato famiglia
un vibratore con la garanzia scaduta
la suocera in accappatoio aperto
un peto silenzioso in ascensore
un massaggio finito in tribunale
il nudo integrale di un geometra
una dentiera nel bicchiere sbagliato
un'orgia organizzata con un foglio di calcolo
la cronologia del browser di papà
un preservativo usato come segnalibro
una crisi isterica al banco dei salumi
il cadavere di un nano da giardino
un messaggio vocale di undici minuti
la foto sbagliata mandata al gruppo sbagliato
un clistere al sapore di menta
tre cugini e una sola vasca idromassaggio
un amante nascosto nella cassapanca
una vasectomia fai da te
il catetere della domenica
l'alito di chi ti parla da troppo vicino
una lacrima versata nel sugo
un ex che scrive «ehi» alle due di notte
la depilazione inguinale fatta da un amico
un funerale con open bar
le ceneri del nonno scambiate per caffè solubile
una videochiamata con la telecamera accesa per sbaglio
il pigiama delle grandi occasioni
una rissa tra catechisti
la prostata del capo
un sogno erotico con l'amministratore di condominio
il fondo della vasca di un hotel a una stella
una lap dance del commercialista
sette gatti e nessun rimpianto
un attacco di diarrea in funivia
la dignità, usata poche volte
un figlio segreto a Rovigo
una torta con dentro qualcuno che non respira più
il lato oscuro della parrocchia
un crampo nel momento meno opportuno
le mutande della fortuna, mai lavate
una seduta spiritica per ritrovare il telecomando
un tappo di cerume a forma di cuore
la pensione, vista col binocolo
un brufolo con una sua personalità
il risveglio accanto a un manichino
una lettera anonima scritta malissimo
un tatuaggio con un errore di ortografia
la masturbazione, ma con disciplina
un cinghiale nel bagno degli ospiti
l'ansia, servita tiepida
una confessione fatta al citofono
il testicolo che ha sempre ragione
una sculacciata a norma di legge
un matrimonio durato meno della pasta
quattro pensionati nudi e un pallone
una bara con il portabicchieri
la vicina che geme a ritmo di liscio
un porno girato interamente in dialetto
un infarto simulato per non pagare il conto
la sauna con i colleghi della contabilità
un kit per occultare cadaveri, usato una volta
una supposta delle dimensioni sbagliate
i capezzoli irrigiditi dal banco frigo
un mutuo a tasso variabile e lacrime fisse
il cugino che ora fa il guru
una pomata da applicare in due
il silenzio dopo una battuta pessima
un bidet fatto con troppa convinzione
la nonna che scopre le app di incontri
una flebo di amaro alle erbe
una cicatrice con una storia noiosa
il ginocchio sexy di un notaio
un rito satanico con parcheggio gratuito
una bambola gonfiabile con problemi di autostima
l'ultimo tampone del pacco
un capello lungo nella minestra e uno corto nel dolce
il torcicollo da autoerotismo
una multa presa durante un addio al celibato
una gara di rutti vinta con onore
il pannolone d'emergenza
una setta che si riunisce dal parrucchiere
un piccione che sa troppo
la virilità, in comodato d'uso
un orgasmo finto ma recitato benissimo
la salma dello zio sul sedile del passeggero
un costume da coniglio con l'apertura sul retro
una settimana bianca finita in rosso
il gemello cattivo del sindaco
un'erezione durante l'inno nazionale
la crisi di mezza età in monopattino
una psicologa che russa
un pesce rosso testimone di tutto
il tupperware mai restituito
una doccia fredda con un estraneo caldo
un esorcismo in saldo
i piedi di un perfetto sconosciuto
una frusta comprata in ferramenta
l'eredità spesa in gratta e vinci
una riunione di condominio senza vestiti
un verme solitario in cerca di compagnia
il tradimento, ma con i punti fedeltà
una placenta in salsa verde
un selfie in camera mortuaria
la voglia di sparire in Molise
un parto in autogrill
una dieta a base di rimorsi
il collega che applaude all'atterraggio
una manetta senza la chiave
la nonna sotto l'effetto dei brownie sbagliati
una pinzetta e tanta determinazione
un peluche che ha visto troppo
il bagno chimico al terzo giorno di festival
un sexy shop con la tessera sanitaria
una lite furiosa per un parcheggio e poi il bacio
un rene, trattabile
l'inferno, ma con l'aria condizionata
la foto del passaporto come arma di seduzione
una gravidanza isterica di gruppo
il becchino che ti prende le misure a occhio
un reggiseno appeso al crocifisso
una pernacchia al momento del sì
la chiappa sinistra di un campione di bocce
un threesome con il navigatore satellitare
una vendetta fredda, tipo insalata di riso
l'autopsia di un tacchino
un pigro tentativo di seduzione in calzini
una candela usata in modo creativo
il necrologio scritto da un rivale
una punizione divina, con ricevuta fiscale
un clown in lutto
il grasso colato della grigliata di Ferragosto
una sbronza triste di grappa e tisana
un anziano dal passato torbido e dalle anche nuove
il corso di pole dance per casalinghi
uno stalker molto educato
una relazione a distanza con il frigorifero
un'allergia al lattice scoperta tardi
il commissario che piange in macchina
un cactus e un pessimo equilibrio
una messa in latino con l'afterparty
la perdita della verginità al Risiko
un urologo con le mani fredde
una rapina finita in abbraccio
il segreto professionale di un idraulico
un gemito che somiglia a uno starnuto
la lista degli ex, in ordine di delusione
una fossa scavata con largo anticipo
un cerotto trovato nella pizza
lo strip poker con i suoceri
una lingerie di lana cotta
un prete con sei telefoni
l'amore ai tempi delle emorroidi
una zia che legge il futuro nelle ascelle
una puntura nel posto che non si nomina
un bacio alla francese con il cane
la prova costume, rinviata a giudizio
un uomo adulto che si fa chiamare «Cucciolo»
una balera piena di vedove assetate
il rantolo finale della lavatrice
una bugia detta sotto anestesia
un cambio di sesso della tartaruga di casa
il panico, in tre comode rate
un calzino rigido di origine sospetta
una serenata sotto la finestra sbagliata
un pranzo di lavoro senza pantaloni
la vendetta del bidello
un pugno di Viagra nel risotto
`);
