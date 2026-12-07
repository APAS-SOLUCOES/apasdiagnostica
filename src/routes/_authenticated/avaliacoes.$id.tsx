import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { Copy, FileText, Loader2, Printer } from "lucide-react";
import { toast } from "sonner";
import { getAssessmentDetail } from "@/lib/apas.functions";
import { AppShell } from "@/components/apas/AppShell";
import { DiscTechnicalPanel } from "@/components/apas/DiscTechnicalPanel";
import RelatorioDISC, { type RelatorioDados } from "@/components/apas/RelatorioDISC";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { ScoreResult } from "@/lib/disc/scoring";
import { normalizeDiscScores } from "@/lib/disc/normalize-result";
import { getPremiumReportNarrative } from "@/lib/disc/report-narrative-presentation";
import DIMENSION_CONTENT from "@/lib/disc/premium-factor-text.json";
import sectionText from "@/lib/disc/premium-section-text.json";

export const Route = createFileRoute("/_authenticated/avaliacoes/$id")({
  head: () => ({
    meta: [
      { title: "Detalhe da avaliação — APAS DISC Profile" },
      {
        name: "description",
        content: "Relatório individual premium e leitura técnica protegida da avaliação comportamental.",
      },
      { property: "og:title", content: "Detalhe da avaliação — APAS DISC Profile" },
      {
        property: "og:description",
        content: "Painel protegido do especialista com indicadores e relatório APAS DISC.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DetalhePage,
});

function DetalhePage() {
  const { id } = Route.useParams();
  const get = useServerFn(getAssessmentDetail);
  const q = useQuery({ queryKey: ["assessment", id], queryFn: () => get({ data: { id } }) });

  if (q.isLoading) {
    return (
      <AppShell title="Avaliação">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> Carregando…
        </div>
      </AppShell>
    );
  }

  if (q.isError || !q.data) {
    return (
      <AppShell title="Avaliação não encontrada">
        <Button asChild variant="outline">
          <Link to="/dashboard">Voltar ao dashboard</Link>
        </Button>
      </AppShell>
    );
  }

  const { assessment, result } = q.data;
  const scores = normalizeDiscScores((result?.scores as unknown as ScoreResult) ?? null);
  const link =
    typeof window !== "undefined" ? `${window.location.origin}/a/${assessment.token}` : "";

  const relatorioDados: RelatorioDados | null = scores
    ? (() => {
        const natural = scores.natural.percent;
        const adapted = scores.adapted.percent;
        const social = scores.social.percent;
        const narrative = getPremiumReportNarrative(scores, assessment.id);
        const modular = narrative.modular;
        const p = scores.predominant;
        const s = scores.secondary;
        const sections = sectionText as Record<string, typeof sectionText.DI>;
        const editorial = sections[scores.combination] ?? sections[`${p}${s}`] ?? sectionText.DI;
        const factorName = (f: keyof typeof adapted) =>
          f === "D" ? "Dominância" : f === "I" ? "Influência" : f === "S" ? "Estabilidade" : "Conformidade";
        const intensity = narrative.title.split(" · ")[1] ?? "presente";
        const modularCards = (section: keyof NonNullable<typeof modular>["sections"], tones: Array<"verde" | "laranja" | "vermelho" | "azul" | "escuro">) =>
          modular?.sections[section].entries.map((entry, index) => ({
            titulo: `${factorName(entry.factor)} · ${entry.diagnostic.titulo}`,
            texto: entry.text,
            cor: tones[index % tones.length] ?? "escuro" as const,
          }));
        const planeTitles = (plane: "adapted" | "social") => modular?.planes[plane]
          .map((entry) => `${factorName(entry.factor)}: ${entry.diagnostic.titulo}`)
          .join("; ") ?? "";
        const paginas: RelatorioDados["paginas"] = {
          pontosFortes: {
            secao: "Seus pontos fortes",
            titulo: "Seus pontos fortes",
            subtitulo: "Recursos que você já leva com você",
            intro: "Você pode reconhecer essas contribuições em entregas que já realizou. Observe em que situação cada uma faz diferença.",
            cards: modularCards("comportamento", ["verde"]) ?? narrative.best.slice(0, 4).map((texto, index) => ({ titulo: texto, texto: DIMENSION_CONTENT[p].characteristics[index] ?? narrative.essence, cor: "verde" as const })),
            nota: { titulo: "No contexto", texto: modular?.relation ?? editorial.strengthContext },
          },
          atencao: {
            secao: "O que pode exigir mais atenção",
            titulo: "O que pode exigir mais atenção",
            subtitulo: "Equilíbrio também é resultado",
            intro: "Uma força nem sempre atende a toda situação. Perceber seus excessos abre espaço para ajustes, sem diminuir o que você tem de bom.",
            cards: modularCards("pressao", ["vermelho", "laranja"]) ?? narrative.excess.slice(0, 3).map((texto) => ({ titulo: "Vale observar", texto, cor: "vermelho" as const })),
            nota: { titulo: "Lembre-se", texto: "Leia esses cuidados como possibilidades de ajuste, não como defeitos ou conclusões sobre quem você é." },
          },
          percebido: {
            secao: "Como você pode ser percebido",
            titulo: "Como você pode ser percebido",
            subtitulo: "A impressão que você provoca nos outros",
            intro: modular ? modular.leaderChange : narrative.perceived
              .replace("Os dois fatores estão lado a lado; você pode alternar o ponto de partida conforme a situação.", "Os outros podem perceber diferentes maneiras de você entrar na conversa, conforme o que a situação pede.")
              .replace("Os dois fatores aparecem próximos e oferecem caminhos igualmente acessíveis a você.", "Sua participação pode reunir abordagens próximas; deixar clara sua intenção ajuda os outros a acompanhar essa alternância.")
              .replace("Há uma direção um pouco mais frequente, com participação relevante do segundo recurso.", "Uma abordagem pode aparecer um pouco mais nas suas interações, sem deixar de lado outras formas de participar.")
              .replace("Seu primeiro recurso tende a orientar a resposta; o segundo ajuda a ajustar o percurso.", "A forma como você inicia uma resposta pode marcar a impressão que deixa; abrir espaço à contribuição dos outros ajuda a calibrar esse impacto.")
              .replace("A preferência principal fica mais nítida, sem eliminar a contribuição complementar.", "Seu modo mais habitual de participar pode ser facilmente reconhecido; mostrar disponibilidade para outra abordagem amplia o diálogo.")
              .replace("A direção principal é especialmente definida; vale dar espaço intencional ao recurso complementar.", "Seu estilo pode deixar uma impressão especialmente nítida; acolher outros ritmos ajuda a evitar que essa presença limite a participação."),
            cards: modularCards("mudanca", ["vermelho", "escuro", "laranja", "azul"]) ?? [
              { titulo: "Nas relações", texto: narrative.situations?.relationships, cor: "vermelho" as const },
              { titulo: "Na comunicação", texto: editorial.perceivedCommunication, cor: "escuro" as const },
              { titulo: "Sob pressão", texto: narrative.pressure, cor: "laranja" as const },
              { titulo: "Na mudança", texto: narrative.change, cor: "azul" as const },
            ],
          },
          comunicacao: {
            secao: "Comunicação",
            titulo: "Comunicação",
            subtitulo: "Como você tende a se expressar",
            intro: modular?.relation ?? narrative.communication,
            colunas: 2,
            cards: modularCards("comunicacao", ["verde", "laranja", "vermelho", "azul"]) ?? [
              { titulo: "Quando está no seu melhor", texto: editorial.communicationBest, cor: "verde" as const },
              { titulo: "Vale observar", texto: editorial.communicationWatch, cor: "laranja" as const },
              { titulo: "Ponto de atenção", texto: editorial.communicationAttention, cor: "vermelho" as const },
              { titulo: "Experimente", texto: editorial.communicationPractice, cor: "azul" as const },
            ],
          },
          decisao: {
            secao: "Decisão",
            titulo: "Decisão",
            subtitulo: "Como você tende a escolher",
            intro: modular?.leaderChange ?? narrative.decision,
            cards: modularCards("decisao", ["verde", "laranja", "vermelho", "azul"]) ?? [
              { titulo: "No seu melhor", texto: editorial.decisionBest, cor: "verde" as const },
              { titulo: "Vale observar", texto: editorial.decisionWatch, cor: "laranja" as const },
              { titulo: "Ponto de atenção", texto: editorial.decisionAttention, cor: "vermelho" as const },
              { titulo: "Dica", texto: editorial.decisionPractice, cor: "azul" as const },
            ],
          },
          relacionamentos: {
            secao: "Relacionamentos e equipe",
            titulo: "Relacionamentos e equipe",
            subtitulo: "Juntos, os resultados vão mais longe",
            intro: modular ? "Os quatro fatores contribuem em uma ordem própria; observe como cada recurso participa da cooperação e dos acordos de trabalho." : narrative.team,
            cards: modularCards("equipe", ["verde", "laranja", "vermelho", "azul"]) ?? [
              { titulo: "O que te fortalece", texto: narrative.leadership, cor: "verde" as const },
              { titulo: "Vale observar", texto: editorial.teamWatch, cor: "laranja" as const },
              { titulo: "Ponto de atenção", texto: editorial.teamAttention, cor: "vermelho" as const },
              { titulo: "Experimente", texto: editorial.teamPractice, cor: "azul" as const },
            ],
          },
          desenvolvimento: {
            secao: "Seu desenvolvimento",
            titulo: "Seu desenvolvimento",
            subtitulo: "Mais consciência, mais escolha",
            intro: modular?.adaptation.text ?? "O desenvolvimento não exige negar o seu estilo. Exige ampliar opções para responder melhor ao que cada situação pede.",
            cards: modularCards("desenvolvimento", ["vermelho", "laranja", "vermelho", "azul"]) ?? [
              { titulo: "O que já está no seu repertório", texto: editorial.developmentResource, cor: "vermelho" as const },
              { titulo: "O que pode ser ajustado", texto: editorial.developmentAdjust, cor: "laranja" as const },
              { titulo: "O que pode ser ampliado", texto: editorial.developmentExpand, cor: "vermelho" as const },
              { titulo: "O que pode gerar mais resultado", texto: editorial.developmentResult, cor: "azul" as const },
            ],
            experimento: true,
          },
          destino: {
            secao: "Seu perfil não é um destino",
            titulo: "Seu perfil não é um destino",
            subtitulo: "Seu resultado descreve tendências. Suas escolhas definem como você as utiliza.",
            intro: "O APAS DISC revela tendências sobre como você tende a agir, se comunicar, tomar decisões e se relacionar.",
            destaque: {
              fatores: [
                { letra: p, valor: adapted[p], rotulo: factorName(p) },
                { letra: s, valor: adapted[s], rotulo: factorName(s) },
              ],
              titulo: narrative.title.split(" · ")[0] ?? narrative.title,
              texto: modular ? modular.planes.social.map((entry) => entry.text).join(" ") : narrative.profilePortrait ?? narrative.essence ?? "",
            },
            cards: [
              { titulo: "O que levar com você", texto: "Os quatro fatores DISC fazem parte do seu repertório.", cor: "verde" as const },
              { titulo: "O próximo passo", texto: modular?.planes.adapted[0]?.text ?? editorial.finalStep, cor: "laranja" as const },
              { titulo: "Uma mensagem final", texto: "Você pode escolher o que repetir, o que ajustar e o que aprender. Seu próximo passo não precisa ser grande para fazer diferença.", cor: "azul" as const },
            ],
            nota: { texto: "O APAS DISC é uma ferramenta de análise de tendências comportamentais e não constitui diagnóstico psicológico, clínico ou psiquiátrico." },
          },
        };
        return {
          nome: assessment.candidate_name,
          cargo: assessment.role_title ?? undefined,
          data: assessment.submitted_at
            ? new Date(assessment.submitted_at).toLocaleDateString("pt-BR")
            : new Date(assessment.created_at).toLocaleDateString("pt-BR"),
          natural,
          adaptado: adapted,
          social,
          indiceAdaptacao: scores.adaptationIndex,
          introducao: {
            titulo: "Você não é um número.",
            paragrafos: [
              "Este relatório abre uma conversa sobre seu jeito de trabalhar, não uma definição de quem você é.",
              "Ao longo da leitura, você encontrará contribuições, cuidados e propostas de prática para levar ao cotidiano.",
              modular ? "Cada seção reúne os quatro fatores em sua ordem no plano Natural e transforma a leitura em exemplos e ações para o trabalho." : editorial.introduction,
            ],
            citacao: "Conhecer seu jeito de agir abre espaço para escolher o próximo passo.",
            referencia: "Este relatório é baseado em tendências comportamentais DISC. A leitura deve ser validada no contexto do avaliado.",
          },
          numeros: {
            descricao:
              factorName(p) + ": Natural " + natural[p].toFixed(1).replace(".", ",") + "% · Adaptado " +
              adapted[p].toFixed(1).replace(".", ",") + "% · Social " +
              social[p].toFixed(1).replace(".", ",") + "%",
            indiceTexto:
              "Índice de adaptação: " + scores.adaptationIndex.toFixed(1).replace(".", ",") +
              ". " + (scores.adaptationAlert
                ? "A diferença entre perspectivas merece uma conversa de contexto e validação."
                : "As diferenças entre perspectivas podem ser exploradas como flexibilidade contextual."),
            aviso: "Nenhuma perspectiva é melhor. Juntas, elas ajudam a compreender repertório e contexto.",
          },
          jeitoDeAgir: {
            titulo: narrative.title.split(" · ")[0] ?? narrative.title,
            subtitulo: "Combinação: " + (scores.combinationLabel ?? scores.combination),
            arquetipo: narrative.title.split(" · ")[0] ?? narrative.title,
            intensidade: intensity,
            paragrafos: modular
              ? [modular.sections.comportamento.entries[0]?.text ?? narrative.essence, modular.relation]
              : [narrative.essence, narrative.situations?.work ?? narrative.communication],
            destaqueTitulo: modular ? "Entre os planos" : "Olhar de pessoas",
            destaqueTexto: modular?.leaderChange ?? editorial.dailyImpact,
            resumo: modular ? `${planeTitles("adapted")}. ${modular.adaptation.text}` : editorial.dailySummary,
          },
          paginas,
        };
      })()
    : null;


  return (
    <AppShell
      title={assessment.candidate_name}
      description={[assessment.role_title, assessment.organizations?.name, assessment.context]
        .filter(Boolean)
        .join(" · ")}
      actions={
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => {
              void navigator.clipboard.writeText(link);
              toast.success("Link copiado.");
            }}
          >
            <Copy className="size-4" /> Copiar link
          </Button>
          <Button disabled={!scores} onClick={() => window.print()}>
            <Printer className="size-4" /> Gerar PDF
          </Button>
          {scores && <Button asChild variant="outline"><Link to="/relatorios-disc/$id/tecnico" params={{ id }}><FileText className="size-4" /> Gerar/Imprimir relatório técnico</Link></Button>}
        </div>
      }
    >
      <div className="grid gap-6 print:hidden lg:grid-cols-3">
        <div className="rounded-lg border border-border bg-card p-5 lg:col-span-1">
          <p className="eyebrow">Situação</p>
          <div className="mt-2 space-y-2 text-sm">
            <p>
              Status: <Badge variant="secondary">{assessment.status}</Badge>
            </p>
            <p className="text-muted-foreground">E-mail: {assessment.candidate_email}</p>
            <p className="text-muted-foreground">
              WhatsApp: {assessment.candidate_whatsapp || "—"}
            </p>
            <p className="text-muted-foreground">
              Criada em {new Date(assessment.created_at).toLocaleString("pt-BR")}
            </p>
            <p className="text-muted-foreground">
              Concluída em{" "}
              {assessment.submitted_at
                ? new Date(assessment.submitted_at).toLocaleString("pt-BR")
                : "—"}
            </p>
            <p className="text-muted-foreground">
              Instrumento: {assessment.instrument_version || "padrão"}
            </p>
          </div>
        </div>

        {scores ? (
          <div className="rounded-lg border border-border bg-card p-5 lg:col-span-2">
            <p className="eyebrow">Documentos disponíveis</p>
            <h2 className="mt-1 font-display text-xl font-semibold">Relatório individual premium concluído</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">A prévia completa aparece abaixo. O PDF contém somente as 12 páginas do relatório do avaliado; dados técnicos, navegação e controles são excluídos da impressão.</p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted-foreground"><Badge variant="outline">12 páginas</Badge><Badge variant="outline">Sem respostas brutas</Badge><Badge variant="outline">Área técnica protegida</Badge></div>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border p-5 text-sm text-muted-foreground lg:col-span-2">
            Aguardando as respostas do avaliado. Compartilhe o link e o resultado aparecerá aqui
            automaticamente.
          </div>
        )}
      </div>

      {scores && (
        <>
          <section className="mt-8 print:hidden" aria-labelledby="technical-title">
            <div className="mb-4"><p className="eyebrow">Uso exclusivo do especialista</p><h2 id="technical-title" className="mt-1 font-display text-xl font-semibold">Relatório técnico e roteiro de devolutiva</h2><p className="mt-2 text-sm text-muted-foreground">Indicadores de apoio à análise profissional. Esta área não integra o PDF individual.</p></div>
            <DiscTechnicalPanel assessment={assessment} scores={scores} computedAt={result?.computed_at ?? null} />
          </section>
          <section className="mt-10">
            {relatorioDados ? <RelatorioDISC dados={relatorioDados} /> : null}
          </section>
        </>
      )}
    </AppShell>
  );
}
