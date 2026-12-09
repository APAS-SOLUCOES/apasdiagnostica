# Roadmap — APAS DIAGNÓSTICA

Evolução do projeto APAS DISC Profile para a plataforma **APAS DIAGNÓSTICA** (diagnósticos empresariais, comportamentais e de pessoas). O módulo DISC existente é preservado como instrumento da plataforma.

## Em andamento
- [x] Adicionar os textos aprovados à página 2 do Premium e do Técnico, preservando o conteúdo existente; tela, celular e PDFs A4 de 12/10 páginas validados somente na prévia com avaliações de teste existentes, sem publicar.
- [x] Limitar o primeiro nome a uma vez por seção do Técnico e remover o bloco “Como o perfil é definido” e seus helpers exclusivos; 59 testes, 12 combinações e avaliação DI autenticada com PDF de dez folhas A4 conferidos; Premium/individual e CSS intactos, sem publicar.
- [x] Neutralizar pronomes fixos do Técnico em todas as fontes e perfis; 33 testes passaram e dois PDFs CD simulados autenticados conferidos (Premium 12/Técnico 10 A4), sem publicar.
- [x] Aplicar oito ajustes editoriais globais Premium/Técnico do anexo: introdução genérica, resumo numérico rotulado, menos repetição, orientação explícita ao líder e experimentos em linhas; avaliação real autenticada e DI/ID/DS/IC/SC/CD simulados, 14 PDFs A4 12/10, 33 testes e prévia OK; arquivos protegidos intactos, sem publicação.
- [x] Ajustar variedade editorial do Técnico e vivacidade do Premium em fontes textuais isoladas; DI real e ID/IC/SD/CI simulados conferidos nos dois relatórios, 33 testes e dez PDFs 12/10 A4 sem texto fora da folha; percentuais somente página 3, arquivos protegidos intactos, sem publicação.
- [x] Reescrever a camada editorial isolada do Premium e Técnico para D/I/S/C e 12 combinações; fontes textuais separadas, seleção adaptativa e arquétipos preservados; DI real e DI/IS/CD/DS/SC simulados renderizados, PDFs A4 12/10 e percentuais somente página 3; sem publicação.
- [x] Remover percentuais e diferenças em pontos das narrativas dos dois relatórios ativos em D/I/S/C e nas 12 combinações; página 3 quantitativa e índice Técnico preservados, arquétipo unificado por adaptive.title; DI real e IS/CD simulados conferidos nos dois relatórios, 28 testes e seis PDFs A4 (12/10 folhas), arquivos protegidos intactos; sem publicação.
- [x] Retornar o Premium à apresentação de f125a00 (a mesma que entregou os tamanhos de fonte do PDF Técnico); 12 páginas autenticadas, Técnico com 10 folhas A4 e corpo em 10,5 pt, 25 testes, tipos e build OK; sem publicação.
- [ ] Reaplicar a apresentação editorial de d7130d55291c259b012d24c0202885d7148bb7d8 quando as fotos existirem; bloqueio: capa.png e p02–p12.png ausentes em public/relatorios/img/.
- [x] Aplicar tamanhos absolutos maiores apenas no PDF Técnico; tela idêntica, avaliação autenticada e 24 variações curtas/longas com dez folhas A4 sem overflow; nenhuma exceção de fonte.
- [x] Explicitar em pt a escala compartilhada da impressão do DISC Técnico; tela idêntica, 24 variações sem overflow e 24 PDFs de 10 folhas A4; sem publicação.
- [x] Ampliar somente a tipografia do DISC Técnico (+18%); validar 24 variações, todas as seções, tela e PDF autenticado de 10 folhas A4; sem publicação.
- [ ] Corrigir os erros de TypeScript da prévia sem alterar a apresentação DISC, os cálculos ou a publicação; confirmar o estado da instalação.
- [x] Inspeção concluída (06/09): código atual = DISC completo (`apas.functions.ts`, `public.functions.ts`, rotas `/dashboard`, `/avaliacoes/*`, `/empresas`, `/instrumento`, `/a/$token`), tabelas `assessments/*`, `instruments`, `organizations`, roles `admin|coach`. **Nada do módulo empresarial existe ainda no código nem no banco.**
- [ ] **Localizar as 70 perguntas V3** no histórico da conversa (chat_search: "V3", "L01", "Liderança"). Regra confirmada pelo usuário: L01 é inversa; pesos V3 são 2 e 3; N/A fora do cálculo. Se o texto não estiver acessível, criar estrutura + tela de carga e sinalizar pendência — NÃO inventar perguntas.
- [ ] **Rebrand** para "APAS DIAGNÓSTICA — Plataforma de Diagnósticos Empresariais, Comportamentais e de Pessoas" (AppShell, landing `/`, `/auth`, `__root` lang pt-BR, heads). DISC vira módulo/instrumento.
- [ ] **Banco (migração)**: tabelas normalizadas `diag_instruments` (versões + engine_config), `diag_dimensions`, `diag_questions` (peso 1/2/3, direção direta/inversa, N/A), `participants`, `diag_applications` (token exclusivo, status pending → in_progress → submitted → in_review → validated → released), `diag_application_answers`, `diag_pre_diagnostics`, `diag_reports`, `diag_audit_log`; enum `app_role` + valor `client`; GRANTs + RLS por analista/admin. Seed: instrumento "Diagnóstico Empresarial APAS" V3 com 10 dimensões (Liderança 8, Estratégia 7, Gestão 7, Processos 7, Pessoas 7, Cultura 7, Comunicação 6, Mercado e Clientes 7, Inovação e Adaptabilidade 7, Resultados e Sustentabilidade 7 = 70), 10 perfis de estágio (Namoro 85/20/30/15 … Declínio 15/30/20/15 — Flex/Controle/Integração/Sustentação), indicadores/padrões V1 configuráveis. Regra: estágio "Morte/Declínio crítico" nunca liberado automaticamente — usar "risco crítico de viabilidade organizacional" e exigir validação do analista.
- [ ] **Motor V1** (`src/lib/diagnostica/engine.ts`): respostas → pontuação ponderada por dimensão (direção inversa = 6−valor; N/A excluído) → 4 eixos via matriz configurável → padrões/indicadores por regras configuráveis → afinidade com 10 estágios (40% eixos + 40% padrões + 20% indicadores críticos) → predominante + secundário + zona de transição + confiança (separação top1/top2, coerência, % N/A). Sem média simples das 70. Tudo parametrizado no engine_config (marcado V1 calibrável).
- [ ] **Server functions**: `src/lib/diagnostica.functions.ts` (analista, requireSupabaseAuth) e `src/lib/diagnostica-public.functions.ts` (fluxo público por token via client.server, como public.functions.ts do DISC).
- [ ] **Rotas autenticadas**: `/dashboard` (visão plataforma: DISC + Empresarial), `/instrumentos` (lista os 2 instrumentos), `/instrumentos/empresarial` (editor de dimensões/perguntas/pesos/direção + engine_config), `/participantes` (CRUD), `/aplicacoes` (lista), `/aplicacoes/nova` (instrumento → empresa → participante → token/link com botões e-mail/WhatsApp), `/aplicacoes/$id` (status, respostas, pré-diagnóstico com gráficos de dimensões/eixos/afinidade, validação com notas, liberação, auditoria), `/aplicacoes/$id/relatorio` (relatório premium imprimível, liberado ou pré-visualização do analista).
- [ ] **Rota pública** `/q/$token`: identidade APAS, consentimento LGPD, escala 1–5 + N/A, etapas por dimensão, progresso, retomada local, validação, confirmação sem resultado; estados de token inválido/indisponível/concluído.
- [ ] **AppShell/nav**: rebrand APAS DIAGNÓSTICA; nav Dashboard · Aplicações · DISC · Empresas · Participantes · Instrumentos. Landing `/` atualizada. head() únicos por rota.
- [ ] Verificação: typecheck, screenshots Playwright do fluxo completo.

