import json,pathlib
R=pathlib.Path('/dev-server/src/lib/disc/modular/drafts')
D={
('3-1','1'):("A data pode ser aprovada enquanto a equipe responsável ainda não confirmou disponibilidade, porque a objeção ficou guardada.","Antes da próxima reunião de planejamento, combine com o colaborador uma frase curta para apontar a etapa sem equipe. Em 30 dias, verifique quantas ressalvas foram registradas em ata."),
('3-1','2'):("Comentários genéricos sobre o relatório podem fazer a mesma lacuna de dados reaparecer na versão seguinte.","Monte com ele um roteiro de três itens: dado ausente, fonte esperada e data de reenvio. Em 30 dias, compare as devolutivas anteriores com as atuais."),
('3-1','3'):("Sem expor a necessidade do equipamento, a entrega fica sujeita ao acordo informal entre os colegas.","Ensaie com o colaborador como pedir o equipamento citando a entrega que depende dele. Em 30 dias, acompanhe se as reservas passaram a ser negociadas abertamente."),
('3-1','4'):("Duas tarefas podem atrasar ao mesmo tempo quando ninguém é avisado sobre a que ficará parada.","Peça que, a cada urgência, ele informe por escrito qual atividade será pausada. Em 30 dias, levante quantos atrasos ocorreram sem aviso prévio."),
('3-2','1'):("Uma dependência conhecida pela execução pode surgir só depois que o cronograma já foi divulgado.","Abra um minuto final da pauta para quem executa listar riscos de data. Em 30 dias, conte as dependências identificadas antes do fechamento."),
('3-2','2'):("O elogio ao esforço pode ocupar a conversa e deixar a planilha incompleta sem um pedido claro de ajuste.","Oriente a devolutiva a começar pela coluna que falta e pelo prazo de complemento. Em 30 dias, confira se as planilhas retornaram completas na primeira revisão."),
('3-2','3'):("Ao chegar à discussão sem números de capacidade, o limite de horas tende a ser cedido.","Prepare com ele um quadro simples de horas disponíveis antes de cada reunião de alocação. Em 30 dias, avalie se as horas cedidas ficaram dentro do quadro."),
('3-2','4'):("O cliente pode descobrir o adiamento por terceiros quando a comunicação não tem dono.","Sempre que a prioridade mudar, defina na hora quem avisará o cliente e até quando. Em 30 dias, revise se algum cliente soube do atraso sem contato direto."),
('3-3','3'):("Uma etapa inviável pode permanecer no cronograma até virar atraso, por falta de momento formal para contestá-la.","Inclua na reunião de cronograma uma rodada em que cada responsável classifique sua etapa como viável ou em risco. Em 30 dias, observe quantas etapas foram replanejadas cedo."),
('3-3','4'):("Ao valorizar apenas o empenho, a conversa pode encerrar sem que a pessoa saiba o que falta entregar.","Peça que o feedback termine com uma lista objetiva dos itens pendentes. Em 30 dias, verifique se as entregas incompletas diminuíram."),
('3-4','1'):("A sugestão de nova ordem dos testes pode se perder se for apresentada como mais uma opinião do grupo.","Registre a recomendação com a dependência que a justifica e o responsável por validá-la. Em 30 dias, acompanhe quantas recomendações foram adotadas ou recusadas com motivo."),
('3-4','2'):("Compreender o contexto do erro de cadastro pode prolongar a conversa e adiar a definição do ajuste.","Defina um limite de tempo para a escuta e reserve o fim da conversa para o pedido de correção. Em 30 dias, confira se os erros de cadastro reincidiram."),
('3-4','3'):("A divisão proposta pode parecer concessão quando os critérios de viabilidade não ficam explícitos.","Ao defender a distribuição de tarefas, apresente o critério de carga usado para cada área. Em 30 dias, observe se as disputas de distribuição se repetiram."),
('3-4','4'):("Consultar todos antes de retomar a produção pode estender a parada além do necessário.","Fixe um prazo para a consulta e anuncie a sequência de retomada ao final dele. Em 30 dias, meça o tempo médio entre a interrupção e a retomada."),
('3-5','3'):("A defesa firme da capacidade pode soar como recusa quando a outra área não vê alternativa.","Leve à conversa entre áreas uma proposta de redistribuição junto com o limite. Em 30 dias, avalie se os pedidos acima da capacidade vieram acompanhados de negociação."),
('3-5','4'):("A recomendação sobre qual entrega avança pode chegar tarde se a avaliação do contexto se alongar.","Estabeleça um ponto de decisão no calendário para escolher entre entregas concorrentes. Em 30 dias, confira se as escolhas ocorreram antes do prazo crítico."),
('3-6','1'):("A cobrança por definição pode encerrar a pauta antes que a última alternativa seja comparada.","Antes de recomendar o caminho, pergunte se falta alguma proposta a considerar. Em 30 dias, acompanhe se as decisões da reunião precisaram ser revistas."),
('3-6','2'):("Nomear a falha do relatório com dureza pode deixar o autor na defensiva e atrasar a nova versão.","Descreva a informação incorreta e o impacto dela antes de cobrar a data da correção. Em 30 dias, verifique o prazo médio de reenvio dos relatórios corrigidos."),
('3-6','3'):("Exigir solução imediata para recursos pode atropelar restrições legítimas de quem os controla.","Peça à outra parte uma opção viável antes de impor a sua. Em 30 dias, observe quantos desacordos sobre recursos terminaram com solução combinada."),
('3-6','4'):("Distribuir responsáveis e prazos rapidamente pode gerar compromissos que a equipe não consegue cumprir.","Confirme com cada responsável a capacidade antes de fechar o novo plano do projeto. Em 30 dias, compare os prazos assumidos com os cumpridos."),
('4-1','3'):("A demanda extra pode ser distribuída sem que a sobrecarga apareça, comprometendo entregas já prometidas.","Converse individualmente antes da reunião e pergunte quanto ainda cabe na semana dele. Em 30 dias, registre quantas sinalizações de sobrecarga foram feitas por iniciativa própria."),
('4-1','4'):("O incômodo com o erro recorrente pode virar desgaste silencioso em vez de pedido de mudança.","Ajude a transformar o problema em um pedido com exemplo, efeito e correção desejada. Em 30 dias, verifique se o erro voltou a ocorrer."),
('4-2','3'):("Na falta de um limite combinado, a cobertura de turno pode ser aceita além do possível.","Combine previamente quantos turnos extras ele pode assumir por mês. Em 30 dias, confira se as coberturas ficaram dentro do combinado."),
('4-2','4'):("A tarefa suspensa pode ficar sem aviso aos envolvidos enquanto se aguarda confirmação.","Autorize o colaborador a comunicar a suspensão diretamente e informar depois a liderança. Em 30 dias, observe se houve tarefas adiadas sem comunicação."),
('4-3','1'):("O prazo pode ser aceito na reunião sem análise, por falta de uma alternativa preparada.","Peça que ele chegue às discussões de entrega com uma data alternativa e a justificativa. Em 30 dias, conte quantas contrapropostas de prazo foram apresentadas."),
('4-3','2'):("Explicar longamente a dificuldade pode diluir o pedido de mudança na atividade delegada.","Oriente a abrir o feedback com a mudança necessária e só depois detalhar o contexto. Em 30 dias, acompanhe se as atividades delegadas foram ajustadas."),
('4-3','3'):("Sem papéis definidos, a discordância sobre a tarefa tende a se tornar pessoal e a condição de execução fica sem defesa.","Antes da conversa, mapeie com ele quem responde por cada parte da tarefa. Em 30 dias, verifique se as divergências foram resolvidas com base nessas responsabilidades."),
('4-3','4'):("Demandas incompatíveis podem ser aceitas juntas quando pedir uma escolha parece arriscado.","Ensaiem juntos uma frase para solicitar à liderança qual prioridade prevalece. Em 30 dias, observe se as prioridades adicionais vieram com escolha explícita."),
('4-4','1'):("Conciliar ressalva, escuta e análise pode deixar a escolha do fornecedor sem prazo.","Defina a data limite da decisão e quem a tomará logo no início da avaliação. Em 30 dias, confira se a contratação ocorreu no prazo previsto."),
('4-4','2'):("Ouvir os obstáculos do atraso pode amenizar demais o novo compromisso de entrega.","Feche a conversa com data e condições registradas pelos dois lados. Em 30 dias, verifique se o novo prazo foi cumprido."),
('4-4','3'):("Ao expor a capacidade e acolher a outra área, o acordo pode ficar aberto indefinidamente.","Proponha uma divisão provisória com data de revisão quando o consenso não vier. Em 30 dias, avalie se as tarefas acumuladas diminuíram."),
('4-4','4'):("A consulta aos dependentes pode atrasar a suspensão necessária diante da urgência.","Comunique primeiro o trabalho suspenso e abra em seguida o espaço de consulta. Em 30 dias, observe se a urgência foi atendida sem perdas no planejamento."),
}
ST={'1-7':["Pauta de mudança avaliada com cautela","Ajuste incorporado passo a passo","Marcos revistos antes de antecipar","Acordos anteriores como ponto de partida"],
'2-1':["Lembretes para sustentar a rotina recebida","Acordo revisado antes de encerrar a rodada","Nova fila adotada com orientação explícita","Retorno combinado ao colega iniciante"],
'2-2':["Pauta curta para manter a escuta","Pausa breve para assimilar a orientação","Pontos de controle na entrega semanal","Conversa delimitada sobre o uso da sala"],
'2-3':["Rotina delegada entre blocos de atenção","Termos imediatos e compromissos futuros","Registro da etapa ao trocar a encomenda","Encontros fixos na primeira semana do colega"],
'2-4':["Relatos aprofundados conforme o tempo","Intervalo razoável para aplicar o ajuste","Cadência adaptável em três etapas","Solução sustentada em meio à divergência de escala"],
'2-5':["Acompanhamento regular da rotina recebida","Sustentabilidade do combinado em pauta","Transição explicada diante do pedido urgente","Primeira entrega do colega acompanhada de perto"],
'2-6':["Fluxo conhecido defendido diante de propostas","Orientação examinada antes de virar prática","Blocos regulares sob prazo apertado","Insistência paciente na passagem de pedidos"],
'2-7':["Preparação extensa para alterar a rotina transferida","Análise prolongada de condições novas","Segurança buscada quando a semana é reprogramada","Proximidade mantida na transferência de função"],
'2-8':["Garantias sobre o que segue funcionando","Rotina consolidada diante de troca imediata","Sequência preservada sob etapas urgentes","Escala habitual defendida no conflito"]}
SP={('2-1','3'):"A Estabilidade quase ausente pode tornar trabalhoso acompanhar o tempo de adaptação de outra pessoa. Quando alguém novo chega à equipe, a explicação pode seguir para o próximo assunto antes de ele conseguir experimentar a rotina.",
('2-5','3'):"A Estabilidade presente favorece sua disposição para acompanhar a adaptação de alguém. Ao receber um novo integrante no setor, orientações consistentes ajudam a tornar a rotina mais compreensível.",
('3-5','4'):"A Estabilidade presente em terceiro lugar pode favorecer uma presença tranquilizadora em períodos de adaptação. Nas primeiras semanas de quem entra no time, você costuma explicar os hábitos da equipe e se manter disponível para dúvidas sucessivas."}
CP={('3-1','3'):"A Conformidade quase ausente fica em segundo plano na sua forma de trabalhar. Quando passa uma tarefa para alguém, o pedido pode se concentrar na realização, sem explorar as exigências de execução."}
log=[]
def upd(path,fn):
 p=R/path;d=json.loads(p.read_text());fn(d);p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
def fD(d):
 for (k,n),(a,b) in D.items():
  v=d['diagnostics'][k]['variants'][n];log.append(('D','technical',k,n,'atencao',v['atencao'],a));log.append(('D','technical',k,n,'acao',v['acao'],b));v['atencao']=a;v['acao']=b
def fS(d):
 for k,ts in ST.items():
  for i,t in enumerate(ts):
   v=d['diagnostics'][k]['variants'][str(i+1)];log.append(('S','technical',k,str(i+1),'titulo',v['titulo'],t));v['titulo']=t
def mk(m,fac,lib):
 def f(d):
  for (k,n),t in m.items():
   if k in d['diagnostics']:
    v=d['diagnostics'][k]['variants'][n];log.append((fac,lib,k,n,'leitura',v['leitura'],t));v['leitura']=t
 return f
upd('D/technical-pos3-4.json',fD);upd('S/S-technical-pos1-2.json',fS)
upd('S/S-premium-pos1-2.json',mk(SP,'S','premium'));upd('S/S-premium-pos3-4.json',mk(SP,'S','premium'))
upd('C/C-premium-v3-v4.json',mk(CP,'C','premium'))
json.dump(log,open('log.json','w'),ensure_ascii=False,indent=1);print(len(log))
