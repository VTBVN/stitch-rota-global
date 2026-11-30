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

3. **Khan Academy / Duolingo (Educação interativa e feedback imediato)**  
   - **Padrões observados:** *Progressive disclosure* (dividir o fluxo em etapas guiadas em vez de uma única página interminável); micro-exercícios mostrando **um item por vez** com barra de progresso; pistas socráticas progressivas que ajudam sem entregar tudo no primeiro clique; termos sublinhados pontilhados que abrem explicação ao toque.  
   - **O que aplicamos no Rota Global:** Navegação em **4 etapas guiadas** (*Simular → Entender → Praticar → Depois da compra*), atividade *"Onde seu dinheiro mudou?"* apresentada **1 movimento por vez** com progresso visível, e pistas em 3 degraus.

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
2. **Jornada guiada em 4 passos + KYC separado:** Substituir a página única de 6 blocos por 4 passos com URL por hash (`#simular`, `#entender`, `#praticar`, `#depois`) e acesso separado para `Documentos fictícios (#documentos)`, preservando entrada e cenário entre etapas.
3. **Cinco identidades semânticas consistentes:** Cada tipo de movimento (*Cobrança*, *Margem no preço*, *Troca de moeda*, *Compra de cotas*, *Sobra na carteira*) possui cor acessível + ícone SVG inline + padrão de borda/forma compartilhado entre o diagrama de fluxo, o recibo, as abas e a atividade prática.
4. **Diagrama visual do dinheiro antes da tabela:** Mostrar em blocos proporcionais (*O caminho do seu dinheiro*) como o aporte em BRL vira dólares e depois cotas + sobra, com links diretos para cada linha do comprovante.
5. **Comprovante sem quebra visual:** No desktop, tabela com larguras definidas, valores tabulares alinhados à direita e `white-space: nowrap` em moedas (`BRL/USD`, `R$ 10.200,00`); no celular, cartões empilhados com conta e resultado legíveis.
6. **Comparação A × B alinhada e sem ruído:** Duas colunas com linha *Cotas recebidas* em destaque, barra visual da diferença, linguagem natural ("18 cotas a menos", "US$ 180,00 a menos convertidos") e blocos separados para *o que mudou* e *o que ficou igual*.
7. **Aprofundamento em acordeão com destaque para o cálculo real:** Abas com ícones + 5 perguntas em acordeão (1ª aberta), destaque visual na pergunta 5 (números do aporte atual) e tooltips tocáveis na primeira ocorrência de cada termo técnico.
8. **Prática sem fadiga cognitiva:** Exibir **1 movimento por vez** na atividade *"Onde seu dinheiro mudou?"* com barra de progresso, feedback imediato explicativo, pistas em 3 degraus e resumo final com botão para tentar novamente.
9. **Carteira com gráfico SVG comparativo e duelo de setas:** Barras comparando os 4 acontecimentos contra o registro inicial (`R$ 9.850,00`), separação visual entre *variação de mercado* e *custos de entrada*, e diagrama direto de setas opostas (`Cota +10% ↑` vs. `Dólar −10% ↓` = `−1%`) no 4º acontecimento.
10. **Zero dependências externas e acessibilidade AA+:** Ícones SVG inline, tipografia local com fallback seguro, alvos ≥ 44px, contraste WCAG AA em modo claro e escuro (`prefers-color-scheme`), navegação por teclado completa e suporte a `prefers-reduced-motion`.
