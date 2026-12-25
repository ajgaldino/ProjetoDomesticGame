# DomesticQuest · Primeira versão sem custo adicional

Meta: organizar tarefas em um celular, inclusive sem internet. Usar armazenamento interno do app. Sem cadastro, hospedagem, anúncios ou serviços pagos. A taxa da conta Play já foi paga.

## Prioridade 0 · Fluxo local

- [x] Entrar direto na lista sem sessão, rede ou Supabase. Separar as telas antigas do fluxo local.
- [x] Persistir tarefas e conclusões no aparelho. Impedir crédito repetido, inclusive após reiniciar. Validar entradas e preservar dados em caso de falha.
- [x] Gerar APK local para Android 7+ em ARM 32/64 bits. Verificar assinatura de teste e presença do bundle no pacote. Arquivo em dist/DomesticQuest-teste.apk.
- [x] Instalar o APK e confirmar persistência sem internet em Android físico. Resultado informado pelo usuário na versão 1.0.0, código 1.
- [ ] Repetir após atualização, incluindo parada forçada e reinicialização.
- [x] Implementar exportação e restauração manual de JSON. Alertar sobre perda de dados ao desinstalar.
- [ ] Testar exportação e restauração no Android. Conferir cancelamento, arquivo inválido e substituição confirmada.
- [x] Oferecer exclusão local com confirmação e aviso de desinstalação.

### Teste no aparelho · Android 7 ou superior

1. Instale o APK de teste em um aparelho sem dados importantes do DomesticQuest. Ative o modo avião e desligue o Wi-Fi antes de abrir.
2. Crie “Lavar a louça” e “Varrer a sala”. Conclua a primeira tarefa. Aguarde o texto “Concluída” e confira o saldo de 10 pontos.
3. Em Configurações → Apps → DomesticQuest, use “Forçar parada”. Abra novamente em modo avião. As duas tarefas devem aparecer, só a primeira concluída, com 10 pontos.
4. Conclua a segunda e reinicie o aparelho. Confira 20 pontos e duas conclusões. Registre o modelo, a versão Android e qualquer divergência.
5. Para testar a exclusão, cancele primeiro e confira que os dados permanecem. Confirme apenas com dados descartáveis. Reabra e confira lista vazia e saldo zero.

Desinstalar ou limpar o armazenamento apaga os dados. Na versão de código 2, use Ajustes para salvar uma cópia em pasta local antes de desinstalar.

## Prioridade 1 · Produto

- [ ] Cadastrar moradores por apelido no mesmo aparelho, definir responsável e recorrência por dia.
- [ ] Separar XP acumulado de saldo de recompensas. Validar resgates e histórico.
- [x] Substituir ícone e abertura do Expo por casa com estrela. Aplicar paleta Orbit.
- [x] Localizar interface para português, inglês e espanhol e persistir a escolha.
- [ ] Revisar identidade no aparelho, contraste, leitor de tela, fontes ampliadas e textos nos três idiomas.

## Prioridade 2 · Loja

- [ ] Retirar dependências e permissões sem uso. Auditar o pacote final e confirmar que nenhuma informação sai do aparelho.
- [ ] Preparar política de privacidade, declaração de dados, imagens e ficha da loja. Validar requisitos vigentes para a versão sem conta.
- [ ] Conferir cota gratuita de build, assinatura e versão. Gerar AAB apenas sem custo adicional. Testar em Android e organizar teste fechado.

## Fora da primeira entrega

Convites e sincronização entre celulares exigem outra solução. Manter o backend como referência. Não migrar nem apagar dados remotos. Rever o plano se o uso em um único aparelho não atender aos moradores.

## Código 3 · DomesticQuest Plus

- [x] Editar, reabrir, remover com confirmação e filtrar pendentes gratuitamente. Saldo derivado das conclusões atuais.
- [x] Prévia por sessão de rotinas por cômodo. Os nomes inseridos continuam no arquivo local após encerrar a prévia.
- [x] Implementar consulta de preço e propriedade, compra não consumível e restauração em modo Play separado. Prévia por padrão.
- [ ] Testar no Android em modo avião. Adicionar cozinha duas vezes, conferir três tarefas, concluir uma, reabrir e conferir saldo original. Reiniciar e verificar lista, edição e cópia local.
- [ ] Antes de ativar vendas, confirmar países, público e preço. Configurar domesticquest_plus e testador de licença no Play Console. Gerar variante interna com EXPO_PUBLIC_BILLING=play exclusivamente para teste autorizado. Usar apenas formas de pagamento de teste.
- [ ] Conferir aprovação e reconhecimento, recusa, cancelamento, pendência, toque duplo, retomada, reinstalação, restauração e reembolso. Validar que a falta de rede preserva acesso já confirmado e que a cópia de tarefas não transfere a compra.
- [ ] Revisar validação de recibos, logs do SDK, privacidade e versão da biblioteca antes de produção. A consulta local ao Play e o cache não incluem verificação independente de token em servidor.

Referência de testes em https://developer.android.com/google/play/billing/test

## Código 4 · Grupos locais e identidade

- [x] Guia visual em [identidade.html](identidade.html), com ícone, Tapi e Vila das Estrelas incorporados. PNGs em assets/images.
- [x] Preservar lista pessoal. Free participa de um grupo importado. Pro cria vários, salva convites e participa de outros grupos. A prévia dura uma sessão. O identificador técnico domesticquest_plus continua reservado para compatibilidade.
- [x] Separar tarefas e pontos por lista. O convite JSON contém o nome do grupo, identificador e cópia das tarefas com conclusões. Envie somente a pessoas de confiança. Não há autenticação, confirmação de membros ou sincronização. Não usar como prova de identidade.
- [ ] Teste físico em dois celulares. No primeiro, ative Pro, crie Casa, adicione uma tarefa e salve o convite. Transfira o arquivo e abra em Grupos no segundo aparelho Free. Confira a pontuação, bloqueio do segundo grupo e independência das listas. Repita com uma cópia de segurança da lista aberta.
- [ ] Definir uma forma de trocar atualizações entre integrantes e resolver conflitos antes de divulgar colaboração entre celulares.
- [ ] Avaliar benefícios Pro como personalização da vila por grupo e distribuição de tarefas por morador.

A prévia é para testes. Ao sair, grupos criados e participações extras permanecem guardados. A restauração da cópia de tarefas substitui só a lista aberta. O arquivo de convite não é um backup de todos os grupos.

## Código 5 · Vila das Estrelas

O placar abre a vila da lista atual. Estrelas são permanentes até apagar a lista ou substituir por backup. Não são gastáveis. Os pontos da lista acompanham as conclusões atuais. Cópias antigas recebem uma estrela por conclusão existente.

| Estrelas | Desbloqueio automático |
| --- | --- |
| 0 | Casa da Tapi |
| 1 | Jardim com flores e lanternas |
| 3 | Chapéu de exploradora |
| 6 | Duas casas novas |
| 10 | Coroa e capa real |

- [x] Testes de lógica para progressão, reabertura, exclusão, reinício e leitura da versão anterior.
- [ ] Testar no aparelho em três ritmos. Com 1 tarefa por dia a coroa chega no dia 10, com 3 no dia 4 e com 5 no dia 2. Confirmar que a etapa abre uma vez e que cada grupo tem seu próprio progresso.
- [ ] Verificar recorte dos acessórios no celular e no emulador. A arte de feltro gerada para o jogo está em assets/images/dq-quest.png. A folha contém casa, jardim e duas versões de Tapi.
