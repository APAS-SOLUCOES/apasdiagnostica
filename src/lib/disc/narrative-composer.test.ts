import { describe, expect, it } from "vitest";
import { getAdaptiveNarrative } from "./adaptive-content";
import { DIMENSIONS, type Dimension } from "./instrument";
import { composeModularNarrative, shortModularText } from "./narrative-composer";
import { MODULAR_SECTIONS, type ModularReport } from "./modular-library";
import { getPremiumReportNarrative, getTechnicalReportNarrative } from "./report-narrative-presentation";
import type { ScoreResult } from "./scoring";

const vector = (percent: Record<Dimension, number>) => ({
  percent,
  raw: percent,
  order: [...DIMENSIONS].sort((a, b) => percent[b] - percent[a] || DIMENSIONS.indexOf(a) - DIMENSIONS.indexOf(b)),
});

function makeScores(
  natural: Record<Dimension, number>,
  adapted: Record<Dimension, number> = natural,
  social: Record<Dimension, number> = natural,
  adaptationIndex = 0,
): ScoreResult {
  const adaptedVector = vector(adapted);
  const [predominant, secondary] = adaptedVector.order as [Dimension, Dimension];
  return {
    scoringVersion: "apas-scoring-1.2.0",
    answeredItems: 24,
    totalItems: 24,
    natural: vector(natural),
    adapted: adaptedVector,
    social: vector(social),
    predominant,
    secondary,
    combination: `${predominant}${secondary}`,
    levels: { D: "moderado", I: "moderado", S: "moderado", C: "moderado" },
    adaptationIndex,
    adaptationAlert: adaptationIndex >= 18,
    primaryGap: adapted[predominant] - adapted[secondary],
    closeCombination: adapted[predominant] - adapted[secondary] <= 3,
    completionPercent: 100,
    invalidAnswerCount: 0,
  };
}

const sample = makeScores(
  { D: 48, I: 22, S: 16, C: 14 },
  { D: 34, I: 30, S: 20, C: 16 },
  { D: 20, I: 42, S: 20, C: 18 },
  22,
);

