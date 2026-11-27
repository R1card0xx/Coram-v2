# CORAM — Memória Permanente e Documentação Central do Projeto

Este arquivo constitui a fonte central de verdade, contexto contínuo e memória permanente para o desenvolvimento e evolução do aplicativo **CORAM**. Deve ser consultado obrigatoriamente antes de qualquer alteração, implementação ou expansão do código.

---

## 1. Nome e Finalidade do Aplicativo CORAM
O **CORAM** é um aplicativo de cuidado assistido, identificação visual de medicamentos, lembretes sonoros e por voz, e gestão compartilhada de tratamentos. Foi concebido com foco especial em pessoas idosas que enfrentam desafios como dificuldades de leitura ou analfabetismo funcional, baixa visão, esquecimentos frequentes e insegurança ao identificar seus próprios medicamentos.
A finalidade essencial é garantir **autonomia, acolhimento e segurança** na rotina diária do idoso, conectando-o a familiares e profissionais de saúde (médicos, enfermeiros, cuidadores) sem sobrecarregá-lo com interfaces complexas.

---

## 2. Descrição Completa da Proposta Original
A proposta original do Projeto Coram define um ecossistema com duas áreas integradas:
1. **Área do idoso (paciente):** Extremamente limpa, acessível e intuitiva, com botões grandes, contraste visual elevado, tipografia ampla, identificação visual multimodal dos remédios (foto da caixa real, etiqueta de cor e símbolo geométrico preto) e aviso sonoro com reprodução por voz ("Dona Maria, está na hora do seu remédio das 10:00!"). Inclui botão de ação imediata "JÁ TOMEI", opção de "Lembrar em 10 minutos" e botão de emergência SOS.
2. **Área do profissional de saúde ou responsável autorizado:** Ambiente estruturado para administração clínica e familiar. Permite cadastrar e vincular pacientes, prescrever e editar medicamentos com foto da embalagem, cor e símbolo, configurar horários e frequências de doses, gerenciar referências de receitas médicas, agendar consultas/exames na agenda mensal e monitorar o histórico de confirmações em tempo real.
3. **Caráter auxiliar:** O aplicativo atua como facilitador de rotina e adesão medicamentosa, sem substituir diagnósticos, prescrições ou supervisão clínica formal.

---

## 3. Stack Tecnológica Obrigatória
- **Vite:** Ferramenta de build rápida e ambiente de desenvolvimento modular.
- **React 19:** Biblioteca declarativa em TypeScript, orientada a componentes funcionais e React Hooks (`useState`, `useEffect`, `useMemo`, `useCallback`, `useRef`).
- **Tailwind CSS (v4):** Sistema de estilização utilitário para garantir fidelidade visual estrita às telas de referência, responsividade para smartphones e temas de contraste.
- **Web Speech Synthesis API & Web Audio API:** Para reprodução real dos avisos por voz em português (PT-BR) e sinos sonoros de alerta sem depender de serviços externos.
- **LocalStorage API com Schema Estruturado:** Persistência determinística de sessão, pacientes, medicamentos, receitas, lembretes e registros de histórico entre aberturas do app.

---

## 4. Identidade Visual e Regras de Design
- **Paleta de cores principal:**
  - Verde Petróleo Profundo (Botões primários, cabeçalhos de destaque, cards do idoso): `#1B4D3E` e `#112A24`.
  - Verde Esmeralda / Marca: `#2C6E5A` e `#3B826D`.
  - Verde Menta / Fundo de Destaque / Badges: `#EAF3F0` e `#DCEBE6`.
  - Fundo Geral da Aplicação: `#F8FAF9` e `#FFFFFF`.
  - Vermelho SOS / Alerta: `#DC2626`.
- **Cores de Identificação de Medicamentos:**
  - Azul Anil (`#2563EB`)
  - Amarelo Ouro (`#F59E0B`)
  - Verde Esmeralda (`#10B981`)
  - Roxo / Violeta (`#8B5CF6`)
  - Âmbar (`#D97706`)
  - Vermelho Rubi (`#EF4444`)
- **Símbolos Pretos para Identificação:**
  - Estrela (`★`)
  - Sol (`☀`)
  - Círculo (`●`)
  - Cruz (`✚`)
  - Losango (`◆`)
  - Lua (`☾`)
  - Quadrado (`■`)
  - Coração (`♥`)
- **Regra de Acessibilidade:** As cores e símbolos são **identificadores visuais independentes** para apoiar pacientes daltônicos ou com baixa acuidade visual. Jamais determinam horários ou dosagens por si sós.

---

## 5. Descrição dos Três PDFs de Referência
1. **PDF 1: Login e Cadastro (`login_e3d7dda8.pdf`):**
   - Tela de Splash (`Coram+` sobre fundo verde petróleo com anéis circulares suaves).
   - Tela de Boas-vindas (`Bem-vindo ao Coram!`) com seleção de modo: "Sou profissional ou responsável" ou "Sou paciente".
   - Fluxo do Responsável: Tela de login (E-mail, Senha, botão Continuar, link para Cadastro). Cadastro em etapas: escolha de perfil (Responsável vs. Profissional de Saúde); se Responsável, grau de parentesco e dados cadastrais (Nome, CPF, Data de Nascimento, Telefone, E-mail, Senha); se Profissional, dados do conselho (Profissão, Conselho, Número de registro, UF) e local de trabalho.
   - Fluxo do Paciente (Idoso): Tela `Vamos começar?` com campo estilizado de 6 dígitos para o código de acesso gerado pelo responsável. Sem solicitação de e-mail ou senha.
2. **PDF 2: Interface do Idoso (`idoso_2d77cd51.pdf`):**
   - **Início:** Saudação calorosa ("Bom dia, Dona Maria"), data e hora atual, card do próximo medicamento com foto, selo de cor, símbolo preto, dosagem ("1 comprimido com água após o café") e botão "Já tomei este remédio". Lista "Mais tarde hoje" e card da Cuidadora Principal com chamada rápida.
   - **Remédios:** Visualização em abas (Todos, Manhã, Tarde, Noite), cards com foto oficial da embalagem, indicação de uso, cor, símbolo e botão "Ouvir como tomar".
   - **Rotina:** Timeline diária de doses, progresso percentual ("2 de 4 remédios tomados hoje - 50%"), status de doses passadas (com horário de confirmação) e botão "Tomar Agora" para a próxima.
   - **Cuidador:** Cartão da cuidadora principal com botão "Ligar para Cláudia" e "Mandar áudio no WhatsApp", médico de apoio e botão vermelho de emergência "AJUDA RÁPIDA / SOS".
   - **Tela de Alarme / Confirmação:** Aviso sonoro ativo, reprodução do texto por voz sintetizada, foto grande, identificador, botão gigante "JÁ TOMEI" e botão secundário "Lembrar em 10 minutos".
   - **Tela de Sucesso:** Feedback imediato "Registro confirmado com segurança! Muito bem, Dona Maria!", detalhes da dose, próximo cuidado e retorno ao início.
   - **Acessibilidade:** Ajuste de tamanho de texto (Padrão, Grande, Muito grande), alto contraste e exibição de instruções.
3. **PDF 3: Interface do Responsável / Profissional (`respons_vel_b8f1702c.pdf`):**
   - **Pessoas Acompanhadas:** Lista de idosos vinculados, idade, código de acesso de 6 dígitos gerado, seleção de paciente ativo e formulário simplificado de novo paciente (Nome + checkbox obrigatório de consentimento/autorização).
   - **Início / Dashboard:** Saudação ("Bom dia, Enf. Mateus"), paciente selecionado com botão de troca rápida, card do próximo lembrete do paciente com toggle ativado/desativado e status, compromissos do mês e atalhos rápidos de ação.
   - **Medicamentos:** Listagem por categorias de organização ("Rotina pessoal", "Outros cuidados"), cadastro detalhado de medicamento (nome, foto da embalagem, seletor de cor, seletor de símbolo preto, quantidade, frequência prescrita, orientações).
   - **Frequência e Horários:** Configuração específica de horários de lembretes vinculados à prescrição médica.
   - **Alarmes e Lembretes:** Ativação/desativação de som, vibração e aviso por voz com botão de teste "Ouvir exemplo".
   - **Receituário:** Referências organizacionais de receitas médicas anexadas ao paciente.
   - **Agenda:** Calendário mensal interativo com marcações de compromissos clínicos, visitas domiciliares e exames.
   - **Histórico de Registros:** Visualização em abas ("Todos" e "Por medicamento"), detalhando dia a dia: confirmado com horário exato (ex.: `Confirmado às 08:05`) vs. sem confirmação registrada.
   - **Perfil e Configurações:** Gestão de conta, notificações, termos e logout seguro.

---

## 6. Regras de Utilização do Logotipo SVG e da Fonte Lato
- **Logotipos Oficiais:**
  1. `App-logo_83c67dbf.svg` (marca `Coram+` com traço ondulado característico) na barra de navegação superior e cabeçalhos.
  2. `minimalista_8289b79a.svg` (círculo com cruz verde e assinatura) utilizado como ícone do app, splash screen e badges.
- **Fonte Lato:**
  - Importada via Google Fonts e definida globalmente em `@layer base` no CSS.
  - Variações utilizadas: regular (400), bold (700) e black (900) para criar hierarquia visual nítida.
  - Nenhuma outra fonte tipográfica é permitida.

---

## 7. Diferenças entre a Interface do Idoso e a Interface Profissional
| Critério | Interface do Idoso | Interface do Responsável / Profissional |
|---|---|---|
| **Acesso** | Código numérico de 6 dígitos | E-mail e Senha |
| **Abordagem Cognitiva** | Alta simplicidade, foco em reconhecimento visual e auditivo | Painel de controle, denso em dados clínicos e organizacionais |
| **Navegação** | Início, Remédios, Rotina, Cuidador (4 abas) | Início, Medicamentos, Agenda, Perfil (4 abas) |
| **Botões & Tipografia** | Dimensões aumentadas (touch targets amplos), alto contraste | Padrão profissional, minimalista e acolhedor |
| **Identificadores** | Foto real da embalagem + cor + símbolo geométrico em destaque | Seletores de cor, upload/troca de fotos e símbolos |
| **Feedback de Voz** | Alertas falados automáticos e botão "Ouvir como tomar" | Prévia sonora no menu de configurações |
| **Permissões** | Confirmar doses tomadas, acionar cuidador e SOS | Cadastrar pacientes, cadastrar medicamentos, editar horários e auditar histórico |

---

## 8. Fluxos de Autenticação e Cadastro
1. **Primeiro Acesso / Sem Sessão:**
   - Exibição obrigatória da Splash Screen com animação de entrada.
   - Redirecionamento para a tela `Bem-vindo ao Coram!`.
2. **Entrada do Idoso:**
   - O idoso digita o código de 6 dígitos.
   - O sistema valida contra a lista de pacientes cadastrados.
   - Se válido, salva a sessão ativa (`role: 'idoso'`, `patientId: string`) e direciona diretamente à home do idoso.
3. **Entrada do Responsável:**
   - Digitação de e-mail e senha.
   - Se inexistente, opção de cadastro completo com definição de perfil (familiar ou profissional com registro de conselho).
   - Ao concluir login ou cadastro, salva a sessão (`role: 'responsavel'`, `userId: string`) e abre a dashboard do responsável.
4. **Encerramento de Sessão:**
   - Disponível no Perfil tanto do Idoso quanto do Responsável, de forma explícita ("Sair da conta"). Limpa a sessão ativa e retorna à tela inicial de boas-vindas.

---

## 9. Regras de Persistência de Sessão
- A persistência é gerenciada via `localStorage` na chave `coram_auth_session`.
- Ao abrir ou atualizar a aplicação:
  1. A Splash Screen é exibida brevemente (~1.5s).
  2. O estado da sessão gravado é inspecionado.
  3. Se houver sessão de **Idoso**, direciona automaticamente para a interface do idoso do respectivo paciente.
  4. Se houver sessão de **Responsável**, direciona automaticamente para a interface do responsável.
  5. Fechar o navegador, recarregar ou colocar em segundo plano **não encerra a sessão**. Somente o botão explícito "Sair da conta" limpa a credencial.

---

