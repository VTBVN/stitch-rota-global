/**
 * Conteúdo estruturado da Parte 2 — Trilha guiada em 5 módulos na ordem em que o dinheiro se move.
 * Cada módulo traz:
 * - falas da guia Stitch (máx. 2 frases) e cartão de conta destacada;
 * - explicação simples (2 a 4 frases curtas com números reais da simulação);
 * - aprofundamento em 5 perguntas;
 * - 2 a 3 mini-atividades em 6 formatos acessíveis (incluindo digitar resultado com conta guiada);
 * - pistas em 3 degraus e resumo final comemorativo.
 */

import { divRoundHalfUp, formatarMoeda, formatarPercentual } from "../calculo/dinheiro.js";
import { simularAporte } from "../calculo/simulador.js";
import { gerarAbasAprofundamento } from "./abas.js";
import { obterItensClassificacao } from "./atividades.js";
import { obterNomeGuia } from "./marca.js";

export const MAPA_LINHA_PARA_MODULO = {
  entrada: "iof",
  iof: "iof",
  disponivel_cambio: "iof",
  spread: "cambio",
  conversao: "conversao",
  taxa_estrutura: "taxa",
  cotas: "cotas",
  sobra: "cotas",
};

/**
 * Gera os 5 módulos ordenados da Parte 2 usando os números reais da simulação atual.
 * @param {object} simulacao
 * @param {object} parametros
 * @returns {Array<object>}
 */