## Preparado para fases seguintes (não implementar sem pedir)
- Portal do Cliente/Empresa (role `client`) com acesso somente a relatórios liberados.
- PDF premium definitivo, envio por e-mail/WhatsApp, pagamento.
- Importação do texto oficial das 70 perguntas V3 (não inventar como definitivas).
- Comparação candidato × vaga e consolidação por empresa (DISC).

## Decisões a validar com o usuário
- Perguntas seed são texto de trabalho provisório (editáveis em /instrumentos/empresarial), não o V3 oficial.
- Pesos dos eixos por dimensão e regras de padrões/indicadores são parâmetros V1 calibráveis.

## Evolução premium APAS DISC
- [x] Evoluir relatório DISC individual para versão premium impressa
- [x] Separar e enriquecer área técnica e guia de devolutiva, sem respostas brutas
- [ ] Validar acesso, fluxo DISC, diagnóstico empresarial, testes e build
- [x] Plano premium aprovado pelo usuário; implementar sem nova rodada de planejamento
- [ ] Revisar e versionar o instrumento APAS DISC 1.2 com 24 blocos claros e balanceados
- [ ] Versionar o scoring 1.2 para forced-choice, proximidade e combinação ordenada
- [ ] Separar análise técnica e relatório liberado, com validação e liberação explícitas
- [ ] Preparar entrega por e-mail sem simular envio enquanto o domínio não estiver configurado
- [ ] Cobrir motor, acesso, release, privacidade e disponibilidade de e-mail com testes
- [ ] Recuperar a composição editorial ilustrada e alternada do relatório individual de 12 páginas
- [ ] Criar documento técnico A4 separado, protegido e imprimível, sem dados proprietários ou respostas brutas
- [ ] Inserir orientação de resposta antes do primeiro bloco DISC sem alterar o instrumento
- [ ] Validar impressão A4 dos dois documentos, rotas protegidas, testes e build

