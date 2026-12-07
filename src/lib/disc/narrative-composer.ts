import { getAdaptiveNarrative } from "./adaptive-content";
import { DIMENSION_NAMES, type Dimension } from "./instrument";
import {
  modularDiagnostic,
  MODULAR_SECTIONS,
  type ModularPosition,
  type ModularReport,
  type ModularSection,
  type SelectedModularDiagnostic,
} from "./modular-library";
import { buildProfileSignals, type AdaptationBand, type Plane, type PlaneSignals, type ProfileSignals } from "./profile-signals";
import type { CombinationNarrative } from "./report-content";
import type { ScoreResult } from "./scoring";

export type ModularEntry = {
  factor: Dimension;
  position: ModularPosition;
  diagnostic: SelectedModularDiagnostic;
  text: string;
};

export type ModularPlaneEntry = {
  factor: Dimension;
  diagnostic: SelectedModularDiagnostic;
  text: string;
};

export type ModularSectionContent = {
  key: ModularSection;
  entries: ModularEntry[];
};

export type ModularNarrativeData = {
  sections: Record<ModularSection, ModularSectionContent>;
  planes: Record<Plane, ModularPlaneEntry[]>;
  relation: string;
  leaderChange: string;
  adaptation: {
    band: AdaptationBand;
    mostShifted: Dimension;
    text: string;
  };
};

export type ReportNarrative = CombinationNarrative & { modular?: ModularNarrativeData };

const SECTION_FIELD: Record<ModularSection, "leitura" | "atencao" | "acao"> = {
  comportamento: "leitura",
  comunicacao: "leitura",
  decisao: "acao",
  pressao: "atencao",
  mudanca: "leitura",
  equipe: "leitura",
  desenvolvimento: "acao",
};

const APPROACH_PREMIUM: Record<Dimension, string> = {
  D: "definir a direção",
  I: "criar conexão",
  S: "sustentar o ritmo",
  C: "examinar os critérios",
};
const APPROACH_TECHNICAL: Record<Dimension, string> = {
  D: "a condução",
  I: "a mobilização",
  S: "a continuidade",
  C: "a verificação",
};

function firstSentence(text: string) {
  return text.split(/(?<=[.!?])\s+/)[0]?.trim() ?? text;
}

function diagnosticsForPlane(
  report: ModularReport,
  plane: Plane,
  signals: PlaneSignals,
  assessmentId: string,
  slot: string,
) {
  return signals.order.map((factor, index) => {
    const position = (index + 1) as ModularPosition;
    return {
      factor,
      diagnostic: modularDiagnostic(report, factor, position, signals.levels[factor], assessmentId, slot),
    };
  });
}

function relationText(report: ModularReport, scores: ScoreResult, signals: ProfileSignals) {
  const natural = signals.planes.natural;
  const [first, second] = natural.order;
  if (!first || !second) return "";
  if ((Object.values(scores.natural.percent) as number[]).every((value) => value === 25)) {
    return report === "premium"
      ? "No plano Natural, Dominância, Influência, Estabilidade e Conformidade aparecem com a mesma intensidade, ampliando as opções de resposta conforme cada situação."
      : "No plano Natural, Dominância, Influência, Estabilidade e Conformidade apresentam a mesma intensidade; a leitura gerencial considera o repertório completo, sem direção predominante.";
  }
  const gap = natural.gap12Band;
  if (report === "premium") {
    const base = `Sua resposta começa por ${APPROACH_PREMIUM[first]}, associado à ${DIMENSION_NAMES[first]}, e encontra em ${DIMENSION_NAMES[second]} um complemento para ${APPROACH_PREMIUM[second]}.`;
    const ending = {
      disputa: "Os dois recursos aparecem próximos e podem alternar a condução conforme a situação.",
      leve: "O primeiro recurso aparece um pouco mais, sem retirar espaço do segundo.",
      clara: "O primeiro recurso orienta a resposta, enquanto o segundo ajusta o percurso.",
      muito_marcante: "O primeiro recurso assume a direção, e o segundo entra de forma mais pontual.",
    }[gap];
    return `${base} ${ending}`;
  }
  const base = `A relação entre ${DIMENSION_NAMES[first]} e ${DIMENSION_NAMES[second]} combina ${APPROACH_TECHNICAL[first]} como entrada e ${APPROACH_TECHNICAL[second]} como apoio.`;
  const ending = {
    disputa: "A proximidade entre os fatores favorece alternância conforme a demanda.",
    leve: "Há direção inicial leve, com participação relevante do recurso secundário.",
    clara: "A gestão deve reconhecer a direção principal sem suprimir o complemento.",
    muito_marcante: "A diferença de intensidade recomenda criar espaços deliberados para o recurso secundário.",
  }[gap];
  return `${base} ${ending}`;
}

