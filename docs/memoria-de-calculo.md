# Memória de Cálculo e Tabela Pública de Parâmetros

> *Simulação educativa. Não movimenta dinheiro nem representa uma oferta de investimento.*

Este documento registra a memória de cálculo exata do projeto **Rota Global**, implementada em [simulador.js](file:///home/vtbvn/.gemini/antigravity/scratch/stitch-rota-global/src/engine/simulador.js) a partir da fonte única [parametros.json](file:///home/vtbvn/.gemini/antigravity/scratch/stitch-rota-global/data/parametros.json) (versão publicada no recibo: **`versaoTabela: "1.0.0"`**, precisão de **2 casas decimais**).

> **Regra fundamental — Não some percentuais com bases distintas:**
> O **IOF simulado (`1%`)** incide sobre o **aporte em reais (`BRL`)** antes do câmbio; o **spread (`2%`)** incide sobre a **cotação de referência (`BRL/USD`)** formando o câmbio efetivo; e a **taxa da estrutura (`US$ 10,00`)** é um **valor fixo em dólar (`USD`)** descontado após a conversão. Como atuam em etapas e moedas/bases diferentes, nunca devem ser somados como uma alíquota única.

---

## 1. Tabela Pública de Parâmetros

| Parâmetro | Valor na simulação | Moeda / Unidade | Base e Ordem de Aplicação |
| --- | --- | --- | --- |
| Aporte inicial | Informado pelo usuário (`> 0`) | `BRL` | Etapa 1 (entrada única) |
| IOF simulado — parâmetro didático | `1%` (`0.01`) | `BRL` | Etapa 2 — descontado do aporte antes do câmbio |
| Cotação de referência — Cenário A | `R$ 5,00 / US$ 1,00` | `BRL/USD` | Etapa 3 — base para o câmbio |
| Cotação de referência — Cenário B | `R$ 5,50 / US$ 1,00` | `BRL/USD` | Etapa 3 — comparação de cenário |
| Spread cambial | `2%` (`0.02`) | `%` sobre cotação | Etapa 3 — incorporado uma única vez à cotação efetiva |
| Taxa da estrutura | `US$ 10,00` | `USD` | Etapa 5 — descontada após a conversão (processamento e registro fictício) |
| Preço inicial da cota | `US$ 10,00` | `USD` | Etapa 6 — divisão do saldo disponível após taxa |
| Frações de cota | Não permitidas | Booleano (`false`) | Etapa 6 — quantidade arredondada para baixo (`floor`) |
| Destino da sobra residual | Saldo em dólar na carteira | `USD` | Etapa 7 — diferença entre saldo disponível e valor das cotas inteiras |
| Arredondamento monetário | 2 casas decimais (centavos) | `BRL` / `USD` | Aplicado em cada etapa para reprodutibilidade |

---

## 2. Fórmulas Exatas (Passo a Passo)

Seja $A$ o aporte em reais (`BRL`):

1. **IOF simulado (`BRL`):**
   $$\text{IOF} = \text{roundCents}(A \times 0{,}01)$$

2. **Valor disponível para câmbio (`BRL`):**
   $$D_{\text{BRL}} = \text{roundCents}(A - \text{IOF})$$

3. **Cotação efetiva com spread (`BRL/USD`):**
   $$C_{\text{efetiva}} = \text{roundCents}(C_{\text{ref}} \times (1 + 0{,}02))$$
   - Cenário A: $5{,}00 \times 1{,}02 = \text{R\$ } 5{,}10$
   - Cenário B: $5{,}50 \times 1{,}02 = \text{R\$ } 5{,}61$

4. **Valor convertido (`USD`):**
   $$V_{\text{USD}} = \text{roundCents}\left(\frac{D_{\text{BRL}}}{C_{\text{efetiva}}}\right)$$

5. **Efeito comparativo do spread em dinheiro (`USD`):**
   $$V_{\text{sem spread}} = \text{roundCents}\left(\frac{D_{\text{BRL}}}{C_{\text{ref}}}\right), \qquad \text{EfeitoSpread}_{\text{USD}} = \text{roundCents}(V_{\text{sem spread}} - V_{\text{USD}})$$

6. **Verificação de suficiência mínima:**
   Se $V_{\text{USD}} < \text{TaxaEstrutura} + \text{PrecoCota}$ (ou seja, $V_{\text{USD}} < 20{,}00$), a compra **não é concluída** e nenhuma cobrança ou cota é registrada na carteira.

7. **Valor disponível para compra de cotas (`USD`):**
   $$D_{\text{cotas}} = \text{roundCents}(V_{\text{USD}} - 10{,}00)$$

8. **Quantidade de cotas inteiras e sobra (`USD`):**
   $$Q = \left\lfloor \frac{D_{\text{cotas}}}{10{,}00} \right\rfloor, \qquad \text{Sobra}_{\text{USD}} = \text{roundCents}(D_{\text{cotas}} - Q \times 10{,}00)$$

---

## 3. Exemplos Conferidos

### Cenário A (Cotação de referência R$ 5,00 → Efetiva R$ 5,10)

| Variável | Aporte R$ 1.020,00 | Aporte R$ 5.100,00 | Aporte R$ 10.200,00 |
| --- | --- | --- | --- |
| IOF simulado (`1%`) | R$ 10,20 | R$ 51,00 | R$ 102,00 |
| Disponível para câmbio | R$ 1.009,80 | R$ 5.049,00 | R$ 10.098,00 |
| Equivalente sem spread (`R$ 5,00`) | US$ 201,96 | US$ 1.009,80 | US$ 2.019,60 |
| Convertido com spread (`R$ 5,10`) | US$ 198,00 | US$ 990,00 | US$ 1.980,00 |
| Efeito do spread em dólares | US$ 3,96 | US$ 19,80 | US$ 39,60 |
| Taxa da estrutura | US$ 10,00 | US$ 10,00 | US$ 10,00 |
| Disponível para cotas | US$ 188,00 | US$ 980,00 | US$ 1.970,00 |
| **Cotas adquiridas (`US$ 10,00`)** | **18** | **98** | **197** |
| **Saldo restante na carteira** | **US$ 8,00** | **US$ 0,00** | **US$ 0,00** |

### Comparação Cenário A vs. Cenário B (Aporte de R$ 10.200,00)

| Métrica | Cenário A (`R$ 5,00`) | Cenário B (`R$ 5,50`) | Diferença (B - A) |
| --- | --- | --- | --- |
| Cotação efetiva (`+2%` spread) | R$ 5,10 | R$ 5,61 | +R$ 0,51 |
| Disponível para câmbio | R$ 10.098,00 | R$ 10.098,00 | R$ 0,00 |
| Valor convertido (`USD`) | US$ 1.980,00 | US$ 1.800,00 | -US$ 180,00 |
| Taxa da estrutura | US$ 10,00 | US$ 10,00 | US$ 0,00 |
| Disponível para cotas | US$ 1.970,00 | US$ 1.790,00 | -US$ 180,00 |
| **Cotas inteiras** | **197** | **179** | **-18 cotas** |
| **Saldo restante** | **US$ 0,00** | **US$ 0,00** | **US$ 0,00** |

---

## 4. Memória de Cálculo da Carteira Simulada (197 Cotas)

Para um evento com preço da cota $P_{\text{cota}}$ em dólar e câmbio de referência $C_{\text{ref}}$ em reais:

$$\text{Valor}_{\text{USD}} = \text{roundCents}(Q \times P_{\text{cota}}), \qquad \text{Valor}_{\text{BRL}} = \text{roundCents}(\text{Valor}_{\text{USD}} \times C_{\text{ref}})$$

- **Registro inicial** ($197 \times \text{US\$ } 10{,}00 \times \text{R\$ } 5{,}00$): `US$ 1.970,00` → `R$ 9.850,00`
- **Só a cota sobe** ($197 \times \text{US\$ } 11{,}00 \times \text{R\$ } 5{,}00$): `US$ 2.167,00` → `R$ 10.835,00`
- **Só o dólar cai** ($197 \times \text{US\$ } 10{,}00 \times \text{R\$ } 4{,}50$): `US$ 1.970,00` → `R$ 8.865,00`
- **A cota sobe e o dólar cai** ($197 \times \text{US\$ } 11{,}00 \times \text{R\$ } 4{,}50$): `US$ 2.167,00` → `R$ 9.751,50`
