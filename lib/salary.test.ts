import { describe, expect, it } from "vitest";
import {
  calcolaAddizionaleLombardia,
  calcolaAddizionaleMilano,
  calcolaCuneoFiscale,
  calcolaDetrazioneLavoroDipendente,
  calcolaIrpefLorda,
  calcolaStipendio,
} from "./salary";

describe("Scaglioni IRPEF 2026", () => {
  it("calcola il confine a €28.000", () => {
    expect(calcolaIrpefLorda(28_000).totale).toBeCloseTo(6_440, 2);
  });

  it("applica il 33% nel secondo scaglione", () => {
    expect(calcolaIrpefLorda(28_001).totale).toBeCloseTo(6_440.33, 2);
  });

  it("applica il 43% oltre €50.000", () => {
    expect(calcolaIrpefLorda(51_000).totale).toBeCloseTo(14_130, 2);
  });
});

describe("Detrazione da lavoro dipendente", () => {
  it("include l’incremento di €65 a €28.000", () => {
    expect(calcolaDetrazioneLavoroDipendente(28_000)).toBeCloseTo(1_975, 2);
  });

  it("arriva a zero a €50.000", () => {
    expect(calcolaDetrazioneLavoroDipendente(50_000)).toBeCloseTo(0, 2);
  });
});

describe("Cuneo fiscale del lavoratore", () => {
  it("modella la misura fino a €20.000 come somma non imponibile", () => {
    expect(calcolaCuneoFiscale(20_000)).toEqual({
      sommaNonImponibile: 960,
      ulterioreDetrazione: 0,
    });
  });

  it("modella €20.000–€32.000 come detrazione IRPEF di €1.000", () => {
    expect(calcolaCuneoFiscale(25_000)).toEqual({
      sommaNonImponibile: 0,
      ulterioreDetrazione: 1_000,
    });
  });

  it("riduce linearmente la detrazione tra €32.000 e €40.000", () => {
    expect(calcolaCuneoFiscale(36_000).ulterioreDetrazione).toBeCloseTo(500, 2);
  });
});

describe("Addizionali locali", () => {
  it("applica le aliquote lombarde in modo progressivo", () => {
    expect(calcolaAddizionaleLombardia(28_000).totale).toBeCloseTo(389.9, 2);
  });

  it("tratta i €23.000 di Milano come esenzione, non come franchigia", () => {
    expect(calcolaAddizionaleMilano(23_000)).toBe(0);
    expect(calcolaAddizionaleMilano(23_001)).toBeCloseTo(184.008, 3);
  });
});

describe("Proiezione completa del caso standard", () => {
  it("restituisce un risultato stabile per €35.000 / 13 mensilità", () => {
    const risultato = calcolaStipendio({
      ral: 35_000,
      mensilita: 13,
    });

    expect(risultato.contributiDipendente).toBeCloseTo(3_216.5, 2);
    expect(risultato.imponibileFiscale).toBeCloseTo(31_783.5, 2);
    expect(risultato.irpefLorda).toBeCloseTo(7_688.555, 3);
    expect(risultato.ulterioreDetrazioneCuneo).toBeCloseTo(1_000, 2);
    expect(risultato.addizionaleComunale).toBeCloseTo(254.268, 3);
    expect(risultato.nettoAnnuale).toBeCloseTo(26_032.224, 3);
  });
});
