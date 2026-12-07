import type { Dimension } from "./instrument";
import type { IntensityLevel } from "./profile-signals";
import { pickVariant } from "./text-variant";

/** Active modular wording by factor × ordered position × intensity band. */
export const MODULAR_SECTIONS = [
  "comportamento",
  "comunicacao",
  "decisao",
  "pressao",
  "mudanca",
  "equipe",
  "desenvolvimento",
] as const;
export type ModularSection = (typeof MODULAR_SECTIONS)[number];
export type ModularReport = "premium" | "technical";
export type ModularPosition = 1 | 2 | 3 | 4;

export type ModularVariant = {
  titulo: string;
  leitura: string;
  atencao: string;
  acao: string;
  status: string;
};

export type SelectedModularDiagnostic = ModularVariant & {
  key: string;
  factor: Dimension;
  report: ModularReport;
  position: ModularPosition;
  level: IntensityLevel;
  variant: number;
};

type LibraryFile = {
  factor: Dimension;
  report: ModularReport;
  status: string;
  diagnostics: Record<string, {
    position: ModularPosition;
    level: IntensityLevel;
    variants: Record<string, ModularVariant>;
  }>;
};

const files = import.meta.glob<LibraryFile>("./modular/drafts/*/*.json", { eager: true, import: "default" });

const LIBRARY: Record<ModularReport, Partial<Record<Dimension, Record<string, Record<string, ModularVariant>>>>> = {
  premium: {},
  technical: {},
};
for (const file of Object.values(files)) {
  const target = (LIBRARY[file.report][file.factor] ??= {});
  for (const [key, cell] of Object.entries(file.diagnostics)) {
    target[key] = { ...target[key], ...cell.variants };
  }
}

export const MODULAR_VALID_CELLS: Record<ModularPosition, IntensityLevel[]> = {
  1: [4, 5, 6, 7, 8],
  2: [1, 2, 3, 4, 5, 6, 7, 8],
  3: [1, 2, 3, 4, 5, 6],
  4: [1, 2, 3, 4],
};

/** Enabled only in this working version; the legacy narrative remains available for reversal. */
export const MODULAR_NARRATIVE_ENABLED = true;

export function modularVariants(
  report: ModularReport,
  factor: Dimension,
  position: ModularPosition,
  level: IntensityLevel,
) {
  const variants = LIBRARY[report][factor]?.[`${position}-${level}`] ?? {};
  return Object.entries(variants)
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([, variant]) => variant);
}

export function hasModularFactor(report: ModularReport, factor: Dimension) {
  return (Object.entries(MODULAR_VALID_CELLS) as [string, IntensityLevel[]][]).every(([position, levels]) =>
    levels.every((level) => modularVariants(report, factor, Number(position) as ModularPosition, level).length === 4));
}

export function modularDiagnostic(
  report: ModularReport,
  factor: Dimension,
  position: ModularPosition,
  level: IntensityLevel,
  assessmentId: string,
  slot = "diagnostico",
): SelectedModularDiagnostic {
  const key = `${position}-${level}`;
  const variants = LIBRARY[report][factor]?.[key];
  if (!variants) throw new Error(`Diagnóstico modular ausente: ${report}/${factor}/${key}.`);
  const entries = Object.entries(variants).sort(([a], [b]) => Number(a) - Number(b));
  if (entries.length !== 4) throw new Error(`Diagnóstico modular incompleto: ${report}/${factor}/${key}.`);
  const selected = pickVariant(entries, assessmentId, `${report}:${factor}:${key}:${slot}`);
  const [variant, diagnostic] = selected;
  return { ...diagnostic, key, factor, report, position, level, variant: Number(variant) };
}
