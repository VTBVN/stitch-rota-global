# Pesquisa de Design e Referências — Rota Global (Grupo STITCH)

> *Simulação educativa. Não movimenta dinheiro nem representa uma oferta de investimento.*

**Data da pesquisa:** 30/11/2026  
**Objetivo:** Extrair princípios visuais, fluxos de transparência financeira, padrões de educação interativa e referências abertas de acessibilidade antes de iniciar o redesign do frontend do **Rota Global** — sem copiar código, logos ou identidade visual de terceiros.

---

## A. Interfaces de Referência Analisadas (Padrões e Princípios)

1. **Wise (Simulador de câmbio e recibo transparente)**  
   - **Padrões observados:** Calculadora em destaque logo na primeira dobra (sem exigir cadastro); separação explícita entre a *cotação de referência* (mid-market) e a *taxa/margem* do serviço; linha do tempo visual mostrando "para onde foi o dinheiro" passo a passo; recibo estruturado com cada linha na sua própria moeda.  
   - **O que aplicamos no Rota Global:** Campo de aporte em destaque acima da dobra, diagrama visual *"O caminho do seu dinheiro"* conectando cada etapa à linha do recibo, e separação explícita entre cotação de referência, spread embutido e taxa fixa em USD.

2. **Nubank / Avenue / Nomad / Inter / XP / Itaú (Contas globais e simuladores no Brasil)**  
   - **Padrões observados:** Tradução imediata de termos cambiais (*spread*, *IOF*, *cotação efetiva*) para português claro; uso de exemplos rápidos clicáveis; cards comparativos limpos; alinhamento à direita com números tabulares em resumos financeiros.  
   - **O que aplicamos no Rota Global:** Números tabulares (`font-variant-numeric: tabular-nums`), `white-space: nowrap` em valores monetários e pares cambiais (`BRL/USD`), tooltips tocáveis na primeira aparição de cada termo técnico e cartões empilhados no celular.

3. **Khan Academy / Duolingo / Brilliant.org (Trilhas de aprendizagem, micro-lições e feedback imediato)**  
   - **Padrões observados:** *Progressive disclosure* em trilhas com nós sequenciais (mapas de progresso mostrando etapas concluídas e o próximo passo); micro-lições no **Brilliant.org** onde a explicação curta vem sempre acoplada a uma prática ativa (*learn by doing*), removendo o apoio visual aos poucos (*fading scaffolding*) até a pessoa resolver um problema novo sozinha; banco de palavras e ordenação de passos para tornar regras abstratas manipuláveis; pistas socráticas em degraus e explicação de termos ao toque (Duolingo).  
   - **O que aplicamos no Rota Global:** Reestruturação em **Trilha Guiada (3 partes + encerramento)** (*1. Começar → 2. Aprender passo a passo em 5 módulos → 3. Recibo e explicação com suas palavras → 4. E se mudar?*), com **5 formatos alternados de atividade acessível** (banco de palavras por toque sem arrastar, verdadeiro/falso, escolha da conta certa, ordenar passos com botões *Subir/Descer* e *"Onde seu dinheiro mudou?"*), pistas em 3 níveis, opção de pular sem travar e desafio final *Situação nova* sem ajuda.

4. **Banco Central do Brasil — Valores a Receber (SVR) e Cidadania Financeira**  
   - **Padrões observados:** Linguagem direta, sóbria e institucional; avisos de segurança e escopo em posição de destaque logo no topo; checklist claro do que é exigido sem jargão jurídico obscuro.  
   - **O que aplicamos no Rota Global:** Faixa superior fixa com o aviso educativo obrigatório visível em todas as telas e checklist KYC fictício separado visualmente do simulador financeiro.

5. **Visualização de Fluxo de Dinheiro (Waterfall / Receipt UI / Sankey leve em SVG)**  
   - **Padrões observados:** Blocos proporcionais ligados em sequência (entrada → deduções → troca de moeda → destino final) ajudam iniciantes a perceber visualmente que "trocar moeda" não é perda, enquanto taxas fixas têm peso visível diferente em aportes pequenos vs. grandes.  
   - **O que aplicamos no Rota Global:** Fluxo proporcional em SVG/CSS puro no recibo e gráfico de barras em SVG puro comparando os 4 acontecimentos da carteira contra o valor inicial.

---

## B. Repositórios, Design Systems, Skills e Ferramentas Avaliados

