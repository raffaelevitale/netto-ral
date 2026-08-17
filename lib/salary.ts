export type InputStipendio = {
  ral: number;
  mensilita: 12 | 13 | 14;
};

export type ScaglioneProgressivo = {
  etichetta: string;
  imponibile: number;
  aliquota: number;
  imposta: number;
};

export type RisultatoStipendio = {
  ral: number;
  mensilita: number;
  contributiOrdinari: number;
  contributiDipendente: number;
  imponibileFiscale: number;
  irpefLorda: number;
  detrazioneLavoroDipendente: number;
  ulterioreDetrazioneCuneo: number;
  sommaNonImponibileCuneo: number;
  irpefNetta: number;
  addizionaleRegionale: number;
  addizionaleComunale: number;
  totaleImposte: number;
  totaleTrattenute: number;
  nettoAnnuale: number;
  mediaNettaPerMensilita: number;
  aliquotaEffettivaTrattenute: number;
  scaglioniIrpef: ScaglioneProgressivo[];
  scaglioniRegionali: ScaglioneProgressivo[];
};

// Perimetro scelto per il prototipo.
export const RAL_MINIMA = 20_000;
export const RAL_MASSIMA = 55_000;

// Assunzione: quota contributiva lavoratore fissata al 9,19% per il caso standard.
export const ALIQUOTA_CONTRIBUTIVA_ORDINARIA = 0.0919;

export function calcolaContributi(lordo: number) {
  const ordinari = Math.max(0, lordo) * ALIQUOTA_CONTRIBUTIVA_ORDINARIA;
  return { ordinari, totale: ordinari };
}

function impostaProgressiva(
  reddito: number,
  scaglioni: Array<{ finoA: number | null; aliquota: number; etichetta: string }>
) {
  let residuo = Math.max(0, reddito);
  let limitePrecedente = 0;
  let totale = 0;
  const dettaglio: ScaglioneProgressivo[] = [];

  for (const scaglione of scaglioni) {
    if (residuo <= 0) {
      dettaglio.push({
        etichetta: scaglione.etichetta,
        imponibile: 0,
        aliquota: scaglione.aliquota,
        imposta: 0,
      });
      continue;
    }

    const ampiezza =
      scaglione.finoA === null
        ? residuo
        : Math.max(0, scaglione.finoA - limitePrecedente);
    const imponibile = Math.min(residuo, ampiezza);
    const imposta = imponibile * scaglione.aliquota;

    dettaglio.push({
      etichetta: scaglione.etichetta,
      imponibile,
      aliquota: scaglione.aliquota,
      imposta,
    });
    totale += imposta;
    residuo -= imponibile;

    if (scaglione.finoA !== null) limitePrecedente = scaglione.finoA;
  }

  return { totale, dettaglio };
}

// Aliquote IRPEF 2026.
export function calcolaIrpefLorda(imponibileFiscale: number) {
  return impostaProgressiva(imponibileFiscale, [
    { finoA: 28_000, aliquota: 0.23, etichetta: "Fino a €28.000" },
    { finoA: 50_000, aliquota: 0.33, etichetta: "€28.000 – €50.000" },
    { finoA: null, aliquota: 0.43, etichetta: "Oltre €50.000" },
  ]);
}

// Detrazione da lavoro dipendente, assumendo 365 giorni di lavoro.
export function calcolaDetrazioneLavoroDipendente(reddito: number) {
  if (reddito <= 0) return 0;

  let detrazione = 0;

  if (reddito <= 15_000) {
    detrazione = 1_955;
  } else if (reddito <= 28_000) {
    detrazione = 1_910 + 1_190 * ((28_000 - reddito) / 13_000);
  } else if (reddito <= 50_000) {
    detrazione = 1_910 * ((50_000 - reddito) / 22_000);
  }

  if (reddito > 25_000 && reddito <= 35_000) {
    detrazione += 65;
  }

  return Math.max(0, detrazione);
}

