export const lessons = [
  {
    id: "iof",
    label: "O imposto",
    term: "IOF simulado",
    icon: "receipt",
    color: "coral",
    stop: "Preparar a bagagem",
    title: "Uma pequena parte fica no imposto.",
    intro:
      "Antes de trocar a moeda, esta simulação separa uma parte dos reais para o imposto.",
    everyday:
      "Pense em R$ 100 divididos em cem moedas de R$ 1. Com uma cobrança fictícia de 1%, uma moeda vai para o imposto. As outras 99 continuam a viagem.",
    game: "split",
    mission:
      "Você tem dois grupos de R$ 100. Separe 1% dos R$ 200 para o imposto.",
    hint: "1% significa uma parte a cada cem. São dois grupos de cem: separe R$ 1 de cada.",
    explain:
      "R$ 200 × 1% = R$ 2 de imposto e R$ 198 disponíveis. Na simulação, o desconto vem antes da troca de moeda.",
  },
  {
    id: "cotacao",
    label: "O preço do dólar",
    term: "Cotação",
    icon: "globe",
    color: "blue",
    stop: "Olhar a etiqueta",
    title: "Cada dólar tem um preço em reais.",
    intro:
      "Cotação é a relação de troca entre duas moedas. Aqui, ela mostra quantos reais compram um dólar.",
    everyday:
      "Como no mercado: se cada suco custa R$ 5, com R$ 20 você compra quatro sucos. Se a etiqueta disser “US$ 1 por R$ 5”, os mesmos R$ 20 compram US$ 4, antes dos custos.",
    game: "coins",
    mission:
      "Você tem R$ 30. O dólar fictício custa R$ 6, sem custos. Quantos dólares cabem no orçamento?",
    hint: "Monte grupos de R$ 6. Quantos grupos completos cabem em R$ 30?",
    explain:
      "R$ 30 ÷ R$ 6 por dólar = US$ 5. Quando cada dólar custa mais, o mesmo orçamento compra menos dólares.",
  },
  {
    id: "spread",
    label: "A margem do câmbio",
    term: "Spread cambial",
    icon: "tag",
    color: "violet",
    stop: "Conferir o balcão",
    title: "A etiqueta que vale é a da sua oferta.",
    intro:
      "A instituição pode acrescentar uma margem à cotação de referência. Essa margem participa do preço que você paga.",
    everyday:
      "Você viu uma referência de R$ 5, mas no balcão a oferta é R$ 5,10. Para saber quanto pode comprar, use R$ 5,10. Nesta simulação, os dez centavos correspondem a uma margem fictícia de 2%.",
    game: "detective",
    mission:
      "Este atendente incluiu o spread duas vezes. Toque na linha que precisa sair do recibo.",
    hint: "Se o preço de R$ 5,10 já inclui a margem, é preciso descontar a mesma margem outra vez?",
    explain:
      "A cobrança adicional de 2% é o erro. O spread já transformou R$ 5 em R$ 5,10 por dólar. Ele entra uma única vez.",
  },
  {
    id: "conversao",
    label: "A troca de moeda",
    term: "Conversão",
    icon: "exchange",
    color: "blue",
    stop: "Trocar sem mistério",
    title: "Mudou o número. Mudou a moeda.",
    intro:
      "Para contar quantos dólares cabem nos reais disponíveis, dividimos o saldo pelo preço de um dólar.",
    everyday:
      "Uma dúzia de ovos também pode ser chamada de 12 ovos. A unidade muda a maneira de contar. Na troca de moeda, use a cotação oferecida para relacionar as duas unidades e lembre que ela já contém o spread.",
    game: "order",
    mission:
      "Organize as três peças para transformar R$ 100 em dólares, com cada dólar a R$ 5 e sem outros custos.",
    hint: "Você procura quantos grupos de R$ 5 cabem em R$ 100. A operação é uma divisão.",
    explain:
      "R$ 100 ÷ R$ 5 por dólar = US$ 20. O número menor não significa que os outros 80 foram uma cobrança.",
  },
  {
    id: "taxa",
    label: "O serviço",
    term: "Taxa da estrutura",
    icon: "ticket",
    color: "lime",
    stop: "Pagar o serviço",
    title: "Mesma taxa. Pesos diferentes.",
    intro:
      "Nesta simulação, processamento e registro custam US$ 10 por operação, após o câmbio.",
    everyday:
      "Pense em uma entrega de R$ 10. Numa compra de R$ 50, ela representa uma fatia grande. Numa de R$ 200, uma fatia menor. O valor da entrega é o mesmo.",
    game: "compare",
    mission:
      "Duas carteiras pagam US$ 10. Em qual delas a taxa representa uma parte maior?",
    hint: "Compare: 10 de 50 e 10 de 200. Em qual sobra proporcionalmente menos?",
    explain:
      "Na carteira de US$ 50, a taxa representa 20%. Na de US$ 200, representa 5%. Isso explica o peso da cobrança; não é uma recomendação de aumentar o aporte.",
  },
  {
    id: "cotas",
    label: "O destino e a sobra",
    term: "Cotas e arredondamento",
    icon: "wallet",
    color: "coral",
    stop: "Chegar à carteira",
    title: "Uma parte vira cotas. A sobra continua sua.",
    intro:
      "Uma cota é uma unidade de participação no investimento fictício. Aqui, só compramos unidades inteiras.",
    everyday:
      "Você tem US$ 23 e cada ingresso custa US$ 5. Consegue comprar quatro e guardar US$ 3. A divisão em cotas inteiras segue essa lógica. Depois da compra, o preço de uma cota pode variar.",
    game: "basket",
    mission:
      "Com US$ 23 e cotas fictícias de US$ 5, coloque na mala o máximo de cotas inteiras que cabe.",
    hint: "Quatro cotas custam US$ 20. Cinco custariam US$ 25. A diferença que não compra outra cota fica disponível.",
    explain:
      "São quatro cotas e US$ 3 de saldo. Essa sobra não é uma taxa: continua fazendo parte do patrimônio.",
  },
];
export function judgeGame(id, value) {
  const correct = {
    iof: 2,
    cotacao: 5,
    spread: "duplicated",
    conversao: "100,divide,5",
    taxa: "small",
    cotas: 4,
  };
  return correct[id] === value;
}
export function lessonContext(id, s, p) {
  const c = s.cents;
  const map = {
    iof: {
      before: c.aporteCents,
      after: c.disponivelCambioCents,
      cost: c.iofCents,
      currency: "BRL",
      description: "do aporte continua para o câmbio",
    },
    cotacao: {
      text: `A cotação de referência é R$ ${String(s.cotacaoReferenciaBrl).replace(".", ",")}. Ela ainda não é o preço final com spread.`,
    },
    spread: {
      text: `A referência recebe a margem fictícia de 2%. O preço efetivo é o usado na conversão; a margem não será descontada novamente.`,
    },
    conversao: {
      before: c.disponivelCambioCents,
      after: c.valorConvertidoUsdCents,
      currency: "USD",
      description: "chegam em dólares, já com o spread no câmbio",
    },
    taxa: {
      before: c.valorConvertidoUsdCents,
      after: c.disponivelCotasUsdCents,
      cost: c.taxaEstruturaUsdCents,
      currency: "USD",
      description: "disponíveis para comprar cotas",
    },
    cotas: {
      text: `${s.cotas} cotas entram na carteira; a sobra continua como saldo disponível em dólar.`,
    },
  };
  return map[id];
}
