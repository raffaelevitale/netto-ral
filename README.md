# Netto RAL — Jet HR task

Prototipo di calcolo del netto annuale a partire dalla RAL.

Ho scelto di coprire un solo caso: dipendente privato a tempo indeterminato, residente a Milano, anno fiscale 2026, senza altri redditi o agevolazioni personali.

## Come funziona

Il calcolo segue questi passaggi:

`RAL → contributi → imponibile fiscale → IRPEF → detrazioni → addizionali → netto`

Non uso una percentuale “netto/lordo” predefinita: ogni voce viene calcolata separatamente in `lib/salary.ts`.

## Assunzioni

- RAL supportata: €20.000–€55.000
- 365 giorni di lavoro
- Milano, Lombardia
- nessun familiare a carico
- nessun altro reddito
- nessuna deduzione personale
- quota contributiva lavoratore: 9,19% (assunzione del prototipo)
- 12/13/14 mensilità cambiano solo la media annuale mostrata

Il 9,19% non viene presentato come aliquota universale: nella realtà i contributi dipendono anche dall'inquadramento previdenziale e dal settore.

## Regole fiscali usate

### IRPEF 2026

- 23% fino a €28.000
- 33% tra €28.000 e €50.000
- 43% oltre €50.000

### Detrazione da lavoro dipendente

Assumo 365 giorni:

- fino a €15.000: €1.955
- €15.000–€28.000: `1.910 + 1.190 × ((28.000 - reddito) / 13.000)`
- €28.000–€50.000: `1.910 × ((50.000 - reddito) / 22.000)`
- oltre €50.000: 0
- +€65 tra €25.000 e €35.000

### Cuneo fiscale

Ho tenuto distinti i due meccanismi:

- fino a €20.000: somma non imponibile (7,1% / 5,3% / 4,8% a seconda della fascia)
- €20.000–€32.000: ulteriore detrazione IRPEF di €1.000
- €32.000–€40.000: detrazione che scende linearmente fino a zero

Nel caso standard del prototipo uso l'imponibile da lavoro risultante dopo i contributi come reddito rilevante, dato che non considero altri redditi.

### Lombardia

Addizionale regionale progressiva:

- 1,23% fino a €15.000
- 1,58% tra €15.000 e €28.000
- 1,72% tra €28.000 e €50.000
- 1,73% oltre €50.000

### Milano

- fino a €23.000 di imponibile: esente
- sopra €23.000: 0,8% sull'intero imponibile

La soglia di €23.000 è un'esenzione, non una franchigia.

## Perché il limite a €55.000

Con una sola RAL annuale non posso ricostruire bene tutte le regole contributive dei casi più alti, in particolare quelle che dipendono dalla distribuzione mensile della retribuzione.

Per il test ho preferito un perimetro più piccolo ma spiegabile.

## Test

I test coprono soprattutto le soglie in cui cambia una regola:

- 20k, 32k e 40k per il cuneo fiscale
- 28k e 50k per IRPEF
- 23k per l'esenzione comunale di Milano
- scaglioni Lombardia
- un caso completo con RAL €35.000

```bash
npm test
```

## Cosa non modello

- aliquote contributive specifiche per settore / posizione INPS
- contributo aggiuntivo 1%
- periodi di lavoro inferiori all'anno
- premi, straordinari, welfare, fringe benefit e TFR
- familiari a carico e detrazioni personali
- altri redditi
- arrotondamenti e tempi reali delle trattenute in busta paga
- conguagli
- trattamento integrativo sotto il range scelto

## Fonti

- Agenzia delle Entrate — IRPEF 2026  
  https://www.agenziaentrate.gov.it/portale/imposta-sul-reddito-delle-persone-fisiche-irpef-/aliquote-e-calcolo-dell-irpef
- Agenzia delle Entrate — Circolare 4/E del 16 maggio 2025  
  https://www.agenziaentrate.gov.it/portale/documents/20143/8410823/Circolare%2Blavoro%2Bdipendente%2BLB2025%2BDD%2BIRPEF%2Bn.%2B4%2Bdel%2B16%2Bmaggio%2B2025.pdf/36979eaa-9fc5-a4ec-a7aa-136497c53f91
- INPS — aliquote contributive  
  https://www.inps.it/it/it/inps-comunica/diritti-e-obblighi-in-materia-di-sicurezza-sociale-nell-unione-e/per-le-imprese/aliquote-contributive.html
- Regione Lombardia — addizionale regionale IRPEF  
  https://www.regione.lombardia.it/bollo-auto-e-tributi-regionali/red-addizionale-regionale-irpef
- Comune di Milano — addizionale comunale IRPEF  
  https://www.comune.milano.it/argomenti/tributi/addizionale-comunale-irpef

Ultima verifica: 15 agosto 2026.

## Avvio

```bash
npm install
npm run dev
```

Per eseguire i test:

```bash
npm test
```