## Revisão editorial do Técnico (out/2026)
- [x] Técnico: nome do avaliado/omissão em vez de "a pessoa", fatores padronizados "Nome (X)", frases diretas, sem repetições, para todos os perfis
- [x] Técnico: nota da regra predominante/secundário, sinalização do Natural, ordem/descrições dos planos iguais ao app
- [x] Técnico: índice de adaptação em duas faixas (abaixo de 18 / 18 ou mais) com interpretação
- [x] Técnico: "Como ler este relatório", sumário com páginas reais, bloco do fator secundário, aviso LGPD/uso final
- [x] Manter nomes atuais das combinações nos dois relatórios (sem renomear); relatório individual intacto

## Textos DISC por percentuais (plano aprovado 2026-11-07)
- [x] Revisar linguagem absoluta nas três faixas baixas dos 736 rascunhos: 20 ocorrências encontradas, 11 Leituras suavizadas (Influência 7/Conformidade 4), 32 amostras intactas e 12 testes aprovados; preparar 12 textos completos para leitura, sem ativação/publicação.
- [x] Eliminar somente as repetições autorizadas nos rascunhos dos sete itens do novo anexo; preservar as 32 amostras, conferir trechos de seis palavras sem corrigir os excessos e entregar contagens/exemplos; sem ativação/publicação.
- [x] Reescrever as repetições restantes nos rascunhos (Dominância Técnico 3º/4º, Estabilidade Técnico/Premium, Conformidade Premium): 104 campos; zero trechos de seis palavras acima de três repetições nos 736 textos, 32 amostras intactas; sem ativação/publicação.
- [x] Corrigir os rascunhos afetados nos sete itens do anexo: 137 textos distintos, 32 amostras de Dominância intactas, 12 testes de cobertura/proteção aprovados e zero ocorrências de empate, percentuais ou letras isoladas nos 736 textos; sem alterar os testes antigos, ativar ou publicar.
- [x] Conformidade: salvar variações 3–4 dos 23 diagnósticos em Premium/Técnico como rascunhos; 92 textos novos, sem ativar ou reescrever amostras aprovadas.
- [x] Conformidade: redigir variações 1–2 por nova autorização, preservando 3–4; conferir os quatro fatores somente em leitura, 23 diagnósticos e quatro variações por biblioteca, sem ativação/publicação.
- [x] Base: sinais do perfil (faixas, distâncias, ponto cego, planos, índice) e escolha determinística + testes
- [ ] Lote 1: trechos D e I (Premium e Técnico) — aguarda aprovação do lote
- [ ] Lote 2: trechos S e C
- [ ] Lote 3: pares 1º→2º, planos, índice de adaptação, troca de liderança
- [x] Concluir implantação dos 736 textos na prévia: padronização, compositor ativo, testes, três avaliações, PDFs 12/10 e reversão; sem publicar.
- [ ] Lote 1 em escrita: Premium Dominância (8 níveis) e Influência (níveis baixos) prontos; Técnico D/I e Premium I alto sendo reescritos (estavam repetitivos) → juntar em modular/parts, rodar testes, mostrar amostra D 31% × 48%