describe("compositor modular dos relatórios", () => {
  for (const report of ["premium", "technical"] as ModularReport[]) {
    it(`${report}: sete seções com os quatro fatores na ordem Natural`, () => {
      const before = structuredClone(sample);
      const narrative = composeModularNarrative(report, sample, "avaliacao-secoes");
      expect(MODULAR_SECTIONS).toHaveLength(7);
      for (const section of MODULAR_SECTIONS) {
        const content = narrative.modular?.sections[section];
        expect(content?.entries).toHaveLength(4);
        expect(content?.entries.map((entry) => entry.factor)).toEqual(["D", "I", "S", "C"]);
        expect(content?.entries.map((entry) => entry.position)).toEqual([1, 2, 3, 4]);
        for (const entry of content?.entries ?? []) {
          expect(entry.text.length).toBeGreaterThan(20);
          expect(entry.diagnostic.factor).toBe(entry.factor);
        }
      }
      expect(narrative.title).toBe(getAdaptiveNarrative(sample).title);
      expect(sample).toEqual(before);
    });

    it(`${report}: Natural completo e Adaptado/Social curtos com deslocamentos`, () => {
      const narrative = composeModularNarrative(report, sample, "avaliacao-planos");
      for (const entry of narrative.modular?.planes.natural ?? []) {
        expect(entry.text).toContain(entry.diagnostic.leitura);
        expect(entry.text).toContain(entry.diagnostic.atencao);
        expect(entry.text).toContain(entry.diagnostic.acao);
      }
      for (const plane of ["adapted", "social"] as const) {
        const entries = narrative.modular?.planes[plane] ?? [];
        expect(entries).toHaveLength(4);
        for (const entry of entries) {
          expect(entry.text.length).toBeLessThan(entry.diagnostic.leitura.length + entry.diagnostic.atencao.length + entry.diagnostic.acao.length);
          expect(entry.text).toContain(plane === "adapted" ? "Adaptado" : "Social");
          expect(entry.text).toMatch(/próxim|ganha espaço|cede espaço|aumento|redução/);
        }
      }
      expect(narrative.modular?.leaderChange).toContain("Natural");
      expect(narrative.modular?.adaptation.band).toBe("alto");
    });

    it(`${report}: mesmo ID é estável e IDs cobrem as quatro variações`, () => {
      const first = composeModularNarrative(report, sample, "id-estavel");
      expect(composeModularNarrative(report, sample, "id-estavel")).toEqual(first);
      const variants = new Set(Array.from({ length: 80 }, (_, index) =>
        composeModularNarrative(report, sample, `id-${index}`).modular?.sections.comunicacao.entries[0]?.diagnostic.variant));
      expect([...variants].sort()).toEqual([1, 2, 3, 4]);
    });

    it(`${report}: nenhum percentual, letra isolada ou empate na narrativa`, () => {
      const text = JSON.stringify(composeModularNarrative(report, sample, "id-protecoes"));
      expect(text).not.toMatch(/\d[\d,.]*\s*%/);
      expect(text).not.toMatch(/(^|[\s(,;:])[DISC](?=[\s.,;:!?)]|$)/);
      expect(text).not.toMatch(/\b(empate|iguais)\b/i);
    });
  }

  it("relação ordenada diferencia Dominância→Influência de Influência→Dominância", () => {
    const di = makeScores({ D: 40, I: 30, S: 18, C: 12 });
    const id = makeScores({ D: 30, I: 40, S: 18, C: 12 });
    for (const report of ["premium", "technical"] as ModularReport[]) {
      const first = composeModularNarrative(report, di, "di").modular;
      const second = composeModularNarrative(report, id, "id").modular;
      expect(first?.relation).not.toBe(second?.relation);
      expect(first?.sections.comunicacao.entries[0]?.factor).toBe("D");
      expect(second?.sections.comunicacao.entries[0]?.factor).toBe("I");
    }
  });

  it("quatro fatores exatamente em 25 usam as quatro posições equilibradas sem declarar empate", () => {
    const balanced = makeScores({ D: 25, I: 25, S: 25, C: 25 });
    for (const report of ["premium", "technical"] as ModularReport[]) {
      const narrative = composeModularNarrative(report, balanced, "25-exatos");
      expect(narrative.modular?.planes.natural.map((entry) => entry.diagnostic.key)).toEqual(["1-4", "2-4", "3-4", "4-4"]);
      expect(narrative.modular?.relation).toContain("mesma intensidade");
      expect(JSON.stringify(narrative)).not.toMatch(/\b(empate|iguais)\b/i);
    }
  });

  it("seleciona quase ausente, equilibrado e dominante pelos percentuais reais", () => {
    const low = makeScores({ D: 5, I: 50, S: 25, C: 20 });
    const dominant = makeScores({ D: 48, I: 22, S: 16, C: 14 });
    const balanced = makeScores({ D: 25, I: 25, S: 25, C: 25 });
    expect(composeModularNarrative("premium", low, "low").modular?.planes.natural[3]?.diagnostic.key).toBe("4-1");
    expect(composeModularNarrative("premium", dominant, "dominant").modular?.planes.natural[0]?.diagnostic.key).toBe("1-8");
    expect(composeModularNarrative("premium", balanced, "balanced").modular?.planes.natural[0]?.diagnostic.key).toBe("1-4");
  });

  it("aplica as quatro faixas de adaptação sem alterar o índice", () => {
    for (const [index, band] of [[5, "baixo"], [12, "moderado"], [22, "alto"], [35, "muito_alto"]] as const) {
      const scores = makeScores(sample.natural.percent, sample.adapted.percent, sample.social.percent, index);
      const before = structuredClone(scores);
      const narrative = composeModularNarrative("technical", scores, `indice-${index}`);
      expect(narrative.modular?.adaptation).toMatchObject({ band, mostShifted: "D" });
      expect(scores).toEqual(before);
      expect(scores.adaptationIndex).toBe(index);
    }
  });

  it("antes e depois preservam percentuais, ordem, classificação e índice", () => {
    const before = structuredClone(sample);
    const original = {
      natural: sample.natural.percent,
      adapted: sample.adapted.percent,
      social: sample.social.percent,
      order: sample.adapted.order,
      predominant: sample.predominant,
      secondary: sample.secondary,
      combination: sample.combination,
      adaptationIndex: sample.adaptationIndex,
    };
    expect(getPremiumReportNarrative(sample, "antes-depois").modular).toBeDefined();
    expect(getTechnicalReportNarrative(sample, "antes-depois").modular).toBeDefined();
    expect(sample).toEqual(before);
    expect({
      natural: sample.natural.percent,
      adapted: sample.adapted.percent,
      social: sample.social.percent,
      order: sample.adapted.order,
      predominant: sample.predominant,
      secondary: sample.secondary,
      combination: sample.combination,
      adaptationIndex: sample.adaptationIndex,
    }).toEqual(original);
  });

  it("resume somente a primeira frase para blocos compactos", () => {
    expect(shortModularText("Primeira frase. Segunda frase.")).toBe("Primeira frase.");
  });
});
