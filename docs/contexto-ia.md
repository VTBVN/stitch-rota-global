# Contexto do Projeto — Handoff para Outra IA

> Este documento resume todo o contexto, decisões, regras matemáticas, estrutura de arquivos e próximos passos do projeto **Rota Global** (Grupo **STITCH**) no **Hacklab Glina 2026**.

---

## 1. Identificação do Projeto

- **Projeto:** Rota Global — investimento demonstrativo
- **Grupo:** STITCH (1 a 4 participantes)
- **Evento:** Hacklab Glina 2026 (28/11/2026 a 07/12/2026)
- **Prazo final de entrega:** `04/12/2026 às 23h59` (horário de Brasília)
- **Desafio:** D-2 — *"Quanto vira em dólar?"*
- **Repositório GitHub:** `https://github.com/VTBVN/stitch-rota-global` (atualmente **privado**; precisa ser alterado para **público** antes da submissão)
- **Colaborador convidado:** `XuxuGoes` (`https://github.com/XuxuGoes`, permissão `write`)
- **Diretório local:** `/home/vtbvn/.gemini/antigravity/scratch/stitch-rota-global`

> **Aviso obrigatório:** *Simulação educativa. Não movimenta dinheiro nem representa uma oferta de investimento.*

---

## 2. Problema e Objetivo Pedagógico

- **Dor principal:** A pessoa informa um valor em reais (`BRL`), recebe um número de cotas em dólar (`USD`) e não consegue reconstruir o caminho do dinheiro (*"para onde foi meu dinheiro?"*).
- **Dores específicas:** custos pouco visíveis (IOF, spread e taxa fixa), jargão difícil, falta de memória de cálculo conferível, comparação confusa entre cenários e dependência de terceiros.
- **Critério eliminatório do edital:** Nota abaixo de `12` em **Validação** ou **Relevância** desclassifica a solução. O teste central é: *uma pessoa que nunca investiu consegue explicar o recibo com as próprias palavras e resolver uma situação nova sem ajuda?*

---

## 3. Regras Fictícias da Simulação (`data/parametros.json` — `versaoTabela: "1.0.0"`)

- **Moeda de entrada:** `BRL` | **Moeda do investimento:** `USD`
- **IOF simulado (`1%`):** *"IOF simulado — parâmetro didático"*, descontado do aporte em `BRL` antes do câmbio.
- **Spread (`2%`):** sobre a cotação de referência (`BRL/USD`), incorporado uma única vez ao câmbio efetivo.
- **Cenário A:** referência `R$ 5,00` → câmbio efetivo `R$ 5,10`.
- **Cenário B:** referência `R$ 5,50` → câmbio efetivo `R$ 5,61`.
- **Taxa da estrutura (`US$ 10,00`):** cobrada após a conversão, em `USD` (serviço: *processamento e registro da compra fictícia*).
- **Preço inicial da cota:** `US$ 10,00` | **Frações:** não permitidas (`floor`) | **Sobra:** saldo disponível em `USD` na carteira simulada.
- **Arredondamento monetário:** 2 casas decimais (centavos) em cada etapa.
- **Regra de ouro:** *Não somar percentuais com bases distintas.*

### Aportes de Demonstração (Cenário A)

| Aporte | IOF (1%) | Disp. Câmbio | Câmbio (R$ 5,10) | Taxa Fixa | Disp. Cotas | Cotas (US$ 10) | Sobra (USD) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R$ 1.020,00 | R$ 10,20 | R$ 1.009,80 | US$ 198,00 | US$ 10,00 | US$ 188,00 | **18** | US$ 8,00 |
| R$ 5.100,00 | R$ 51,00 | R$ 5.049,00 | US$ 990,00 | US$ 10,00 | US$ 980,00 | **98** | US$ 0,00 |
| R$ 10.200,00 | R$ 102,00 | R$ 10.098,00 | US$ 1.980,00 | US$ 10,00 | US$ 1.970,00 | **197** | US$ 0,00 |

- **Cenário B (`R$ 10.200,00`):** `US$ 1.800,00` convertidos → `US$ 1.790,00` após taxa → **179 cotas** (`-18` cotas em relação ao Cenário A).
- **Aporte insuficiente:** Se `valorConvertidoUsd < 20,00` (taxa `US$ 10` + 1 cota `US$ 10`), a compra não é concluída e nenhuma cobrança é registrada na carteira.

---

## 4. Experiência, Conteúdo e Acessibilidade

- **Abas aprofundadas em 5 perguntas** (para IOF, Cotação, Spread, Taxa da estrutura, Cotas e Arredondamento):
  1. *O que é?*
  2. *Por que existe?*
  3. *Como afeta meu dinheiro?*
  4. *Por que esse valor pode mudar?*
  5. *Como foi calculado nesta simulação?*
- **Recurso interativo:** *"Onde você acha que seu dinheiro mudou?"* (distingue cobrança, margem no preço, troca de moeda, compra de cotas e sobra).
- **Pistas progressivas (3 níveis):** (1) destacar informação relevante, (2) exemplo menor, (3) resolver passo a passo e propor nova tentativa.
- **Acessibilidade:** interação por toque/clique, sem limite de tempo/velocidade, sem *drag-and-drop* e sem depender apenas de cores.
- **Carteira simulada (197 cotas):** 4 acontecimentos (`Registro inicial`: `R$ 9.850,00`; `Só a cota sobe`: `R$ 10.835,00`; `Só o dólar cai`: `R$ 8.865,00`; `A cota sobe e o dólar cai`: `R$ 9.751,50`), explicando *"Por que posso ganhar em dólar e ver uma queda em reais?"*.

---

## 5. Checklist KYC Fictício (`data/kyc-documentos.json`)

- **Identificador sintético:** `TESTE-001` (sem CPF válido, sem imagem real, sem assinatura de terceiro).
- **Separação:** `impactaCustos: false`, `separadoDoCalculo: true` — pendência ou revisão nunca gera desconto financeiro nem aprovação real de identidade.
- **Status permitidos:** `recebido`, `pendente`, `precisa de revisão`.
- **3 casos de teste:** `todos_presentes`, `comprovante_ausente`, `dados_inconsistentes`.

---

## 6. Estado Atual do Repositório

Já implementado e testado (`npm test` → **8/8 testes passando**):
- `data/parametros.json` e `data/kyc-documentos.json`
- `src/engine/simulador.js` (`roundCents`, `simularAporte`, `compararCenarios`, `simularEventosCarteira`)
- `tests/simulador.test.mjs`
- `docs/`: `ficha-investimento.md`, `explicacoes-aprofundadas.md`, `memoria-de-calculo.md`, `kyc-checklist.md`, `entregas-hacklab.md`, `declaracao-uso-ia.md`, `validacao-usuarios.md`, `referencias.md`

---

## 7. O Que Falta Fazer

1. **Construir a interface web (demo pública no navegador):** consumindo `src/engine/simulador.js`, `data/parametros.json` e `data/kyc-documentos.json`, sem exigir instalação ou login.
2. **Publicar a demo** (ex.: GitHub Pages, Vercel ou Netlify).
3. **Executar e registrar os testes de validação com usuários** em `docs/validacao-usuarios.md`.
4. **Finalizar a declaração de uso de IA** (`docs/declaracao-uso-ia.md`) e gravar o **pitch/slides de até 3 minutos**.
5. **Tornar o repositório público** no GitHub antes de `04/12/2026 às 23h59 (BRT)`.
