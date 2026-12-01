# Relatório de Acessibilidade — Rota Global (Grupo STITCH)

> *Simulação educativa. Não movimenta dinheiro nem representa uma oferta de investimento.*

**Data da última auditoria (trilha guiada):** 30/11/2026  
**Ambiente testado:** Chrome Headless (`Google Chrome 158.0.8127.36`) servindo a aplicação estática via `scripts/serve.mjs` (`127.0.0.1`).

---

## 1. Resultados das Ferramentas Automatizadas

### A) `@axe-core/cli` em Todas as 10 Rotas da Trilha Guiada
- `#comecar` → **`0 violations found!`**
- `#aprender/iof` → **`0 violations found!`**
- `#aprender/cambio` → **`0 violations found!`**
- `#aprender/conversao` → **`0 violations found!`**
- `#aprender/taxa` → **`0 violations found!`**
- `#aprender/cotas` → **`0 violations found!`**
- `#aprender/situacao-nova` → **`0 violations found!`**
- `#recibo` → **`0 violations found!`**
- `#projecao` → **`0 violations found!`**
- `#documentos` → **`0 violations found!`**

### B) Google Lighthouse — Categoria Accessibility
- `#comecar` → **`100 / 100`** (`Failing audits: []`)
- `#recibo` → **`100 / 100`** (`Failing audits: []`)

### C) Console, Renderização e Screenshots
- **Chrome Headless `--dump-dom`:** carregamento completo de `parametros.json`, `projecao.json` e `kyc-documentos.json` com **zero erros de JavaScript**.
- **Inspeção visual (`docs/screenshots/`):** conferidas todas as partes em desktop (`1280×1200`) e mobile (`360×900`), corrigindo quebra de palavra no sub-stepper da Parte 2 (`minmax(175px, 1fr)` + `word-break: normal`), sobreposição de legenda no gráfico SVG e quebras de moeda no recibo.

---

## 2. Requisitos Estruturais Atendidos (WCAG AA)

| Requisito | Implementação no Rota Global |
| --- | --- |
| **Interação 100% por teclado e toque (sem drag-and-drop e sem timer)** | Banco de palavras por toque, botões *Subir/Descer* para ordenar passos, verdadeiro/falso, escolha da conta e *"Onde seu dinheiro mudou?"* sem cronômetro nem arrastar. |
| **Sem dependência apenas de cor** | As 5 identidades de movimento, as faixas da projeção e os 3 status KYC combinam cor + ícone SVG inline + rótulo textual + padrão de borda. |
| **HTML semântico e landmarks** | `<header>`, `<nav>` com `aria-current="step"`, `<main>`, `<section>`, `<footer>`, `role="region"` e skip link. |
| **Rótulos, erros e regiões vivas** | `<label>`/`aria-labelledby`/`aria-describedby`; erros com `role="alert"` + `aria-invalid`; feedbacks de atividades, recibo e KYC com `aria-live="polite"`. |
| **Alvos de toque ≥ 44px e foco visível** | Botões, campos, lacunas do banco de palavras, links *"Rever este passo"* e tooltips com `min-height: 44px` e contorno `:focus-visible` de `3px`. |
| **Modo escuro e movimento reduzido** | `@media (prefers-color-scheme: dark)` com contraste AA+ e `@media (prefers-reduced-motion: reduce)`. |

---

## 3. Limitações Conhecidas

- Auditorias automatizadas (`axe-core` e Lighthouse) não substituem a validação presencial com pessoas reais — cujo protocolo em branco está em [VALIDACAO.md](file:///home/vtbvn/.gemini/antigravity/scratch/stitch-rota-global/docs/VALIDACAO.md).