## 10. Requisitos de Cadastro de Pacientes
- Conforme o requisito estrito do projeto para esta fase, o cadastro de paciente exige apenas:
  1. **Nome completo para identificação** (ex.: "Dona Maria");
  2. **Autorização explícita para acompanhamento** (checkbox de consentimento).
  3. Campos opcionais de identificação e saúde (sempre iniciados vazios, sem preenchimento automático): idade estimada, doenças e condições de saúde, tipo sanguíneo (`A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, `O-`), alergias, data da última consulta (`YYYY-MM-DD`, exibida em `DD/MM/AAAA`) e informações adicionais.
- Ao salvar, o sistema gera automaticamente um **código único de 6 dígitos** (preservado em edições posteriores), visível na lista de "Pessoas salvas" para compartilhamento com o idoso. Todos os dados do paciente podem ser consultados na "Ficha de saúde" e editados posteriormente apenas pelo responsável autorizado.

---

## 11. Requisitos de Cadastro e Gerenciamento de Medicamentos
Cada medicamento associado a um paciente possui:
- **Nome para identificar:** (ex.: "Losartana Potássica 50mg", "Omeprazol 20mg", "Vitamina D3 2.000 UI", "Atorvastatina 20mg").
- **Foto demonstrativa da embalagem:** Foto real nítida com caixa e cartela de comprimidos.
- **Cor de identificação visual:** (Azul Anil, Amarelo Ouro, Verde Esmeralda, Roxo, Âmbar, Vermelho).
- **Símbolo geométrico preto:** (Estrela, Sol, Cruz, Losango, Círculo, etc.).
- **Categoria de organização:** "Rotina pessoal" ou "Outros cuidados".
- **Quantidade e forma farmacêutica prescrita:** (ex.: "1 comprimido por via oral").
- **Frequência prescrita:** (ex.: "1 vez ao dia", "A cada 12 horas").
- **Orientações da receita:** (ex.: "Tomar com água após o café da manhã").
- **Horário(s) programado(s):** (ex.: 08:00, 10:00, 14:00, 20:00).
- **Status do lembrete:** Ativado ou Desativado.
- **Classificação de tarja (informativa):** `Sem classificação de tarja` (padrão), `Tarja vermelha` ou `Tarja preta` (sem tarja amarela; estritamente informativa, sem interferir em horários, doses ou lembretes).
- **Exclusão lógica (`deletedAt`):** Permite remover o medicamento da rotina ativa mediante confirmação em modal próprio do app, preservando integralmente o histórico de doses já registradas.

---

## 12. Funcionamento dos Lembretes e Avisos por Voz
- O sistema possui um motor de monitoramento contínuo de horários.
- Na interface do idoso, ao atingir o horário (ou acionar demonstração/teste de alarme):
  - Emite som harmônico agradável (via Web Audio sintetizador).
  - Emite aviso por voz via Web Speech Synthesis: *"Dona Maria, está na hora do seu remédio das [horário]! [Nome do Medicamento]"*.
  - Exibe a tela em destaque com foto da caixa, cor, símbolo e botão "JÁ TOMEI".
  - O idoso pode clicar em "Ouvir de novo" para repetir o aviso por voz quantas vezes desejar.
  - O botão "Lembrar em 10 minutos" reprograma a notificação para repetição.
  - Na tela "Meus Remédios", cada item possui o botão "Ouvir como tomar", que sintetiza a fala com instruções claras de uso.

---

## 13. Funcionamento do Histórico de Confirmações
- Quando o idoso pressiona "JÁ TOMEI":
  - É registrado o timestamp exato (data e hora, ex.: `16 de outubro, 08:05`).
  - O status daquela dose muda para **Confirmado**.
  - O cuidador/familiar vinculado recebe visualmente a confirmação.
- A interface distingue com clareza:
  - **Confirmado:** dose tomada com registro de horário real.
  - **Sem confirmação:** dose cujo horário já passou ou ainda não foi registrado pelo idoso.
  - **Regra clínica:** Uma dose sem confirmação **não comprova abandono do tratamento**, atuando como indicativo para que o responsável verifique com empatia e segurança.

---

## 14. Estrutura do Banco de Dados e Relacionamentos
```
[User / Responsável]
  ├── id (UUID)
  ├── name (String)
  ├── email (String)
  ├── role ('responsavel' | 'profissional')
  ├── professionalCouncil (String, opcional)
  ├── registrationNumber (String, opcional)
  └── workplace (String, opcional)

[Patient / Paciente]
  ├── id (UUID)
  ├── responsibleId (FK -> User.id)
  ├── name (String)
  ├── age (Number)
  ├── accessCode (String: 6 dígitos únicos)
  ├── consentGiven (Boolean)
  └── caregiverName (String, ex.: "Cláudia")

[Medication / Medicamento]
  ├── id (UUID)
  ├── patientId (FK -> Patient.id)
  ├── name (String)
  ├── category ('Rotina pessoal' | 'Outros cuidados')
  ├── visualColor (Código e Nome, ex.: 'Azul Anil', '#2563EB')
  ├── visualSymbol (Nome e Ícone, ex.: 'Cruz', 'Estrela')
  ├── packagePhoto (URL / Base64 da caixa real)
  ├── prescribedDose (String)
  ├── prescribedFrequency (String)
  ├── instructions (String)
  ├── scheduleTimes (Array de Strings: ['08:00', '14:00'])
  └── active (Boolean)

[DoseConfirmation / Registro de Histórico]
  ├── id (UUID)
  ├── medicationId (FK -> Medication.id)
  ├── patientId (FK -> Patient.id)
  ├── scheduledDate (String: YYYY-MM-DD)
  ├── scheduledTime (String: HH:mm)
  ├── status ('confirmed' | 'pending')
  └── confirmedAt (Timestamp ISO, ex.: '2026-10-16T08:05:00Z')

[PrescriptionReference / Receituário]
  ├── id (UUID)
  ├── patientId (FK -> Patient.id)
  ├── medicationId (FK -> Medication.id)
  ├── title (String, ex.: 'Referência A')
  ├── doctorName (String)
  ├── date (String)
  └── clinicalNotes (String)

[Appointment / Agenda]
  ├── id (UUID)
  ├── patientId (FK -> Patient.id)
  ├── title (String, ex.: 'Visita a Dona Maria')
  ├── date (String: YYYY-MM-DD)
  ├── time (String: HH:mm)
  └── location (String)
```

---

## 15. Regras de Segurança e Permissões
- O idoso acessa estritamente os seus próprios dados vinculados ao código de 6 dígitos.
- O idoso não tem acesso a formulários cadastrais clínicos nem configurações de prescrição de outros pacientes.
- O responsável só visualiza e gerencia os pacientes aos quais foi vinculado durante o cadastro ou criação.
- Operações de exclusão ou edição exigem confirmação.
- Não há armazenamento de senhas em texto puro em ambientes externos.

---

## 16. Funcionalidades Já Implementadas
- [x] Configuração da tipografia Lato em todo o sistema.
- [x] Integração dos logotipos oficiais em SVG (`App-logo_83c67dbf.svg` e `minimalista_8289b79a.svg` disponível em assets).
- [x] Splash Screen fiel com transição suave baseada na sessão salva.
- [x] Tela de Boas-vindas para seleção de modalidade ("Sou profissional ou responsável" vs. "Sou paciente").
- [x] Acesso do Idoso com input de código de 6 dígitos validado contra pacientes reais (sem código pré-preenchido ou atalho de preenchimento) e acesso por QR Code nos dois modos: abertura externa por link (`#qr=<token>`) e leitura integrada pela câmera dentro do CORAM (botão `"ENTRAR COM QR CODE"` com validação do token opaco, tratamento de permissões/erros e retorno ao código de 6 dígitos).
- [x] Cadastro e Login reais do Responsável / Profissional com e-mail, senha (hash PBKDF2-SHA256 com salt individual via Web Crypto API), validação de conta cadastrada, suporte a dados de conselho/parentesco e campos inicialmente vazios.
- [x] Persistência de sessão e dados em `localStorage` com validação de integridade referencial na restauração e limpeza exclusiva da sessão no logout (sem apagar dados cadastrados).
- [x] Isolamento de dados por conta na camada de serviço (`storageService` + `AccessContext`), garantindo que cada responsável acesse/edite apenas seus próprios pacientes e registros dependentes, e que o idoso acesse exclusivamente o paciente vinculado ao seu código.
- [x] Interface completa do Idoso (com estados vazios reais quando não há medicamentos cadastrados):
  - Tela Inicial (Saudação dinâmica pelo horário local real em 24h, próximo remédio real, foto da embalagem, cor, símbolo, botão Já Tomei, horários restantes e contato do responsável/cuidador).
  - Tela "Meus Remédios" com abas por turno (alinhadas às faixas oficiais de horário) e síntese de voz "Ouvir como tomar".
  - Tela "Sua Rotina de Hoje" com progresso dinâmico real de doses diárias, exibição consistente de períodos (`Madrugada`, `Manhã`, `Tarde`, `Noite`) e timeline.
  - Tela "Quem Cuida de Você" com contato do cuidador vinculado e botão SOS de ajuda rápida (sem `window.alert`).
  - Modal interativo de Alarme Sonoro ("Confirmar Remédio") com áudio, aviso falado, botão gigante "JÁ TOMEI" e "Lembrar em 10 minutos" (com aviso em tela, sem `window.alert`).
  - Tela de Sucesso com progresso real e próximo cuidado do dia.
  - Tela de Acessibilidade com alterações pendentes de tamanho de texto (`Padrão`, `Grande`, `Muito grande`), alto contraste e explicações aplicadas e salvas somente ao clicar em `"Concluir"` (descartadas ao sair sem concluir), persistidas isoladamente por paciente neste dispositivo (`coram_accessibility_by_patient`), restauradas automaticamente ao retorno do mesmo paciente e visualmente revertidas ao padrão do aplicativo ao sair da conta (sem apagar as preferências salvas).
  - Identificador visual de cor e símbolo dos medicamentos na área do idoso ampliado de forma fixa (~1,30x–1,42x em relação ao tamanho anterior), independente da configuração de tamanho de texto.
- [x] Interface completa do Responsável / Profissional (iniciando limpa para novos usuários, sem dados fictícios):
  - Gestão de Pacientes ("Pessoas Acompanhadas") vinculados por `responsibleId`, com criação (Nome + consentimento obrigatórios + idade e 5 campos opcionais de saúde), consulta expansível ("Ficha de saúde"), edição posterior (com limpeza de campos opcionais e preservação do código único de 6 dígitos) e isolamento por responsável.
  - Dashboard principal com saudação dinâmica pelo horário local real, paciente ativo por responsável, contagem real de pacientes, compromissos do mês, status real de confirmação e atalhos rápidos.
  - Gestão de Medicamentos (Lista, visualização detalhada, cadastro, edição, classificação informativa de tarja — `Sem classificação de tarja`, `Tarja vermelha`, `Tarja preta` —, toggle de status persistido e exclusão lógica com confirmação em modal próprio preservando o histórico).
  - Configuração de Frequência e Horários de Lembretes.
  - Central de Alarmes e Lembretes com preferências persistidas por paciente (`coram_alarm_prefs_by_patient`) e teste de áudio.
  - Receituário com referências de prescrição persistidas por paciente (`coram_prescriptions`).
  - Agenda mensal com compromissos persistidos por paciente e modal interno de detalhes (sem `window.alert`).
  - Histórico de confirmações auditável com alternância persistida via `storageService` (filtro por todos ou por medicamento — incluindo medicamentos removidos da rotina que possuam registros históricos —, distinção entre confirmado e pendente).
  - Perfil e configurações com controle de tamanho de texto (`Padrão`, `Grande`, `Muito grande`) isolado por usuário responsável neste dispositivo (`coram_accessibility_by_user`, sem afetar pacientes) e encerramento de sessão explícito preservando todos os dados.
- [x] Responsividade geral preservando a identidade visual e o layout mobile vertical: adaptação fluida para celular vertical/horizontal, tablet, notebook e desktop, barras superior e inferior cobrindo 80%–100% da largura útil em telas maiores, adaptação proporcional dos círculos decorativos existentes nas telas de entrada/autenticação e modais roláveis seguros em modo paisagem.

---

## 17. Funcionalidades Pendentes
- [ ] Backend real com banco de dados remoto e autenticação no servidor para sincronização entre dispositivos diferentes (ex.: celular do responsável e celular do idoso) e segurança de produção para dados sensíveis de saúde (LGPD).
- [ ] Push Notifications nativas em segundo plano com suporte a tela bloqueada quando empacotado para Android/iOS.
- [ ] Evoluções ainda fora do escopo atual (mapeadas na auditoria da Seção 21): calendário multi-mês dinâmico na agenda, upload/câmera real de foto de embalagem e agendador automático em tempo real por relógio.

---

## 18. Decisões Tomadas Durante o Desenvolvimento
1. **Repositório Central com Isolamento Local (`src/services/storage.ts`):** Toda persistência foi consolidada em `StorageService` com armazenamento injetável (`createStorageService`) para testes determinísticos, removendo integralmente dados fictícios auto-semeados (como Dona Maria / código `656838`) para que contas novas iniciem vazias e consistentes.
2. **Autenticação Local com Derivação de Senha:** Senhas de responsáveis são derivadas com PBKDF2-SHA256 (100.000 iterações + salt aleatório de 16 bytes) via Web Crypto API e comparação em tempo constante, evitando armazenamento em texto puro no `localStorage`.
3. **Web Speech Synthesis API:** Implementado serviço de voz (`src/services/audio.ts`) em português com fallback sonoro gerado via Web Audio API (tons senoidais suaves) garantindo funcionamento offline.
4. **Fidelidade Visual:** Mantidas integralmente a fonte `Lato`, a paleta verde petróleo, os logotipos SVG oficiais e a separação entre a interface do idoso e a interface do responsável.

---

## 19. Limitações Técnicas Conhecidas
- **Infraestrutura Exclusivamente Local (`localStorage`):** Sem backend externo, todos os dados (contas, pacientes, medicamentos, histórico, agenda, receitas e preferências) existem apenas no navegador/dispositivo atual. Não há sincronização entre o aparelho do responsável e um aparelho separado do idoso, e limpar os dados do navegador remove as informações armazenadas localmente.
- **Fronteira de Segurança no Navegador:** Como o código e o `localStorage` executam integralmente no cliente, qualquer pessoa com acesso físico ao navegador pode inspecionar ou alterar dados via DevTools. O isolamento implementado protege contra vazamentos lógicos entre contas na aplicação, mas **não substitui** autenticação em servidor, controle de acesso no backend, criptografia em repouso/trânsito ou conformidade completa de produção para dados sensíveis de saúde (LGPD).
- **Navegadores em segundo plano:** Em navegadores móveis fechados ou telas bloqueadas, o som contínuo pode ser pausado pela política de economia de energia do sistema operacional até que o app seja colocado em primeiro plano ou haja suporte nativo/Service Worker.
- **Vozes Sintetizadas:** A qualidade da voz depende das vozes instaladas no sistema operacional do usuário (Google PT-BR, Luciana, Apple Português, etc.).

---

## 20. Próximas Etapas e Validação Concluída
1. **Validação de Lógica Pura:** 5 testes unitários executados com sucesso em `src/utils/rules.test.ts` via `node:test` e `tsx`, cobrindo geração e validação de códigos de 6 dígitos, classificação de turnos do dia, cálculo de aderência percentual e seleção do próximo medicamento.
2. **Validação Visual e de Fluxo no Navegador (Headless Chromium):** Executada com sucesso cobrindo:
   - Exibição de Splash Screen com identidade visual oficial e transição suave.
   - Boas-vindas com seleção de perfil.
   - Fluxo do Idoso: validação de código de 6 dígitos (código `656838`), tela inicial com identificação por cor e símbolo preto, aviso sonoro ativo com voz sintetizada em português, confirmação no botão "JÁ TOMEI", celebração de registro seguro e navegação pelas 4 abas (Início, Remédios, Rotina, Cuidador).
   - Fluxo do Responsável: login, dashboard com paciente ativo (Maria, 79 anos), lembrete com toggle, compromissos mensais, cadastro e edição de medicamento, gestão de horários e frequências, histórico auditável de doses tomadas vs. pendentes, agenda interativa e encerramento de sessão explícito.
3. **Persistência de Sessão:** Verificada via LocalStorage com restauração automática na abertura do app e respeito à última sessão utilizada.
4. **Verificação de Tipagem e Build:** `tsc --noEmit` (linter) e `compile_applet` (build Vite) concluídos com zero erros ou advertências.

---

## 21. Auditoria Técnica e Preparação para Evolução Incremental

> Diagnóstico técnico realizado sobre o estado real do código em disco, sem alterações funcionais ou visuais, para servir de base segura às próximas atualizações incrementais.

### 21.1 Estrutura Real de Pastas e Arquivos
- **Raiz:** `index.html`, `package.json`, `bun.lock`, `vite.config.ts`, `tsconfig.json`, `metadata.json`, `GEMINI.md`, `.env.example`, `.gitignore`. (Não existem `vercel.json`, `server.ts` ou diretório `.git`.)
- **Assets públicos (`/public/assets/aistudio/`):**
  - `App-logo_83c67dbf.svg` (em uso nos cabeçalhos e telas de autenticação)
  - `minimalista_8289b79a.svg` (presente em disco, mas ainda não referenciado em `src/` nem como favicon em `index.html`)
  - PDFs de referência (`login_e3d7dda8.pdf`, `idoso_2d77cd51.pdf`, `respons_vel_b8f1702c.pdf`, `Projeto__Coram_20261025_010416_0000_35e7cc08.pdf`)
- **Código-fonte (`/src/`):**
  - Entrada e estilo: `src/main.tsx`, `src/App.tsx`, `src/index.css`
  - Autenticação (`src/components/auth/`): `WelcomeView.tsx`, `IdosoLoginView.tsx`, `ResponsavelLoginView.tsx`, `ResponsavelRegisterView.tsx`
  - Comum (`src/components/common/`): `SplashScreen.tsx`
  - Interface do Paciente/Idoso (`src/components/idoso/`): `IdosoHeader.tsx`, `IdosoBottomNav.tsx`, `IdosoHomeView.tsx`, `IdosoRemediosView.tsx`, `IdosoRotinaView.tsx`, `IdosoCuidadorView.tsx`, `IdosoConfirmModal.tsx`, `IdosoSuccessModal.tsx`, `IdosoAccessibilityModal.tsx`, `IdosoSOSModal.tsx`
  - Interface do Responsável/Profissional (`src/components/responsavel/`): `ResponsavelHeader.tsx`, `ResponsavelBottomNav.tsx`, `ResponsavelDashboardView.tsx`, `ResponsavelPacientesView.tsx`, `ResponsavelMedicamentosView.tsx`, `ResponsavelMedicamentoDetalhe.tsx`, `ResponsavelMedicamentoForm.tsx`, `ResponsavelFrequenciaHorarios.tsx`, `ResponsavelAlarmesView.tsx`, `ResponsavelReceituarioView.tsx`, `ResponsavelAgendaView.tsx`, `ResponsavelHistoricoView.tsx`, `ResponsavelPerfilView.tsx`
  - Serviços, tipos e regras: `src/services/storage.ts`, `src/services/audio.ts`, `src/types/index.ts`, `src/utils/rules.ts`, `src/utils/rules.test.ts`

### 21.2 Rotas, Navegação e Componentes Compartilhados
- **Roteamento:** Não há roteador baseado em URL (`react-router-dom` não está instalado). Toda a navegação é controlada por estado React em `src/App.tsx`:
  - `authStep`: `'splash' | 'welcome' | 'idoso-login' | 'responsavel-login' | 'responsavel-register' | 'authenticated'`
  - Modo Idoso: `idosoTab` (`'inicio' | 'remedios' | 'rotina' | 'cuidador'`) + 4 modais (`confirmingMed`, `showSuccessModal`, `showAccessibilityModal`, `showSOSModal`).
  - Modo Responsável: `responsavelTab` (`'inicio' | 'medicamentos' | 'agenda' | 'perfil'`) + `responsavelView` (11 subtelas: `dashboard`, `pacientes`, `medicamentos`, `medicamento-detalhe`, `medicamento-form`, `frequencia-horarios`, `alarmes`, `receituario`, `agenda`, `historico`, `perfil`).
- **Acoplamento constatado na navegação:** Em `src/App.tsx`, navegações disparadas por botões internos (`ResponsavelHeader`, `ResponsavelDashboardView`, `ResponsavelPacientesView`) alteram `responsavelView` sem atualizar `responsavelTab`, podendo manter a aba inferior destacada fora de sincronia com a tela ativa.
- **Navegação superior e inferior:**
  - Idoso: `IdosoHeader.tsx` (sticky top, logo SVG, botão `SOS Ajuda`, botão de perfil/acessibilidade) e `IdosoBottomNav.tsx` (fixed bottom `max-w-md`, 4 abas).
  - Responsável: `ResponsavelHeader.tsx` (sticky top, logo SVG, botão de perfil) e `ResponsavelBottomNav.tsx` (fixed bottom `max-w-md`, 4 abas).
- **Componentes/módulos compartilhados:** Apenas `SplashScreen.tsx`, `src/services/storage.ts`, `src/services/audio.ts`, `src/types/index.ts` e `src/utils/rules.ts`. Não há contexto React (`Context API`) ou biblioteca de UI compartilhada; todo o estado é orquestrado via props a partir de `src/App.tsx`.

### 21.3 Diagnóstico Constatado por Subsistema
1. **Splash Screen (`src/components/common/SplashScreen.tsx` + `src/App.tsx`):**
   - Exibida por ~1600ms (`1200ms` + `400ms` de fade-out), com desvio `?autostart=1` em `App.tsx` que pula direto para `'welcome'` (ignorando sessão salva quando o parâmetro está presente).
   - Renderiza o texto `"Coram+"` em HTML + traço ondulado em `<svg>` inline em vez de utilizar os arquivos oficiais em `/assets/aistudio/`.
2. **Autenticação (`src/components/auth/*` + `storage.ts`):**
   - Idoso: valida código numérico de 6 dígitos em `storageService.getPatientByCode(code)` e grava `{ role: 'idoso', patientId, patientName }` em `coram_auth_session`.
   - Responsável/Profissional: `ResponsavelLoginView` aceita qualquer e-mail e senha não vazios (já pré-preenchidos com `mateus@enfermagem.com` / `senha123`) sem validar conta cadastrada; `ResponsavelRegisterView` coleta dados pessoais, parentesco ou conselho/local de trabalho, mas grava apenas `userName`, `userEmail` e `isProfessional` na sessão (não há coleção persistida de usuários/contas nem associação `responsibleId` nos pacientes).
3. **Persistência (`src/services/storage.ts`):**
   - Baseada exclusivamente em `localStorage` com 8 chaves (`coram_auth_session`, `coram_patients`, `coram_active_patient_id`, `coram_medications`, `coram_dose_records`, `coram_appointments`, `coram_prescriptions`, `coram_accessibility`).
   - Dados demonstrativos (Dona Maria, código `656838`, 4 medicamentos, 6 registros, 2 compromissos, 2 referências) são gravados nas mesmas chaves dos dados reais no primeiro carregamento.
   - Lacunas constatadas de persistência: `ResponsavelReceituarioView` adiciona novas referências apenas em `useState` local (perdem-se ao sair/recarregar); toggles de alarme/som/vibração/voz em `ResponsavelAlarmesView` e `ResponsavelDashboardView` são locais (não salvam em `storageService`); `handleToggleHistoryRecord` em `App.tsx` escreve diretamente em `localStorage.setItem('coram_dose_records', ...)` fora do `storageService`.
4. **Configurações de Acessibilidade (`IdosoAccessibilityModal.tsx`, `App.tsx`, `storage.ts`):**
   - Persiste `textSize` (`'padrao' | 'grande' | 'muito-grande'`), `highContrast` e `showExplanations` em `coram_accessibility`.
   - Em `App.tsx`, `textSize` e `highContrast` aplicam classes utilitárias no contêiner raiz (`text-sm|base|lg`, `contrast-125 saturate-150 font-medium`), mas classes tipográficas fixas (`text-xs`, `text-sm`, `text-base`, `text-3xl`) nos filhos limitam o escalonamento real do texto; `showExplanations` é salvo mas não é lido por nenhuma tela do idoso.
5. **Cadastro de Pacientes (`ResponsavelPacientesView.tsx` + `ResponsavelDashboardView.tsx`):**
   - Formulário exige nome e checkbox de autorização (`consent`), com idade opcional, gerando código de 6 dígitos via `generateAccessCode()` (sem checagem de colisão nem vínculo por responsável).
   - `ResponsavelDashboardView` exibe contador fixo `"1"` em "Pessoas Cadastradas" e avatar fixo `"A"` em vez de `patients.length` e inicial do paciente ativo.
6. **Cadastro e Gestão de Medicamentos (`ResponsavelMedicamentosView.tsx`, `ResponsavelMedicamentoDetalhe.tsx`, `ResponsavelMedicamentoForm.tsx`, `ResponsavelFrequenciaHorarios.tsx`):**
   - Fluxo de cadastro/edição funcional, porém: foto da embalagem cicla apenas entre 4 URLs externas do Unsplash (sem upload de arquivo ou captura de câmera); o estado `doseInstructions` não possui campo editável no formulário; não há ação de exclusão na interface apesar de `storageService.deleteMedication` existir; `ResponsavelDashboardView` exibe horário `"08:00"`, rótulo `"Medicamento A"` e `"Confirmado às 08:05"` parcialmente fixos.
7. **Agenda e Calendário (`ResponsavelAgendaView.tsx`):**
   - Calendário mensal está fixado em **Outubro de 2026** (`offsetDays = 4`, dia atual fixo em `16`), botões de mês anterior/próximo não têm `onClick`, `viewMode` está declarado mas sem uso, o modal de novo compromisso fixa `month: 'OUT'` / `2026-10-XX`, e `"Ver compromisso"` dispara `window.alert(...)`.
8. **Lembretes, Voz e Dados Fixos na Interface do Idoso (`IdosoHomeView.tsx`, `IdosoRotinaView.tsx`, `IdosoSuccessModal.tsx`, `IdosoSOSModal.tsx`, `audio.ts`):**
   - `audio.ts` reproduz som via Web Audio API e fala `pt-BR` via SpeechSynthesis sob demanda/abertura do modal, porém não há agendador ativo (`setInterval`/verificação contínua de relógio) para disparar lembretes automaticamente no horário configurado.
   - Datas, horas, contagens e nomes demonstrativos estão fixos em múltiplos trechos (`09:40 Quarta-feira, 24 de Outubro`, `Faltam 20 minutos`, `Meta de hoje: 3 de 4 tomados`, `75%`, `14:00 Vitamina D3`, `Ligar para Cláudia`, `16 de outubro`, `15 de outubro`).
   - Uso de `window.alert(...)` nativo (desaconselhado em iframe/mobile) em 3 pontos: `src/App.tsx:190`, `src/components/idoso/IdosoSOSModal.tsx:62` e `src/components/responsavel/ResponsavelAgendaView.tsx:202`.

### 21.4 Dependências, Configuração Técnica, Vercel e Git
- **Dependências (`package.json`):**
  - Core em uso: `react` (`^19.0.1`), `react-dom` (`^19.0.1`), `vite` (`^8.3.0`), `@vitejs/plugin-react` (`^6.1.1`), `tailwindcss` (`^4.3.3`), `@tailwindcss/vite` (`^4.3.3`), `lucide-react` (`^0.546.0`), `typescript` (`^7.0.2`), `tsx` (`^4.21.0`).
  - Presentes no `package.json` do template inicial mas sem importação em `src/`: `@google/genai`, `express`, `dotenv`, `motion`, `autoprefixer`, `esbuild`, `@types/express`.
  - Campo `"name"` em `package.json` ainda é `"react-example"`; existe `bun.lock` na raiz.
- **Vite, React, TypeScript e Tailwind:**
  - `vite.config.ts`: plugins `react()` e `tailwindcss()`, alias `@` apontando para `.`, e `server.hmr`/`watch` controlados por `DISABLE_HMR`.
  - `index.html`: importa Google Fonts `Lato` (`300;400;700;900`), define `<title>` e meta tags do CORAM, porém mantém `<html lang="en">` e não declara `<link rel="icon">`.
  - `src/index.css`: usa `@import "tailwindcss";` (Tailwind v4) e define `Lato` globalmente em `@layer base`.
  - Linha de base atual verificada: `tsc --noEmit` executa com 0 erros.
- **Build e Deploy na Vercel:**
  - Scripts atuais: `dev` (`vite --port=3000 --host=0.0.0.0`), `build` (`vite build`), `preview` (`vite preview`), `lint` (`tsc --noEmit`).
  - Não existe `vercel.json` na raiz. Como SPA estático Vite sem rotas por path, `vite build` gera `dist/` pronto para deploy estático padrão; caso futuras etapas introduzam rotas por URL (History API / React Router), será obrigatório configurar rewrites em `vercel.json` para `/index.html`.
- **Estado do Git:**
  - Diretório `.git` não encontrado neste ambiente (`fatal: not a git repository`), não havendo histórico de commits, branches ou remotes acessíveis localmente.

### 21.5 Decisões de Preparação e Mapa de Arquivos Afetados nas Próximas Etapas
- **Diretriz de evolução incremental:** Manter intacta a estrutura atual de pastas (`auth/`, `common/`, `idoso/`, `responsavel/`, `services/`, `types/`, `utils/`), evoluindo cada subsistema em passos pequenos e isolados, sem misturar o design das duas interfaces e preservando `Lato` e os SVGs oficiais.
- **Arquivos prioritários por frente de evolução:**
  - *Splash, identidade e HTML:* `index.html`, `src/components/common/SplashScreen.tsx`
  - *Autenticação, sessão e isolamento por responsável:* `src/types/index.ts`, `src/services/storage.ts`, `src/components/auth/ResponsavelLoginView.tsx`, `src/components/auth/ResponsavelRegisterView.tsx`, `src/components/auth/IdosoLoginView.tsx`, `src/App.tsx`
  - *Acessibilidade efetiva do idoso:* `src/components/idoso/IdosoAccessibilityModal.tsx`, `src/App.tsx`, `src/index.css`, `src/components/idoso/IdosoHomeView.tsx`, `src/components/idoso/IdosoRemediosView.tsx`, `src/components/idoso/IdosoRotinaView.tsx`, `src/components/idoso/IdosoCuidadorView.tsx`
  - *Pacientes, medicamentos, foto local e receituário:* `src/services/storage.ts`, `src/components/responsavel/ResponsavelPacientesView.tsx`, `src/components/responsavel/ResponsavelDashboardView.tsx`, `src/components/responsavel/ResponsavelMedicamentoForm.tsx`, `src/components/responsavel/ResponsavelMedicamentoDetalhe.tsx`, `src/components/responsavel/ResponsavelReceituarioView.tsx`
  - *Agenda dinâmica e histórico real:* `src/components/responsavel/ResponsavelAgendaView.tsx`, `src/components/responsavel/ResponsavelHistoricoView.tsx`, `src/components/responsavel/ResponsavelAlarmesView.tsx`
  - *Motor real de lembretes, eliminação de `window.alert` e remoção de dados fixos:* `src/App.tsx`, `src/services/audio.ts`, `src/utils/rules.ts`, `src/components/idoso/IdosoHomeView.tsx`, `src/components/idoso/IdosoRotinaView.tsx`, `src/components/idoso/IdosoSuccessModal.tsx`, `src/components/idoso/IdosoSOSModal.tsx`
  - *Build/Vercel:* `package.json` e eventual `vercel.json` (somente se roteamento por URL for adotado)

---

## 22. Consolidação de Persistência, Autenticação, Sessões e Isolamento Local

> Etapa concluída utilizando exclusivamente a infraestrutura existente no projeto (Vite + React 19 + TypeScript + `localStorage` do navegador), sem introdução de Supabase, Firebase ou backend externo.

### 22.1 Schema Real de Persistência (`src/services/storage.ts`)
- `coram_users`: contas cadastradas de responsáveis/profissionais (`id`, `name`, `email` normalizado, `passwordHash` PBKDF2-SHA256 + `passwordSalt`, `role`, dados opcionais de parentesco/conselho/local de trabalho).
- `coram_auth_session`: sessão ativa (`role`, `userId`/`patientId`, `userName`, `userEmail`, `isProfessional`, `createdAt`). Limpa exclusivamente no logout sem apagar nenhuma outra coleção.
- `coram_patients`: pacientes com vínculo obrigatório `responsibleId` e código único de 6 dígitos (`accessCode`) gerado sem colisão. Registros legados órfãos sem `responsibleId` válido são ignorados.
- `coram_active_patients_by_user`: mapa `userId -> patientId` mantendo o paciente selecionado isolado por responsável.
- `coram_medications`, `coram_dose_records`, `coram_appointments`, `coram_prescriptions`: coleções vinculadas por `patientId`, todas lidas e gravadas exclusivamente via `storageService` (eliminada escrita direta em `localStorage` em `App.tsx` e persistidos receituários e status ativo de medicamentos).
- `coram_accessibility_by_patient` e `coram_alarm_prefs_by_patient`: preferências de acessibilidade e de alarmes (som, vibração e voz) isoladas e persistidas por `patientId`.

### 22.2 Autenticação, Sessão e Remoção de Dados Fictícios
- **Zero auto-preenchimento:** Removidas credenciais padrão (`mateus@enfermagem.com` / `senha123`), campos pré-preenchidos no cadastro e o atalho `656838 / Preencher` na entrada do idoso.
- **Contas reais e cadastro limpo:** Novos responsáveis precisam cadastrar conta (e-mail único, senha mínima de 6 caracteres) e entram em um painel vazio, sem pacientes, remédios, receitas ou compromissos fictícios.
- **Restauração segura:** `storageService.restoreSession()` valida a existência do responsável (ou do paciente e seu responsável) antes de restaurar a sessão ao abrir/recarregar; sessões corrompidas ou órfãs são descartadas com retorno à tela de boas-vindas.
- **Encerramento seguro:** `clearSession()` limpa apenas `coram_auth_session` e `App.tsx` zera o estado em memória, mantendo todos os dados salvos intactos para próximos acessos.

### 22.3 Isolamento na Camada de Serviço
- Todas as operações de leitura e escrita exigem `AccessContext` derivado da sessão autenticada (`assertResponsible` / `assertPatientAccess`), lançando `UnauthorizedAccessError` diante de qualquer tentativa de acesso cruzado entre responsáveis ou escalonamento de privilégio em sessão de idoso.
- Um responsável só visualiza, seleciona e edita pacientes onde `patient.responsibleId === ctx.userId` e seus respectivos medicamentos, horários, confirmações, receitas, compromissos e preferências.
- Uma sessão de idoso só lê o paciente vinculado ao seu código de 6 dígitos e só pode registrar confirmações de doses e preferências de acessibilidade do próprio paciente.

### 22.4 Limitações Reais da Infraestrutura Atual (Sem Backend)
- **Armazenamento local ao navegador/dispositivo:** Os dados não sincronizam entre dispositivos diferentes; para que um idoso acesse em outro celular o código gerado pelo responsável, será necessário um backend compartilhado.
- **Ausência de fronteira de segurança em servidor:** Dados em `localStorage` podem ser inspecionados ou removidos por quem tiver acesso físico ao navegador (DevTools / limpeza de cache) e não oferecem proteção em repouso/trânsito equivalente a um banco de dados autenticado para produção clínica/LGPD.
- **Evolução futura para produção:** Quando autorizado, o `storageService` já está desacoplado para migrar as operações assíncronas para API/banco de dados com autenticação server-side, tokens de sessão seguros e controle de acesso no servidor.

### 22.5 Verificação Executada
- **Testes unitários (`npx tsx --test src/services/storage.test.ts src/utils/rules.test.ts`):** 11/11 aprovados (6 testes novos cobrindo registro/login/rejeição de senha incorreta e e-mail duplicado, persistência após logout e recarregamento, ausência de dados fictícios, isolamento estrito entre Responsável A e B, restrições de sessão do Idoso e restauração de sessões inválidas + 5 testes existentes de `rules.test.ts`).
- **Teste ponta a ponta no navegador (Playwright em viewport mobile em `http://localhost:3000`):** 12 etapas verificadas com 0 erros de console/página: Splash -> Boas-vindas -> login vazio e rejeição de credencial inválida -> cadastro do Usuário A com painel limpo -> recarregamento com restauração de sessão -> criação de paciente, medicamento, receita e compromisso -> persistência após reload -> logout -> cadastro do Usuário B confirmando isolamento total (0 registros de A visíveis) -> login do Idoso sem preenchimento automático usando o código de 6 dígitos -> confirmação de dose (`JÁ TOMEI`) -> persistência após reload -> logout e novo login do Usuário A confirmando todos os dados e a confirmação da dose intactos.
- **Compilação e tipagem:** `vite build` e `tsc --noEmit` concluídos com 0 erros.

---

## 23. Evolução do Cadastro e Gerenciamento de Pacientes (Informações de Saúde Opcionais)

> Etapa incremental implementada na área do responsável/profissional preservando integralmente o layout, a paleta, a tipografia `Lato` e a persistência local existente.

### 23.1 Novos Campos Opcionais no Modelo `Patient` (`src/types/index.ts`)
- `healthConditions?: string` — Doenças e condições de saúde.
- `bloodType?: BloodType` — Tipo sanguíneo validado (`A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, `O-`).
- `allergies?: string` — Alergias.
- `lastAppointmentDate?: string` — Data da última consulta armazenada em `YYYY-MM-DD` (validada quanto a calendário válido e exibida em `DD/MM/AAAA` via `formatDateBR`).
- `additionalInfo?: string` — Informações adicionais.
- Todos os 5 campos são estritamente opcionais e nunca são preenchidos automaticamente.

### 23.2 Persistência, Sanitização e Autorização (`src/utils/rules.ts`, `src/services/storage.ts`, `src/App.tsx`)
- Criadas funções puras testadas em `src/utils/rules.ts` (`sanitizeOptionalText`, `sanitizeBloodType`, `sanitizeIsoDate`, `formatDateBR`, `countPatientHealthFields`).
- `storageService.savePatient` persiste os campos opcionais na criação e na edição, permite limpar campos opcionais de volta para vazio (`undefined`), preserva `id`, `responsibleId`, `consentGiven` e `accessCode`, e exige `assertResponsible` + `assertPatientAccess` (bloqueando com `UnauthorizedAccessError` qualquer tentativa por outro responsável ou sessão de idoso).
- `handleSaveAccompaniedPatient` em `src/App.tsx` suporta criação e edição sem trocar indevidamente o paciente ativo ao editar outro paciente da lista.

### 23.3 Interface e Privacidade (`src/components/responsavel/ResponsavelPacientesView.tsx`, `src/components/responsavel/PatientHealthFields.tsx`)
- **Cadastro:** seção expansível `"Informações de saúde (opcional)"` no formulário `"Adicionar nova pessoa"`, mantendo a tela inicial limpa e fiel ao layout original.
- **Consulta:** botão expansível `"Ficha de saúde"` em cada card de `"Pessoas salvas"`, exibindo os dados registrados (ou estado vazio explícito sem dados fictícios) de forma recolhida por padrão.
- **Edição:** botão `"Editar dados"` em cada paciente abrindo o modal `"Editar dados do paciente"` reutilizando `PatientHealthFields` (sem duplicação de formulário).
- **Segurança:** nenhum dado de saúde é gravado em URLs, logs ou exibido na interface do idoso ou telas públicas.

### 23.4 Verificação Executada
- **Testes unitários (`npx tsx --test src/services/storage.test.ts src/utils/rules.test.ts`):** 13/13 aprovados, incluindo sanitização/formatação de data e tipo sanguíneo, cadastro mínimo e completo, consulta após reload, edição com limpeza de campos opcionais e preservação do `accessCode`, associação isolada entre pacientes distintos e bloqueio de acesso/edição por outro responsável e por sessão de idoso.
- **Teste ponta a ponta no navegador (Playwright em viewport mobile `390x844`):** validados cadastro mínimo e completo sem preenchimento automático, consulta da ficha de saúde, persistência após recarregamento, edição e limpeza de campos, ausência de vazamento em URL, isolamento entre Responsável A e Responsável B e funcionamento sem regressão da interface do idoso (0 erros de console/página).
- **Compilação e tipagem:** `vite build` e `tsc --noEmit` concluídos com 0 erros.

---

## 24. Acesso Secundário por QR Code (Alternativa ao Código de 6 Dígitos)

> Implementado como alternativa secundária e discreta ao código numérico de 6 dígitos, preservando integralmente o fluxo original e operando exclusivamente na infraestrutura local atual (sem introdução de backend ou serviço externo).

### 24.1 Geração e Exibição na Área do Responsável (`PatientQrModal.tsx`, `ResponsavelPacientesView.tsx`)
- No card de cada paciente em `"Pessoas salvas"`, ao lado do código de 6 dígitos e da ação `"Copiar"`, foi adicionada a ação discreta `"QR Code"`.
- O modal `"Acesso por QR Code"` gera a imagem do QR Code **100% localmente no navegador** via biblioteca `qrcode` (`QRCode.toDataURL`, sem chamadas a serviços externos de geração de QR e sem `dangerouslySetInnerHTML`).
- Permite escolher a validade do token (`1 hora`, `24 horas` padrão ou `7 dias`), rotacionar (gerar novo QR invalidando o anterior automaticamente) e revogar o QR Code imediatamente sem afetar o código de 6 dígitos.

### 24.2 Fluxo de Acesso, Validação e Segurança (`src/utils/qr.ts`, `src/services/storage.ts`, `src/App.tsx`, `IdosoLoginView.tsx`)
- **Payload mínimo e opaco:** O QR Code contém apenas a URL do CORAM com um token imprevisível de 192 bits em `base64url` no fragmento (`#qr=<token>`). Não contém nome do paciente, `patientId`, dados de saúde nem o código reutilizável de 6 dígitos. O uso de fragmento `#qr=` evita envio do token em requisições HTTP ou cabeçalhos `Referer`.
- **Limpeza imediata da URL:** Ao abrir o CORAM com `#qr=` (ou fallback `?qr=`), o `App.tsx` captura o token em memória e remove imediatamente o parâmetro da barra de endereço via `window.history.replaceState`.
- **Armazenamento seguro local:** `coram_qr_tokens` armazena apenas o hash SHA-256 com salt individual (`tokenHash`, `tokenSalt`), nunca o token em texto aberto. A comparação usa `timingSafeEqual`.
- **Validação antes da exposição:** Ao receber um link de QR, o app direciona para a tela de acesso do idoso limpando qualquer estado anterior e valida o token via `storageService.loginIdosoByQrToken` antes de liberar qualquer informação do paciente. Se válido, abre diretamente a interface simplificada do idoso sem exigir digitação manual do código; se inválido, expirado, revogado ou bloqueado, exibe mensagem uniforme sem expor dados e mantém o campo de 6 dígitos pronto para uso.
- **Revogação, expiração e limitação de tentativas:** Apenas o responsável dono do paciente pode gerar, consultar status ou revogar o QR (`assertResponsible` + `assertPatientAccess`). Falhas consecutivas de validação são limitadas em `coram_qr_rate_limit` (5 falhas em janela de 5 minutos ativam bloqueio temporário de 5 minutos).

### 24.3 Limitações Reais da Infraestrutura Atual (Sem Backend)
- **Validação restrita ao mesmo navegador/dispositivo:** Como o CORAM persiste dados exclusivamente em `localStorage`, o hash do token gerado existe apenas no navegador/dispositivo onde o responsável o criou. Se um idoso escanear o QR Code a partir de **outro celular**, o CORAM será aberto normalmente e encaminhado à tela do idoso, mas o token não será encontrado localmente (sendo rejeitado com segurança sem expor dados).
- **Fronteira de segurança no cliente:** Expiração, revogação e limitação de tentativas são executadas no navegador; um usuário com acesso físico ao dispositivo e DevTools poderia limpar o `localStorage` local.
- **O que exige infraestrutura adicional futura:** Para que o QR Code escaneado em um segundo celular autentique o idoso com segurança real de produção (validação, revogação imediata, expiração e rate-limit à prova de manipulação no cliente), será necessário introduzir um backend com banco de dados compartilhado e validação server-side dos tokens.

### 24.4 Verificação Executada
- **Auditoria de dependências (`bun audit`):** 0 vulnerabilidades encontradas após inclusão de `qrcode` e `@types/qrcode`.
- **Testes unitários (`npx tsx --test src/services/storage.test.ts src/utils/rules.test.ts src/utils/qr.test.ts`):** 18/18 aprovados, cobrindo geração opaca, ausência de dados sensíveis na URL e de token em texto aberto no `localStorage`, acesso do idoso por QR, rotação, expiração, revogação preservando o código de 6 dígitos, limitação de tentativas e isolamento entre responsáveis/idoso.
- **Teste ponta a ponta no navegador (Playwright em viewport mobile `390x844`):** 7 etapas verificadas com 0 erros de console/página: geração local do QR Code, validação do payload sem dados sensíveis, abertura direta do link do QR autenticando o idoso automaticamente com limpeza imediata da URL e persistência após reload, revogação pelo responsável, rejeição do link revogado sem exposição de dados do paciente, fallback funcional pelo código de 6 dígitos e rejeição segura de token inválido via `hashchange`.
- **Compilação e tipagem:** `vite build` e `tsc --noEmit` concluídos com 0 erros.

---

## 25. Evolução do Gerenciamento de Medicamentos (Exclusão Lógica com Preservação de Histórico e Classificação de Tarja)

> Etapa incremental implementada preservando integralmente o layout, a identidade visual (`Lato`, paleta verde petróleo, SVGs oficiais), o isolamento por `AccessContext` e a persistência local em `localStorage`, sem introdução de backend externo.

### 25.1 Exclusão Lógica e Preservação do Histórico (`src/types/index.ts`, `src/utils/rules.ts`, `src/services/storage.ts`, `src/App.tsx`)
- Adicionado o campo opcional `deletedAt?: string` em `Medication` e o helper puro `isMedicationDeleted`.
- `storageService.deleteMedication(ctx, medId)` agora executa **exclusão lógica** (`active: false`, `deletedAt: ISO`), mantendo os metadados do medicamento em `coram_medications` e preservando integralmente todos os registros em `coram_dose_records`.
- `storageService.getMedications(ctx, patientId, options?)` exclui por padrão medicamentos com `deletedAt`, removendo-os imediatamente das listas ativas, dashboard, alarmes e telas do idoso (`IdosoHomeView`, `IdosoRemediosView`, `IdosoRotinaView`), enquanto `{ includeDeleted: true }` abastece exclusivamente o `ResponsavelHistoricoView` para exibir foto, cor, símbolo, tarja e filtro `"Por medicamento"` dos registros antigos com o rótulo discreto `"Removido da rotina"`.
- Operações de escrita sobre medicamentos excluídos (`saveMedication`, `toggleMedicationActive`, `confirmDose`) são bloqueadas com `UnauthorizedAccessError`, assim como qualquer tentativa de exclusão por outro responsável ou sessão de idoso.
- Criado o modal próprio `src/components/responsavel/MedicationDeleteModal.tsx` (`role="dialog"`, sem `window.alert`/`confirm`/`prompt`), acessível tanto em `ResponsavelMedicamentoDetalhe` quanto na lista `ResponsavelMedicamentosView`, exibindo o nome do medicamento, o aviso de remoção da rotina e a garantia de preservação do histórico, com opções claras de `"Cancelar"` e `"Confirmar exclusão"`.

### 25.2 Classificação Informativa de Tarjas (`src/types/index.ts`, `src/utils/rules.ts`, `MedicationStripeBadge.tsx`)
- Adicionado o tipo `MedicationStripe = 'sem-tarja' | 'tarja-vermelha' | 'tarja-preta'` e o campo `stripeClassification?: MedicationStripe` em `Medication`, normalizado via `sanitizeMedicationStripe` (padrão `'sem-tarja'` para compatibilidade retroativa com medicamentos já salvos; sem inclusão de tarja amarela).
- **Cadastro e edição (`ResponsavelMedicamentoForm.tsx`):** adicionada a seção `"Classificação de tarja"` com as 3 opções (`Sem classificação de tarja`, `Tarja vermelha`, `Tarja preta`) e aviso claro de que a classificação é apenas informativa e não altera horários nem lembretes; preservado o estado `active` durante edições.
- **Exibição discreta:**
  - Área do responsável (`ResponsavelMedicamentosView`, `ResponsavelMedicamentoDetalhe`, `ResponsavelHistoricoView`): selo compacto via `MedicationStripeBadge` sem alterar o layout geral.
  - Área do idoso (`IdosoRemediosView`): linha informativa discreta (`Embalagem: Tarja preta` / `Tarja vermelha`) exibida apenas quando houver tarja classificada, sem competir com a foto, a etiqueta de cor ou o símbolo preto; `IdosoHomeView` mantida inalterada.

### 25.3 Verificação Executada
- **Testes unitários (`npx tsx --test src/services/storage.test.ts src/utils/rules.test.ts src/utils/qr.test.ts`):** 20/20 aprovados, incluindo validação estrita das 3 opções de tarja (garantindo ausência de tarja amarela), persistência no cadastro/edição, exclusão lógica, bloqueio de operações pós-exclusão e de acessos não autorizados, e preservação completa do histórico após recarregamento.
- **Teste ponta a ponta no navegador (Playwright em viewport mobile `390x844`):** validados cadastro de medicamentos com tarja preta/vermelha (confirmando ausência de tarja amarela), edição para sem tarja e persistência após reload, exibição discreta na tela do idoso, confirmação de dose (`JÁ TOMEI`), modal de confirmação de exclusão (cancelamento preservando o item + confirmação removendo da rotina ativa e da área do idoso após reload, sem diálogos nativos do navegador) e preservação completa do registro e filtro no `"Histórico de registros"` (0 erros e 0 avisos de console).
- **Compilação e tipagem:** `vite build` e `tsc --noEmit` concluídos com 0 erros.

---

## 26. Responsividade Geral, Adaptação das Barras/Elementos Circulares e Correção de Saudações por Horário

> Etapa incremental implementada sobre a estrutura existente do CORAM, preservando integralmente cores (`#175246`/`#112A24`/`#EAF3F0`), tipografia `Lato`, ícones, hierarquia visual, separação entre a interface do idoso e do responsável e o layout mobile em modo vertical.

### 26.1 Responsividade Geral e Barras de Navegação (`src/App.tsx`, `Idoso*`, `Responsavel*`)
- **Contêineres principais (`src/App.tsx`):** as áreas autenticadas do idoso e do responsável expandem de forma fluida em telas maiores (`w-full sm:w-[92%] md:w-[88%] lg:w-[85%] xl:w-[82%] max-w-6xl mx-auto`) mantendo `w-full` no celular vertical e `overflow-x-clip` sem rolagem horizontal indevida.
- **Barras superior e inferior (`IdosoHeader`, `ResponsavelHeader`, `IdosoBottomNav`, `ResponsavelBottomNav`):** acompanham a largura do shell principal (80%–100% da largura útil em telas maiores que celular vertical), com grade interna centralizada (`max-w-3xl mx-auto`) nas 4 abas inferiores para manter ergonomia e espaçamento equilibrado sem esticar os ícones/rótulos.
- **Telas internas e modais:** áreas de conteúdo centralizadas (`max-w-3xl`/`max-w-4xl`/`max-w-5xl` + padding horizontal progressivo `px-4 sm:px-6 lg:px-8`), grades responsivas de 2 colunas para listas repetitivas em telas médias/grandes (com fallback em largura total quando há item único em `"Mais tarde hoje"` na tela inicial do idoso) e modais com rolagem interna segura (`my-auto max-h-[92vh] overflow-y-auto`) para uso confortável em modo paisagem. Também substituído `window.alert` remanescente em `IdosoSOSModal.tsx` por aviso interno em tela.

### 26.2 Adaptação Proporcional dos Elementos Circulares Existentes (`src/components/auth/*`, `SplashScreen.tsx`)
- Em `WelcomeView`, `IdosoLoginView`, `ResponsavelLoginView` e `ResponsavelRegisterView`, os dois anéis circulares originais foram mantidos em quantidade, cor e posição (canto superior direito e canto inferior esquerdo), com dimensionamento proporcional por breakpoint e ajuste compacto em telas paisagem baixas (`[@media(max-height:520px)]`) para emoldurar as bordas sem competir com os botões e formulários.
- Em `IdosoLoginView`, os 6 campos de dígito usam grade fluida de 6 colunas para evitar corte em larguras reduzidas; em `SplashScreen`, os 4 anéis concêntricos existentes escalam proporcionalmente em telas maiores.

### 26.3 Saudações Dinâmicas e Classificação Oficial de Períodos do Dia (`src/utils/rules.ts`, `src/hooks/useCurrentTime.ts`)
- **Horário local em tempo real (24h):** criado o hook `useCurrentTime` (atualização contínua a cada 15 segundos + eventos `focus` e `visibilitychange`) garantindo saudação e data atualizadas sem texto fixo.
- **Classificação consistente de períodos (`classifyDayPeriod` / `getDayPeriodLabel`):**
  - `00:00`–`05:59` -> **Madrugada**
  - `06:00`–`11:59` -> **Manhã**
  - `12:00`–`18:00` -> **Tarde** (`18:00` inclusive)
  - `18:01`–`23:59` -> **Noite** (`18:01` em diante)
- **Regra exata de saudação (`getGreetingForTime`):**
  - `06:00`–`11:59` -> `"Bom dia"`
  - `12:00`–`18:00` -> `"Boa tarde"`
  - `18:01`–`05:59` -> `"Boa noite"` (nunca exibe `"Boa madrugada"`).
- **Consistência em todo o app:** aplicado em `IdosoHomeView`, `ResponsavelDashboardView`, `IdosoRotinaView`, `IdosoRemediosView` (via `filterMedicationsByShift` baseado nos `scheduleTimes` reais), `ResponsavelMedicamentoForm` e `App.tsx` (`handleSaveScheduleTimes`, corrigindo a borda antiga de `18:00` como noite).

### 26.4 Verificação Executada
- **Testes unitários (`npx tsx --test src/services/storage.test.ts src/utils/rules.test.ts src/utils/qr.test.ts`):** 23/23 aprovados, incluindo todos os limites exatos (`00:00`, `05:59`, `06:00`, `11:59`, `12:00`, `18:00`, `18:01`, `23:59`), varredura completa dos 1.440 minutos do dia garantindo ausência total de `"Boa madrugada"`, classificação de turnos e filtragem de medicamentos em `18:00` (Tarde) e `18:01` (Noite).
- **Validação multi-viewport e relógio no navegador (Playwright):** validados `390x844` (mobile vertical), `844x390` (mobile paisagem), `768x1024` (tablet), `1280x800` (notebook), `1440x900` e `1920x1080` (desktop), confirmando zero overflow horizontal, proporção das barras de navegação entre 80%–100% da largura útil em telas maiores, anéis circulares proporcionais inclusive em paisagem curta, modais acessíveis em paisagem, todas as 6 transições de saudação ao vivo via `page.clock` em ambas as interfaces e classificação exata de `18:00` (Tarde) e `18:01` (Noite) em Remédios e Rotina (0 erros de console/página).
- **Compilação e tipagem:** `vite build` e `tsc --noEmit` concluídos com 0 erros.

---

## 27. Correção Pontual do Fluxo de Acesso por QR Code do Idoso (Acesso Externo + Leitura Integrada por Câmera)

> Atualização pontual aplicada exclusivamente ao fluxo de acesso por QR Code do idoso, preservando integralmente o restante do CORAM, a identidade visual, o acesso tradicional por código de 6 dígitos e a arquitetura local sem introdução de backend externo.

### 27.1 Dois Modos de Utilização do QR Code
1. **Acesso Externo ao Aplicativo (preservado):**
   - O QR Code gerado em `PatientQrModal` contém apenas a URL do CORAM com token opaco temporário de 192 bits no fragmento (`#qr=<token>`), sem dados pessoais, informações de saúde, ID do paciente ou código de 6 dígitos.
   - Ao ser aberto por leitor externo / câmera nativa, o `App.tsx` captura o token, remove imediatamente o parâmetro da URL (`history.replaceState`), valida com `storageService.loginIdosoByQrToken` (hash SHA-256 + salt, comparação em tempo constante, expiração, revogação e limitação de tentativas) e direciona diretamente à interface simplificada do idoso sem exigir digitação dos 6 dígitos.
2. **Acesso por QR Code Dentro do CORAM (`IdosoLoginView.tsx`, `IdosoQrScannerModal.tsx`, `src/utils/qr.ts`, `metadata.json`):**
   - Adicionado na tela de acesso do idoso o botão secundário acessível **`ENTRAR COM QR CODE`** logo abaixo do formulário de 6 dígitos, preservando o layout original da tela.
   - Criado o modal integrado `IdosoQrScannerModal.tsx` usando `navigator.mediaDevices.getUserMedia` (câmera traseira prioritária com fallback para qualquer câmera disponível) e decodificação 100% local compatível com Vite/React e navegadores modernos (Chrome, Safari, Firefox, Edge) via `jsqr` sobre `<canvas>` offscreen.
   - Adicionada a permissão `"camera"` em `metadata.json` (`requestFramePermissions`) para permitir acesso à câmera em ambiente embutido (iframe).
   - **Segurança na leitura (`extractQrTokenFromScannedPayload`):** rejeita esquemas inseguros (`javascript:`, `data:`), textos soltos, IDs simples, códigos de 6 dígitos e URLs de outra origem; nunca renderiza payload bruto em HTML nem redireciona o navegador para a URL lida; valida o token exclusivamente pelo mecanismo já existente `storageService.loginIdosoByQrToken` e encerra todas as trilhas da câmera (`track.stop()`) ao concluir, cancelar ou fechar.
   - **Tratamento completo de compatibilidade e erros (`classifyCameraError`, `getCameraErrorMessage`):**
     - Fallback automático de `facingMode: { ideal: 'environment' }` para `video: true` inclusive quando o dispositivo rejeita a restrição de câmera com `TypeError`/`OverconstrainedError`;
     - Permissão da câmera negada (`NotAllowedError` / `PermissionDeniedError`);
     - Câmera indisponível (`NotFoundError`, `NotReadableError`, etc.);
     - Navegador/ambiente sem suporte ou contexto inseguro;
     - QR Code não reconhecido como acesso do CORAM;
     - QR Code inválido, expirado ou revogado (`"QR Code inválido ou expirado"`) ou bloqueado por excesso de tentativas.
     - Em todos os casos, o idoso pode tentar novamente (quando aplicável) ou cancelar e retornar imediatamente ao acesso por código de 6 dígitos.

### 27.2 Limitações Reais da Infraestrutura Atual
- **Escopo local ao navegador/dispositivo (`localStorage`):** sem backend compartilhado, o hash do token existe apenas no navegador/dispositivo onde o responsável gerou o QR Code. Portanto, tanto o escaneamento externo quanto a leitura pela câmera dentro do CORAM autenticam o token apenas no mesmo navegador/origem; escanear a partir de outro aparelho continuará sendo rejeitado com segurança sem expor dados até que um backend com validação server-side seja autorizado.
- **Permissão de câmera e HTTPS:** navegadores móveis exigem contexto seguro (`HTTPS` ou `localhost`) e concessão explícita de permissão de câmera pelo usuário; caso bloqueada, o acesso por código de 6 dígitos permanece plenamente funcional.

### 27.3 Verificação Executada
- **Auditoria de dependências (`bun audit`):** 0 vulnerabilidades encontradas em 292 pacotes após inclusão de `jsqr`.
- **Testes unitários (`npx tsx --test src/services/storage.test.ts src/utils/rules.test.ts src/utils/qr.test.ts`):** 27/27 aprovados, incluindo parsing seguro de payload escaneado (`extractQrTokenFromScannedPayload`) e classificação/mensagens de todos os erros de câmera (`classifyCameraError`, `getCameraErrorMessage`), além de toda a suíte existente de armazenamento, QR, acessibilidade e regras.
- **Testes ponta a ponta no navegador real (Playwright em viewport mobile `390x844`):** validados todos os cenários com 0 erros de console/página e 0 overflow horizontal:
  1. Geração do QR Code pelo responsável sem exposição de dados pessoais ou código de 6 dígitos na URL;
  2. Escaneamento externo (abertura direta do link -> limpeza da URL -> entrada direta na interface do idoso sem digitar 6 dígitos) e link externo inválido redirecionando à tela do idoso com erro claro;
  3. Botão `"ENTRAR COM QR CODE"` na tela do idoso preservando o layout original;
  4. Permissão de câmera negada (`NotAllowedError`) -> mensagem clara + retorno ao código;
  5. Câmera indisponível (`NotFoundError`) -> mensagem clara + retorno ao código;
  6. Navegador sem suporte (`mediaDevices` ausente) -> mensagem clara + retorno ao código;
  7. Visualizador de câmera ativo + cancelamento verificando encerramento real das trilhas (`readyState === 'ended'`);
  8. Leitura pela câmera de QR Code não reconhecido (URL externa real decodificada via `jsQR`) -> erro claro;
  9. Leitura pela câmera do QR Code válido real do paciente (decodificado via `jsQR` a partir de stream de vídeo) -> encerramento das trilhas da câmera e entrada direta na tela do idoso sem digitar 6 dígitos;
  10. Leitura pela câmera de QR Code revogado e de QR Code expirado -> rejeição segura com título `"QR Code inválido ou expirado"`, mensagem clara e zero exposição de dados do paciente;
  11. Retorno ao acesso tradicional por código de 6 dígitos funcionando normalmente.
- **Compilação e tipagem:** `vite build` e `tsc --noEmit` concluídos com 0 erros.

---

## 28. Consolidação do Tamanho Global de Texto (Acessibilidade) e Aumento Fixo do Elemento Visual de Cor + Símbolo na Interface do Idoso

> Evolução incremental sobre a arquitetura existente do CORAM, preservando a identidade visual (`Lato`, paleta `#175246`/`#112A24`/`#EAF3F0`), o layout geral, a lógica de medicamentos/lembretes e a persistência local sem introdução de backend externo.

### 28.1 Escala Global Apenas de Textos (`src/index.css`, `src/utils/rules.ts`, `src/services/storage.ts`, `src/App.tsx`)
- **Causa raiz corrigida:** anteriormente o `App.tsx` aplicava apenas classes `text-sm`/`text-base`/`text-lg` em uma `<div>` raiz, que eram sobrescritas pelas classes tipográficas explícitas do Tailwind em praticamente todos os elementos filhos.
- **Escalonamento seletivo sem inflar imagens ou ícones:** em `src/index.css`, `:root[data-coram-text-size="grande"]` (`--coram-text-scale: 1.15`) e `:root[data-coram-text-size="muito-grande"]` (`--coram-text-scale: 1.32`) sobrescrevem exclusivamente os tokens de tipografia do Tailwind v4 (`--text-xs` a `--text-4xl` e seus `--line-height`), o `font-size` base do `body` e as classes arbitrárias `.text-[10px]` / `.text-[11px]`, preservando `--spacing` (`rem`), imagens e ícones SVG em suas dimensões originais.
- **Persistência global sincronizada (`STORAGE_KEYS.GLOBAL_ACCESSIBILITY = 'coram_global_accessibility'`):** `storageService.getGlobalAccessibility()` / `saveGlobalAccessibility()` e `getAccessibility(patientId?)` / `saveAccessibility(settings, patientId?)` garantem que o tamanho de texto escolhido (`padrao`, `grande`, `muito-grande`, validado por `sanitizeTextSize` em `src/utils/rules.ts`) seja aplicado a todo o aplicativo (boas-vindas, autenticação, interface do idoso, interface do responsável, modais, formulários, listas, agenda e navegação) e persista ao recarregar, sair da conta ou alternar entre perfis, mantendo `highContrast` e `showExplanations` por paciente.
- **Controles sincronizados:** `IdosoAccessibilityModal` e o novo bloco compacto `"Acessibilidade"` -> `"Tamanho do texto"` em `ResponsavelPerfilView` atualizam imediatamente o mesmo estado global no `App.tsx` (`document.documentElement.dataset.coramTextSize`).

### 28.2 Adaptação de Layout para Textos Ampliados
- Ajustados cabeçalhos, barras inferiores (`IdosoBottomNav`, `ResponsavelBottomNav` com proporção ajustada em telas estreitas para manter `"Medicamentos"` em linha única mesmo em `"Muito grande"`), selos de contagem (`min-h-6 min-w-6 px-1.5`), células do calendário e badges de data em `ResponsavelAgendaView` e `ResponsavelDashboardView`, faixas semanais em `IdosoRotinaView`, espaçamento do cabeçalho e encaixe da foto em `IdosoConfirmModal`, e `pb-28` / `flex-wrap` / `min-w-0` / `break-words` para permitir crescimento vertical limpo sem cortes, sobreposições ou rolagem horizontal.

### 28.3 Aumento Fixo do Elemento Visual de Cor + Símbolo dos Medicamentos (Interface do Idoso)
- Criadas classes dedicadas em `src/index.css` com dimensões e fontes fixas em `px` (independentes de `--coram-text-scale`) ampliadas entre **~1,30x e 1,42x** em relação ao tamanho anterior, preservando forma, cor, símbolo e comportamento:
  - `.coram-med-fixed-circle` (`34px x 34px`, símbolo `17px` vs. `24px` anterior -> `1,42x`) em `IdosoRemediosView`, `IdosoRotinaView` e cards secundários de `IdosoHomeView`;
  - `.coram-med-fixed-circle-lg` (`64px x 64px`, símbolo `32px` vs. `48px` anterior -> `1,33x`) em `IdosoConfirmModal`;
  - `.coram-med-fixed-label` (`16px` vs. `12px` -> `1,33x`), `.coram-med-fixed-symbol-glyph` (`22px` vs. `16px` -> `1,375x`), `.coram-med-fixed-label-sm` (`13px` vs. `10px` -> `1,30x`) e `.coram-med-fixed-tag` (`15px` vs. `11px` -> `1,36x`) nos badges de cor e símbolo de `IdosoHomeView`, `IdosoRemediosView` e `IdosoConfirmModal`.

### 28.4 Verificação Executada
- **Testes unitários (`npx tsx --test src/services/storage.test.ts src/utils/rules.test.ts src/utils/qr.test.ts`):** 27/27 aprovados, incluindo validação de `sanitizeTextSize` / `getTextSizeScale` e persistência global do tamanho de texto após recarregamento, logout e alternância bidirecional entre Responsável e Idoso.
- **Teste ponta a ponta e inspeção visual no navegador real (Playwright em `390x844`):** validados os 3 níveis (`Padrão`, `Grande`, `Muito grande`) nas telas do Responsável (Perfil, Início, Agenda e modal de formulário) e do Idoso (Início, Remédios, Rotina, Modal de Confirmação e Acessibilidade), confirmando:
  - Aumento estritamente progressivo de `font-size` em títulos, textos, botões, rótulos, campos de formulário, navegação, agenda e modais;
  - Imagens de embalagens e ícones SVG com dimensões inalteradas entre `Padrão` e `Muito grande`;
  - Elementos visuais de cor + símbolo na área do idoso fixos no tamanho ampliado (`34px`, `64px`, `16px`) e idênticos nos 3 níveis de tamanho de texto;
  - Persistência confirmada após recarregar a página, sair da conta e alternar entre Responsável e Idoso nos dois sentidos;
  - Zero overflow horizontal (`scrollWidth <= innerWidth`), zero cortes/sobreposições na inspeção de capturas de tela em `Muito grande` e zero erros de console/página.
- **Compilação e tipagem:** `vite build` e `tsc --noEmit` concluídos com 0 erros.

---

## 29. Correção do Fluxo de Configurações de Acessibilidade (Aplicação em "Concluir", Escopo por Paciente/Dispositivo e Restauração no Logout)

> Correção pontual aplicada exclusivamente ao fluxo de aplicação, salvamento e escopo das preferências de acessibilidade, preservando o layout do modal, a identidade visual, os demais recursos do CORAM e a infraestrutura local em `localStorage` sem backend externo.

### 29.1 Aplicação Somente Após Clicar em "Concluir" (`src/components/idoso/IdosoAccessibilityModal.tsx`, `src/index.css`)
- **Estado temporário (rascunho):** as alterações de `Tamanho do texto` (`Padrão`, `Grande`, `Muito grande`), `Alto contraste` e `Mostrar explicações` (mantida no mesmo rascunho para evitar que alterná-la salve precocemente alterações pendentes de fonte/contraste) permanecem em estado local `draft` dentro do modal enquanto o idoso revisa as escolhas.
- **Nenhuma aplicação global imediata:** durante a configuração, `document.documentElement.dataset.coramTextSize`, a classe raiz de contraste e o `localStorage` permanecem intactos; apenas a caixa `"Prévia do texto"` exibe uma amostra local da escolha pendente (`.coram-preview-text-*`) e o selo informa `"Alterações pendentes — toque em Concluir"`.
- **Confirmação explícita (`"Concluir"`):** aplica imediatamente as configurações escolhidas na interface, salva no perfil do paciente ativo neste dispositivo e fecha o modal.
- **Descarte ao sair sem concluir:** clicar em `"Voltar"`, pressionar `Escape` ou sair da conta sem concluir descarta integralmente as alterações pendentes e mantém preservadas as configurações anteriormente salvas.

### 29.2 Escopo Estrito por Paciente e por Dispositivo (`src/services/storage.ts`, `src/App.tsx`, `src/components/responsavel/ResponsavelPerfilView.tsx`)
- **Eliminação do armazenamento global compartilhado:** removida a chave `coram_global_accessibility`, impedindo que qualquer paciente herde fonte ou contraste configurados por outro paciente ou por um responsável.
- **Isolamento por perfil no dispositivo:**
  - Preferências do idoso são lidas e salvas exclusivamente em `coram_accessibility_by_patient[patientId]` (`getAccessibility` / `saveAccessibility`).
  - Preferências de tamanho de texto do responsável (ajustadas em `ResponsavelPerfilView`, com subtítulo atualizado para `"Aplica-se ao seu perfil neste dispositivo"`) passaram a ser armazenadas separadamente em `coram_accessibility_by_user[userId]` (`getUserAccessibility` / `saveUserAccessibility`), evitando sobrescrever preferências do paciente ativo ou herdar alto contraste do paciente na área do responsável.
- **Restauração visual no logout sem perda de dados:** ao encerrar explicitamente a sessão (`handleLogout` / `clearScopedState` e guarda `effectiveAccessibility` em `App.tsx`), a interface retorna imediatamente aos padrões do aplicativo (`textSize: 'padrao'`, `highContrast: false`), mantendo intactas em `coram_accessibility_by_patient` as preferências previamente salvas do paciente.
- **Retorno do mesmo paciente vs. outro paciente:** ao retornar no mesmo dispositivo (por código de 6 dígitos ou QR Code), o mesmo paciente recupera automaticamente suas configurações salvas; outro paciente no mesmo dispositivo inicia com os padrões do aplicativo (ou com suas próprias preferências previamente salvas) sem herdar configurações de terceiros.
- **Limitação local preservada:** as preferências permanecem locais ao navegador/dispositivo atual, sem sincronização entre dispositivos diferentes.

### 29.3 Verificação Executada
- **Testes unitários (`npx --yes tsx --test src/services/storage.test.ts src/utils/rules.test.ts src/utils/qr.test.ts`):** 27/27 aprovados, validando padrões iniciais, isolamento estrito entre Paciente A, Paciente B e Responsável, ausência da chave global `coram_global_accessibility`, preservação após logout e restauração no retorno do mesmo paciente.
- **Testes ponta a ponta no navegador real (Playwright em viewport mobile `390x844`):** 10/10 cenários aprovados com 0 erros de console/página e 0 overflow horizontal:
  1. Alterar fonte (`Muito grande`) sem clicar em `"Concluir"` -> DOM global, tela de fundo e `localStorage` permanecem em `padrao` com selo de alterações pendentes;
  2. Alterar contraste (`Alto contraste`) sem clicar em `"Concluir"` -> contraste global e `localStorage` permanecem inalterados;
  3. Sair sem concluir (`"Voltar"`) -> alterações pendentes descartadas e confirmadas como descartadas ao reabrir o modal;
  4. Selecionar `Muito grande` + `Alto contraste` e clicar em `"Concluir"` -> interface atualizada imediatamente, fonte ampliada, contraste aplicado e persistência confirmada após recarregar a página;
  5. Logout explícito -> tela inicial restaurada visualmente ao padrão (`padrao` sem alto contraste) sem apagar as preferências salvas do Paciente A no dispositivo;
  6. Acesso de outro paciente (Paciente B) no mesmo dispositivo -> inicia no padrão sem herdar fonte ou contraste do Paciente A, salva sua própria configuração (`Grande`) e restaura o padrão ao sair;
  7. Retorno do Paciente A no mesmo dispositivo -> restaura automaticamente `Muito grande` + `Alto contraste`;
  8. Login do Responsável -> não herda fonte nem alto contraste dos pacientes.
- **Compilação e tipagem:** `vite build` e `tsc --noEmit` concluídos com 0 erros.

---

## 30. Refinamento de Layout (Contêiner Principal + Navegação Flutuante) e Correção Prioritária dos Perfis Demonstrativos

> Atualizações incrementais preservando a identidade visual (`Lato`, paleta verde petróleo, SVGs oficiais), cards individuais e isolamento de contas reais na infraestrutura local (`localStorage`).

### 30.1 Contêiner Principal Integrado e Navegação Flutuante (`src/App.tsx`, `IdosoHeader.tsx`, `IdosoBottomNav.tsx`, `ResponsavelHeader.tsx`, `ResponsavelBottomNav.tsx`)
- **Contêiner principal (`src/App.tsx`):** removidos encapsulamento lateral, fundo branco de caixa externa e sombra (`sm:w-[92%] ... max-w-6xl bg-white sm:shadow-xl`) dos shells autenticados do Idoso e do Responsável, fazendo a área principal ocupar 100% da largura útil integrada ao fundo `#F8FAF9` e preservando individualmente os cards internos de cada tela. Adicionado `pb-6` em `<main>` para folga segura acima da navegação inferior.
- **Barras de navegação flutuantes:** aplicadas margens em relação às bordas da tela (`px-3 sm:px-6`, `pt-3` no topo e `bottom-3` no rodapé), bordas arredondadas (`rounded-2xl`), fundo próprio translúcido (`bg-white/95 backdrop-blur-md`), borda sutil (`border-gray-200/80`), sombra discreta (`shadow-md` / `shadow-lg`) e largura responsiva exclusivamente nas barras superior e inferior das duas interfaces.

### 30.2 Acesso Funcional aos Perfis Demonstrativos (`src/services/storage.ts`, `ResponsavelLoginView.tsx`, `IdosoLoginView.tsx`)
- **Causa raiz identificada:** após a remoção anterior de dados demonstrativos em `StorageService`, o armazenamento inicial vazio não possuía a conta do responsável demonstrativo nem a paciente Maria com o código `675421`, fazendo ambos os acessos demonstrativos falharem sem cadastro prévio. Além disso, o evento `onPaste` no campo do idoso estava vinculado apenas ao primeiro dígito.
- **Provisionamento idempotente e seguro (`ensureDemoProfilesSync` em `src/services/storage.ts`):**
  - **Responsável demonstrativo:** `Enf. Mateus` (`mateus@enfermagem.com` / `senha_demonstracao123`, COREN/SP), com senha derivada via PBKDF2-SHA256 + salt (jamais gravada em texto plano no `localStorage`).
  - **Paciente demonstrativa:** `Maria` (79 anos, código `675421`, vinculada a `Enf. Mateus`), com rotina demonstrativa completa (4 medicamentos com foto, cor, símbolo e horários, 1 dose confirmada às `08:05`, 1 compromisso no mês atual e 1 referência de receita) inicializada uma única vez para preservar alterações feitas durante a apresentação.
  - **Isolamento preservado:** contas reais cadastradas continuam iniciando vazias e isoladas por `responsibleId`, sem visualizar Maria nem herdar dados demonstrativos; `generateUniqueAccessCode` reserva `675421` contra colisões.
- **Sem preenchimento automático nem sugestões (`ResponsavelLoginView.tsx`, `IdosoLoginView.tsx`):** campos iniciam completamente vazios com `autoComplete="off"`, sem sugestões ou dicas de credenciais na tela; colagem de código (`onPaste`) habilitada em qualquer um dos 6 dígitos.

### 30.3 Verificação Executada
- **Testes unitários (`npx --yes tsx --test src/services/storage.test.ts src/utils/rules.test.ts src/utils/qr.test.ts`):** 28/28 aprovados, incluindo login demonstrativo do responsável (rejeição de senha incorreta, ausência de senha em texto plano, persistência após reload e logout), acesso demonstrativo do idoso `675421` em armazenamento limpo e isolamento completo de usuários reais.
- **Testes ponta a ponta e inspeção visual no navegador real (Playwright em Desktop `1440x900`, Tablet `768x1024` e Mobile `390x844`):**
  - Login manual com `mateus@enfermagem.com` + `senha_demonstracao123` sem cadastro prévio -> acesso direto ao dashboard do `Enf. Mateus` com `Maria` (`675421`), `Confirmado às 08:05`, persistência após reload completo com Splash e logout limpo;
  - Acesso do idoso com `675421` (digitação manual e colagem em dígito intermediário) sem cadastro prévio -> entrada direta na interface simplificada de `Maria` com todas as 4 fotos de medicamentos carregadas (`naturalWidth > 0`), persistência após reload e logout limpo;
  - Confirmação de ausência de preenchimento automático ou sugestões de credenciais;
  - Verificação geométrica e visual do layout nos 3 viewports: contêiner principal ocupando 100% da largura sem `box-shadow`, cards internos preservados, cabeçalho e navegação inferior flutuantes com margens, bordas arredondadas e sombra discreta, zero overflow horizontal e zero erros de console/página.
- **Compilação e tipagem:** `vite build` e `tsc --noEmit` concluídos com 0 erros.

---

## 31. Integridade e Blindagem dos Perfis Demonstrativos (Atualização Consolidada)

### 31.1 Melhorias Aplicadas em `src/services/storage.ts`
- **Fotos ilustrativas locais e correspondentes (`public/assets/medicamentos/`):** os quatro medicamentos demonstrativos (`Losartana Potássica 50mg`, `Omeprazol 20mg`, `Vitamina D3 2.000 UI` e `Atorvastatina 20mg`) passaram a utilizar imagens locais servidas diretamente pelo aplicativo (`/assets/medicamentos/losartana.jpg`, `/assets/medicamentos/omeprazol.jpg`, `/assets/medicamentos/vitamina-d.jpg` e `/assets/medicamentos/atorvastatina.jpg`), alinhadas à cor e ao tipo de embalagem de cada medicamento e imunes a falhas de rede externa durante apresentações presenciais.
- **Blindagem idempotente e sem duplicação (`ensureDemoProfilesSync`):**
  - Garante exatamente um registro canônico para o responsável demonstrativo (`mateus@enfermagem.com`, `demo-user-mateus`) e exatamente um registro canônico para a paciente `Maria` (`demo-patient-maria`, código `675421`, vinculada a `demo-user-mateus` com `consentGiven: true`).
  - Deduplica registros demonstrativos duplicados (`users`, `patients`, `medications`, `records`, `appointments`, `prescriptions`) por ID canônico sem nunca tocar, sobrescrever ou vincular dados de usuários reais.
  - Migra automaticamente URLs legadas da Unsplash em medicamentos canônicos `demo-med-*` já gravados no navegador para os novos ativos locais e normaliza `demo-rec-losartana-today` caso contenha timestamp ISO legado.
  - Garante que o perfil demonstrativo de `Maria` nunca permaneça sem medicamentos ativos (`activeMariaMeds.length === 0`), restaurando os 4 medicamentos canônicos sem criar cópias duplicadas.
  - Também invoca `ensureDemoProfilesSync()` no fluxo de entrada por QR Code quando o paciente autenticado é `demo-patient-maria`.
- **Nenhuma alteração de layout ou de fluxo de autenticação:** todas as telas, regras de entrada manual sem preenchimento automático e persistência de sessão foram integralmente preservadas.

### 31.2 Verificação Executada
- **Testes unitários (`npx --yes tsx --test src/services/storage.test.ts src/utils/*.test.ts`):** 29/29 aprovados, incluindo cenário dedicado que alterna múltiplos logins/recarregamentos entre `mateus@enfermagem.com` e `675421`, valida contagens exatas (1 responsável demo, 1 paciente Maria `675421`, 4 medicamentos, 1 registro, 1 compromisso, 1 receita — zero duplicatas), testa auto-reparo de duplicatas/URLs legadas e confirma preservação e isolamento total de dados e edições de um usuário real cadastrado no mesmo armazenamento.
- **Verificação no navegador real (Playwright / Chromium `1440x900`):**
  - Login demonstrativo do responsável (`mateus@enfermagem.com`) + 2 recarregamentos completos: paciente `Maria` (`675421`) presente e vinculada, 4 medicamentos exibidos com fotos locais carregadas (`naturalWidth > 0`), cores, símbolos, horários e `Confirmado às 08:05`, zero duplicações no `localStorage`.
  - Acesso demonstrativo do idoso (`675421`) + 2 recarregamentos completos: tela inicial de `Maria` e aba `Meus Remédios` exibindo os 4 medicamentos com fotos locais carregadas (`medImagesLoaded: 4`, `brokenImages: []`), cores, símbolos e horários, persistência mantida, zero duplicatas e `Errors: 0, Warnings: 0` no console.
- **Compilação e lint:** `compile_applet` e `lint_applet` executados e aprovados após a última alteração.

---

## 32. Correção Responsiva: Composição Global, Navegação e Breakpoints

### 32.1 Ajustes Realizados
- **Contêiner principal integrado (`src/App.tsx`):** mantido em largura total (`w-full`) sobre `#F8FAF9`, sem sombra externa lateral, sem borda encapsulando a aplicação e sem efeito de painel flutuante global.
- **Nav superior exclusivo na tela Início do responsável (`src/App.tsx`, `ResponsavelHeader.tsx`):**
  - `<ResponsavelHeader>` agora é renderizado exclusivamente quando `responsavelView === 'dashboard'`, eliminando navegação superior redundante em `Medicamentos`, `Agenda`, `Perfil`, `Pessoas acompanhadas`, `Alarmes`, `Receituário`, `Histórico`, formulários e telas de detalhe (que preservam seu próprio botão `Voltar` e título).
  - No mobile e em telas intermediárias (`< 1024px`), tanto `ResponsavelHeader` quanto `IdosoHeader` operam como barra superior integrada em 100% da largura (`border-b`, sem flutuação ou sombra de card); em telas largas (`lg+`), assumem composição flutuante discreta (`rounded-2xl`, borda sutil e sombra leve, ocupando ~82%–90% da largura).
- **Nav inferior adaptado por faixa de tela (`ResponsavelBottomNav.tsx`, `IdosoBottomNav.tsx`):**
  - **Mobile (`< 768px`) e telas intermediárias (`768px–1023px`, incluindo smartphone horizontal):** ocupa 100% da largura disponível, ancorada na borda inferior (`bottom-0`, `rounded-none`, `shadow-none`, `border-t`), sem margens laterais e sem flutuação, com compactação vertical automática em paisagem baixa (`max-height: 500px`).
  - **Desktop e telas largas (`>= 1024px`):** transição para barra inferior flutuante com margens, bordas arredondadas (`rounded-2xl`), sombra discreta (`shadow-md`), largura proporcional (~82%–90%, teto `1440px`) e folga inferior dedicada nas views (`pb-24 lg:pb-32`) para impedir sobreposição de conteúdo.
- **Conteúdo principal e múltiplos breakpoints (`ResponsavelDashboardView`, `ResponsavelPacientesView`, `ResponsavelMedicamentosView`, `ResponsavelAgendaView` e demais views do responsável e do idoso):**
  - Progressão fluida de largura útil (`md:max-w-5xl lg:max-w-6xl xl:max-w-7xl` nas telas de painel/listas e `max-w-3xl lg:max-w-4xl` em formulários/perfil).
  - Na tela `Início` do responsável, saudação e card `Pessoas Cadastradas` permanecem empilhados no mobile e passam para composição balanceada em duas colunas a partir de `md:` (`768px+`), acompanhados pela grade `md:grid-cols-2` de Lembrete e Compromissos e `grid-cols-2 sm:grid-cols-4` nas Ações rápidas.
  - Em `Pessoas acompanhadas`, `Pessoas salvas` e `Adicionar nova pessoa` permanecem empilhados no mobile/tablet e se distribuem em `lg:grid-cols-12` (`7/5`) em desktop/telas largas.
  - Em `Agenda`, calendário e compromissos passam para 2 colunas já a partir de `md:`.
  - Cores, tipografia (`Lato`), ícones, identidade visual, fluxo de autenticação e dados demonstrativos integralmente preservados.

### 32.2 Verificação Executada
- **Testes unitários (`npx --yes tsx --test src/services/storage.test.ts src/utils/*.test.ts`):** 29/29 aprovados.
- **Verificação visual e geométrica no navegador real (Playwright / Chromium em 5 cenários):**
  - **Smartphone vertical (`390x844`):** nav inferior com `width: 390px`, `left: 0`, `bottomGap: 0`, `borderRadius: 0px`, sem flutuação; nav superior presente somente em `Início` e ausente (`hasHeader: false`) em `Medicamentos`, `Agenda` e `Perfil`; zero overflow horizontal.
  - **Smartphone horizontal (`844x390`):** nav inferior ancorada em 100% da largura sem invadir o conteúdo; zero overflow horizontal.
  - **Tablet / tela intermediária (`768x1024`):** nav inferior em 100% da largura bem distribuída; painel `Início` em composição proporcional de 2 colunas sem esticar o layout mobile; zero overflow horizontal.
  - **Desktop (`1440x900`) e Tela larga (`1920x1080`):** contêiner global sem sombra lateral (`rootBoxShadow: "none"`), nav superior exibido apenas em `Início` e ausente em `Medicamentos` e `Pessoas acompanhadas`, navegação flutuante arredondada com sombra discreta, folga inferior validada sem sobreposição (`lastButtonBottom: 772 <= navTop: 815`) e console limpo (`Errors: 0, Warnings: 0`).
- **Compilação e lint:** `compile_applet` e `lint_applet` executados e aprovados após a última alteração.

---

## 33. Exclusão de Pacientes na Área do Responsável

### 33.1 Implementação Realizada
- **Modelo e regra pura (`src/types/index.ts`, `src/utils/rules.ts`):**
  - Adicionado campo opcional `deletedAt?: string` em `Patient` e função pura `isPatientDeleted(patient)` seguindo o mesmo padrão de exclusão lógica já adotado para medicamentos (`isMedicationDeleted`).
- **Camada de persistência e segurança (`src/services/storage.ts`):**
  - Implementado `deletePatient(ctx, patientId, nowMs)` com validação estrita de permissão (`assertResponsible` + `assertPatientAccess`), impedindo que sessões de idoso ou outros responsáveis excluam pacientes de terceiros (`UnauthorizedAccessError`).
  - Marca o paciente com `deletedAt` (exclusão lógica), removendo-o imediatamente de `getPatients(ctx)`, `getActivePatient(ctx)` e demais consultas ativas (`getAllValidPatients` filtra excluídos por padrão, com opção `{ includeDeleted: true }` para integridade).
  - Desativa o código de acesso de 6 dígitos (`loginIdosoByCode` rejeita pacientes com `deletedAt`), revoga todos os QR Codes vinculados em `STORAGE_KEYS.QR_TOKENS` (`revokedAt = deletedAt`, rejeitados imediatamente por `loginIdosoByQrToken`), invalida eventual sessão ativa do idoso excluído e reatribui o paciente ativo do responsável ao próximo paciente restante (ou `null` caso não haja mais pacientes).
  - Preserva integralmente os registros históricos (`coram_dose_records`, medicamentos, compromissos e receitas) e o registro arquivado do paciente para manter integridade referencial e consistência.
  - `ensureDemoProfilesSync` e `savePatient` preservam registros arquivados sem colidir códigos nem comprometer os perfis demonstrativos (`mateus@enfermagem.com` e `Maria` `675421`).
- **Interface e modal próprio (`src/components/responsavel/PatientDeleteModal.tsx`, `src/components/responsavel/ResponsavelPacientesView.tsx`, `src/App.tsx`):**
  - Adicionado botão `Excluir` inline em cada cartão de paciente dentro de `Pessoas acompanhadas` (`ResponsavelPacientesView`), sem criar página exclusiva e sem alterar o restante do layout.
  - Criado modal próprio `PatientDeleteModal` (seguindo fielmente `MedicationDeleteModal`, sem `alert()`/`confirm()` nativos), identificando nome, idade e código de acesso do paciente, explicando a desativação do código e de eventuais QR Codes vinculados e informando a preservação do histórico.
  - Conectado `handleDeleteAccompaniedPatient` em `App.tsx`, atualizando lista, paciente ativo, detalhes sincronizados e exibindo banner inline de confirmação após exclusão.

### 33.2 Verificação Executada
- **Testes unitários (`npx --yes tsx --test src/services/storage.test.ts src/utils/*.test.ts`):** 31/31 aprovados, cobrindo `isPatientDeleted`, controle de acesso (`UnauthorizedAccessError` para idoso e outro responsável), exclusão lógica, reatribuição de paciente ativo, invalidação de sessão ativa do idoso, rejeição do código de 6 dígitos e do QR Code vinculado, preservação de registros históricos, persistência após recarregamento e integridade dos perfis demonstrativos (`mateus@enfermagem.com` / `Maria` `675421` com 4 medicamentos).
- **Verificação no navegador real (Playwright / Chromium em `1440x900` e `390x844`):**
  - Cadastro de responsável real e 2 pacientes (`Dona Clara` e `Seu Pedro`), geração de QR Code para `Dona Clara`, abertura do modal `PatientDeleteModal` com identificação clara da paciente e de seu código, validação do botão `Cancelar` (mantendo a paciente na lista), confirmação da exclusão (remoção imediata + banner de status + preservação de `Seu Pedro`), layout mobile (`390x844`) sem overflow horizontal, persistência após recarregamento da página, rejeição do código de 6 dígitos e do link `#qr=` da paciente excluída, integridade confirmada da paciente demonstrativa `Maria` (`675421`, 4 medicamentos) e console limpo (`Errors: 0, Warnings: 0`).
- **Compilação e lint:** `compile_applet` e `lint_applet` executados em conjunto e aprovados após a última alteração.

---

## 34. Fotografia Obrigatória no Cadastro de Medicamentos

### 34.1 Implementação Realizada
- **Validação e processamento de imagem (`src/utils/medicationPhoto.ts`):**
  - Criado módulo utilitário com validação estrita de URLs de imagem (`isValidMedicationPhotoUrl` — rejeitando strings vazias e esquemas inseguros como `javascript:`, `data:text/html` e `data:image/svg+xml`), validação de metadados de arquivo (`validateImageFileMeta` — JPG, PNG, WebP e GIF até 15 MB), redimensionamento proporcional para no máximo `800×800px` (`computeScaledDimensions`), compressão em JPEG para persistência confiável no `localStorage` (`processImageFileToDataUrl`), captura de quadro real do vídeo (`captureVideoFrameToDataUrl`) e mensagens de erro de câmera orientando o uso da galeria/arquivos (`getMedicationPhotoCameraErrorMessage`).
- **Captura real pela câmera (`src/components/responsavel/MedicationPhotoCameraModal.tsx`):**
  - Criado modal próprio utilizando a câmera real do dispositivo via `navigator.mediaDevices.getUserMedia` (com preferência por câmera traseira e fallback automático para qualquer câmera disponível, sem câmera simulada).
  - Oferece visualização ao vivo do enquadramento, botão `Capturar foto`, etapa de revisão prévia com `Usar esta foto`, `Repetir foto` e `Cancelar`, encerrando sempre as faixas do `MediaStream` ao capturar, cancelar ou fechar.
  - Quando a câmera não está disponível ou a permissão é negada, apresenta mensagem clara e botão direto `Escolher da galeria / arquivos`.
- **Formulário de cadastro e edição (`src/components/responsavel/ResponsavelMedicamentoForm.tsx`):**
  - Preservada integralmente a estrutura visual e os demais campos do formulário (horários, dosagens, tarja, categorias e navegação inalterados).
  - Removido o preenchimento automático de imagem demonstrativa em novos cadastros (`photoUrl` inicia vazio com estado visual `Sem foto` e indicador claro `*` + selo `Obrigatória`).
  - Adicionados os botões `Tirar foto` / `Tirar nova foto` (câmera real) e `Escolher da galeria` / `Trocar pela galeria` (`<input type="file" accept="image/*" />`).
  - Ao tentar salvar sem foto, bloqueia o salvamento, exibe alerta claro no card de foto e no formulário e preserva integralmente todos os demais campos preenchidos.
  - Na edição, preserva a foto existente (inclusive as imagens ilustrativas locais dos medicamentos demonstrativos preexistentes, sem exigir nova captura) e permite substituí-la pela câmera ou galeria.
- **Camada de persistência (`src/services/storage.ts`, `src/App.tsx`):**
  - `saveMedication` valida obrigatoriamente `isValidMedicationPhotoUrl(medInput.packagePhotoUrl)` tanto na criação quanto na edição, impedindo salvar medicamentos novos ou editados sem fotografia válida.
  - `writeJson` trata `QuotaExceededError` com mensagem clara em português, propagada ao formulário sem descartar os campos preenchidos.
  - Os medicamentos demonstrativos preexistentes de `Maria` (`675421`) preservam suas imagens ilustrativas locais (`/assets/medicamentos/*.jpg`) ao serem editados e permitem substituição persistida sem sobrescrita indevida em `ensureDemoProfilesSync()`.

### 34.2 Verificação Executada
- **Testes unitários (`npx --yes tsx --test src/services/storage.test.ts src/utils/*.test.ts`):** 36/36 aprovados, incluindo 4 novos testes em `src/utils/medicationPhoto.test.ts` e novo cenário em `src/services/storage.test.ts` cobrindo bloqueio sem foto na criação/edição, salvamento e persistência após recarregamento, substituição de foto e preservação/substituição nos medicamentos demonstrativos.
- **Verificação no navegador real (Playwright / Chromium `1440x900`):**
  - Cadastro de medicamento real sem foto bloqueado com indicação visual `Obrigatória`, mensagem de erro exibida e todos os campos preenchidos preservados.
  - Fluxo de câmera indisponível exibindo fallback direto para galeria/arquivos; fluxo de câmera com `MediaStream` real validando enquadramento, `Capturar foto`, revisão prévia, `Repetir foto`, `Cancelar` (sem alterar o formulário) e `Usar esta foto`.
  - Seleção e substituição pela galeria/arquivos, salvamento e persistência da imagem após recarregamento (`naturalWidth > 0`), edição preservando a foto existente e edição substituindo a foto com persistência após recarregamento.
  - Perfil demonstrativo (`mateus@enfermagem.com` / `Maria`): edição de `Losartana Potássica 50mg` sem nova captura preservando `/assets/medicamentos/losartana.jpg` e substituição de imagem em `Omeprazol 20mg` persistida após recarregamento, com console limpo (`Errors: 0, Warnings: 0`).
- **Limitação observada nos testes automatizados:** no ambiente headless sem hardware de câmera física, a etapa de captura ao vivo da câmera foi exercitada com `MediaStream` de vídeo fornecido ao `navigator.mediaDevices.getUserMedia` no navegador; o uso com câmera física traseira/frontal depende de dispositivo real com permissão concedida.
- **Compilação e lint:** `compile_applet` e `lint_applet` executados em conjunto e aprovados após a última alteração.

---

## 35. Ajustes Pontuais na Splash Screen, Transições e Campo UF

### 35.1 Implementação Realizada
- **Splash Screen com logotipo SVG oficial (`src/components/common/SplashScreen.tsx`):**
  - Substituída a marca anteriormente simulada por texto (`Coram` + `+`) e traço `<svg>` manual pelo arquivo SVG oficial do projeto (`/assets/aistudio/App-logo_83c67dbf.svg`) renderizado com contraste branco (`brightness-0 invert`) sobre o fundo `#347A6B`, preservando integralmente os anéis concêntricos decorativos e o subtítulo `Cuidado e autonomia`.
  - Corrigida a limpeza dos temporizadores (`showTimer` e `fadeTimer` limpos no `unmount`, com `onComplete` mantido em `useRef` para evitar reinício indevido do timer) e adicionado suporte explícito a `prefers-reduced-motion: reduce`.
- **Transições discretas e acessíveis (`src/index.css`, `src/App.tsx`, `src/components/auth/ResponsavelRegisterView.tsx` e modais):**
  - Criadas animações leves e rápidas (`130ms–260ms`, com `animation-fill-mode: backwards` e `transform: none` ao final para não deixar contextos de empilhamento residuais nem afetar elementos `position: fixed`): `.coram-splash-brand`, `.coram-view-enter`, `.coram-modal-backdrop`, `.coram-modal-panel` e `.coram-dropdown-enter`.
  - Adicionada regra global `@media (prefers-reduced-motion: reduce)` reduzindo durações de animações e transições para `0.01ms` e desativando rolagem animada.
  - Aplicadas as transições sutis nas trocas de telas/abas em `App.tsx`, nas etapas de `ResponsavelRegisterView.tsx` e nos modais (`IdosoConfirmModal`, `IdosoSuccessModal`, `IdosoAccessibilityModal`, `IdosoSOSModal`, `PatientDeleteModal`, `MedicationDeleteModal`, `PatientQrModal` e `MedicationPhotoCameraModal`), substituindo classes inativas `animate-in`.
- **Campo UF com sugestões personalizadas no cadastro de profissional (`src/utils/uf.ts`, `src/utils/uf.test.ts`, `src/components/auth/UfCombobox.tsx`, `src/components/auth/ResponsavelRegisterView.tsx`):**
  - Criado o catálogo completo das **27 unidades federativas do Brasil** (`BRAZILIAN_UFS`) com busca insensível a maiúsculas e acentos por sigla e nome do estado (`filterBrazilianUfs`) e normalização para sigla oficial (`resolveBrazilianUfCode`).
  - Criado o componente acessível `UfCombobox` (`role="combobox"`, `role="listbox"`, `role="option"`, `autoComplete="off"`, `spellCheck={false}`, sem `<datalist>` nem sugestões nativas do navegador), integrado aos campos `UF` (etapa Registro profissional) e `Estado (UF)` (etapa Local de trabalho) em `ResponsavelRegisterView.tsx`.
  - Suporta digitação livre com filtragem instantânea, navegação e seleção completa por teclado (`ArrowDown`, `ArrowUp`, `Enter` sem submeter prematuramente a etapa, `Escape`, `Tab`), seleção por mouse/toque, reabertura da lista completa ao clicar no campo já focado e empilhamento correto (`relative z-20`) acima do botão `Continuar`.

### 35.2 Verificação Executada
- **Testes unitários (`npx --yes tsx --test src/services/storage.test.ts src/utils/*.test.ts`):** 42/42 aprovados, incluindo 6 novos testes em `src/utils/uf.test.ts` validando as 27 UFs únicas, listagem completa em busca vazia, filtragem por sigla e por nome com/sem acento (`sao paulo`, `par`, `ceara`, `espirito`, `federal`), lista vazia para termo inexistente e resolução para sigla oficial.
- **Verificação no navegador real (Playwright / Chromium em `1440x900` e `390x844`):**
  - Splash Screen validada com `<img src="/assets/aistudio/App-logo_83c67dbf.svg">` carregado (`naturalWidth > 0`), `0` `<svg>` inline simulados e transição automática para `Bem-vindo ao Coram!`.
  - Emulação de `prefers-reduced-motion: reduce` confirmou duração reduzida (`0.01ms` / `1e-05s`) e conclusão limpa da Splash Screen.
  - Cadastro de profissional validou ambos os campos UF (`#prof-council-uf` e `#prof-state-uf`): `autocomplete="off"`, ausência de `<datalist>`, exibição das 27 UFs, filtragem ao digitar `"par"` (`PA`, `PB`, `PR`), seleção por teclado (`ArrowDown` + `Enter` -> `PR` permanecendo na etapa 2), reabertura ao clicar no campo já focado no mobile (`390x844`) sem overflow horizontal (`scrollWidth === 390`) e com lista empilhada acima do botão `Continuar`, seleção por mouse em `Estado (UF)` (`"sao"` -> `SP`), conclusão do cadastro com persistência de `councilUF: "PR"` e `stateUF: "SP"` em `coram_users`.
  - Verificadas as transições de abas e modais e a integridade do perfil demonstrativo `Maria` (`675421`, 4 medicamentos), com console limpo (`Errors: 0, Warnings: 0`).
- **Compilação e lint:** `compile_applet` e `lint_applet` executados em conjunto e aprovados após a última alteração.

---

## 36. Estabilização Técnica, Correção de Dependências (esbuild) e Integração do Vercel Analytics

### 36.1 Causa Raiz Identificada e Correções Aplicadas
- **Conflito real de `esbuild` e `npm` (`package.json`, `bun.lock`):**
  - Diagnóstico via `npm install --dry-run` revelou erro `ERESOLVE`: `package.json` mantinha uma `devDependency` direta legada e não utilizada (`"esbuild": "^0.25.0"`), incompatível com a peer optional exigida por `vite@8.4.0` (`esbuild: "^0.27.0 || ^0.28.0"`) e com a dependência interna do `tsx@4.23.15` (`esbuild: "~0.28.0"`).
  - Corrigida a causa raiz removendo `"esbuild": "^0.25.0"` de `devDependencies` (sem usar `--force` nem `--legacy-peer-deps` e sem atualizar indiscriminadamente outras dependências), sincronizando o lockfile (`bun.lock`) e permitindo que `esbuild` resolva naturalmente para `0.28.2`.
  - Validado em diretório limpo (sem `node_modules` nem lockfile, simulando clone novo na Vercel) que `npm install --package-lock-only --dry-run` conclui com código `0` e zero conflitos de peer dependencies.
- **Integração do Vercel Analytics para Vite + React (`package.json`, `src/main.tsx`, `src/utils/analytics.ts`, `src/utils/analytics.test.ts`):**
  - Instalado `@vercel/analytics` (`^2.0.1`, compatível com `react@^19`) e utilizado exclusivamente o entry point React (`@vercel/analytics/react`, sem uso de integrações específicas do Next.js).
  - Montado `<Analytics mode={import.meta.env.PROD ? 'production' : 'development'} debug={false} beforeSend={sanitizeAnalyticsEvent} />` em `src/main.tsx`.
  - Criado o sanitizador puro `sanitizeAnalyticsEvent` (`src/utils/analytics.ts`) que remove toda query string (`?...`) e todo fragmento de hash (`#qr=...`) antes do envio, mantendo apenas `origin + pathname` em URLs HTTP(S) válidas e descartando URLs malformadas. Nenhum evento customizado com nomes, medicamentos, códigos, credenciais ou dados de saúde é enviado.
- **Compatibilidade Vite 8 / ESM e HTML (`vite.config.ts`, `index.html`):**
  - Substituído `__dirname` em `vite.config.ts` por `path.dirname(fileURLToPath(import.meta.url))`, eliminando o aviso de incompatibilidade futura do `configLoader: 'native'` do Vite 8 durante `npm run build`.
  - Ajustado `<html lang="pt-BR">` em `index.html` para refletir o idioma real da aplicação e melhorar a leitura por tecnologias assistivas.
  - Confirmada ausência de `process.env` no bundle cliente (`src/`) e ausência de variáveis de ambiente obrigatórias para o deploy estático na Vercel (o projeto utiliza o preset padrão Vite -> `npm run build` -> `dist`, sem `vercel.json` com rewrite genérico que pudesse interceptar `/_vercel/insights/script.js`).

### 36.2 Verificação Executada
- **Resolução de dependências:** `npm install --dry-run` no workspace e `npm install --package-lock-only --dry-run` em diretório limpo concluídos com código `0` e `esbuild@0.28.2` resolvido sem `--force`.
- **Testes unitários (`npx --yes tsx --test src/services/storage.test.ts src/utils/*.test.ts`):** 45/45 aprovados (incluindo 3 novos testes em `src/utils/analytics.test.ts` cobrindo preservação de `origin + pathname`, remoção de query/hash sensíveis como `#qr=` e rejeição de URLs inválidas/não-HTTP).
- **Build de produção e checagem de tipos:** `npm run lint` (`tsc --noEmit`) e `npm run build` (`vite build`, `dist/` gerado em ~806ms com zero erros e zero avisos de configuração) executados e aprovados.
- **Revisão de regressão no navegador real (Playwright / Chromium em `1440x900` e `390x844`):**
  - Validados em execução: Splash Screen com SVG oficial (`naturalWidth > 0`), inicialização do `@vercel/analytics/react@2.0.1` (`window.va` ativo, `beforeSend` registrado e `lang="pt-BR"`), login demonstrativo do responsável (`mateus@enfermagem.com`) com persistência de sessão após recarregamento, 4 medicamentos demonstrativos de `Maria` com fotos carregadas e bloqueio de novo medicamento sem foto, Histórico, Agenda, criação e exclusão lógica de paciente com modal próprio preservando `Maria`, acesso do idoso pelo código `675421` com persistência após recarregamento, acessibilidade (`Grande` aplicado ao concluir e revertido para `padrao` no logout), responsividade mobile (`390x844`, `scrollWidth === 390`) e console limpo (`Errors: 0, Warnings: 0`).
- **Limitações remanescentes:**
  - Para coleta efetiva em produção na Vercel, é necessário habilitar **Web Analytics** nas configurações do projeto no painel da Vercel (onde o endpoint `/_vercel/insights/script.js` é servido automaticamente; em desenvolvimento local, o SDK utiliza `script.debug.js` com `debug={false}`).
  - O chunk principal JS gerado pelo build (`~982 kB`, `~259 kB` gzip) gera apenas aviso informativo de tamanho do Vite/Rolldown (não impede o build nem o deploy); code-splitting adicional não foi introduzido para manter o escopo cirúrgico.
  - A persistência de dados e autenticação continua local no navegador (`localStorage`), sem backend compartilhado entre dispositivos.

---

## 37. Correção Responsiva Pontual: Início do Responsável em Larguras Intermediárias / Tablets

### 37.1 Alteração Realizada (`src/components/responsavel/ResponsavelDashboardView.tsx`)
- **Faixa superior (Saudação vs. Pessoas Cadastradas):**
  - Alterado o grid superior de `grid-cols-1 md:grid-cols-12` para `grid-cols-1 xl:grid-cols-12 xl:items-end`, com `xl:col-span-6 min-w-0` em cada bloco.
  - Em telas largas (`xl`, `>= 1280px`), preserva integralmente a composição original em duas colunas (Saudação + Medicamento à esquerda; Pessoas Cadastradas + Compromissos à direita).
  - Em larguras intermediárias (tablets em retrato/paisagem e telas médio-largas `< 1280px`), a saudação passa a ocupar sua própria faixa superior de largura total, com `Pessoas Cadastradas` posicionada abaixo em largura proporcional, eliminando qualquer disputa de espaço ou invasão visual entre os dois blocos.
- **Cards de Medicamento, Compromissos e Ações Rápidas:**
  - Mantido o grid adaptável de `Medicamento ativo` + `Compromissos do mês` em `grid-cols-1 md:grid-cols-2` quando há paciente ativo (e largura total quando não há paciente cadastrado), com `shrink-0`, `min-w-0` e `flex-wrap` no bloco interno do medicamento para evitar compressão em tablets retrato.
  - Ajustada a seção `Ações rápidas` de `grid-cols-2 sm:grid-cols-4` para `grid-cols-2 lg:grid-cols-4` com altura uniforme (`h-full flex flex-col justify-between`), evitando cards estreitos em smartphones largos e tablets em orientação vertical (`2×2` generoso até `1023px`, passando para `4×1` proporcional em `>= 1024px`).
  - Navegação superior e inferior preservadas sem modificações.

### 37.2 Verificação Executada
- **Verificação visual e geométrica no navegador real (Playwright / Chromium) nos 5 cenários:**
  - **Desktop largo (`1440×900`):** composição original de duas colunas preservada (`Saudação` e `Pessoas Cadastradas` lado a lado com `588px` cada; `Ações rápidas` em 1 linha de 4 cards de `288px`; sem overflow horizontal).
  - **Tela médio-larga (`1160×800`):** saudação em faixa superior própria (`1072px`), `Pessoas Cadastradas` estritamente abaixo (`1072px`), cards intermediários equilibrados e `Ações rápidas` em 4 colunas (`256px` cada).
  - **Tablet horizontal (`1024×768`):** saudação em faixa superior própria (`944px`), `Pessoas Cadastradas` abaixo (`944px`), `Medicamento` e `Compromissos` lado a lado e `Ações rápidas` em 4 colunas (`224px` cada).
  - **Tablet vertical (`768×1024`):** saudação em faixa superior própria (`704px`), `Pessoas Cadastradas` abaixo (`704px`), `Medicamento` e `Compromissos` lado a lado e `Ações rápidas` reorganizadas em 2×2 (`344px` por card).
  - **Mobile (`390×844`):** 1 coluna limpa, `Ações rápidas` em 2×2 (`173px` por card), nav inferior 100% integrado e console limpo (`Errors: 0, Warnings: 0`).
- **Compilação e lint:** `compile_applet` e `lint_applet` executados em conjunto e aprovados após a última alteração.

---

## 38. Correções Pontuais: Modal de Acessibilidade, Isolamento de Scroll e Identificação Visual Unificada dos Medicamentos

### 38.1 Causa Raiz e Correções do Modal de Perfil e Acessibilidade
- **Causa raiz do bug com Alto Contraste (`src/App.tsx`):**
  - Anteriormente, `contrastClass` (`contrast-125 saturate-150 font-medium`) era aplicada diretamente na `<div>` raiz da aplicação. Pela especificação CSS Filter Effects, qualquer elemento ancestral com `filter` diferente de `none` passa a atuar como bloco contenedor (*containing block*) para todos os descendentes `position: fixed`. Ao ativar **Alto contraste** e reabrir o modal, o overlay deixava de se ancorar à viewport, esticava-se à altura total do documento rolável e também afetava a barra inferior fixa (`IdosoBottomNav`).
  - Removida `contrastClass` do contêiner raiz em `src/App.tsx`, passando a aplicá-la apenas em regiões não-fixas (`<main>`, barra de aviso e no interior de `<header>`, `<nav>` e painéis internos dos modais em `IdosoHeader.tsx`, `IdosoBottomNav.tsx`, `IdosoAccessibilityModal.tsx`, `IdosoConfirmModal.tsx`, `IdosoSuccessModal.tsx` e `IdosoSOSModal.tsx`).
- **Isolamento de scroll e portal para a viewport (`src/hooks/useBodyScrollLock.ts`, modais do idoso):**
  - Criado o hook `useBodyScrollLock` com contagem de referência, que trava completamente o scroll da página de fundo (`html` e `body` com `overflow: hidden`, `overscroll-behavior: none` e `body` fixado no deslocamento vertical atual `-window.scrollY`) ao abrir o modal e restaura estilos originais e a posição exata de scroll (`window.scrollTo`) ao fechar ou desmontar, sem risco de bloqueio permanente.
  - Todos os modais do idoso (`IdosoAccessibilityModal`, `IdosoConfirmModal`, `IdosoSuccessModal`, `IdosoSOSModal`) passaram a renderizar via `createPortal(..., document.body)` com overlay estritamente fixo à viewport (`fixed inset-0 h-[100dvh] w-full overflow-hidden overscroll-none`).
  - Em `IdosoAccessibilityModal.tsx`, preservado o design visual e estruturado o painel em coluna flexível (`max-h-[calc(100dvh-1.5rem)]`) com cabeçalho fixo (`shrink-0`), corpo com rolagem exclusivamente interna (`flex-1 min-h-0 overflow-y-auto overscroll-contain`) e rodapé fixo (`shrink-0`) mantendo **Concluir** e **Sair da conta** sempre acessíveis (em linha compacta em modo paisagem com altura reduzida).

### 38.2 Identificação Visual Unificada dos Medicamentos (Cor Sólida + Símbolo)
- **Utilitário de contraste WCAG 2.1 (`src/utils/visualTag.ts`, `src/utils/visualTag.test.ts`):**
  - Implementadas funções puras `parseHexColor`, `getRelativeLuminance`, `getContrastRatio`, `getAccessibleForegroundColor` e `getMedicationVisualAriaLabel`.
  - Para cada cor de medicamento, o foreground (`#FFFFFF` ou `#112A24`) é selecionado objetivamente pela maior razão de contraste WCAG 2.1 (garantindo leitura nítida inclusive em `Amarelo Ouro`, `Verde Esmeralda` e `Âmbar`, bem como `Azul Anil`, `Roxo` e `Vermelho`), preservando nome da cor e do símbolo em `aria-label` para tecnologias assistivas sem repetir o nome da cor como texto principal visível.
- **Componente unificado (`src/components/common/MedicationVisualTag.tsx`):**
  - Criado componente reutilizável (`idoso`, `idoso-sm`, `idoso-tile` e `compact`) com fundo sólido da cor configurada do medicamento, glifo do símbolo e rótulo textual do símbolo (ex.: `✚ Cruz`, `☀ Sol`, `★ Estrela`, `☾ Lua`), mantendo o dimensionamento fixo ampliado na área do idoso.
- **Aplicação consistente em todas as áreas (incluindo o perfil demonstrativo `Maria` / `675421` e `mateus@enfermagem.com`):**
  - **Interface do idoso:**
    - `IdosoHomeView.tsx`: removida a tag de símbolo ao lado do horário no topo do card principal (mantendo somente o horário na barra superior) e nos cartões `Mais tarde hoje`; substituídas as tags com nome da cor por `<MedicationVisualTag />` ao lado da foto da embalagem.
    - `IdosoRemediosView.tsx`: mantido apenas o horário no cabeçalho do card e posicionado `<MedicationVisualTag />` junto à área visual da embalagem.
    - `IdosoRotinaView.tsx`: substituído o círculo preto sem cor ao lado do horário por `<MedicationVisualTag />` junto ao card e à foto do próximo medicamento.
    - `IdosoConfirmModal.tsx`: removida a tag redundante com nome da cor ao lado do horário e aplicado `<MedicationVisualTag size="idoso-tile" />` ao lado da foto da caixa.
  - **Interface do responsável/profissional:**
    - Substituída a exibição fragmentada (`● Cor` + `Símbolo`) por `<MedicationVisualTag size="compact" />` em `ResponsavelDashboardView.tsx`, `ResponsavelMedicamentosView.tsx`, `ResponsavelMedicamentoDetalhe.tsx`, `ResponsavelAlarmesView.tsx` e `ResponsavelHistoricoView.tsx`.

### 38.3 Verificação Executada
- **Testes unitários (`npx --yes tsx --test src/services/storage.test.ts src/utils/*.test.ts`):** 50/50 aprovados, incluindo 5 novos testes em `src/utils/visualTag.test.ts` validando parsing hexadecimal, cálculo de luminância/contraste WCAG 2.1 e razão de contraste `>= 4.0:1` em todas as 6 cores de medicamentos do CORAM.
- **Verificação no navegador real (Playwright / Chromium em `390×844` retrato, `844×390` paisagem e `1440×900` desktop):**
  - Perfil demonstrativo do idoso (`Maria`, código `675421`): confirmada ausência de símbolo ao lado do horário no topo do card, presença da tag unificada com fundo sólido + símbolo + nome do símbolo (`☀ Sol` em `#10B981` com texto `#112A24`) sem repetir o nome da cor, além de consistência em `Remédios` e `Rotina`.
  - Fluxo completo do modal `Perfil e acessibilidade`: rolagem da página de fundo, abertura com Alto contraste desligado, ativação de Alto contraste + `Concluir` (restauração de scroll e desbloqueio do `body`), nova rolagem da página e **reabertura com Alto contraste ativado** tanto em retrato (`390×844`) quanto em paisagem (`844×390`), confirmando overlay ancorado exatamente na viewport (`top: 0`, altura igual à viewport), bloqueio efetivo do scroll de fundo, rolagem interna isolada do corpo do modal (`scrollTop` avançando sem mover o fundo), rodapé com `Concluir` e `Sair da conta` sempre acessíveis e desbloqueio correto ao fechar.
  - Perfil demonstrativo do responsável (`mateus@enfermagem.com`): verificada a mesma tag visual unificada em `Início`, `Medicamentos` (todos os 4 medicamentos com cores e símbolos distintos: `✚ Cruz`, `☀ Sol`, `★ Estrela`, `☾ Lua`) e `Detalhe do medicamento`, com console limpo (`Errors: 0, Warnings: 0`).
- **Compilação e lint:** `compile_applet` e `lint_applet` executados em conjunto e aprovados após a última alteração.

---

## 39. Correção Prioritária: Login Demonstrativo do Responsável e Estabilidade de Layout nos Erros

### 39.1 Causa Raiz e Correção do Login Demonstrativo (`src/services/storage.ts`)
- **Causa raiz identificada:**
  - Em `storageService.loginResponsible`, o hash da senha do perfil demonstrativo (`demo-user-mateus` / `mateus@enfermagem.com`) só era derivado quando `user.passwordHash` estava vazio. Caso o `localStorage` do navegador já contivesse um registro legado, corrompido ou gerado sob algoritmo distinto (`fallback$` em contexto HTTP vs. `pbkdf2_sha256$` em contexto seguro), a verificação por `timingSafeEqual` falhava permanentemente mesmo com a senha correta (`senha_demonstracao123`).
  - Além disso, chamadas a `crypto.subtle` não possuíam fallback em caso de restrição do ambiente, e a normalização de e-mail não removia caracteres invisíveis (*zero-width*) colados pelo usuário.
- **Correções aplicadas:**
  - Extraído `deriveFallbackPasswordHash(password, saltHex)` e envolvido `crypto.subtle` em `try/catch` dentro de `derivePasswordHash`, garantindo fallback determinístico sem falhas inesperadas.
  - Adicionado `verifyPasswordHash(password, saltHex, storedHash)` compatível tanto com `pbkdf2_sha256$` quanto com `fallback$`, preservando comparação segura (`timingSafeEqual`).
  - Atualizado `normalizeEmail` para remover caracteres invisíveis (`[\u200B-\u200D\uFEFF]`), além de `trim()` e `toLowerCase()`.
  - Em `loginResponsible`: adicionada validação de campos vazios e formato de e-mail (`isValidEmail`), proteção contra erros de cota em `ensureDemoProfilesSync()` e autorrecuperação do hash do perfil `DEMO_RESPONSIBLE_ID` sempre que ausente ou divergente do hash esperado de `DEMO_RESPONSIBLE_SECRET` — mantendo a validação estrita da senha informada (rejeitando senhas incorretas) e sem jamais persistir senha em texto puro.
  - Preservados integralmente o isolamento/validação de contas reais de responsáveis, o cadastro de novos usuários e o acesso demonstrativo/real do idoso por código de 6 dígitos (`675421`) ou QR Code.

### 39.2 Estabilidade da Posição do Botão de Login e Área Reservada de Erro (`src/components/auth/ResponsavelLoginView.tsx`)
- **Causa raiz identificada:**
  - A mensagem de erro era renderizada condicionalmente (`{error && ...}`) dentro de um formulário com `space-y-5` inserido em um contêiner centralizado (`sm:justify-center`), e `setError(null)` era chamado imediatamente antes da verificação assíncrona PBKDF2 (~80 ms). Assim, a cada tentativa inválida consecutiva, o erro sumia durante a verificação (fazendo o botão `Continuar` subir) e reaparecia logo depois (fazendo o botão descer).
- **Correções aplicadas:**
  - Criada uma área fixa e permanente reservada para mensagens de erro (`data-testid="responsavel-login-error-slot"`, `aria-live="polite"`, `className="h-[84px] my-2 flex items-center"`) entre o campo de senha e o botão `Continuar` (`data-testid="responsavel-login-submit"`), mantendo a identidade visual, espaçamento, fonte `Lato` e hierarquia originais.
  - Adicionado `noValidate` no `<form>` com validação explícita de campos vazios e formato de e-mail, `try/catch/finally` na chamada de autenticação, `type="button"` no botão Voltar e associações `htmlFor`/`id` nos campos.
  - Removida a limpeza transitória `setError(null)` no início do `handleSubmit` para impedir o piscar/movimento em tentativas inválidas consecutivas; o erro continua sendo limpo suavemente ao editar os campos dentro do espaço reservado.

### 39.3 Verificação Executada
- **Testes unitários (`npx --yes tsx --test src/services/storage.test.ts src/utils/*.test.ts`):** 51/51 aprovados (`fail: 0`), incluindo o novo teste em `src/services/storage.test.ts` verificando autorrecuperação de hash legado/corrompido no perfil demonstrativo `mateus@enfermagem.com`, rejeição de senhas incorretas e e-mails inválidos, ausência de senha em texto puro, preservação de contas reais e manutenção do acesso do idoso (`675421` -> `Maria`).
- **Verificação no navegador real (Playwright / Chromium em `390×844` mobile e `1440×900` desktop):**
  - Simulado `localStorage` com `passwordHash` legado/corrompido em `demo-user-mateus`.
  - Medição frame a frame (`requestAnimationFrame`) da posição vertical do botão `Continuar` nos estados: limpo, campos vazios, e-mail inválido, senha incorreta, duas tentativas inválidas consecutivas e limpeza ao digitar — confirmando deslocamento de exatamente `0px` (`mobileMaxDeltaPx: 0`, `desktopMaxDeltaPx: 0`) e altura fixa de `84px` no contêiner de erro.
  - Confirmado login bem-sucedido de `mateus@enfermagem.com` / `senha_demonstracao123` (abrindo o painel de `Enf. Mateus` com a paciente `Maria`) e, após logout, login do idoso com `675421` (abrindo a área simplificada de `Maria`), sem erros ou avisos no console (`Errors: 0, Warnings: 0`).
- **Compilação e lint:** `compile_applet` e `lint_applet` executados em conjunto após as alterações finais.
