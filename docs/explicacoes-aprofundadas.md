# Explicações Aprofundadas, Atividades e Acessibilidade

Cada etapa da jornada no **Rota Global** possui três camadas:
1. Explicação básica em linguagem comum;
2. Microatividade ou jogo interativo;
3. **Aba de aprofundamento organizada em 5 perguntas**:
   - **O que é?**
   - **Por que existe?**
   - **Como afeta meu dinheiro?**
   - **Por que esse valor pode mudar?**
   - **Como foi calculado nesta simulação?**

> **Importante:** Os percentuais e valores abaixo pertencem à simulação educativa e são identificados como fictícios. Antes de publicar definições e regras reais no aplicativo, é necessário conferi-las em fontes oficiais.

---

## 1. IOF — por que uma parte do dinheiro vira imposto?

- **O que é?** O IOF é um imposto sobre determinadas operações financeiras. Na nossa simulação, ele aparece na operação de câmbio como **“IOF simulado — parâmetro didático”**.
- **Por que existe?** É uma cobrança estabelecida pelo poder público. Não corresponde a um serviço vendido pela corretora. Para entender o desconto, é importante distinguir o imposto das cobranças feitas pelas empresas envolvidas.
- **Como afeta seu dinheiro?** Pela regra que escolhemos para esta simulação, o imposto sai do aporte antes da conversão. Por isso, uma parte dos reais não chega a ser trocada por dólares.
- **Por que o valor descontado muda?** Com a mesma porcentagem, um aporte maior gera um imposto maior. Além disso, em uma operação real, o tratamento depende da modalidade e das regras aplicáveis.
- **Como foi calculado nesta simulação?** No exemplo principal, `1%` fictício de `R$ 10.200,00` corresponde a `R$ 102,00`. Restam `R$ 10.098,00` para o câmbio.

---

## 2. Cotação — por que o dólar tem um preço e por que ele muda?

- **O que é?** A cotação informa quantos reais são necessários para comprar um dólar.
- **Por que existe?** Real e dólar são moedas diferentes. Para trocar uma pela outra, é necessário estabelecer uma relação entre seus valores.
- **Como afeta seu dinheiro?** Se cada dólar fica mais caro em reais, o mesmo aporte compra menos dólares. Isso pode acontecer mesmo sem nenhuma taxa aumentar.
- **Por que esse valor pode mudar?** Pessoas e empresas compram e vendem moedas para pagar importações, viajar e investir, entre outras finalidades. Quando mudam a procura por dólares e sua disponibilidade, o preço pode mudar. Expectativas sobre juros, economia e acontecimentos políticos também influenciam essas decisões.
- **Como foi calculado nesta simulação?** Exemplo ilustrativo: `R$ 100,00` compram `US$ 20,00` a `R$ 5,00` por dólar, mas apenas `US$ 16,67` aproximadamente a `R$ 6,00` por dólar, antes de custos. Nos cenários do simulador, comparamos a referência de `R$ 5,00` (Cenário A) com `R$ 5,50` (Cenário B).

---

## 3. Spread — por que o preço oferecido é diferente da cotação de referência?

- **O que é?** O spread cambial é a margem ou diferença usada na formação do preço oferecido para a troca.
- **Por que existe?** A instituição que realiza o câmbio pode incorporar ao preço custos da operação, riscos e sua remuneração. A composição depende da oferta e do prestador.
- **Como afeta seu dinheiro?** Na compra de dólares do nosso exemplo, a margem eleva o preço de cada dólar. Portanto, os mesmos reais compram uma quantidade menor.
- **Por que esse valor pode variar?** Instituições, canais, valores negociados e condições de mercado podem resultar em ofertas diferentes.
- **Como foi calculado nesta simulação?** A referência de `R$ 5,00` recebe uma margem fictícia de `2%`, formando `R$ 5,10` por dólar. Como a margem já está no preço, ela não é descontada outra vez.
  - **Efeito do spread em dinheiro (exemplo R$ 10.200,00):** Com `R$ 10.098,00` disponíveis para câmbio, à referência de `R$ 5,00` a pessoa receberia `US$ 2.019,60`; ao câmbio efetivo de `R$ 5,10`, recebe `US$ 1.980,00`. A diferença de `US$ 39,60` é o efeito da margem já embutida no preço.

---

## 4. Taxa da estrutura — por que existe outra cobrança?

- **O que é?** Neste projeto, esse nome identifica uma cobrança fictícia por um serviço definido na tabela de parâmetros: *processamento e registro da compra fictícia*.
- **Por que existe?** Uma operação pode envolver serviços além da troca de moeda. Para justificar a cobrança, nosso cenário precisa dizer qual serviço foi prestado, quem recebe e quando cobra — escrever apenas “taxa operacional” deixaria a explicação incompleta.
- **Como afeta seu dinheiro?** No exemplo, `US$ 10,00` saem do saldo após o câmbio, reduzindo o valor disponível para comprar cotas.
- **Por que esse valor pesa mais em aportes pequenos?** Porque a cobrança fixa permanece igual: `US$ 10,00` representam `10%` de `US$ 100,00`, mas `1%` de `US$ 1.000,00`.
- **Como foi calculado nesta simulação?** No aporte de `R$ 10.200,00` (Cenário A), após obter `US$ 1.980,00` no câmbio, desconta-se a taxa fixa de `US$ 10,00`, restando `US$ 1.970,00` para cotas.

