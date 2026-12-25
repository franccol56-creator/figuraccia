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
Porca puttana, chi ha lasciato ___ nel lavandino?
Scopare è bello, ma hai mai provato ___?
Mi sono cagato addosso per ___.
Il cazzo non mi tira più, a meno che non ci sia ___.
Il nuovo gusto di gelato che nessuno voleva: ___.
Ho leccato ___ e adesso vedo i suoni.
Il mercoledì gli gnomi adorano ___.
Il giudice mi ha dato sei anni per ___. Ne valeva la pena.
L'arma del delitto? ___.
Non sono un assassino, ma ___ mi ha provocato.
Il killer lasciava sempre la stessa firma: ___.
Alla veglia funebre ho esordito con ___.
Il discorso del testimone è degenerato con ___.
Lo zio razzista ha rovinato il cenone con ___.
«Io non sono razzista, ma ___», disse il più razzista della tavolata.
Il convegno sulle donne, con soli relatori maschi, si è aperto con ___.
Il vero maschio alfa non piange mai, tranne per ___.
Il manuale del perfetto maschilista, capitolo uno: ___.
Cosa terrorizza davvero un razzista? ___.
Il bambino ha chiesto come nascono i bambini. Gli ho mostrato ___.
L'ostetrica ha guardato tra le gambe e ha urlato: «È ___!»
Dio creò il mondo in sei giorni. Il settimo creò ___ e si vergognò.
Metti ___ nel culo e ___ in testa: ecco la moda di quest'anno.
Ho ucciso per ___. Ho pianto per ___.
Il porno che manca al mondo: ___ incontra ___.
Il virologo avverte: ___ si trasmette con ___.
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
una scoreggia con il ripieno
un cazzo disegnato sul gesso della nonna
due coglioni e un solo neurone
una sega fatta con il guanto da forno
una merda a forma di Sardegna
il buco del culo di un astronauta
una scopata interrotta dal corriere
un pompino con l'apparecchio ai denti
le tette disegnate sul verbale di condominio
una figa di legno, montata male
un dito nel culo e uno nella presa
la diarrea dello sposo
una sborrata sul divano della suocera
il cesso dell'autogrill dopo la gita dei pensionati
un clitoride introvabile, anche con la mappa
una vescica piena e nessuna speranza
le emorroidi in alta definizione
un cazzo moscio in un momento solenne
una minchiata detta con sicurezza
il culo sudato sulla sedia di plastica
un cavallo laureato in odontoiatria
sette litri di brodo in una borsetta
un piccione vestito da notaio
il martedì, ma più umido
una lasagna che chiede asilo politico
un cugino fatto interamente di ricotta
la luna, però in affitto
un'anguilla con la partita IVA
il concetto di gomito
quaranta tartarughe in una Panda
un termosifone innamorato
il fantasma di uno yogurt
una scala che scende soltanto
un polpo che suona il citofono
la nebbia, tagliata a cubetti
un nano da giardino incinto
mezzo vescovo
una rotonda senza uscite, dal 1994
una barzelletta sporca raccontata al battesimo
un'erezione durante l'elogio funebre
un trenino al reparto di terapia intensiva
la salma truccata da festa
le condoglianze con l'emoji sbagliata
un brindisi al coma del nonno
uno spogliarello alla recita dell'asilo
un rutto durante il minuto di silenzio
un «quando nasce?» detto a chi non è incinta
il flirt con la vedova, a bara ancora aperta
un karaoke in sala parto
l'ex moglie invitata al secondo viaggio di nozze
un test di paternità come regalo di Natale
una barella usata come carrello dei dolci
un'ascia comprata a rate
una testata data con affetto
una motosega e un pomeriggio libero
il dito mozzato nella macedonia
un pestaggio tra nonne per l'ultima teglia
una decapitazione accidentale con l'aquilone
un cadavere arrotolato nel tappeto buono
una ginocchiata nei coglioni a scopo terapeutico
un duello mortale a colpi di stoccafisso
il commercialista murato in cantina
una strage di tacchini senza movente
una pistola nel cestino del picnic
un sicario pagato in buoni pasto
una castrazione fatta con le forbici con la punta tonda
un occhio nel martini
un'esecuzione sommaria, ma con il buffet
il tritacarne della felicità
un omicidio per una pentola lasciata sporca
un uomo che spiega il ciclo a una ginecologa
un maschio alfa che non sa accendere la lavatrice
il patriarcato, abbattuto con una ciabatta
un femminista a parole con la mamma che gli stira le mutande
l'orgasmo femminile, questo sconosciuto dal 1978
un convegno di soli maschi sulla menopausa
la virilità ferita da una borsa rosa
un marito che «aiuta in casa» e vuole l'applauso
un misogino mollato dalla bambola gonfiabile
un cazzo minuscolo in un SUV enorme
il parto spiegato da uno che sviene per un prelievo
un machista chiuso fuori casa in perizoma
un pene mandato in foto e valutato quattro meno
un corso di seduzione tenuto da un vergine di 46 anni
un razzista che scopre il suo test del DNA
un suprematista con l'eritema solare
«ho anche un amico straniero», detto da chi non ha amici
un fascista che si commuove con la kebabberia chiusa
il busto del Duce usato come fermaporta del cesso
la razza pura, cioè tre cugini che si sono sposati
un razzista operato d'urgenza da un chirurgo senegalese
uno xenofobo in vacanza che si lamenta degli stranieri
un cappuccio bianco lavato con i calzini rossi
un nazista allergico al proprio cane pastore
un patriota che sbaglia l'inno e pure i congiuntivi
un leghista innamorato perso a Napoli
il commento sgrammaticato in difesa della lingua italiana
una ronda di quartiere messa in fuga da un riccio
`);