| Nome | URL | Licença | O que serve ao projeto | O que descartar |
| --- | --- | --- | --- | --- |
| **`frontend-design` (`anthropics/skills`)** | https://github.com/anthropics/skills | Apache-2.0 | Diretrizes para evitar visual genérico: definir direção estética intencional, hierarquia tipográfica clara, sistema de tokens consistente e espaçamento generoso. | Dependência de bibliotecas externas ou efeitos visuais que reduzam contraste/legibilidade. |
| **`ui-ux-pro-max-skill`** | https://github.com/nextlevelbuilder/ui-ux-pro-max-skill | MIT | Checklist de contraste WCAG, uso de `tabular-nums` em dados financeiros, estados vazios/erro claros e organização de densidade por viewport. | Paletas saturadas demais ou stacks baseados em React/Tailwind. |
| **GOV.UK Design System (`govuk-frontend`)** | https://github.com/alphagov/govuk-frontend | MIT | Referência ouro em formulários de 1 tarefa por etapa, botões radio segmentados grandes, textos curtos em voz ativa, tabelas com números alinhados à direita e foco visível de alto contraste. | Estilo visual rígido britânico e sistema de build Sass. |
| **Gov.br Design System** | https://www.gov.br/ds/ | Aberta (SERPRO) | Padrões de acessibilidade em português brasileiro, selos de status, acordeões, navegação por passos (*stepper*) e atenção às leis brasileiras de acessibilidade. | Bundle JS/CSS completo de portal governamental. |
| **USWDS** | https://github.com/uswds/uswds | Domínio Público | Estrutura de faixa de aviso institucional no topo (banner), alvos de toque ≥ 44px, contraste de bordas e semântica de alertas. | Templates específicos de agências dos EUA. |
| **Open Props** | https://github.com/argyleink/open-props | MIT | Padrão de nomenclatura para CSS custom properties (`--space-*`, `--radius-*`, `--shadow-*`, `--font-*`) e suporte nativo a `prefers-reduced-motion` / `prefers-color-scheme`. | Variáveis extras não usadas (aplicamos apenas um `tokens.css` enxuto e próprio). |
| **GitHub Primer** | https://github.com/primer/primer | MIT | Tokens semânticos claros para claro/escuro e padrões de selos (*labels*) combinando ícone + contorno + texto. | Pacotes npm de CSS compilado. |
| **IBM Carbon Design System** | https://github.com/carbon-design-system/carbon | Apache-2.0 | Alinhamento tabular em tabelas financeiras e diretrizes para gráficos de barras acessíveis com rótulos diretos. | Grid complexo corporativo e componentes React. |
| **Radix Primitives** | https://github.com/radix-ui/primitives | MIT | Referência comportamental para teclado em `tablist`, acordeões e popovers/tooltips (Esc fecha, `aria-expanded` sincronizado). | Runtime em React. |
| **shadcn/ui** | https://github.com/shadcn-ui/ui | MIT | Proporção limpa de cartões, botões segmentados e espaçamento interno confortável. | Dependência de Tailwind e React. |
| **Pico CSS** | https://github.com/picocss/pico | MIT | Prova de que HTML semântico + CSS puro moderno entrega ótima legibilidade com poucos kilobytes. | Estilização global automática sem classes semânticas do domínio. |
| **Every Layout** | https://every-layout.dev | Metodologia (código comunitário MIT) | Primitivas intrínsecas (`Stack`, `Cluster`, `Switcher`) que se adaptam de 360px a 1280px e zoom 200% sem *breakpoints* frágeis. | Conteúdo pago do livro; usamos apenas os conceitos de fluxo intrínseco. |
| **`axe-core`** | https://github.com/dequelabs/axe-core | MPL-2.0 | Motor padrão de auditoria automatizada WCAG em headless Chrome (usado apenas em dev/verificação, fora do runtime). | Nenhuma restrição; excelente para CI/auditoria local. |
| **`pa11y`** | https://github.com/pa11y/pa11y | LGPL-3.0 | Alternativa CLI para auditoria contínua de acessibilidade. | Já cobrimos com `@axe-core/cli` + Lighthouse. |
| **`lighthouse-ci`** | https://github.com/GoogleChrome/lighthouse-ci | Apache-2.0 | Referência para pontuação de acessibilidade, desempenho e boas práticas sem regressões. | Pipeline completo de servidor CI pesado para projeto estático simples. |

---

## C. Decisões de Design Derivadas (10 Princípios do Redesign)