---

## 5. Cotas — por que meu dinheiro vira unidades e por que o valor delas muda?

- **O que é?** A cota representa uma participação no investimento. Sua quantidade indica quantas unidades dessa participação você possui.
- **Por que existe?** Cotas permitem dividir e registrar as participações. O preço por unidade permite calcular quanto determinada quantidade vale em uma data.
- **Como afeta seu dinheiro?** O saldo disponível dividido pelo preço de cada cota determina quantas unidades você consegue comprar, respeitando as regras do produto.
- **Por que o valor pode mudar depois?** Isso depende do investimento representado: mudanças no valor dos ativos, resultados, despesas e regras de avaliação podem afetar o preço da cota. Possuir a mesma quantidade de cotas não garante manter o mesmo valor financeiro.
- **Como foi calculado nesta simulação?** `US$ 1.970,00` divididos pelo preço inicial da cota de `US$ 10,00` compram `197` cotas inteiras.

---

## 6. Arredondamento — por que pode sobrar dinheiro?

- **O que é?** Quando a simulação só permite cotas inteiras, o saldo pode não ser suficiente para comprar mais uma unidade, gerando uma sobra residual.
- **Por que existe?** Porque o dinheiro disponível nem sempre é um múltiplo exato do preço da cota. A sobra não é automaticamente uma cobrança.
- **Como afeta seu dinheiro?** Parte compra cotas e parte permanece como saldo, conforme a regra declarada. No nosso cenário, ela fica disponível na carteira simulada em dólares.
- **Por que essa regra pode variar?** Outros produtos financeiros podem permitir a compra de frações de cota; por isso, deixamos explícita a regra escolhida nesta simulação (`Compra de frações: não permitida`).
- **Como foi calculado nesta simulação?** Exemplo didático: com `US$ 23,00` e cotas de `US$ 5,00`, você compra `4` cotas e conserva `US$ 3,00`. Na demonstração de `R$ 1.020,00`, `US$ 188,00` compram `18` cotas de `US$ 10,00` e conservam `US$ 8,00` de saldo restante.

---

## Na Carteira: “Por que posso ganhar em dólar e ver uma queda em reais?”

A aba aprofundada da carteira explica que existem **dois movimentos simultâneos**:
1. A variação do **preço da cota em dólar (`USD`)**;
2. A variação do **preço do dólar em reais (`BRL`)**.

Eles podem se reforçar ou seguir direções opostas. No quarto acontecimento simulado (`197` cotas sobem de `US$ 10,00` para `US$ 11,00`, enquanto o dólar cai de `R$ 5,00` para `R$ 4,50`), o patrimônio em dólar sobe `10%` (`US$ 1.970,00` → `US$ 2.167,00`), mas a conversão indicativa em reais cai `1%` (`R$ 9.850,00` → `R$ 9.751,50`).

---

## Recurso Interativo: “Onde você acha que seu dinheiro mudou?”

Antes de abrir o recibo explicado, a pessoa vê o caminho completo da operação e toca nos pontos em que acredita que houve uma cobrança. Em seguida, o aplicativo revela o que aconteceu em cada etapa:

- **Aqui houve cobrança:** imposto (`IOF simulado`) e taxa do serviço (`Taxa da estrutura`).
- **Aqui o preço da troca incluiu uma margem:** `Spread` cambial.
- **Aqui mudou a unidade:** reais (`BRL`) foram convertidos em dólares (`USD`).
- **Aqui o saldo virou participação:** dólares foram usados para comprar `cotas`.
- **Aqui ficou uma sobra:** saldo que não completou outra cota, conforme a regra simulada.

Essa atividade enfrenta diretamente a confusão central: **um número menor em dólares não significa, por si só, que o dinheiro foi perdido**.

---

## Acolhimento, Pistas Progressivas e Acessibilidade

Para acolher quem tiver dificuldade durante os jogos e conferências, adotamos **pistas progressivas em 3 níveis**:
1. **Nível 1:** Destacar na tela a informação relevante da etapa atual.
2. **Nível 2:** Mostrar um exemplo com números menores e mais simples.
3. **Nível 3:** Resolver passo a passo junto com a pessoa e propor uma nova tentativa.

**Diretrizes de acessibilidade dos jogos:**
- Funcionar integralmente por **toque / clique**;
- **Não** depender de velocidade ou contagem regressiva;
- **Não** exigir arrastar e soltar (*drag-and-drop*);
- **Não** depender exclusivamente de distinção de cores (sempre acompanhar por texto, rótulos e ícones).
