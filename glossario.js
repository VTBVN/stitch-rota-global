// Definições curtas usadas tanto na lição quanto no glossário tocável.
export const glossary = {
  iof: {
    name: "IOF",
    definition:
      "É um imposto federal sobre determinadas operações financeiras, incluindo operações de câmbio.",
    lesson: "iof",
  },
  imposto: {
    name: "Imposto",
    definition:
      "É um tributo cobrado pelo poder público, sem ser o preço de um serviço específico vendido a você.",
    lesson: "iof",
  },
  aporte: {
    name: "Aporte",
    definition: "É o valor que você separa para colocar em um investimento.",
    lesson: "iof",
  },
  cotacao: {
    name: "Cotação",
    definition:
      "É o preço de uma moeda em outra: aqui, quantos reais custam um dólar.",
    lesson: "cotacao",
  },
  referencia: {
    name: "Cotação de referência",
    definition:
      "É o preço usado como ponto de comparação; ele pode ser diferente da oferta final feita a você.",
    lesson: "cotacao",
  },
  cambio: {
    name: "Câmbio",
    definition: "É a troca de uma moeda por outra, como reais por dólares.",
    lesson: "conversao",
  },
  spread: {
    name: "Spread",
    definition:
      "Nesta compra de dólares, é a margem aplicada à referência para formar o preço oferecido na troca.",
    lesson: "spread",
  },
  efetiva: {
    name: "Cotação efetiva",
    definition:
      "Nesta simulação, é o preço de cada dólar já com o spread incluído; o IOF e a taxa da estrutura aparecem separados.",
    lesson: "spread",
  },
  conversao: {
    name: "Conversão",
    definition:
      "É calcular o equivalente em outra moeda usando a taxa de câmbio escolhida.",
    lesson: "conversao",
  },
  taxa: {
    name: "Taxa da estrutura",
    definition:
      "É a cobrança fictícia pelo serviço de processamento e registro da compra, definida na tabela deste demonstrador.",
    lesson: "taxa",
  },
  fixa: {
    name: "Taxa fixa",
    definition:
      "É uma cobrança de valor constante por operação, dentro das condições definidas na simulação.",
    lesson: "taxa",
  },
  cota: {
    name: "Cota",
    definition:
      "É uma unidade que representa uma participação no investimento.",
    lesson: "cotas",
  },
  saldo: {
    name: "Saldo livre",
    definition:
      "É o dinheiro que continua disponível e não foi usado para comprar cotas.",
    lesson: "cotas",
  },
  residual: {
    name: "Saldo residual",
    definition:
      "É a sobra que não completou uma nova cota inteira e continua pertencendo à carteira.",
    lesson: "cotas",
  },
  arredondamento: {
    name: "Arredondamento",
    definition:
      "É a regra que ajusta um resultado à precisão permitida; aqui, centavos e cotas inteiras.",
    lesson: "cotas",
  },
  patrimonio: {
    name: "Patrimônio",
    definition:
      "Neste aplicativo, é a soma do valor das cotas com o saldo livre em dólar.",
    lesson: "cotas",
  },
  valorizacao: {
    name: "Valorização",
    definition:
      "É o aumento do preço de um ativo; isso muda seu valor, mesmo mantendo a mesma quantidade de cotas.",
    lesson: "cotas",
  },
};
export const termAliases = {
  IOF: "iof",
  imposto: "imposto",
  impostos: "imposto",
  aporte: "aporte",
  "cotação de referência": "referencia",
  "cotação efetiva": "efetiva",
  cotação: "cotacao",
  câmbio: "cambio",
  spread: "spread",
  conversão: "conversao",
  "taxa da estrutura": "taxa",
  "taxa fixa": "fixa",
  cotas: "cota",
  cota: "cota",
  "saldo livre": "saldo",
  "saldo residual": "residual",
  arredondamento: "arredondamento",
  patrimônio: "patrimonio",
  valorização: "valorizacao",
};
export const concepts = {
  iof: {
    name: "IOF",
    subtitle: "O imposto da operação",
    definition:
      "IOF significa Imposto sobre Operações Financeiras. É um imposto federal que pode aparecer na troca de reais por dólares.",
    why: "O valor recolhido vai para o poder público. Ele é diferente da remuneração da empresa que realiza o câmbio.",
    focus: "Reconhecer o imposto e separá-lo das cobranças do serviço.",
    pose: "thinking",
  },
  cotacao: {
    name: "Cotação",
    subtitle: "O preço de uma moeda em outra",
    definition:
      "Cotação é uma relação de preço. Quando dizemos “dólar a R$ 5”, queremos dizer que um dólar custa cinco reais.",
    why: "Duas moedas têm unidades diferentes. A cotação estabelece quanto entregar de uma para receber a outra e pode mudar com a oferta e a procura.",
    focus: "Entender o que significa o preço do dólar, antes de usar a conta.",
    pose: "welcome",
  },
  spread: {
    name: "Spread cambial",
    subtitle: "A margem incluída na oferta",
    definition:
      "Na nossa compra de dólares, spread é a margem aplicada à cotação de referência para formar a cotação efetiva oferecida a você.",
    why: "A instituição pode incorporar ao preço os custos, os riscos e a remuneração pelo câmbio. Por isso, referência e oferta não precisam ser iguais.",
    focus:
      "Distinguir o preço de referência do preço realmente usado na troca.",
    pose: "thinking",
  },
  conversao: {
    name: "Conversão",
    subtitle: "A troca da unidade de moeda",
    definition:
      "Conversão é calcular quanto um valor representa em outra moeda. Com a cotação em reais por dólar, dividimos os reais pelo preço de cada dólar.",
    why: "O resultado é contado em outra unidade. Um número menor em dólares não significa, por si só, que a diferença virou uma cobrança.",
    focus:
      "Relacionar os reais aos dólares sem confundir troca de moeda com perda.",
    pose: "welcome",
  },
  taxa: {
    name: "Taxa da estrutura",
    subtitle: "O preço do serviço desta simulação",
    definition:
      "Taxa da estrutura é o nome que damos aqui ao valor cobrado pelo processamento e registro da compra fictícia. Nesta tabela, ela é uma taxa fixa de US$ 10 por operação.",
    why: "Essa cobrança remunera um serviço diferente do câmbio. Ela aparece separada do imposto e da margem para você conseguir conferir cada parte.",
    focus:
      "Saber qual serviço é cobrado e por que uma taxa fixa pesa de formas diferentes.",
    pose: "thinking",
  },
  cotas: {
    name: "Cotas e saldo livre",
    subtitle: "Participação no investimento e dinheiro disponível",
    definition:
      "Uma cota é uma unidade de participação no investimento. A quantidade de cotas mostra quantas unidades você possui; o preço de cada uma determina quanto elas valem.",
    why: "Aqui só compramos cotas inteiras. O dinheiro que não completa outra unidade fica como saldo livre. Depois, o preço da cota pode subir ou cair, sem mudar sua quantidade.",
    focus:
      "Distinguir quantidade, preço e sobra — três coisas diferentes na carteira.",
    pose: "celebrate",
  },
};
export function getDefinition(key) {
  return glossary[key] || null;
}
const aliases = Object.keys(termAliases).sort((a, b) => b.length - a.length);
const aliasKeys = Object.fromEntries(
  Object.entries(termAliases).map(([a, k]) => [
    a.toLocaleLowerCase("pt-BR"),
    k,
  ]),
);
const pattern = new RegExp(
  "(?<![\\p{L}\\p{N}])(" + aliases.join("|") + ")(?![\\p{L}\\p{N}])",
  "giu",
);
export function tokenizeTerms(value) {
  const text = String(value),
    tokens = [];
  let cursor = 0;
  for (const m of text.matchAll(pattern)) {
    if (m.index > cursor)
      tokens.push({ text: text.slice(cursor, m.index), key: null });
    tokens.push({
      text: m[0],
      key: aliasKeys[m[0].toLocaleLowerCase("pt-BR")],
    });
    cursor = m.index + m[0].length;
  }
  if (cursor < text.length)
    tokens.push({ text: text.slice(cursor), key: null });
  return tokens;
}
