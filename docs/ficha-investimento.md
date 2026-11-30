# Ficha do Investimento Fictício — Rota Global

> *Simulação educativa. Não movimenta dinheiro nem representa uma oferta de investimento.*

## Apresentação Inicial ao Usuário

> “Neste ambiente fictício, você troca reais por dólares e compra cotas de uma carteira de investimentos. Vamos mostrar cada custo e acompanhar o que pode acontecer depois.”

## O Que a Pessoa Está Comprando

Cada cota representa uma pequena participação em uma carteira fictícia de ativos internacionais. Para simplificar a experiência, o aplicativo recebe o preço da cota da tabela de cenários em [parametros.json](file:///home/vtbvn/.gemini/antigravity/scratch/stitch-rota-global/data/parametros.json).

**Texto básico exibido ao usuário:**

> “Imagine uma cesta de investimentos dividida em pequenas participações. Cada participação é uma cota. Você pode ter várias cotas, e o valor de cada uma pode subir ou cair conforme o valor da cesta.”

Na aba aprofundada, fica explícito que o produto **Rota Global** é totalmente inventado para fins didáticos e que as características de uma cota real dependem das regras do respectivo investimento.

---

## Tabela de Regras da Simulação

| Parâmetro | Regra fictícia escolhida |
| --- | --- |
| **Moeda de entrada** | Real — `BRL` |
| **Moeda do investimento** | Dólar americano — `USD` |
| **Imposto simulado** | `1%` do aporte, descontado antes do câmbio (`IOF simulado — parâmetro didático`) |
| **Cotação de referência no Cenário A** | `R$ 5,00` por dólar |
| **Cotação de referência no Cenário B** | `R$ 5,50` por dólar |
| **Spread** | `2%` sobre a cotação de referência (incorporado uma única vez) |
| **Cotação usada na conversão (Cenário A)** | `R$ 5,10` por dólar |
| **Cotação usada na conversão (Cenário B)** | `R$ 5,61` por dólar |
| **Taxa da estrutura** | `US$ 10,00` por operação simulada, após a conversão |
| **Serviço representado pela taxa** | Processamento e registro da compra fictícia |
| **Preço inicial da cota** | `US$ 10,00` |
| **Compra de frações** | Não permitida nesta simulação |
| **Quantidade de cotas** | Arredondada para baixo (`Math.floor`) |
| **Destino da sobra** | Saldo disponível em dólar na carteira simulada |
| **Cobranças posteriores** | Nenhuma cobrança recorrente no cenário inicial |
| **Retorno** | Variável nos cenários; sem rendimento prometido |

> **Nota de transparência:** O aplicativo identifica o imposto como **“IOF simulado — parâmetro didático”**, para que ninguém confunda o `1%` escolhido com uma alíquota real. Antes de publicar definições e regras reais no aplicativo, é necessário conferi-las em fontes oficiais.

---

## Ordem da Viagem (8 Etapas)

1. A pessoa informa o aporte em reais (`BRL`).
2. O simulador separa o imposto simulado (`1%`).
3. Calcula o preço do dólar com o spread (`+2%` sobre a referência).
4. Converte os reais restantes pela cotação efetiva.
5. Desconta a taxa fixa da estrutura (`US$ 10,00`).
6. Compra a quantidade possível de cotas inteiras (`US$ 10,00` por cota).
7. Guarda eventual sobra na carteira simulada em dólar.
8. Emite o recibo explicável e oferece salvar a operação simulada.

Valores monetários são arredondados para centavos em cada etapa pela regra declarada na tabela técnica, garantindo contas reproduzíveis.

---

## Os Três Aportes de Demonstração (Cenário A)

| Etapa | R$ 1.020,00 | R$ 5.100,00 | R$ 10.200,00 |
| --- | --- | --- | --- |
| **Imposto fictício de 1%** | R$ 10,20 | R$ 51,00 | R$ 102,00 |
| **Disponível para câmbio** | R$ 1.009,80 | R$ 5.049,00 | R$ 10.098,00 |
| **Conversão a R$ 5,10** | US$ 198,00 | US$ 990,00 | US$ 1.980,00 |
| **Taxa fixa da estrutura** | US$ 10,00 | US$ 10,00 | US$ 10,00 |
| **Disponível para cotas** | US$ 188,00 | US$ 980,00 | US$ 1.970,00 |
| **Cotas de US$ 10,00** | 18 | 98 | 197 |
| **Saldo restante** | US$ 8,00 | US$ 0,00 | US$ 0,00 |

Esses três exemplos evidenciam dois conceitos-chave:
1. A taxa fixa pesa proporcionalmente mais em aportes pequenos (`US$ 10` em `US$ 198` vs. `US$ 1.980`).
2. A sobra em dólar não é perda nem tarifa oculta — ela permanece disponível na carteira simulada.

---

## Tratamento de Valores Pequenos ou Inválidos

- Entradas vazias, `0` ou negativas são bloqueadas com orientação clara, sem nunca exibir saldo negativo ou quantidade impossível.
- Se o aporte for válido, porém insuficiente para pagar a taxa da estrutura (`US$ 10,00`) e comprar ao menos `1` cota inteira (`US$ 10,00`), a tela exibe:

> “Com este valor e estas condições, a compra não seria concluída. Veja a conta para entender o motivo.”

Nesse caso, **nenhuma compra ou cobrança é registrada na carteira**.

---

## Acompanhamento Posterior (Carteira Simulada — 197 Cotas)

Após salvar a operação principal (`R$ 10.200,00` no Cenário A → `197` cotas), a linha do tempo simula quatro acontecimentos fictícios:

| Acontecimento | Quantidade | Preço da cota | Câmbio de referência | Valor das cotas em reais* |
| --- | --- | --- | --- | --- |
| **Registro inicial** | 197 | US$ 10,00 | R$ 5,00 | R$ 9.850,00 |
| **Só a cota sobe** | 197 | US$ 11,00 | R$ 5,00 | R$ 10.835,00 |
| **Só o dólar cai** | 197 | US$ 10,00 | R$ 4,50 | R$ 8.865,00 |
| **A cota sobe e o dólar cai** | 197 | US$ 11,00 | R$ 4,50 | R$ 9.751,50 |

*\*Equivalente indicativo pela cotação de referência do cenário, antes de eventuais custos de saída.*

No quarto acontecimento, a carteira explica:

> “Suas cotas passaram a valer 10% a mais em dólares. Ao mesmo tempo, cada dólar passou a valer 10% menos em reais. Juntas, essas mudanças deixaram o equivalente em reais 1% abaixo do registro inicial.”

A carteira distingue a **variação desde a compra** (efeito de mercado: preço da cota + câmbio) da **diferença em relação ao aporte original** (que também reflete os custos de entrada). Cada evento da linha do tempo traz **“O que mudou?”**, **“Por que aconteceu?”** e **“Conferir a conta”**.
