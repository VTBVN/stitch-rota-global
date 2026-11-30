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
