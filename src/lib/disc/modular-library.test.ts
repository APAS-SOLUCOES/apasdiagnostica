import { describe, expect, it } from "vitest";
import {
  hasModularFactor,
  MODULAR_NARRATIVE_ENABLED,
  MODULAR_VALID_CELLS,
  modularDiagnostic,
  modularVariants,
  type ModularPosition,
  type ModularReport,
} from "./modular-library";
import { DIMENSIONS } from "./instrument";
import type { IntensityLevel } from "./profile-signals";

const REPORTS: ModularReport[] = ["premium", "technical"];
const FIELDS = ["titulo", "leitura", "atencao", "acao"] as const;

describe("biblioteca modular ativa — quatro fatores", () => {
  it("a transição está ligada nesta versão de trabalho", () => {
    expect(MODULAR_NARRATIVE_ENABLED).toBe(true);
  });

  for (const report of REPORTS) {
    for (const factor of DIMENSIONS) {
      it(`${report} ${factor}: 23 células válidas × 4 variações`, () => {
        expect(hasModularFactor(report, factor)).toBe(true);
        let cells = 0;
        for (const [position, levels] of Object.entries(MODULAR_VALID_CELLS)) {
          for (const level of levels) {
            cells += 1;
            expect(modularVariants(report, factor, Number(position) as ModularPosition, level)).toHaveLength(4);
          }
        }
        expect(cells).toBe(23);
      });
    }

    it(`${report}: 368 textos sem percentuais, letras isoladas, empate ou títulos repetidos`, () => {
      let count = 0;
      const titles = new Set<string>();
      for (const factor of DIMENSIONS) {
        for (const [position, levels] of Object.entries(MODULAR_VALID_CELLS)) {
          for (const level of levels) {
            for (const variant of modularVariants(report, factor, Number(position) as ModularPosition, level)) {
              count += 1;
              expect(titles.has(variant.titulo)).toBe(false);
              titles.add(variant.titulo);
              for (const field of FIELDS) {
                const text = variant[field];
                expect(text, `${factor}/${position}-${level}/${field}: ${text}`).not.toMatch(/(^|[\s(,;:])[DISC](?=[\s.,;:!?)]|$)/);
                expect(text, text).not.toMatch(/\d[\d,.]*\s*%/);
                expect(text, text).not.toMatch(/\b(empate|iguais)\b/i);
                expect(text, text).not.toMatch(/\btrinta dias\b/i);
              }
            }
          }
        }
      }
      expect(count).toBe(368);
    });

    it(`${report}: nenhuma sequência de seis palavras ocorre mais de três vezes por fator`, () => {
      for (const factor of DIMENSIONS) {
        const counts = new Map<string, number>();
        for (const [position, levels] of Object.entries(MODULAR_VALID_CELLS)) {
          for (const level of levels) {
            for (const variant of modularVariants(report, factor, Number(position) as ModularPosition, level)) {
              for (const field of FIELDS) {
                const words = variant[field].toLocaleLowerCase("pt-BR").replace(/em 30 dias/g, "").split(/\s+/);
                for (let index = 0; index + 6 <= words.length; index += 1) {
                  const key = words.slice(index, index + 6).join(" ");
                  counts.set(key, (counts.get(key) ?? 0) + 1);
                }
              }
            }
          }
        }
        expect([...counts].filter(([, total]) => total > 3), `${report} ${factor}`).toEqual([]);
      }
    });
  }

  it("o mesmo ID e a mesma posição sempre selecionam a mesma variação", () => {
    const first = modularDiagnostic("premium", "D", 1, 6, "avaliacao-estavel", "natural:comportamento");
    const again = modularDiagnostic("premium", "D", 1, 6, "avaliacao-estavel", "natural:comportamento");
    expect(again).toEqual(first);
  });

  it("IDs diferentes alcançam as quatro variações do diagnóstico", () => {
    for (const report of REPORTS) {
      const variants = new Set(Array.from({ length: 80 }, (_, index) =>
        modularDiagnostic(report, "I", 2, 7, `avaliacao-${index}`, "natural:equipe").variant));
      expect([...variants].sort()).toEqual([1, 2, 3, 4]);
    }
  });

  it("faixas diferentes alteram o diagnóstico selecionado", () => {
    const low = modularDiagnostic("technical", "D", 4, 1, "mesmo-id");
    const dominant = modularDiagnostic("technical", "D", 1, 8, "mesmo-id");
    expect(low.key).toBe("4-1");
    expect(dominant.key).toBe("1-8");
    expect(low.leitura).not.toBe(dominant.leitura);
  });
});