1. **Transparência acima da dobra:** Na etapa 1, campo grande em reais, seletor segmentado de cenário (`Cenário A` / `Cenário B`), atalhos rápidos e o resumo do resultado visíveis logo abaixo, sem rolagem longa.
2. **Trilha guiada em 3 partes + encerramento e KYC separado:** Organizar o fluxo em `#comecar` (entrada e mínimo), `#aprender` (5 módulos passo a passo + *Situação nova*), `#recibo` (comprovante, fluxo, A × B e explicação com as próprias palavras) e `#projecao` (*E se mudar?* + acontecimentos da carteira), mantendo `#documentos` separado como seção independente.
3. **Cinco identidades semânticas consistentes:** Cada tipo de movimento (*Cobrança*, *Margem no preço*, *Troca de moeda*, *Compra de cotas*, *Sobra na carteira*) possui cor acessível + ícone SVG inline + padrão de borda/forma compartilhado entre o diagrama de fluxo, o recibo, as abas e a atividade prática.
4. **Diagrama visual do dinheiro antes da tabela:** Mostrar em blocos proporcionais (*O caminho do seu dinheiro*) como o aporte em BRL vira dólares e depois cotas + sobra, com links diretos para cada linha do comprovante.
5. **Comprovante sem quebra visual:** No desktop, tabela com larguras definidas, valores tabulares alinhados à direita e `white-space: nowrap` em moedas (`BRL/USD`, `R$ 10.200,00`); no celular, cartões empilhados com conta e resultado legíveis.
6. **Comparação A × B alinhada e sem ruído:** Duas colunas com linha *Cotas recebidas* em destaque, barra visual da diferença, linguagem natural ("18 cotas a menos", "US$ 180,00 a menos convertidos") e blocos separados para *o que mudou* e *o que ficou igual*.
7. **Micro-lições em 3 blocos por módulo (simples → aprofundar → praticar):** Cada etapa do cálculo na Parte 2 traz sempre: (1) explicação simples de até 4 frases curtas com a conta real, (2) acordeão fechado *"Quero entender melhor"* com as 5 perguntas e (3) atividade curta alternando formatos acessíveis sem *drag-and-drop*.
8. **Pistas em degraus e autonomia sem travar:** Feedback imediato não punitivo, pistas em 3 níveis visíveis como degraus, botão de pular para nunca prender a pessoa, e desafio final *Situação nova* resolvido sem ajuda.
9. **Projeção hipotética por faixas (sem promessas) e carteira SVG:** Encerramento com gráfico de faixas de possibilidades (incluindo queda negativa), alavancas interativas (aporte, câmbio, horizonte) e os 4 acontecimentos da carteira com o duelo de setas (`Cota +10% ↑` vs. `Dólar −10% ↓` = `−1%`).
10. **Zero dependências externas e acessibilidade AA+:** Ícones SVG inline, tipografia local com fallback seguro, alvos ≥ 44px, contraste WCAG AA em modo claro e escuro (`prefers-color-scheme`), navegação por teclado completa e suporte a `prefers-reduced-motion`.

---

## D. Pesquisa Complementar: Trilha Visual, Personagem-Guia e Gamificação Não Punitiva

**Data:** 30/11/2026  
**Referências analisadas:**
1. **Duolingo (Trilha linear, lições curtas e recuperação acolhedora)**
   - **Padrões observados:** Caminho de nós sequenciais reduzindo indecisão (*Hick's Law*); lições divididas em telas curtas com uma ideia por tela e barra de progresso no topo; ação primária única e destacada na base (`Verificar` → `Continuar`); faixa de feedback imediato combinando ícone + título curto + explicação contextual.
   - **O que descartamos deliberadamente:** Sistema de vidas/corações, contagem regressiva, perda de sequência punitiva, coruja/sons proprietários e a paleta verde do Duolingo.
2. **Zogo e Khan Academy (Educação financeira e domínio sem ansiedade)**
   - **Padrões observados:** Personagem-guia como ponte emocional que traduz vocabulário técnico de finanças para o dia a dia; foco em domínio progressivo sem rebaixar o progresso quando a pessoa erra.
   - **Aplicação no Rota Global:** Mascote provisória original (**Stitch**, em SVG inline com 5 expressões) + opção *"Ocultar a guia"* para quem preferir tela enxuta; XP por atividade (reduzido apenas se consultar pistas, sem jamais tirar pontos ou travar nós); sequência de acertos que apenas recomeça sem censura ao errar; pistas em 3 degraus e botão `"Pular por enquanto"` em toda atividade.
3. **Awesome Claude Skills / Frontend Design (`ComposioHQ/awesome-claude-skills`, `anthropics/skills`, `nextlevelbuilder/ui-ux-pro-max-skill`) e Design Systems Acessíveis (GOV.UK MIT, Gov.br SERPRO, USWDS Domínio Público)**
   - **Princípios aplicados:** Hierarquia visual clara, cartões com bordas/formas distintas além da cor, rodapé de ação compatível com teclado virtual e zoom 200%, alto contraste WCAG AA nos modos claro e escuro manual/automático, e zero dependência externa em runtime.