// Cuneo fiscale: sotto 20k è una somma non imponibile; tra 20k e 40k è una detrazione IRPEF.
export function calcolaCuneoFiscale(reddito: number) {
  if (reddito <= 0) {
    return { sommaNonImponibile: 0, ulterioreDetrazione: 0 };
  }

  if (reddito <= 8_500) {
    return { sommaNonImponibile: reddito * 0.071, ulterioreDetrazione: 0 };
  }

  if (reddito <= 15_000) {
    return { sommaNonImponibile: reddito * 0.053, ulterioreDetrazione: 0 };
  }

  if (reddito <= 20_000) {
    return { sommaNonImponibile: reddito * 0.048, ulterioreDetrazione: 0 };
  }

  if (reddito <= 32_000) {
    return { sommaNonImponibile: 0, ulterioreDetrazione: 1_000 };
  }

  if (reddito <= 40_000) {
    return {
      sommaNonImponibile: 0,
      ulterioreDetrazione: 1_000 * ((40_000 - reddito) / 8_000),
    };
  }

  return { sommaNonImponibile: 0, ulterioreDetrazione: 0 };
}

export function calcolaAddizionaleLombardia(imponibileFiscale: number) {
  return impostaProgressiva(imponibileFiscale, [
    { finoA: 15_000, aliquota: 0.0123, etichetta: "Fino a €15.000" },
    { finoA: 28_000, aliquota: 0.0158, etichetta: "€15.000 – €28.000" },
    { finoA: 50_000, aliquota: 0.0172, etichetta: "€28.000 – €50.000" },
    { finoA: null, aliquota: 0.0173, etichetta: "Oltre €50.000" },
  ]);
}

// Milano: esenzione fino a 23k; sopra la soglia lo 0,8% si applica all’intero imponibile.
export function calcolaAddizionaleMilano(imponibileFiscale: number) {
  if (imponibileFiscale <= 23_000) return 0;
  return imponibileFiscale * 0.008;
}

export function calcolaStipendio(input: InputStipendio): RisultatoStipendio {
  const ral = Math.max(0, input.ral);

  const contributi = calcolaContributi(ral);
  const imponibileFiscale = Math.max(0, ral - contributi.totale);

  const irpef = calcolaIrpefLorda(imponibileFiscale);
  const detrazioneLavoroDipendente =
    calcolaDetrazioneLavoroDipendente(imponibileFiscale);
  const cuneoFiscale = calcolaCuneoFiscale(imponibileFiscale);

  const irpefNetta = Math.max(
    0,
    irpef.totale - detrazioneLavoroDipendente - cuneoFiscale.ulterioreDetrazione
  );

  const regionale = calcolaAddizionaleLombardia(imponibileFiscale);
  const addizionaleComunale = calcolaAddizionaleMilano(imponibileFiscale);

  const totaleImposte = irpefNetta + regionale.totale + addizionaleComunale;
  const totaleTrattenute = contributi.totale + totaleImposte;

  // La somma prevista sotto i 20k si aggiunge al netto e non riduce l’IRPEF.
  const nettoAnnuale = Math.max(
    0,
    ral - totaleTrattenute + cuneoFiscale.sommaNonImponibile
  );

  return {
    ral,
    mensilita: input.mensilita,
    contributiOrdinari: contributi.ordinari,
    contributiDipendente: contributi.totale,
    imponibileFiscale,
    irpefLorda: irpef.totale,
    detrazioneLavoroDipendente,
    ulterioreDetrazioneCuneo: cuneoFiscale.ulterioreDetrazione,
    sommaNonImponibileCuneo: cuneoFiscale.sommaNonImponibile,
    irpefNetta,
    addizionaleRegionale: regionale.totale,
    addizionaleComunale,
    totaleImposte,
    totaleTrattenute,
    nettoAnnuale,
    mediaNettaPerMensilita:
      input.mensilita > 0 ? nettoAnnuale / input.mensilita : 0,
    aliquotaEffettivaTrattenute: ral > 0 ? totaleTrattenute / ral : 0,
    scaglioniIrpef: irpef.dettaglio,
    scaglioniRegionali: regionale.dettaglio,
  };
}