function shiftText(report: ModularReport, signals: ProfileSignals, factor: Dimension, plane: "adapted" | "social") {
  const shift = plane === "adapted" ? signals.shifts[factor].toAdapted : signals.shifts[factor].toSocial;
  const planeName = plane === "adapted" ? "Adaptado" : "Social";
  const factorName = DIMENSION_NAMES[factor];
  if (shift.direction === "estavel") {
    return report === "premium"
      ? `No plano ${planeName}, ${factorName} permanece próxima do Natural.`
      : `No plano ${planeName}, ${factorName} mantém intensidade próxima à do Natural.`;
  }
  const size = { estavel: "de forma estável", leve: "de forma leve", claro: "de forma clara", forte: "com intensidade expressiva" }[shift.size];
  if (report === "premium") {
    return shift.direction === "sobe"
      ? `No plano ${planeName}, ${factorName} ganha espaço ${size} em relação ao Natural.`
      : `No plano ${planeName}, ${factorName} cede espaço ${size} em relação ao Natural.`;
  }
  return shift.direction === "sobe"
    ? `No plano ${planeName}, ${factorName} apresenta aumento ${size} em relação ao Natural.`
    : `No plano ${planeName}, ${factorName} apresenta redução ${size} em relação ao Natural.`;
}

function leaderChangeText(report: ModularReport, signals: ProfileSignals) {
  const change = signals.leaderChange;
  if (!change) {
    return report === "premium"
      ? "A ordem de entrada dos fatores permanece estável entre os planos; os deslocamentos mostram ajustes de intensidade no contexto."
      : "A ordem dos fatores permanece estável entre os planos; acompanhe os deslocamentos de intensidade sem inferir mudança de direção.";
  }
  const natural = DIMENSION_NAMES[change.natural];
  const adapted = DIMENSION_NAMES[change.adapted];
  const social = DIMENSION_NAMES[change.social];
  if (change.adapted === change.social) {
    return report === "premium"
      ? `No Natural, ${natural} abre sua resposta; nos planos Adaptado e Social, ${adapted} passa a ocupar essa entrada. Observe o que o contexto solicita nessa mudança.`
      : `A entrada muda de ${natural} no Natural para ${adapted} nos planos Adaptado e Social. Investigue as demandas contextuais associadas à alteração.`;
  }
  return report === "premium"
    ? `Sua entrada muda de ${natural} no Natural para ${adapted} no Adaptado e ${social} no Social. Cada contexto chama um recurso diferente.`
    : `A entrada muda de ${natural} no Natural para ${adapted} no Adaptado e ${social} no Social. Compare as exigências de cada contexto antes de orientar a atuação.`;
}

