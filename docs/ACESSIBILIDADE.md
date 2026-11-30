# Relatório de Acessibilidade — Rota Global (Grupo STITCH)

> *Simulação educativa. Não movimenta dinheiro nem representa uma oferta de investimento.*

**Data da auditoria:** 30/11/2026  
**Ambiente testado:** Chrome Headless (`Google Chrome 158.0.8127.36`) servindo a aplicação estática via `scripts/serve.mjs`.

---

## 1. Resultados das Ferramentas Automatizadas

### A) `@axe-core/cli` (axe-core 4.13.0)
- **Comando executado:**
  ```bash
  npx --yes @axe-core/cli http://127.0.0.1:4179 --chrome-path /usr/bin/google-chrome --exit
  ```
- **Resultado:** **`0 violations found!`** (código de saída `0`).

### B) Google Lighthouse — Categoria Accessibility
- **Comando executado:**
  ```bash
  npx --yes lighthouse http://127.0.0.1:4181 --only-categories=accessibility --chrome-flags="--headless=new --no-sandbox --disable-gpu" --output=json
  ```
- **Pontuação:** **`100 / 100`**
- **Auditorias reprovadas (`Failing audits`):** nenhuma (`[]`).

### C) Verificação de Renderização e Console (Chrome Headless `--dump-dom`)
- Carregamento completo dos dados dinâmicos (`parametros.json` e `kyc-documentos.json`) com **zero erros de JavaScript** no console/stderr.
- Conferência visual no DOM renderizado: `R$ 10.200,00` → `197 cotas`, comparação Cenário B (`179 cotas`), 4 eventos da carteira (`R$ 9.850,00`, `R$ 10.835,00`, `R$ 8.865,00`, `R$ 9.751,50`) e checklist KYC (`TESTE-001`).

---

## 2. Requisitos Estruturais Atendidos (WCAG AA)

| Requisito | Implementação no Rota Global |
| --- | --- |
| **Interação sem drag-and-drop e sem timer** | Toda a navegação, seleção de categorias (*"Onde você acha que seu dinheiro mudou?"*) e desafios funcionam exclusivamente por toque/clique e teclado, sem limite de tempo ou velocidade. |
| **Sem dependência apenas de cor** | Todos os status (KYC `Recebido`, `Pendente`, `Precisa de revisão`; feedback de acerto/erro; avisos e conferência) combinam cor, borda, ícone e texto explícito. |
| **HTML semântico e landmarks** | Uso de `<header>`, `<nav aria-label="...">`, `<main id="conteudo-principal">`, `<section aria-labelledby="...">`, `<footer>`, `role="region"` e skip link (`Pular para o conteúdo principal`). |
| **Rótulos, erros e regiões vivas** | Todos os campos possuem `<label for="...">` e `aria-describedby`; mensagens de validação usam `role="alert"` + `aria-invalid`; resultados dinâmicos usam `aria-live="polite"`. |
| **Abas acessíveis por teclado** | Implementação completa do padrão WAI-ARIA `tablist` / `tab` / `tabpanel` com navegação por `ArrowLeft`, `ArrowRight`, `Home` e `End`. |
| **Alvos de toque ≥ 44px** | Botões, campos de formulário, abas, links de navegação e `<summary>` definidos com `min-height: 44px` e `min-width: 44px` em [styles.css](file:///home/vtbvn/.gemini/antigravity/scratch/stitch-rota-global/src/ui/styles.css). |
| **Foco visível** | Contorno `:focus-visible` explícito (`3px solid #0b4f8a`, `outline-offset: 2px`). |
| **Movimento reduzido (`prefers-reduced-motion`)** | Regra CSS `@media (prefers-reduced-motion: reduce)` desativa rolagem suave, transições e animações. |
| **Contraste mínimo WCAG AA** | Texto principal `#0f172a` sobre `#ffffff` (~17,4:1), texto secundário `#334155` (~10,3:1), botão primário `#0b4f8a` com texto branco (~8,4:1), bordas de controles `#64748b` (~4,6:1). |
| **Responsividade e zoom até 200%** | Layout em grid flexível (`min(1080px, 100% - 2rem)`), tabelas dentro de contêineres `.table-wrap` com rolagem horizontal segura e quebra de linha em botões. |

---

## 3. Verificação de Linguagem Simples

- Os termos técnicos (**IOF**, **cotação**, **spread**, **taxa da estrutura**, **cota**, **arredondamento**, **KYC**) são explicados em palavras comuns logo na primeira aparição e aprofundados em 5 perguntas curtas na seção 3.
- Nenhuma tela mistura percentuais de bases diferentes sem explicar cada linha na sua própria moeda.