export function gerarModulosTrilha(simulacao, parametros) {
  const { regras, exemplosDidaticos } = parametros;
  const abas = gerarAbasAprofundamento(simulacao, parametros);
  const abaPorId = Object.fromEntries(abas.map((a) => [a.id, a]));
  const nomeGuia = obterNomeGuia();

  const simAtiva =
    simulacao && simulacao.concluida
      ? simulacao
      : simularAporte(
          parametros.carteiraReferencia.aporteBrl,
          parametros.carteiraReferencia.cenarioId,
          parametros
        );

  const simMenor = simularAporte(exemplosDidaticos.exemploMenorAporteBrl, "A", parametros);

  const iofPct = formatarPercentual(regras.iofSimuladoPercentual);
  const spreadPct = formatarPercentual(regras.spreadPercentual);

  const aporteStr = formatarMoeda(simAtiva.cents.aporteCents, "BRL");
  const iofStr = formatarMoeda(simAtiva.cents.iofCents, "BRL");
  const dispCambioStr = formatarMoeda(simAtiva.cents.disponivelCambioCents, "BRL");
  const refStr = formatarMoeda(simAtiva.cotacaoReferenciaBrl, "BRL");
  const efetivaStr = formatarMoeda(simAtiva.cotacaoEfetivaBrl, "BRL");
  const convertidoStr = formatarMoeda(simAtiva.cents.valorConvertidoUsdCents, "USD");
  const semSpreadStr = formatarMoeda(simAtiva.cents.valorSemSpreadUsdCents, "USD");
  const efeitoSpreadStr = formatarMoeda(simAtiva.cents.efeitoSpreadUsdCents, "USD");
  const taxaStr = formatarMoeda(simAtiva.cents.taxaEstruturaUsdCents, "USD");
  const dispCotasStr = formatarMoeda(simAtiva.cents.disponivelCotasUsdCents, "USD");
  const precoCotaStr = formatarMoeda(regras.precoInicialCotaUsd, "USD");
  const investidoStr = formatarMoeda(simAtiva.cents.valorInvestidoCotasUsdCents, "USD");
  const sobraStr = formatarMoeda(simAtiva.cents.saldoRestanteUsdCents, "USD");
  const cotasQtd = simAtiva.cents.cotasBig.toString();

  // MÓDULO 1 — IOF SIMULADO
  const mod1Atividades = [
    {
      id: "iof-a1",
      tipo: "banco_palavras",
      titulo: "Complete a frase tocando nas palavras certas",
      instrucao: "Toque em uma palavra do banco para preencher cada espaço vazio.",
      partes: [
        "O ",
        { lacunaId: "l1", resposta: "IOF" },
        " simulado é um imposto descontado em ",
        { lacunaId: "l2", resposta: "reais" },
        " antes da conversão para dólar.",
      ],
      bancoPalavras: ["IOF", "reais", "spread", "dólares"],
      explicacaoAcerto: `Isso mesmo! O IOF (${iofPct}) sai do valor em reais (${aporteStr}) antes de enviar a remessa para dólar.`,
      explicacaoErro: "Quase! Veja por quê: o IOF atua primeiro, ainda em reais, antes da troca de moeda.",
    },
    {
      id: "iof-a2",
      tipo: "digitar_resultado",
      titulo: "Calcule o desconto do IOF simulado",
      instrucao: `Com a conta guiada abaixo, quanto dá o IOF simulado de ${iofPct} neste aporte?`,
      contaGuiada: `${aporteStr} × ${iofPct} = ?`,
      unidade: "BRL",
      rotuloCampo: "Valor do IOF simulado (em reais)",
      placeholder: "Ex.: digite em reais (vírgula ou ponto)",
      respostaEsperadaCents: simAtiva.cents.iofCents,
      respostaFormatada: iofStr,
      explicacaoAcerto: `Isso mesmo! ${iofPct} de ${aporteStr} equivale a ${iofStr}, deixando ${dispCambioStr} livres para o câmbio.`,
      explicacaoErro: `Quase! Veja por quê: multiplicando ${aporteStr} por ${iofPct}, o desconto fica em ${iofStr} (com arredondamento em duas casas).`,
    },
  ];

  // MÓDULO 2 — COTAÇÃO E SPREAD (CÂMBIO EFETIVO)
  const mod2Atividades = [
    {
      id: "cambio-a1",
      tipo: "verdadeiro_falso",
      titulo: "Verdadeiro ou falso sobre o preço do dólar",
      instrucao: "Avalie as duas afirmações sobre como o spread entra no preço do câmbio.",
      itens: [
        {
          id: "vf1",
          afirmacao: `O spread de ${spreadPct} já está embutido no câmbio efetivo de ${efetivaStr} e não é descontado uma segunda vez.`,
          correta: true,
          explicacao: "Verdadeiro: o spread eleva o preço de cada dólar na troca e entra uma única vez na conta.",
        },
        {
          id: "vf2",
          afirmacao: `Podemos somar o IOF (${iofPct}) com o spread (${spreadPct}) para descontar tudo de uma vez em reais.`,
          correta: false,
          explicacao: "Falso: IOF atua sobre o aporte em reais e o spread atua sobre a cotação do dólar; bases diferentes nunca se somam.",
        },
      ],
      explicacaoAcerto: `Isso mesmo! O spread já mora dentro do preço de ${efetivaStr} e nunca se soma direto com o IOF.`,
      explicacaoErro: "Quase! Veja por quê: lembre-se de que IOF age sobre reais e spread age sobre a cotação do dólar.",
    },
    {
      id: "cambio-a2",
      tipo: "escolha_conta",
      titulo: "Qual conta forma o câmbio efetivo?",
      instrucao: `Como chegamos ao câmbio efetivo de ${efetivaStr} a partir da referência de ${refStr}?`,
      opcoes: [
        {
          id: "cambio_certa",
          texto: `${refStr} × (1 + ${spreadPct}) = ${efetivaStr}`,
          correta: true,
          explicacao: `Correto! Somamos ${spreadPct} de margem ao preço de referência (${refStr}) para achar quanto custa 1 dólar.`,
        },
        {
          id: "cambio_soma_iof",
          texto: `${refStr} × (1 + ${iofPct} + ${spreadPct})`,
          correta: false,
          explicacao: "O IOF já saiu em reais na etapa 1 e não entra na formação do preço do dólar.",
        },
        {
          id: "cambio_subtrai",
          texto: `${refStr} × (1 − ${spreadPct})`,
          correta: false,
          explicacao: "O spread é uma margem somada ao preço de compra do dólar, não um desconto sobre a cotação.",
        },
      ],
      explicacaoAcerto: `Isso mesmo! Aplicando ${spreadPct} sobre ${refStr}, o câmbio efetivo vai para ${efetivaStr}.`,
      explicacaoErro: "Quase! Veja por quê: o spread acrescenta uma margem ao preço de referência do dólar.",
    },
  ];

  // MÓDULO 3 — CONVERSÃO PARA DÓLAR
  const mod3Atividades = [
    {
      id: "conversao-a1",
      tipo: "escolha_conta",
      titulo: "Escolha a conta certa para trocar reais por dólar",
      instrucao: `Qual conta transforma seus ${dispCambioStr} em dólares no ${simAtiva.cenario.nome}?`,
      opcoes: [
        {
          id: "op_certa",
          texto: `${dispCambioStr} ÷ ${efetivaStr} = ${convertidoStr}`,
          correta: true,
          explicacao: "Correto! Dividimos os reais livres após o IOF pelo câmbio efetivo (já com spread).",
        },
        {
          id: "op_sem_iof",
          texto: `${aporteStr} ÷ ${refStr} = ${formatarMoeda(
            divRoundHalfUp(
              simAtiva.cents.aporteCents * 100n,
              simAtiva.cents.cotacaoReferenciaCents
            ),
            "USD"
          )}`,
          correta: false,
          explicacao: "Essa opção ignorou o IOF descontado antes e usou a cotação de referência sem spread.",
        },
        {
          id: "op_multiplicar",
          texto: `${dispCambioStr} × ${efetivaStr}`,
          correta: false,
          explicacao: "Como cada dólar custa vários reais, para saber quantos dólares cabem no saldo dividimos pela cotação.",
        },
      ],
      explicacaoAcerto: `Isso mesmo! Dividindo ${dispCambioStr} por ${efetivaStr}, você passa a ter ${convertidoStr} na conta em dólar.`,
      explicacaoErro: "Quase! Veja por quê: a conversão sempre divide o valor já livre de IOF pelo câmbio efetivo.",
    },
    {
      id: "conversao-a2",
      tipo: "verdadeiro_falso",
      titulo: "Troca de moeda é cobrança?",
      instrucao: "Julgue as afirmações sobre a etapa de conversão.",
      itens: [
        {
          id: "conv_vf1",
          afirmacao: `Quando ${dispCambioStr} viram ${convertidoStr}, o número diminui porque estamos trocando de moeda, não perdendo esse saldo inteiro.`,
          correta: true,
          explicacao: "Verdadeiro: cada unidade de dólar vale mais que um real, então a quantidade numérica é menor, mas continua sendo seu saldo.",
        },
        {
          id: "conv_vf2",
          afirmacao: "Na conversão multiplicamos os reais pela cotação efetiva.",
          correta: false,
          explicacao: "Falso: dividimos os reais livres pelo preço de 1 dólar (cotação efetiva).",
        },
      ],
      explicacaoAcerto: "Isso mesmo! Converter reais em dólares é apenas expressar o saldo na nova moeda.",
      explicacaoErro: "Quase! Veja por quê: o valor em dólar representa o poder de compra convertido na conta em dólar.",
    },
    {
      id: "conversao-a3",
      tipo: "digitar_resultado",
      titulo: "Confira quantos dólares chegam à conta",
      instrucao: "Complete a divisão abaixo digitando o valor convertido em dólares:",
      contaGuiada: `${dispCambioStr} ÷ ${efetivaStr} = ?`,
      unidade: "USD",
      rotuloCampo: "Valor convertido em dólares (USD)",
      placeholder: "Ex.: digite em dólares (vírgula ou ponto)",
      respostaEsperadaCents: simAtiva.cents.valorConvertidoUsdCents,
      respostaFormatada: convertidoStr,
      explicacaoAcerto: `Isso mesmo! A conta resulta em ${convertidoStr} disponíveis em USD.`,
      explicacaoErro: `Quase! Veja por quê: ${dispCambioStr} divididos por ${efetivaStr} resultam em ${convertidoStr}.`,
    },
  ];

  // MÓDULO 4 — TAXA DA ESTRUTURA
  const mod4Atividades = [
    {
      id: "taxa-a1",
      tipo: "ordenar_passos",
      titulo: "Ordene os 4 passos até a taxa da estrutura",
      instrucao: "Use os botões Subir e Descer para colocar as etapas na ordem real em que acontecem.",
      passosCorretos: [
        { id: "p1", texto: `Descontar ${iofPct} de IOF simulado sobre o aporte em reais` },
        { id: "p2", texto: `Calcular o câmbio efetivo (${refStr} com ${spreadPct} de spread)` },
        { id: "p3", texto: "Dividir os reais disponíveis pelo câmbio efetivo para virar dólar" },
        { id: "p4", texto: `Subtrair a taxa fixa da estrutura (${taxaStr}) já em dólar` },
      ],
      ordemInicial: ["p3", "p1", "p4", "p2"],
      explicacaoAcerto: "Isso mesmo! Primeiro vêm os passos em reais, depois o câmbio, e por último a taxa fixa em dólar.",
      explicacaoErro: "Quase! Veja por quê: tudo em reais ocorre antes da troca; a taxa fixa só é descontada quando já existe saldo em USD.",
    },
    {
      id: "taxa-a2",
      tipo: "digitar_resultado",
      titulo: "Quanto sobra em dólar após a taxa fixa?",
      instrucao: `Subtraia a taxa fixa da estrutura (${taxaStr}) dos dólares convertidos:`,
      contaGuiada: `${convertidoStr} − ${taxaStr} = ?`,
      unidade: "USD",
      rotuloCampo: "Valor disponível para comprar cotas (USD)",
      placeholder: "Ex.: digite em dólares (vírgula ou ponto)",
      respostaEsperadaCents: simAtiva.cents.disponivelCotasUsdCents,
      respostaFormatada: dispCotasStr,
      explicacaoAcerto: `Isso mesmo! Tirando ${taxaStr} de ${convertidoStr}, restam ${dispCotasStr} para comprar cotas inteiras.`,
      explicacaoErro: `Quase! Veja por quê: ${convertidoStr} menos ${taxaStr} deixa exatamente ${dispCotasStr}.`,
    },
  ];

  // MÓDULO 5 — COTAS INTEIRAS, ARREDONDAMENTO E SOBRA
  const mod5Atividades = [
    {
      id: "cotas-a1",
      tipo: "classificar_movimento",
      titulo: "Onde você acha que seu dinheiro mudou?",
      instrucao:
        "Classifique cada item do recibo entre cobrança, margem no preço, troca de moeda, compra de cotas e sobra.",
      itens: obterItensClassificacao(simAtiva),
      explicacaoAcerto: "Isso mesmo! Agora você consegue distinguir cobrança, margem, troca, compra e sobra no recibo.",
      explicacaoErro: "Quase! Veja por quê: observe a moeda e o que sai de custo versus o que vira patrimônio ou sobra.",
    },
    {
      id: "cotas-a2",
      tipo: "digitar_resultado",
      titulo: "Quantas cotas inteiras cabem no saldo?",
      instrucao: `Sem comprar frações, quantas cotas inteiras de ${precoCotaStr} cabem em ${dispCotasStr}?`,
      contaGuiada: `${dispCotasStr} ÷ ${precoCotaStr} (parte inteira para baixo) = ?`,
      unidade: "cotas",
      rotuloCampo: "Quantidade de cotas inteiras",
      placeholder: "Digite um número inteiro",
      respostaEsperadaInteiro: simAtiva.cents.cotasBig,
      respostaFormatada: `${cotasQtd} cota(s)`,
      explicacaoAcerto: `Isso mesmo! Você recebe ${cotasQtd} cotas inteiras (${investidoStr}) e guarda ${sobraStr} como sobra na conta em dólar.`,
      explicacaoErro: `Quase! Veja por quê: dividindo ${dispCotasStr} por ${precoCotaStr} e arredondando para baixo, cabem ${cotasQtd} cotas inteiras (com ${sobraStr} de sobra).`,
    },
  ];

  return [
    {
      id: "iof",
      numero: 1,
      titulo: "IOF simulado",
      categoriaMovimento: "cobranca",
      falaGuiaIntro: [
        `Vamos começar a remessa pelo primeiro passo em reais: o imposto simulado, o IOF.`,
        `${nomeGuia} vai te mostrar com os seus próprios números (${aporteStr}) por que uma fatia sai antes da troca de moeda.`,
      ],
      falaGuiaConclusao: [
        `Mandou bem! Você já sabe separar o imposto em reais das cobranças da plataforma.`,
        `Agora seguimos para descobrir como o preço do dólar é montado.`,
      ],
      contaDestaque: {
        rotulo: "Desconto inicial em reais",
        expressao: `${aporteStr} × ${iofPct} = ${iofStr}`,
        resultado: `${dispCambioStr} livres para o câmbio`,
        moeda: "BRL",
      },
      explicacaoSimples: [
        `IOF é um imposto cobrado pelo poder público sobre remessas e operações de câmbio. Aqui simulamos ${iofPct} com valor didático antes de trocar os reais por dólares.`,
        `Ele incide direto sobre o aporte em reais que você enviou. Não entra como taxa da plataforma nem se soma aos outros custos.`,
        `Na sua conta atual: ${aporteStr} × ${iofPct} = ${iofStr}.`,
        `Depois desse desconto, ficam ${dispCambioStr} livres para seguir para o câmbio.`,
      ],
      aprofundamentos: [abaPorId.iof],
      atividades: mod1Atividades,
      atividade: mod1Atividades[0],
      resumoAprendido: [
        `O IOF simulado de ${iofPct} sai em reais antes da conversão (${iofStr}).`,
        `Seguem para o câmbio ${dispCambioStr}, e nunca somamos esse percentual com o spread.`,
      ],
      pistas: [
        {
          nivel: 1,
          titulo: "Pista 1 — Olhe a moeda do primeiro desconto",
          texto: `Na sua conta (${aporteStr} × ${iofPct} = ${iofStr}), o desconto acontece ainda em reais, antes da compra de dólar.`,
        },
        {
          nivel: 2,
          titulo: `Pista 2 — Exemplo menor (${formatarMoeda(simMenor.aporteBrl, "BRL")})`,
          texto: `Com ${formatarMoeda(simMenor.aporteBrl, "BRL")}, o imposto simulado de ${iofPct} dá ${formatarMoeda(simMenor.iofBrl, "BRL")} em reais, sobrando ${formatarMoeda(simMenor.disponivelCambioBrl, "BRL")}.`,
        },
        {
          nivel: 3,
          titulo: "Pista 3 — Passo a passo com resposta",
          texto: `1) IOF sai em reais antes do dólar. 2) ${aporteStr} × ${iofPct} = ${iofStr}.`,
        },
      ],
    },
    {
      id: "cambio",
      numero: 2,
      titulo: "Cotação e spread (câmbio efetivo)",
      categoriaMovimento: "margem",
      falaGuiaIntro: [
        `Agora que temos ${dispCambioStr} livres, vamos olhar o preço do dólar no câmbio.`,
        `Você vai ver onde entra o spread e por que ele nunca pode ser somado direto ao IOF.`,
      ],
      falaGuiaConclusao: [
        `Excelente! Você encontrou onde o spread se esconde: dentro do câmbio efetivo.`,
        `No próximo passo, vamos dividir seus reais por esse preço para contar em dólares.`,
      ],
      contaDestaque: {
        rotulo: "Formação do câmbio efetivo",
        expressao: `${refStr} × (1 + ${spreadPct})`,
        resultado: `${efetivaStr} por 1 dólar`,
        moeda: "BRL/USD",
      },
      explicacaoSimples: [
        `Cotação é o preço de um dólar em reais; spread é a margem somada pela instituição para formar o preço final da troca.`,
        `No ${simAtiva.cenario.nome}, a referência de ${refStr} recebe ${spreadPct} de spread: ${refStr} × (1 + ${spreadPct}) = ${efetivaStr} por dólar.`,
        `Como a margem já está dentro desse preço efetivo, não cobramos o spread outra vez depois.`,
        `Na prática, essa margem faz ${dispCambioStr} virar ${convertidoStr} em vez de ${semSpreadStr} (diferença de ${efeitoSpreadStr}).`,
      ],
      aprofundamentos: [abaPorId.cotacao, abaPorId.spread],
      atividades: mod2Atividades,
      atividade: mod2Atividades[0],
      resumoAprendido: [
        `O câmbio efetivo (${efetivaStr}) combina cotação de referência (${refStr}) + spread (${spreadPct}).`,
        `Spread atua sobre o preço do dólar e não pode ser somado ao IOF.`,
      ],
      pistas: [
        {
          nivel: 1,
          titulo: "Pista 1 — Verifique onde entra o spread",
          texto: `Olhe a conta do câmbio efetivo: ${refStr} × (1 + ${spreadPct}) = ${efetivaStr}. O spread modifica o preço da moeda.`,
        },
        {
          nivel: 2,
          titulo: `Pista 2 — Exemplo menor (${formatarMoeda(simMenor.aporteBrl, "BRL")})`,
          texto: `Em ${formatarMoeda(simMenor.disponivelCambioBrl, "BRL")}, sem spread seriam ${formatarMoeda(simMenor.valorSemSpreadUsd, "USD")}; com spread de ${spreadPct} (${formatarMoeda(simMenor.cotacaoEfetivaBrl, "BRL")}) viram ${formatarMoeda(simMenor.valorConvertidoUsd, "USD")}.`,
        },
        {
          nivel: 3,
          titulo: "Pista 3 — Passo a passo explicado",
          texto: `O spread de ${spreadPct} soma na cotação (${refStr} → ${efetivaStr}) uma única vez. IOF (sobre reais) e spread (sobre a cotação) têm bases diferentes.`,
        },
      ],
    },
    {
      id: "conversao",
      numero: 3,
      titulo: "Conversão para dólar",
      categoriaMovimento: "troca",
      falaGuiaIntro: [
        `Hora da troca de moeda: seus reais viram saldo na conta em dólar usando o câmbio efetivo.`,
        `Repare que trocar de moeda altera a escala numérica, sem ser uma tarifa extra.`,
      ],
      falaGuiaConclusao: [
        `Muito bem! A conta em dólar agora mostra ${convertidoStr}.`,
        `Falta pouco: no próximo módulo vamos ver a única taxa cobrada já em USD.`,
      ],
      contaDestaque: {
        rotulo: "Troca de reais para dólares",
        expressao: `${dispCambioStr} ÷ ${efetivaStr}`,
        resultado: `${convertidoStr} na conta em dólar`,
        moeda: "USD",
      },
      explicacaoSimples: [
        `Converter para dólar significa dividir os reais livres pelo câmbio efetivo. O número fica menor apenas porque cada dólar vale mais de um real.`,
        `Essa etapa representa uma troca de moeda até a conta em dólar, e não uma perda de dinheiro.`,
        `Na sua simulação: ${dispCambioStr} ÷ ${efetivaStr} = ${convertidoStr}.`,
        `Agora todo o saldo passa a ser contado em dólares americanos (USD).`,
      ],
      aprofundamentos: [abaPorId.cotacao],
      atividades: mod3Atividades,
      atividade: mod3Atividades[0],
      resumoAprendido: [
        `Dividir ${dispCambioStr} por ${efetivaStr} entrega ${convertidoStr} em USD.`,
        `Conversão de moeda não é perda: é apenas mudança da unidade de medida.`,
      ],
      pistas: [
        {
          nivel: 1,
          titulo: "Pista 1 — Use o saldo depois do IOF e o câmbio efetivo",
          texto: `Pegue ${dispCambioStr} (já sem IOF) e divida por ${efetivaStr} (já com spread).`,
        },
        {
          nivel: 2,
          titulo: `Pista 2 — Exemplo menor (${formatarMoeda(simMenor.aporteBrl, "BRL")})`,
          texto: `${formatarMoeda(simMenor.disponivelCambioBrl, "BRL")} ÷ ${formatarMoeda(simMenor.cotacaoEfetivaBrl, "BRL")} = ${formatarMoeda(simMenor.valorConvertidoUsd, "USD")}.`,
        },
        {
          nivel: 3,
          titulo: "Pista 3 — Resolução passo a passo",
          texto: `Divida os reais disponíveis pelo câmbio efetivo: ${dispCambioStr} ÷ ${efetivaStr} = ${convertidoStr}.`,
        },
      ],
    },
    {
      id: "taxa",
      numero: 4,
      titulo: "Taxa da estrutura",
      categoriaMovimento: "cobranca",
      falaGuiaIntro: [
        `Com os dólares já na conta, entra uma cobrança fixa em USD pelo serviço simulado.`,
        `Vamos conferir a ordem certa das etapas e quanto resta livre para comprar cotas.`,
      ],
      falaGuiaConclusao: [
        `Perfeito! Agora você enxerga por que uma taxa fixa pesa mais nos aportes menores.`,
        `No último módulo antes do desafio, vamos transformar esses dólares em cotas inteiras.`,
      ],
      contaDestaque: {
        rotulo: "Desconto da taxa fixa em dólar",
        expressao: `${convertidoStr} − ${taxaStr}`,
        resultado: `${dispCotasStr} disponíveis para cotas`,
        moeda: "USD",
      },
      explicacaoSimples: [
        `A taxa da estrutura é uma cobrança fixa de ${taxaStr} em dólar pelo serviço fictício de processamento e registro da compra.`,
        `Por ser fixa, ela pesa muito mais em aportes pequenos do que em aportes maiores.`,
        `Na sua simulação: ${convertidoStr} − ${taxaStr} = ${dispCotasStr}.`,
        `Se os dólares convertidos não cobrissem essa taxa e ao menos uma cota, a compra não seria concluída.`,
      ],
      aprofundamentos: [abaPorId.taxa],
      atividades: mod4Atividades,
      atividade: mod4Atividades[0],
      resumoAprendido: [
        `A taxa fixa de ${taxaStr} só incide em USD depois da conversão.`,
        `Restam ${dispCotasStr} para comprar cotas de ${precoCotaStr}.`,
      ],
      pistas: [
        {
          nivel: 1,
          titulo: "Pista 1 — Separe o que acontece em reais do que acontece em dólar",
          texto: `Tudo o que está em reais (IOF e formação do câmbio) vem antes da troca; a taxa fixa (${taxaStr}) só sai depois em dólar.`,
        },
        {
          nivel: 2,
          titulo: `Pista 2 — Exemplo menor (${formatarMoeda(simMenor.aporteBrl, "BRL")})`,
          texto: `Em ${formatarMoeda(simMenor.aporteBrl, "BRL")}: após converter para ${formatarMoeda(simMenor.valorConvertidoUsd, "USD")}, subtrai ${taxaStr} e sobram ${formatarMoeda(simMenor.disponivelCotasUsd, "USD")}.`,
        },
        {
          nivel: 3,
          titulo: "Pista 3 — Sequência e resultado",
          texto: `Ordem: 1) IOF → 2) Câmbio efetivo → 3) Conversão → 4) Taxa fixa (${convertidoStr} − ${taxaStr} = ${dispCotasStr}).`,
        },
      ],
    },
    {
      id: "cotas",
      numero: 5,
      titulo: "Cotas inteiras, arredondamento e sobra",
      categoriaMovimento: "compra",
      falaGuiaIntro: [
        `Chegamos à última etapa do caminho: transformar ${dispCotasStr} em cotas inteiras de ${precoCotaStr}.`,
        `O que não der para fechar uma cota continua com você como sobra na conta em dólar.`,
      ],
      falaGuiaConclusao: [
        `Parabéns! Você completou os 5 passos e dominou todo o caminho do dinheiro.`,
        `Agora você está pronto para encarar a Situação nova sozinho!`,
      ],
      contaDestaque: {
        rotulo: "Compra de cotas inteiras e sobra",
        expressao: `${dispCotasStr} ÷ ${precoCotaStr}`,
        resultado: `${cotasQtd} cota(s) + ${sobraStr} de sobra`,
        moeda: "USD",
      },
      explicacaoSimples: [
        `Cota é uma pequena parte da carteira simulada. Nesta simulação, cada cota custa ${precoCotaStr} e não compramos frações.`,
        `Arredondamos a quantidade para baixo e o valor que não fecha uma cota inteira vira sobra em dólar na sua conta em dólar.`,
        `Na sua conta: ${dispCotasStr} ÷ ${precoCotaStr} = ${cotasQtd} cotas inteiras (${investidoStr}).`,
        `A sobra de ${sobraStr} não é cobrança: ela continua sua na carteira simulada.`,
      ],
      aprofundamentos: [abaPorId.cotas, abaPorId.arredondamento],
      atividades: mod5Atividades,
      atividade: mod5Atividades[0],
      resumoAprendido: [
        `${dispCotasStr} compram ${cotasQtd} cota(s) inteira(s) a ${precoCotaStr} (${investidoStr}).`,
        `A sobra de ${sobraStr} permanece na sua carteira em dólar, sem ser taxa nem perda.`,
      ],
      pistas: [
        {
          nivel: 1,
          titulo: "Pista 1 — Observe o destino de cada valor",
          texto: `Cobranças reduzem saldo (IOF e ${taxaStr}); margem mora no câmbio; troca muda R$ para US$; compra gera ${cotasQtd} cotas e a sobra (${sobraStr}) continua sua.`,
        },
        {
          nivel: 2,
          titulo: `Pista 2 — Exemplo menor (${formatarMoeda(simMenor.aporteBrl, "BRL")})`,
          texto: `Em ${formatarMoeda(simMenor.aporteBrl, "BRL")}: ${formatarMoeda(simMenor.disponivelCotasUsd, "USD")} compram ${simMenor.cotas} cotas e deixam ${formatarMoeda(simMenor.saldoRestanteUsd, "USD")} de sobra.`,
        },
        {
          nivel: 3,
          titulo: "Pista 3 — Resumo completo da etapa",
          texto: `IOF = Cobrança · Spread = Margem · Conversão = Troca · Taxa fixa = Cobrança · Unidades = Compra · Resto (${sobraStr}) = Sobra (${cotasQtd} cotas inteiras).`,
        },
      ],
    },
  ];
}
