# Decisões de Design do Frontend — Rota Global (Grupo STITCH)

> *Simulação educativa. Não movimenta dinheiro nem representa uma oferta de investimento.*

Este documento registra as decisões de design tomadas na reestruturação visual e de experiência do **Rota Global**, complementando as decisões matemáticas e de engenharia em [DECISOES.md](file:///home/vtbvn/.gemini/antigravity/scratch/stitch-rota-global/docs/DECISOES.md).

---

## 1. Sistema de Design em CSS Puro (`src/ui/tokens.css`)

- **Decisão:** Adotar CSS custom properties próprias inspiradas na estrutura de tokens do Open Props e na clareza editorial do GOV.UK Design System, sem frameworks nem arquivos CSS de terceiros.
- **Tipografia local e zero CLS:** Utilizar pilha tipográfica sem serifa nativa de alta legibilidade (`system-ui, -apple-system, "Segoe UI", Roboto, Ubuntu, "Liberation Sans", sans-serif`) combinada com `font-variant-numeric: tabular-nums` para todos os números monetários. Motivo: elimina download de fontes externas (0ms de layout shift, funciona 100% offline sem risco de licenciamento ou bloqueio CORS).
- **Modo escuro opcional:** Implementado via `@media (prefers-color-scheme: dark)` em `tokens.css`, ajustando todas as superfícies, bordas, alertas, selos das 5 categorias e cores do gráfico SVG para manter contraste ≥ 4.5:1 (texto) e ≥ 3:1 (componentes).

---

## 2. Identidade Visual das 5 Categorias de Movimento

Para cumprir o requisito de **nunca depender apenas de cor**, cada categoria possui cor + fundo suave + ícone SVG inline + estilo de borda distinto, aplicados em toda a interface (diagrama de fluxo, tabela do recibo, abas de 5 perguntas e atividade prática):

| Categoria | Ícone SVG | Estilo visual / forma |
| --- | --- | --- |
| **Cobrança** | Recibo (`cobranca`) | Borda contínua vermelha-terracota (`#991b1b` / `#fca5a5` no escuro) |
| **Margem no preço** | Gráfico / degrau (`margem`) | Borda tracejada âmbar (`#92400e` / `#fcd34d` no escuro) |
| **Troca de moeda** | Setas de conversão (`troca`) | Borda contínua azul-oceano (`#0a4c7d` / `#7dd3fc` no escuro) |
| **Compra de cotas** | Bloco / unidade (`compra`) | Borda dupla/espessa verde-esmeralda (`#065f46` / `#6ee7b7` no escuro) |
| **Sobra na carteira** | Carteira / reserva (`sobra`) | Borda pontilhada violeta-índigo (`#4c1d95` / `#c4b5fd` no escuro) |

---

## 3. Navegação em Jornada Guiada de 4 Etapas + KYC Secundário

- **Decisão:** Substituir a rolagem única de 6 blocos por um *stepper* fixo com roteamento por hash:
  1. `#simular` — **Simular** (entrada, cenários em botões segmentados, fluxo visual e recibo)
  2. `#entender` — **Entender** (comparação A × B + abas em 5 perguntas em acordeão)
  3. `#praticar` — **Praticar** (atividade 1 por vez *"Onde seu dinheiro mudou?"* + *"Situação nova"*)
  4. `#depois` — **Depois da compra** (carteira simulada com gráfico SVG e 4 acontecimentos)
  5. `#documentos` — **Documentos fictícios (KYC)** exibido como seção secundária destacada do *stepper* principal com selo *"Fictício — não afeta o cálculo"*.
- **Justificativa:** Preserva o aporte e cenário ativos ao navegar entre etapas, reduz sobrecarga cognitiva no celular e Desktop, mantém URL compartilhável por hash e garante `aria-current="step"` acessível.

---

## 4. Cálculo Dinâmico do Mínimo Sugerido Sem Alterar o Motor

- **Decisão:** Quando o usuário digita um aporte insuficiente (`valorConvertidoUsd < taxa + 1 cota`), a interface em `src/ui/recibo.js` calcula dinamicamente o **valor mínimo em reais necessário** consultando `simularAporte` com os parâmetros de `data/parametros.json` (sem alterar `src/calculo/` e sem fixar nenhum valor monetário no código).
- **Justificativa:** Como o mínimo depende do IOF (`1%`), do spread (`2%`), da cotação do cenário ativo, da taxa (`US$ 10,00`) e da cota (`US$ 10,00`), estimar e validar com `simularAporte` garante o menor aporte em centavos que conclui `1` cota inteira (ex.: `R$ 103,01` no Cenário A e `R$ 113,34` no Cenário B) automaticamente.

---

## 5. Correções de Layout e Microtexto Identificadas nos Screenshots "Antes"

Ao inspecionar `docs/screenshots/antes-desktop.png` e `docs/screenshots/antes-mobile-360.png`:
- A coluna **Moeda** da tabela quebrava `"BRL/USD"` em duas linhas (`BRL/` e `USD`) e valores como `"R$ 10.200,00"` podiam quebrar entre `"R$"` e `"10.200,00"`. **Correção:** aplicar `white-space: nowrap` em moedas e valores tabulares no desktop, com larguras de coluna explícitas, e transformar o recibo em **cartões empilhados** em telas `< 720px`.
- O `<select>` de cenário cortava o texto longo no mobile 360px. **Correção:** substituir por **botões segmentados (`role="radiogroup"`)** exibindo o nome do cenário e a cotação efetiva de forma legível.
- A atividade 1 empilhava 6 itens × 5 botões = 30 botões simultâneos. **Correção:** apresentar **1 movimento por vez** com barra de progresso, resumo final e botão *"Tentar de novo"*.
- Sinais matemáticos confusos em frases (`−US$ 180,00`) substituídos por linguagem direta (*"US$ 180,00 a menos convertidos"*).

---

## 6. Evolução para Trilha Guiada de Aprendizagem (Pós-Release `v1.0.0`)

- **Reestruturação em 3 Partes + Encerramento:**
  - `#comecar` (**Parte 1 — Começar**): entrada em reais, destino claro em USD, botões segmentados de cenário, atalhos rápidos, frase-guia dos 5 passos e tratamento amigável de aporte insuficiente.
  - `#aprender` (**Parte 2 — Aprender passo a passo**): sub-trilha com **5 módulos** na ordem exata em que o dinheiro se move (1. IOF simulado, 2. Cotação e spread, 3. Conversão para dólar, 4. Taxa da estrutura, 5. Cotas inteiras, arredondamento e sobra) + desafio final **Situação nova**.
  - `#recibo` (**Parte 3 — Recibo**): diagrama *"O caminho do seu dinheiro"*, comprovante legível com link *"Rever este passo"* direto para o módulo correspondente na Parte 2, conferência em destaque, copiar/imprimir, comparação A × B lado a lado e campo opcional local *"Explique este recibo com suas palavras"*.
  - `#projecao` (**Encerramento — E se mudar?**): projeção hipotética por faixas (com cenário negativo) usando arquivo próprio `data/projecao.json` e módulo puro separado `src/calculo/projecao.js`, mais a carteira simulada de 197 cotas e explicação *"Por que posso ganhar em dólar e ver uma queda em reais?"*.
  - `#documentos` (**Documentos fictícios — KYC**): seção independente permanente.
- **Formatos acessíveis de atividade (sem *drag-and-drop* e sem caça-palavras):**
  - Para garantir operação 100% por teclado, toque e leitor de tela, cada módulo alterna formatos: banco de palavras por toque (`Módulo 1`), verdadeiro ou falso (`Módulo 2`), escolha da conta certa (`Módulo 3`), ordenação com botões **Subir / Descer** (`Módulo 4`) e classificação de movimento *"Onde seu dinheiro mudou?"* (`Módulo 5`). Caça-palavras foi descartado por não oferecer ergonomia equivalente para leitores de tela e teclado.
- **Isolamento da projeção hipotética:** `data/projecao.json` e `src/calculo/projecao.js` nunca alteram `data/parametros.json`, `src/calculo/simulador.js` nem o recibo.

---

## 7. Experiência Interativa Estilo Duolingo Guiada pela Stitch

- **Presença contextual da guia (`src/ui/guia.js`, `src/conteudo/marca.js`):**
  - Balões curtos (máximo 2 frases com texto real no HTML) em todas as partes (`#comecar`, `#aprender`, `#recibo`, `#projecao`, `#documentos`) traduzindo termos cross-border (*remessa*, *câmbio*, *conta em dólar*) na primeira aparição.
  - Alternância automática entre 5 expressões conforme o momento: boas-vindas (`neutra`/`feliz`), acerto (`feliz`), erro acolhedor sem punição (`incentivando`), pista (`pensativa`) e conclusão (`comemorando`).
  - Botão acessível **"Ocultar a guia"** no topo, lembrado em `localStorage`, ocultando apenas a mascote/balões sem perder o conteúdo financeiro.
- **Mapa visual da Parte 2 (`ol.mapa-trilha`):**
  - Exibe os **8 nós** na ordem real do caminho (`1. IOF simulado` → `2. Cotação e spread` → `3. Conversão para dólar` → `4. Taxa da estrutura` → `5. Cotas e sobra` → `6. Situação nova` → `7. Recibo` → `8. E se mudar?`).
  - Cada nó combina **ícone + rótulo de estado + estilo de borda/forma** (`bloqueado`, `disponivel`, `em_andamento`, `concluido`, `pulado`), `aria-current="step"` no nó atual e rótulos semânticos para leitores de tela. Navegação livre permite voltar ou desbloquear sem travar o aprendizado.
- **Lição em telas curtas dentro de cada módulo:**
  - Estrutura em telas únicas com barra de progresso no topo (`role="progressbar"`): Tela de explicação simples → Tela *"Quero entender melhor"* (5 perguntas em acordeão fechado por padrão) → 2 a 3 telas individuais de mini-atividades (cobrindo os 6 formatos acessíveis, incluindo *digitar resultado* com conta guiada) → Tela de conclusão comemorativa.
  - Fluxo **`Verificar` → faixa de feedback inferior (ícone + motivo) → `Continuar`** em barra de ação ancorada na base da lição (`position: static`), evitando qualquer sobreposição sobre enunciados, pistas, memória de cálculo, zoom 200% ou teclado virtual no celular.
- **Gamificação não punitiva (`src/progresso/progresso.js`):**
  - XP por atividade concluída (`20` sem pistas, `15` com 1 pista, `10` com 2 pistas, `5` com 3+ pistas) + bônus de conclusão de nó (`10 XP`).
  - 6 conquistas (*Entendi o IOF*, *Achei o spread*, *Resolvi sozinho*, *Ritmo firme*, *Teste superado*, *Recibo desvendado*) e contador de sequência de acertos que apenas recomeça ao errar — sem vidas, sem timers, sem bloquear avanço e sem retirar XP.
  - Persistência estritamente local em `localStorage` com tratamento seguro de falha e botão acessível **"Apagar meu progresso"** com confirmação inline.
  - Áudio opcional gerado localmente via Web Audio API (`src/ui/som.js`), **desligado por padrão** e dispensável; animações respeitam `prefers-reduced-motion`; tema claro/escuro segue o sistema e aceita alternância manual com contraste WCAG AA.
