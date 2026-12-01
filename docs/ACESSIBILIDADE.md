# Relatório de Acessibilidade — Rota Global (Grupo STITCH)

> *Simulação educativa. Não movimenta dinheiro nem representa uma oferta de investimento.*

**Data da última auditoria (pós-redesign):** 30/11/2026  
**Ambiente testado:** Chrome Headless (`Google Chrome 158.0.8127.36`) servindo a aplicação estática via `scripts/serve.mjs` (`127.0.0.1`).

---

## 1. Resultados das Ferramentas Automatizadas (Pós-Redesign)

### A) `@axe-core/cli` em Todas as 5 Visualizações (Hashes)
- **Visualizações verificadas:**
  - `#simular` → **`0 violations found!`**
  - `#entender` → **`0 violations found!`**
  - `#praticar` → **`0 violations found!`** *(após correção de `aria-label` no `role="progressbar"`)*
  - `#depois` → **`0 violations found!`**
  - `#documentos` → **`0 violations found!`**

### B) Google Lighthouse — Categoria Accessibility
- **Pontuação:** **`100 / 100`** (`#simular`)
- **Auditorias reprovadas (`Failing audits`):** nenhuma (`[]`).

### C) Console e Renderização
- **Chrome Headless `--dump-dom`:** carregamento completo de `parametros.json` e `kyc-documentos.json` com **zero erros de JavaScript** no console.
- **Inspeção visual em screenshots (`docs/screenshots/`):** conferidos desktop (`1280×1200`) e mobile (`360×900`) antes e depois do redesign, corrigindo quebras de moeda (`BRL/USD`, `R$ 10.200,00`), o bloco de câmbio no fluxo visual e a legenda do gráfico SVG da carteira.

---

## 2. Requisitos Estruturais Atendidos (WCAG AA)

| Requisito | Implementação no Rota Global |
| --- | --- |
| **Interação sem drag-and-drop e sem timer** | Toda a jornada (4 etapas, atividade 1 por vez, situação nova e carteira) funciona exclusivamente por toque/clique e teclado, sem limite de tempo ou velocidade. |
| **Sem dependência apenas de cor** | As 5 identidades de movimento (*Cobrança*, *Margem no preço*, *Troca de moeda*, *Compra de cotas*, *Sobra*) e os 3 status KYC combinam cor + ícone SVG inline + rótulo textual + padrão de borda (contínua, tracejada, dupla, pontilhada). |
| **HTML semântico e landmarks** | `<header>`, `<nav>` com `aria-current="step"`, `<main id="conteudo-principal">`, `<section>`, `<footer>`, `role="region"` e skip link (`Pular para o conteúdo principal`). |
| **Rótulos, erros e regiões vivas** | Campos com `<label>`/`aria-labelledby`/`aria-describedby`; erros com `role="alert"` + `aria-invalid`; resultados, feedbacks e anúncio KYC com `aria-live="polite"`. |
| **Controles por teclado** | `role="radiogroup"` nos cenários e na atividade 1; `tablist` / `tab` / `tabpanel` (`ArrowLeft`/`ArrowRight`/`Home`/`End`); tooltips tocáveis (`Escape` fecha); `<details>` nativo nos acordeões. |
| **Alvos de toque ≥ 44px** | Controles interativos com `min-height: 44px` e `min-width: 44px` em [styles.css](file:///home/vtbvn/.gemini/antigravity/scratch/stitch-rota-global/src/ui/styles.css). |
| **Foco visível e gerenciamento de foco** | Contorno `:focus-visible` de alto contraste (`3px solid var(--primary)`); foco movido ao resultado ao calcular ou trocar de etapa sem perder contexto no KYC. |
| **Modo escuro e movimento reduzido** | `@media (prefers-color-scheme: dark)` com contraste AA em todas as superfícies e `@media (prefers-reduced-motion: reduce)` desativando transições. |
| **Responsividade** | Comprovante em tabela com `white-space: nowrap` no desktop e em cartões empilhados no celular (`< 720px`), sem depender de rolagem apertada. |

---

## 3. Limitações Conhecidas da Auditoria Automatizada

- Ferramentas automatizadas (`axe-core` e Lighthouse) detectam problemas estruturais de contraste, ARIA e semântica, mas **não substituem testes com pessoas reais** — cujo protocolo completo está em [VALIDACAO.md](file:///home/vtbvn/.gemini/antigravity/scratch/stitch-rota-global/docs/VALIDACAO.md).