function adaptationText(report: ModularReport, signals: ProfileSignals) {
  const { band, mostShifted } = signals.adaptation;
  const factor = DIMENSION_NAMES[mostShifted];
  if (report === "premium") {
    const text = {
      baixo: `Os planos Natural e Social permanecem próximos. Observe se essa continuidade permite agir com espontaneidade, especialmente em ${factor}, fator com maior deslocamento.`,
      moderado: `Os planos Natural e Social mostram ajustes pontuais. Converse sobre o contexto de ${factor}, fator com maior deslocamento, sem presumir desgaste.`,
      alto: `A distância entre Natural e Social merece uma conversa cuidadosa. Investigue o que o ambiente pede em ${factor}, fator com maior deslocamento, e se o esforço é sustentável.`,
      muito_alto: `A distância entre Natural e Social é expressiva. Priorize uma conversa sobre as exigências em ${factor}, fator com maior deslocamento, e acolha possíveis sinais de esforço continuado.`,
    }[band];
    return text;
  }
  return {
    baixo: `Os planos Natural e Social estão próximos. ${factor} concentra o maior deslocamento, sem indicar sobrecarga automática; acompanhe o contexto.`,
    moderado: `Os planos Natural e Social apresentam ajuste moderado. Examine as demandas sobre ${factor}, fator com maior deslocamento, em conversas de acompanhamento.`,
    alto: `Os planos Natural e Social estão distantes. Investigue as exigências sobre ${factor}, fator com maior deslocamento, e a sustentabilidade do ajuste.`,
    muito_alto: `A distância entre Natural e Social é muito alta. Priorize a investigação das demandas sobre ${factor}, fator com maior deslocamento, e verifique sinais de esforço continuado.`,
  }[band];
}

/** Builds report-only wording from saved scores. It never mutates scores or classification. */
export function composeModularNarrative(
  report: ModularReport,
  scores: ScoreResult,
  assessmentId: string,
): ReportNarrative {
  const signals = buildProfileSignals(scores);
  const planes = Object.fromEntries((["natural", "adapted", "social"] as Plane[]).map((plane) => {
    const entries = diagnosticsForPlane(report, plane, signals.planes[plane], assessmentId, `${plane}:resumo`);
    return [plane, entries.map(({ factor, diagnostic }) => ({
      factor,
      diagnostic,
      text: plane === "natural"
        ? `${diagnostic.leitura} ${diagnostic.atencao} ${diagnostic.acao}`
        : `${diagnostic.titulo}. ${shiftText(report, signals, factor, plane)}`,
    }))];
  })) as Record<Plane, ModularPlaneEntry[]>;

  const sections = Object.fromEntries(MODULAR_SECTIONS.map((section) => {
    const entries = diagnosticsForPlane(report, "natural", signals.planes.natural, assessmentId, `natural:${section}`)
      .map(({ factor, diagnostic }) => ({
        factor,
        position: diagnostic.position,
        diagnostic,
        text: diagnostic[SECTION_FIELD[section]],
      }));
    return [section, { key: section, entries }];
  })) as Record<ModularSection, ModularSectionContent>;

  const relation = relationText(report, scores, signals);
  const leaderChange = leaderChangeText(report, signals);
  const adaptation = { ...signals.adaptation, text: adaptationText(report, signals) };
  const modular: ModularNarrativeData = { sections, planes, relation, leaderChange, adaptation };
  const join = (section: ModularSection) => sections[section].entries.map((entry) => entry.text).join(" ");
  const title = getAdaptiveNarrative(scores).title;
  const natural = sections.comportamento.entries;
  const developmentActions = sections.desenvolvimento.entries.map((entry) => entry.diagnostic.acao);

  return {
    title,
    essence: join("comportamento"),
    best: natural.map((entry) => entry.diagnostic.titulo),
    excess: sections.pressao.entries.map((entry) => entry.diagnostic.atencao),
    perceived: planes.social.map((entry) => entry.text).join(" "),
    communication: `${join("comunicacao")} ${relation}`,
    decision: join("decisao"),
    leadership: join("decisao"),
    team: join("equipe"),
    pressure: join("pressao"),
    change: join("mudanca"),
    experiments: developmentActions.slice(0, 3),
    profilePortrait: `${natural[0]?.diagnostic.leitura ?? relation} ${leaderChange}`,
    situations: {
      work: natural[0]?.diagnostic.leitura ?? relation,
      relationships: sections.equipe.entries[0]?.text ?? relation,
      decisions: sections.decisao.entries[0]?.text ?? relation,
      leadership: sections.decisao.entries[1]?.text ?? relation,
    },
    modular,
  };
}

export function shortModularText(text: string) {
  return firstSentence(text);
}
