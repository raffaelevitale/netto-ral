"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  calcolaStipendio,
  RAL_MASSIMA,
  RAL_MINIMA,
} from "../lib/salary";

const euroIntero = new Intl.NumberFormat("it-IT", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

const euro = new Intl.NumberFormat("it-IT", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function Riga({
  etichetta,
  valore,
  positivo = false,
  evidenziato = false,
  nota,
}: {
  etichetta: string;
  valore: number;
  positivo?: boolean;
  evidenziato?: boolean;
  nota?: string;
}) {
  return (
    <div className={`row ${evidenziato ? "strong" : ""}`}>
      <div>
        <span>{etichetta}</span>
        {nota && <small>{nota}</small>}
      </div>
      <span className={positivo ? "positive" : ""}>
        {positivo ? "+" : valore < 0 ? "−" : ""}
        {euro.format(Math.abs(valore))}
      </span>
    </div>
  );
}

function Formula({
  titolo,
  formula,
  risultato,
}: {
  titolo: string;
  formula: string;
  risultato: number;
}) {
  return (
    <div className="formulaCard">
      <span>{titolo}</span>
      <code>{formula}</code>
      <strong>{euro.format(risultato)}</strong>
    </div>
  );
}

export default function PaginaPrincipale() {
  const [ral, setRal] = useState("35000");
  const [mensilita, setMensilita] = useState<12 | 13 | 14>(13);
  const [ralCalcolata, setRalCalcolata] = useState(35_000);
  const [mostraDettagli, setMostraDettagli] = useState(false);
  const [errore, setErrore] = useState("");

  const risultato = useMemo(
    () =>
      calcolaStipendio({
        ral: ralCalcolata,
        mensilita,
      }),
    [ralCalcolata, mensilita]
  );

  function invia(e: FormEvent) {
    e.preventDefault();
    const valore = Number(ral.replace(/\./g, "").replace(",", "."));

    if (!Number.isFinite(valore)) {
      setErrore("Inserisci una RAL valida.");
      return;
    }

    if (valore < RAL_MINIMA || valore > RAL_MASSIMA) {
      setErrore(
        `Questo prototipo è intenzionalmente limitato a RAL tra ${euroIntero.format(
          RAL_MINIMA
        )} e ${euroIntero.format(RAL_MASSIMA)}.`
      );
      return;
    }

    setErrore("");
    setRalCalcolata(valore);
  }

  function scegliEsempio(valore: number) {
    setRal(String(valore));
    setRalCalcolata(valore);
    setErrore("");
  }

  const nettoBase = Math.max(
    0,
    risultato.nettoAnnuale - risultato.sommaNonImponibileCuneo
  );
  const percentualeNetto =
    risultato.ral > 0 ? (nettoBase / risultato.ral) * 100 : 0;
  const percentualeContributi =
    risultato.ral > 0
      ? (risultato.contributiDipendente / risultato.ral) * 100
      : 0;
  const percentualeImposte =
    risultato.ral > 0 ? (risultato.totaleImposte / risultato.ral) * 100 : 0;

  return (
    <main>
      <header>
        <div className="brandMark"><strong>Netto RAL</strong></div>
      </header>

      <section className="hero">
        <p className="eyebrow">CALCOLATORE RAL → NETTO</p>
        <h1>Quanto resta<br />della RAL?</h1>
        <p className="subtitle">
          Una stima annuale per un dipendente standard residente a Milano,
          con il dettaglio delle principali trattenute.
        </p>
        <div className="scopePill">
          RAL {euroIntero.format(RAL_MINIMA)}–{euroIntero.format(RAL_MASSIMA)} · Milano · anno fiscale 2026
        </div>
      </section>

      <section className="calculatorGrid">
        <form className="card inputCard" onSubmit={invia}>
          <div>
            <label htmlFor="ral">Retribuzione annua lorda</label>
            <div className="currencyInput">
              <span>€</span>
              <input
                id="ral"
                inputMode="numeric"
                value={ral}
                onChange={(e) => setRal(e.target.value)}
                aria-label="Retribuzione annua lorda"
              />
            </div>
            <div className="presets">
              {[25_000, 30_000, 35_000, 45_000].map((valore) => (
                <button type="button" key={valore} onClick={() => scegliEsempio(valore)}>
                  {euroIntero.format(valore)}
                </button>
              ))}
            </div>
            {errore && <p className="error">{errore}</p>}
          </div>

          <div>
            <label>Mensilità</label>
            <div className="segmented">
              {[12, 13, 14].map((n) => (
                <button
                  type="button"
                  key={n}
                  className={mensilita === n ? "active" : ""}
                  onClick={() => setMensilita(n as 12 | 13 | 14)}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <button className="primary" type="submit">Calcola il netto</button>

          <p className="microcopy">
            Le mensilità modificano solo la media annuale mostrata per pagamento:
            non stiamo simulando il calendario reale delle singole buste paga.
          </p>
        </form>

        <div className="card resultCard">
          <div>
            <p className="resultLabel">Netto annuale stimato</p>
            <div className="bigNumber">{euroIntero.format(risultato.nettoAnnuale)}</div>
          </div>

          <div className="resultSplit">
            <div>
              <span>Media su {mensilita} mensilità</span>
              <strong>{euroIntero.format(risultato.mediaNettaPerMensilita)}</strong>
            </div>
            <div>
              <span>Trattenute / RAL</span>
              <strong>{(risultato.aliquotaEffettivaTrattenute * 100).toFixed(1)}%</strong>
            </div>
          </div>

          <p className="resultDisclaimer">
            È una stima annuale: non riproduce un cedolino reale.
          </p>
        </div>
      </section>

      <section className="card breakdown">
        <div className="sectionHeading">
          <div>
            <p className="eyebrow">DETTAGLIO</p>
            <h2>Come arrivo al netto</h2>
            <p className="sectionCopy">Contributi, imposte e detrazioni usate nel calcolo.</p>
          </div>
          <button className="secondary" onClick={() => setMostraDettagli((v) => !v)}>
            {mostraDettagli ? "Nascondi dettagli" : "Vedi i passaggi"}
          </button>
        </div>

        <div className="bar" aria-label="Composizione della RAL">
          <div className="net" style={{ width: `${percentualeNetto}%` }} />
          <div className="contributions" style={{ width: `${percentualeContributi}%` }} />
          <div className="taxes" style={{ width: `${percentualeImposte}%` }} />
        </div>

        <div className="legend">
          <div><i className="dot netDot" /> Netto da RAL <strong>{euroIntero.format(nettoBase)}</strong></div>
          <div><i className="dot contributionDot" /> Contributi <strong>{euroIntero.format(risultato.contributiDipendente)}</strong></div>
          <div><i className="dot taxesDot" /> Imposte <strong>{euroIntero.format(risultato.totaleImposte)}</strong></div>
        </div>

        <div className="rows">
          <Riga etichetta="RAL" valore={risultato.ral} evidenziato />
          <Riga
            etichetta="Contributi previdenziali dipendente"
            valore={-risultato.contributiOrdinari}
            nota="Assunzione del prototipo: aliquota ordinaria 9,19%"
          />
          <Riga etichetta="Imponibile fiscale" valore={risultato.imponibileFiscale} evidenziato />
          <Riga etichetta="IRPEF lorda" valore={-risultato.irpefLorda} />
          <Riga etichetta="Detrazione lavoro dipendente" valore={risultato.detrazioneLavoroDipendente} positivo />
          {risultato.ulterioreDetrazioneCuneo > 0 && (
            <Riga etichetta="Ulteriore detrazione cuneo fiscale" valore={risultato.ulterioreDetrazioneCuneo} positivo />
          )}
          <Riga etichetta="IRPEF netta" valore={-risultato.irpefNetta} />
          <Riga etichetta="Addizionale regionale Lombardia" valore={-risultato.addizionaleRegionale} />
          <Riga
            etichetta="Addizionale comunale Milano"
            valore={-risultato.addizionaleComunale}
            nota={risultato.imponibileFiscale <= 23_000 ? "Esente: imponibile ≤ €23.000" : "0,8% sull'intero imponibile"}
          />
          {risultato.sommaNonImponibileCuneo > 0 && (
            <Riga
              etichetta="Somma non imponibile cuneo fiscale"
              valore={risultato.sommaNonImponibileCuneo}
              positivo
              nota="È una somma aggiuntiva al netto, non una detrazione IRPEF"
            />
          )}
          <Riga etichetta="Netto annuale stimato" valore={risultato.nettoAnnuale} evidenziato />
        </div>

        {mostraDettagli && (
          <div className="logicPanel">
            <div className="logicIntro">
              <p className="eyebrow">PASSAGGI</p>
              <h3>Il calcolo riga per riga</h3>
              <p>
                Le formule sono in <code>lib/salary.ts</code>; qui mostro i passaggi
                principali per rendere verificabile il risultato.
              </p>
            </div>

            <div className="formulaGrid">
              <Formula
                titolo="Contributi"
                formula={`${euro.format(risultato.ral)} × 9,19%`}
                risultato={risultato.contributiDipendente}
              />
              <Formula
                titolo="Imponibile"
                formula={`${euro.format(risultato.ral)} − ${euro.format(risultato.contributiDipendente)}`}
                risultato={risultato.imponibileFiscale}
              />
              <Formula
                titolo="IRPEF netta"
                formula={`IRPEF lorda − detrazioni`}
                risultato={risultato.irpefNetta}
              />
              <Formula
                titolo="Netto annuale"
                formula={`RAL − contributi − imposte + somme non imponibili`}
                risultato={risultato.nettoAnnuale}
              />
            </div>

            <div className="details">
              <div>
                <h3>IRPEF per scaglione</h3>
                {risultato.scaglioniIrpef.map((scaglione) => (
                  <div className="detailLine" key={scaglione.etichetta}>
                    <span>{scaglione.etichetta} · {(scaglione.aliquota * 100).toFixed(0)}%</span>
                    <span>{euro.format(scaglione.imposta)}<small>su {euro.format(scaglione.imponibile)}</small></span>
                  </div>
                ))}
              </div>

              <div>
                <h3>Addizionale regionale</h3>
                {risultato.scaglioniRegionali.map((scaglione) => (
                  <div className="detailLine" key={scaglione.etichetta}>
                    <span>{scaglione.etichetta} · {(scaglione.aliquota * 100).toFixed(2)}%</span>
                    <span>{euro.format(scaglione.imposta)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      <section className="decisionCard">
        <div>
          <p className="eyebrow">NOTA SUL PERIMETRO</p>
          <h2>Perché mi fermo a €55.000</h2>
        </div>
        <p>
          Con la sola RAL non posso ricostruire in modo affidabile tutte le regole
          contributive dei casi più complessi. Per questo ho limitato il prototipo
          invece di aggiungere approssimazioni non verificabili.
        </p>
      </section>

      <section className="twoCols">
        <div className="card">
          <p className="eyebrow">ASSUNZIONI</p>
          <h2>Caso considerato</h2>
          <ul>
            <li>Anno fiscale 2026</li>
            <li>Dipendente privato a tempo indeterminato</li>
            <li>Residenza fiscale a Milano, Lombardia</li>
            <li>365 giorni di lavoro nell’anno</li>
            <li>Nessun familiare a carico e nessun altro reddito</li>
            <li>Nessuna deduzione o agevolazione personale</li>
            <li>Quota contributiva lavoratore fissata al 9,19%</li>
          </ul>
        </div>

        <div className="card">
          <p className="eyebrow">FUORI PERIMETRO</p>
          <h2>Cosa non calcolo</h2>
          <ul>
            <li>Aliquote contributive specifiche per settore / inquadramento INPS</li>
            <li>Contributo aggiuntivo 1% e sua mensilizzazione</li>
            <li>Premi, straordinari, welfare, fringe benefit e TFR</li>
            <li>Trattamento integrativo per redditi più bassi del perimetro</li>
            <li>Distribuzione reale di addizionali e conguagli nei cedolini</li>
          </ul>
        </div>
      </section>

      <section className="card methodology">
        <p className="eyebrow">METODO</p>
        <h2>Ordine del calcolo</h2>
        <ol>
          <li><span>01</span><div><strong>Contributi previdenziali</strong><p>Parto dalla RAL e applico la quota lavoratore dichiarata nel perimetro.</p></div></li>
          <li><span>02</span><div><strong>Imponibile fiscale</strong><p>RAL meno contributi: questa è la base del caso standard senza altri redditi o deduzioni.</p></div></li>
          <li><span>03</span><div><strong>IRPEF 2026</strong><p>Applico gli scaglioni progressivi e poi separo detrazione lavoro dipendente e ulteriore detrazione sul cuneo.</p></div></li>
          <li><span>04</span><div><strong>Addizionali locali</strong><p>Calcolo Lombardia in modo progressivo e Milano con esenzione fino a €23.000.</p></div></li>
          <li><span>05</span><div><strong>Netto</strong><p>Sottraggo contributi e imposte; quando applicabile aggiungo la somma non imponibile prevista per il cuneo fiscale.</p></div></li>
        </ol>
      </section>

      <section className="sources">
        <p className="eyebrow">FONTI</p>
        <h2>Riferimenti usati</h2>
        <p>
          Per le regole ho usato fonti istituzionali e ho tenuto le formule fiscali
          separate dalla parte grafica.
        </p>
        <div className="sourceLinks">
          <a href="https://www.agenziaentrate.gov.it/portale/imposta-sul-reddito-delle-persone-fisiche-irpef-/aliquote-e-calcolo-dell-irpef" target="_blank" rel="noreferrer">Agenzia Entrate · IRPEF 2026 ↗</a>
          <a href="https://www.agenziaentrate.gov.it/portale/documents/20143/8410823/Circolare%2Blavoro%2Bdipendente%2BLB2025%2BDD%2BIRPEF%2Bn.%2B4%2Bdel%2B16%2Bmaggio%2B2025.pdf/36979eaa-9fc5-a4ec-a7aa-136497c53f91" target="_blank" rel="noreferrer">Agenzia Entrate · Circolare 4/E ↗</a>
          <a href="https://www.regione.lombardia.it/bollo-auto-e-tributi-regionali/red-addizionale-regionale-irpef" target="_blank" rel="noreferrer">Regione Lombardia ↗</a>
          <a href="https://www.comune.milano.it/argomenti/tributi/addizionale-comunale-irpef" target="_blank" rel="noreferrer">Comune di Milano ↗</a>
          <a href="https://www.inps.it/it/it/inps-comunica/diritti-e-obblighi-in-materia-di-sicurezza-sociale-nell-unione-e/per-le-imprese/aliquote-contributive.html" target="_blank" rel="noreferrer">INPS · Aliquote contributive ↗</a>
        </div>
        <p className="lastUpdated">Ultima verifica: 15 agosto 2026.</p>
      </section>
    </main>
  );
}
