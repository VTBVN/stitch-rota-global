# Relatório de Acessibilidade — Rota Global (Grupo STITCH)

> *Simulação educativa. Não movimenta dinheiro nem representa uma oferta de investimento.*

**Data da última auditoria:** 30/11/2026  
**Ambiente testado:** Google Chrome Headless via Puppeteer (`127.0.0.1`, servidor estático `scripts/serve.mjs`).

---

## 1. Resultados das Ferramentas Automatizadas

### A) `axe-core` em Todas as 11 Rotas (Tema Claro)
Tags verificadas: `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` e `best-practice`:
- `#comecar` → **`0 violations`** (`44 passes`)
- `#aprender` (mapa de nós + conquistas) → **`0 violations`** (`40 passes`)
- `#aprender/iof` → **`0 violations`** (`41 passes`)
- `#aprender/cambio` → **`0 violations`** (`41 passes`)
- `#aprender/conversao` → **`0 violations`** (`41 passes`)
- `#aprender/taxa` → **`0 violations`** (`41 passes`)
- `#aprender/cotas` → **`0 violations`** (`41 passes`)
- `#aprender/situacao-nova` → **`0 violations`** (`43 passes`)
- `#recibo` → **`0 violations`** (`50 passes`)
- `#projecao` → **`0 violations`** (`45 passes`)
- `#documentos` → **`0 violations`** (`45 passes`)

### B) `axe-core` em Modo Escuro (`data-theme="dark"`)
- `#comecar` → **`0 violations`** (`44 passes`)
- `#aprender` → **`0 violations`** (`40 passes`)
- `#aprender/iof` → **`0 violations`** (`41 passes`)
- `#recibo` → **`0 violations`** (`50 passes`)
- `#projecao` → **`0 violations`** (`45 passes`)

### C) Google Lighthouse — Categoria Accessibility
- `#comecar` → **`100 / 100`** (`Failing audits: []`)
- `#aprender` → **`100 / 100`** (`Failing audits: []`)
- `#recibo` → **`100 / 100`** (`Failing audits: []`)

### D) Teclado, Preferências, Console e Inspeção Visual
- **Navegação por teclado e 6 formatos:** verificados via script automatizado no navegador real (`Tab`, `Enter`, `Space`) no mapa visual, acordeão *"Quero entender melhor"*, erro acolhedor sem perda de XP, banco de palavras por toque, verdadeiro/falso, escolha da conta certa, ordenação por botões *Subir/Descer*, classificação *"Onde seu dinheiro mudou?"*, digitar resultado com conta guiada, *Situação nova* e apagamento de progresso (`localStorage`).
- **`prefers-reduced-motion: reduce`:** testado via emulação CSS no Chrome; animações reduzidas para `0.01ms` (`1e-05s`).
- **Som desligado por padrão:** `#btn-toggle-som` inicia com `aria-pressed="false"` (`"Som: desligado"`); áudio é 100% opcional via Web Audio API local.
- **Console / Rede / Overflow:** **0 erros de JS**, **0 recursos 404** (favicon SVG embutido via `data:image/svg+xml`) e **0 overflow horizontal** em `360×900` e `1280×1200`.
- **Ajustes feitos após inspeção visual (`docs/screenshots/guia-*.png`):** remoção de sobreposição do rodapé de ação tornando `.licao-rodape-acao` estrutural (`position: static`), ajuste de contraste imediato em `.guia-nome` e alinhamento de rótulos visíveis no mapa para zerar avisos no Lighthouse.

---

## 2. Requisitos Estruturais Atendidos (WCAG AA)

| Requisito | Implementação no Rota Global |
| --- | --- |
| **Zero drag-and-drop e zero timers** | Banco de palavras por toque, botões *Subir/Descer*, verdadeiro/falso, escolha da conta, classificação por botão e digitação guiada; sem cronômetro nem vidas. |
| **Nunca depender apenas de cor** | Os 5 estados do mapa (*Bloqueado*, *Disponível*, *Em andamento*, *Concluído*, *Pulado*), as 5 categorias financeiras, as faixas de feedback e os 3 status KYC combinam ícone SVG + rótulo textual + forma/estilo de borda. |
| **Personagem-guia acessível** | Balões curtos (≤ 2 frases) com texto real em HTML; mascote SVG com `role="img"` e `aria-label` descritivo; opção persistente *"Ocultar a guia"*. |
| **HTML semântico e regiões vivas** | `<header>`, `<nav>` com `aria-current="step"`, `<ol class="mapa-trilha">` com `aria-current="step"`, `<main>`, `<footer>`, `role="progressbar"`, `role="alert"` e `aria-live="polite"`. |
| **Alvos ≥ 44px e modo escuro opcional** | Alvos interativos ≥ 44px, foco visível `:focus-visible` de `3px` e modo claro/escuro automático + alternador manual no topo. |

---

## 3. Limitações Conhecidas

- Auditorias automatizadas (`axe-core` e Lighthouse) não substituem testes presenciais com participantes — cujo protocolo em branco permanece em [VALIDACAO.md](file:///home/vtbvn/.gemini/antigravity/scratch/stitch-rota-global/docs/VALIDACAO.md).
