/**
 * Conteúdo das 6 abas de aprofundamento (IOF, Cotação, Spread, Taxa da estrutura, Cotas, Arredondamento).
 * Cada aba responde exatamente às 5 perguntas na ordem exigida e usa os números reais da simulação atual.
 */

import { formatarMoeda, formatarPercentual } from "./dinheiro.js";

function exemploTaxaPercentualTexto(taxaUsd, baseUsd) {
  const pct = (taxaUsd / baseUsd) * 100;
  return `${Number.isInteger(pct) ? pct : pct.toFixed(1).replace(".", ",")}%`;
}

/**
 * Gera as 6 abas de aprofundamento com as 5 perguntas ordenadas.
 * @param {object} simulacao
 * @param {object} parametros
 * @returns {Array<object>}
 */
export function gerarAbasAprofundamento(simulacao, parametros) {
  const { regras, exemplosDidaticos } = parametros;
  const iofPct = formatarPercentual(regras.iofSimuladoPercentual);
  const spreadPct = formatarPercentual(regras.spreadPercentual);
  const taxaStr = formatarMoeda(regras.taxaEstruturaUsd, "USD");
  const precoCotaStr = formatarMoeda(regras.precoInicialCotaUsd, "USD");

  const ativa = Boolean(simulacao && simulacao.valido);
  const cenarioAtivo = ativa
    ? simulacao.cenario
    : parametros.cenarios.A;
  const refStr = formatarMoeda(cenarioAtivo.cotacaoReferenciaBrl, "BRL");
  const efetivaStr = formatarMoeda(cenarioAtivo.cotacaoEfetivaBrl, "BRL");

  const aporteStr = ativa ? formatarMoeda(simulacao.aporteBrl, "BRL") : "—";
  const iofStr = ativa ? formatarMoeda(simulacao.iofBrl, "BRL") : "—";
  const dispCambioStr = ativa
    ? formatarMoeda(simulacao.disponivelCambioBrl, "BRL")
    : "—";
  const convertidoStr = ativa
    ? formatarMoeda(simulacao.valorConvertidoUsd, "USD")
    : "—";
  const semSpreadStr = ativa
    ? formatarMoeda(simulacao.valorSemSpreadUsd, "USD")
    : "—";
  const efeitoSpreadStr = ativa
    ? formatarMoeda(simulacao.efeitoSpreadUsd, "USD")
    : "—";
  const dispCotasStr = ativa
    ? formatarMoeda(simulacao.disponivelCotasUsd, "USD")
    : "—";
  const sobraStr = ativa ? formatarMoeda(simulacao.saldoRestanteUsd, "USD") : "—";

  // Exemplos didáticos vindos do JSON
  const exCotBrl = exemplosDidaticos.exemploCotacaoBrl;
  const exCotAlta = exemplosDidaticos.exemploCotacaoAltaBrl;
  const exCotRefQtd = exCotBrl / cenarioAtivo.cotacaoReferenciaBrl;
  const exCotAltaQtd = exCotBrl / exCotAlta;

  const exTaxaPeq = exemplosDidaticos.exemploTaxaPequenaUsd;
  const exTaxaGde = exemplosDidaticos.exemploTaxaGrandeUsd;

  const exArrUsd = exemplosDidaticos.exemploArredondamentoUsd;
  const exArrCota = exemplosDidaticos.exemploArredondamentoCotaUsd;
  const exArrQtd = Math.floor(exArrUsd / exArrCota);
  const exArrSobra = exArrUsd - exArrQtd * exArrCota;

  return [
    {
      id: "iof",
      titulo: "IOF simulado",
      subtitulo: "Por que uma parte do dinheiro vira imposto?",
      perguntas: [
        {
          pergunta: "O que é?",
          resposta: `O IOF é um imposto sobre determinadas operações financeiras. Na nossa simulação, ele aparece na troca de moeda identificado como "${regras.iofRotulo}" (${iofPct} fictício).`,
        },
        {
          pergunta: "Por que existe?",
          resposta:
            "O IOF é um tributo federal com função de arrecadação e também regulatória: pode ser usado na política econômica para influenciar operações financeiras. O valor recolhido segue ao poder público; não é a remuneração da corretora. Aqui usamos uma regra fictícia de 1%, sem reproduzir alíquotas reais.",
        },
        {
          pergunta: "Como afeta meu dinheiro?",
          resposta:
            "Pela regra desta simulação, o imposto sai do aporte em reais antes da conversão para dólar. Assim, uma parte dos reais não chega a ser trocada por dólares.",
        },
        {
          pergunta: "Por que esse valor pode mudar?",
          resposta:
            "Com a mesma porcentagem, um aporte maior gera um imposto maior em reais. Além disso, em uma operação real, a alíquota oficial depende da modalidade e das regras vigentes.",
        },
        {
          pergunta: "Como foi calculado nesta simulação?",
          resposta: ativa
            ? `${iofPct} de ${aporteStr} corresponde a ${iofStr}. Depois desse desconto, restam ${dispCambioStr} para trocar por dólares.`
            : `Informe um aporte acima para ver a conta exata de ${iofPct} em reais antes do câmbio.`,
        },
      ],
    },
    {
      id: "cotacao",
      titulo: "Cotação",
      subtitulo: "Por que o dólar tem um preço e por que ele muda?",
      perguntas: [
        {
          pergunta: "O que é?",
          resposta:
            "A cotação informa quantos reais são necessários para comprar um dólar americano (USD).",
        },
        {
          pergunta: "Por que existe?",
          resposta:
            "Real e dólar são moedas diferentes. Para trocar uma pela outra, é preciso estabelecer uma relação de preço entre seus valores.",
        },
        {
          pergunta: "Como afeta meu dinheiro?",
          resposta: `Se cada dólar fica mais caro em reais, o mesmo aporte compra menos dólares — mesmo sem nenhuma taxa aumentar. Exemplo: ${formatarMoeda(
            exCotBrl,
            "BRL"
          )} compra ${formatarMoeda(
            exCotRefQtd,
            "USD"
          )} a ${refStr} por dólar, mas apenas ${formatarMoeda(
            exCotAltaQtd,
            "USD"
          )} a ${formatarMoeda(exCotAlta, "BRL")} por dólar, antes de custos.`,
        },
        {
          pergunta: "Por que esse valor pode mudar?",
          resposta:
            "Pessoas e empresas compram e vendem moedas para importar, viajar e investir. Mudanças na procura por dólares, taxas de juros, economia e notícias políticas alteram esse preço.",
        },
        {
          pergunta: "Como foi calculado nesta simulação?",
          resposta: ativa
            ? `No ${cenarioAtivo.nome}, a cotação de referência é ${refStr} por dólar. Sem a margem do spread, seus ${dispCambioStr} comprariam ${semSpreadStr}.`
            : `No ${cenarioAtivo.nome}, a referência considerada é ${refStr} por dólar.`,
        },
      ],
    },
    {
      id: "spread",
      titulo: "Spread cambial",
      subtitulo: "Por que o preço oferecido é diferente da cotação de referência?",
      perguntas: [
        {
          pergunta: "O que é?",
          resposta:
            "Spread cambial é a margem (diferença) somada à cotação de referência para formar o preço final oferecido na troca de moeda.",
        },
        {
          pergunta: "Por que existe?",
          resposta:
            "A instituição que faz o câmbio pode incluir nesse preço custos operacionais, riscos da operação e sua remuneração pelo serviço de troca.",
        },
        {
          pergunta: "Como afeta meu dinheiro?",
          resposta:
            "Na compra de dólares, essa margem deixa cada dólar um pouco mais caro em reais. Como ela já está dentro do preço do câmbio efetivo, não é descontada uma segunda vez depois.",
        },
        {
          pergunta: "Por que esse valor pode mudar?",
          resposta:
            "Instituições, canais digitais, volumes negociados e condições de mercado podem gerar ofertas de spread diferentes.",
        },
        {
          pergunta: "Como foi calculado nesta simulação?",
          resposta: ativa
            ? `A referência de ${refStr} recebeu margem fictícia de ${spreadPct}, formando o câmbio efetivo de ${efetivaStr}. Assim, ${dispCambioStr} viraram ${convertidoStr} em vez de ${semSpreadStr} — uma diferença de ${efeitoSpreadStr} já incluída no preço.`
            : `A referência de ${refStr} recebe ${spreadPct}, formando ${efetivaStr} por dólar.`,
        },
      ],
    },
    {
      id: "taxa",
      titulo: "Taxa da estrutura",
      subtitulo: "Por que existe outra cobrança em dólar?",
      perguntas: [
        {
          pergunta: "O que é?",
          resposta: `Neste projeto educativo, é uma cobrança fixa fictícia de ${taxaStr} pelo serviço declarado na tabela: "${regras.taxaEstruturaServico}".`,
        },
        {
          pergunta: "Por que existe?",
          resposta:
            "Uma operação financeira pode envolver serviços além da troca de moeda. Para ser transparente, a tabela informa qual serviço é cobrado, em qual moeda e em que etapa.",
        },
        {
          pergunta: "Como afeta meu dinheiro?",
          resposta:
            "Ela sai em dólar depois da conversão, reduzindo diretamente o saldo disponível para comprar cotas. Nunca somamos esse valor fixo aos percentuais de IOF ou spread.",
        },
        {
          pergunta: "Por que esse valor pode mudar?",
          resposta: `Embora a taxa fixa de ${taxaStr} seja a mesma para qualquer aporte, o peso proporcional dela muda bastante: ${taxaStr} equivale a ${exemploTaxaPercentualTexto(
            regras.taxaEstruturaUsd,
            exTaxaPeq
          )} de ${formatarMoeda(
            exTaxaPeq,
            "USD"
          )}, mas apenas ${exemploTaxaPercentualTexto(
            regras.taxaEstruturaUsd,
            exTaxaGde
          )} de ${formatarMoeda(exTaxaGde, "USD")}.`,
        },
        {
          pergunta: "Como foi calculado nesta simulação?",
          resposta: !ativa
            ? `Após a conversão para dólar, desconta-se ${taxaStr}.`
            : simulacao.concluida
            ? `Dos ${convertidoStr} convertidos, descontamos ${taxaStr}, deixando ${dispCotasStr} livres para comprar cotas.`
            : `Como os ${convertidoStr} convertidos não atingiram o mínimo de ${formatarMoeda(
                simulacao.minimoNecessarioUsd,
                "USD"
              )} (taxa de ${taxaStr} + 1 cota de ${precoCotaStr}), a operação foi bloqueada e nenhuma taxa foi cobrada.`,
        },
      ],
    },
    {
      id: "cotas",
      titulo: "Cotas",
      subtitulo: "Por que meu dinheiro vira unidades e por que o valor delas muda?",
      perguntas: [
        {
          pergunta: "O que é?",
          resposta:
            "Cada cota é uma pequena participação na cesta fictícia de ativos internacionais. Sua quantidade mostra quantas unidades você possui.",
        },
        {
          pergunta: "Por que existe?",
          resposta:
            "Dividir o investimento em cotas permite registrar claramente a parte de cada pessoa e calcular quanto suas unidades valem em qualquer data.",
        },
        {
          pergunta: "Como afeta meu dinheiro?",
          resposta: `O saldo disponível em dólar dividido pelo preço unitário (${precoCotaStr}) define quantas cotas você consegue comprar seguindo as regras do produto.`,
        },
        {
          pergunta: "Por que esse valor pode mudar?",
          resposta:
            "Após a compra, o preço da cota pode subir ou cair conforme o desempenho dos ativos da cesta e despesas do investimento. Ter o mesmo número de cotas não garante manter sempre o mesmo valor em dinheiro.",
        },
        {
          pergunta: "Como foi calculado nesta simulação?",
          resposta: !ativa
            ? `Dividimos o saldo disponível em dólar pelo preço inicial de ${precoCotaStr} por cota.`
            : simulacao.concluida
            ? `${dispCotasStr} ÷ ${precoCotaStr} por cota resulta em ${simulacao.cotas} cota(s) inteira(s), utilizando ${formatarMoeda(
                simulacao.valorInvestidoCotasUsd,
                "USD"
              )}.`
            : `Com saldo insuficiente para pagar ${taxaStr} e comprar ao menos 1 cota de ${precoCotaStr}, foram compradas 0 cotas.`,
        },
      ],
    },
    {
      id: "arredondamento",
      titulo: "Arredondamento e sobra",
      subtitulo: "Por que pode sobrar dinheiro depois da compra?",
      perguntas: [
        {
          pergunta: "O que é?",
          resposta:
            "Quando a regra permite apenas cotas inteiras (sem frações), o dinheiro disponível pode não fechar um número exato de cotas — essa diferença é a sobra.",
        },
        {
          pergunta: "Por que existe?",
          resposta:
            "Nem sempre o saldo disponível é um múltiplo exato do preço da cota. Arredondar a quantidade para baixo garante que você não compre frações além do saldo real.",
        },
        {
          pergunta: "Como afeta meu dinheiro?",
          resposta: `A sobra não é cobrança nem perda. Exemplo didático: com ${formatarMoeda(
            exArrUsd,
            "USD"
          )} e cotas de ${formatarMoeda(
            exArrCota,
            "USD"
          )}, você compra ${exArrQtd} cotas e conserva ${formatarMoeda(
            exArrSobra,
            "USD"
          )} como saldo.`,
        },
        {
          pergunta: "Por que esse valor pode mudar?",
          resposta:
            "Outros produtos financeiros no mercado permitem comprar frações de cota; aqui declaramos explicitamente que frações não são permitidas e que toda sobra permanece na carteira simulada em dólar.",
        },
        {
          pergunta: "Como foi calculado nesta simulação?",
          resposta: !ativa
            ? `A quantidade de cotas é arredondada para baixo e a diferença fica como saldo em dólar na carteira.`
            : simulacao.concluida
            ? `De ${dispCotasStr}, você usou ${formatarMoeda(
                simulacao.valorInvestidoCotasUsd,
                "USD"
              )} em ${simulacao.cotas} cota(s) e manteve ${sobraStr} de saldo disponível em dólar na carteira simulada.`
            : `Como a compra não foi concluída, nenhuma cota foi comprada e o saldo residual registrado foi ${sobraStr}.`,
        },
      ],
    },
  ];
}
