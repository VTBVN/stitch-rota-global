/**
 * Conteúdo estruturado da Parte 2 — Trilha guiada em 5 módulos na ordem em que o dinheiro se move.
 * Cada módulo traz: (1) explicação simples (até 4 frases curtas), (2) aprofundamento em 5 perguntas
 * e (3) atividade em formato alternado com 3 níveis de pistas.
 */

import { divRoundHalfUp, formatarMoeda, formatarPercentual } from "../calculo/dinheiro.js";
import { simularAporte } from "../calculo/simulador.js";
import { gerarAbasAprofundamento } from "./abas.js";
import { obterItensClassificacao } from "./atividades.js";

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

  const simAtiva = simulacao && simulacao.concluida
    ? simulacao
    : simularAporte(parametros.carteiraReferencia.aporteBrl, parametros.carteiraReferencia.cenarioId, parametros);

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

  return [
    // MÓDULO 1 — IOF SIMULADO
    {
      id: "iof",
      numero: 1,
      titulo: "IOF simulado",
      categoriaMovimento: "cobranca",
      explicacaoSimples: [
        `IOF é um imposto cobrado pelo poder público sobre algumas operações financeiras. Aqui simulamos ${iofPct} com valor didático antes de trocar os reais por dólares.`,
        `Ele incide direto sobre o aporte em reais que você enviou. Não entra como taxa da plataforma nem se soma aos outros custos.`,
        `Na sua conta atual: ${aporteStr} × ${iofPct} = ${iofStr}.`,
        `Depois desse desconto, ficam ${dispCambioStr} livres para seguir para o câmbio.`,
      ],
      aprofundamentos: [abaPorId.iof],
      atividade: {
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
        explicacaoAcerto: `Isso mesmo: o IOF (${iofPct}) sai do valor em reais (${aporteStr}) antes de comprar dólares.`,
      },
      pistas: [
        {
          nivel: 1,
          titulo: "Pista 1 — Olhe a moeda do primeiro desconto",
          texto: `Na sua conta (${aporteStr} × ${iofPct} = ${iofStr}), o desconto acontece antes da troca para dólar.`,
        },
        {
          nivel: 2,
          titulo: `Pista 2 — Exemplo menor (${formatarMoeda(simMenor.aporteBrl, "BRL")})`,
          texto: `Com ${formatarMoeda(simMenor.aporteBrl, "BRL")}, o imposto simulado de ${iofPct} dá ${formatarMoeda(simMenor.iofBrl, "BRL")} em reais, sobrando ${formatarMoeda(simMenor.disponivelCambioBrl, "BRL")}.`,
        },
        {
          nivel: 3,
          titulo: "Pista 3 — Resposta explicada",
          texto: `A frase completa é: "O IOF simulado é um imposto descontado em reais antes da conversão para dólar." Você pode ajustar ou testar outro aporte na Parte 1 a qualquer momento.`,
        },
      ],
    },

    // MÓDULO 2 — COTAÇÃO E SPREAD (CÂMBIO EFETIVO)
    {
      id: "cambio",
      numero: 2,
      titulo: "Cotação e spread (câmbio efetivo)",
      categoriaMovimento: "margem",
      explicacaoSimples: [
        `Cotação é o preço de um dólar em reais; spread é a margem somada pela instituição para formar o preço final da troca.`,
        `No ${simAtiva.cenario.nome}, a referência de ${refStr} recebe ${spreadPct} de spread: ${refStr} × (1 + ${spreadPct}) = ${efetivaStr} por dólar.`,
        `Como a margem já está dentro desse preço efetivo, não cobramos o spread outra vez depois.`,
        `Na prática, essa margem faz ${dispCambioStr} virar ${convertidoStr} em vez de ${semSpreadStr} (diferença de ${efeitoSpreadStr}).`,
      ],
      aprofundamentos: [abaPorId.cotacao, abaPorId.spread],
      atividade: {
        tipo: "verdadeiro_falso",
        titulo: "Verdadeiro ou falso?",
        instrucao: "Avalie as duas afirmações abaixo sobre o preço do dólar.",
        itens: [
          {
            id: "vf1",
            afirmacao: `O spread de ${spreadPct} já está embutido no câmbio efetivo de ${efetivaStr} e não é descontado uma segunda vez.`,
            correta: true,
            explicacao: "Verdadeiro: o spread eleva o preço de cada dólar na conversão e entra uma única vez na conta.",
          },
          {
            id: "vf2",
            afirmacao: "Podemos somar o IOF (1%) com o spread (2%) para descontar 3% direto do valor em reais.",
            correta: false,
            explicacao: "Falso: IOF atua sobre o aporte em reais e o spread atua sobre a cotação do dólar; bases diferentes nunca se somam.",
          },
        ],
      },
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
          titulo: "Pista 3 — Resposta explicada",
          texto: `A 1ª afirmação é Verdadeira (o spread já mora dentro do câmbio efetivo) e a 2ª é Falsa (nunca somamos percentuais de bases diferentes).`,
        },
      ],
    },

    // MÓDULO 3 — CONVERSÃO PARA DÓLAR
    {
      id: "conversao",
      numero: 3,
      titulo: "Conversão para dólar",
      categoriaMovimento: "troca",
      explicacaoSimples: [
        `Converter para dólar significa dividir os reais livres pelo câmbio efetivo. O número fica menor apenas porque cada dólar vale mais de um real.`,
        `Essa etapa representa uma troca de moeda, e não uma perda de dinheiro.`,
        `Na sua simulação: ${dispCambioStr} ÷ ${efetivaStr} = ${convertidoStr}.`,
        `Agora todo o saldo passa a ser contado em dólares americanos (USD).`,
      ],
      aprofundamentos: [abaPorId.cotacao],
      atividade: {
        tipo: "escolha_conta",
        titulo: "Escolha a conta certa para esta etapa",
        instrucao: `Qual conta transforma seus ${dispCambioStr} em dólares no ${simAtiva.cenario.nome}?`,
        opcoes: [
          {
            id: "op_certa",
            texto: `${dispCambioStr} ÷ ${efetivaStr} = ${convertidoStr}`,
            correta: true,
            explicacao: `Correto! Dividimos os reais livres após o IOF pelo câmbio efetivo (com spread).`,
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
            explicacao: "Multiplicar aumenta o número; como um dólar custa vários reais, para converter reais em dólares dividimos pela cotação.",
          },
        ],
      },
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
          texto: `A conta certa é ${dispCambioStr} ÷ ${efetivaStr} = ${convertidoStr}. Experimente voltar à Parte 1 e testar o Cenário B para ver o resultado mudar.`,
        },
      ],
    },

    // MÓDULO 4 — TAXA DA ESTRUTURA
    {
      id: "taxa",
      numero: 4,
      titulo: "Taxa da estrutura",
      categoriaMovimento: "cobranca",
      explicacaoSimples: [
        `A taxa da estrutura é uma cobrança fixa de ${taxaStr} em dólar pelo serviço fictício de processamento e registro da compra.`,
        `Por ser fixa, ela pesa muito mais em aportes pequenos do que em aportes maiores.`,
        `Na sua simulação: ${convertidoStr} − ${taxaStr} = ${dispCotasStr}.`,
        `Se os dólares convertidos não cobrissem essa taxa e ao menos uma cota, a compra não seria concluída.`,
      ],
      aprofundamentos: [abaPorId.taxa],
      atividade: {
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
      },
      pistas: [
        {
          nivel: 1,
          titulo: "Pista 1 — Separe o que acontece em reais do que acontece em dólar",
          texto: `Tudo o que está em reais (IOF e formação do câmbio) vem antes da troca para dólar; a taxa fixa (${taxaStr}) só sai depois da conversão.`,
        },
        {
          nivel: 2,
          titulo: `Pista 2 — Veja no exemplo de ${formatarMoeda(simMenor.aporteBrl, "BRL")}`,
          texto: `1º IOF (${formatarMoeda(simMenor.iofBrl, "BRL")}) → 2º câmbio (${formatarMoeda(simMenor.cotacaoEfetivaBrl, "BRL")}) → 3º vira ${formatarMoeda(simMenor.valorConvertidoUsd, "USD")} → 4º sai taxa de ${taxaStr}.`,
        },
        {
          nivel: 3,
          titulo: "Pista 3 — Ordem correta passo a passo",
          texto: `A sequência certa é: 1) Descontar ${iofPct} de IOF; 2) Calcular o câmbio efetivo; 3) Converter para dólar; 4) Subtrair ${taxaStr} de taxa fixa.`,
        },
      ],
    },

    // MÓDULO 5 — COTAS INTEIRAS, ARREDONDAMENTO E SOBRA
    {
      id: "cotas",
      numero: 5,
      titulo: "Cotas inteiras, arredondamento e sobra",
      categoriaMovimento: "compra",
      explicacaoSimples: [
        `Cota é uma pequena parte da carteira simulada. Nesta simulação, cada cota custa ${precoCotaStr} e não compramos frações.`,
        `Arredondamos a quantidade para baixo e o valor que não fecha uma cota inteira vira sobra em dólar na sua carteira.`,
        `Na sua conta: ${dispCotasStr} ÷ ${precoCotaStr} = ${cotasQtd} cotas inteiras (${investidoStr}).`,
        `A sobra de ${sobraStr} não é cobrança: ela continua sua na carteira simulada.`,
      ],
      aprofundamentos: [abaPorId.cotas, abaPorId.arredondamento],
      atividade: {
        tipo: "classificar_movimento",
        titulo: "Onde você acha que seu dinheiro mudou?",
        instrucao:
          "Classifique os movimentos do seu recibo entre cobrança, margem no preço, troca de moeda, compra de cotas e sobra.",
        itens: obterItensClassificacao(simAtiva),
      },
      pistas: [
        {
          nivel: 1,
          titulo: "Pista 1 — Observe o destino de cada valor",
          texto: `Cobranças reduzem saldo (IOF em BRL e ${taxaStr} em USD); margem mora no câmbio; troca apenas muda R$ para US$; compra gera ${cotasQtd} cotas e a sobra (${sobraStr}) fica na sua carteira.`,
        },
        {
          nivel: 2,
          titulo: `Pista 2 — Exemplo menor (${formatarMoeda(simMenor.aporteBrl, "BRL")})`,
          texto: `Em ${formatarMoeda(simMenor.aporteBrl, "BRL")}: ${formatarMoeda(simMenor.disponivelCotasUsd, "USD")} compram ${simMenor.cotas} cotas (${formatarMoeda(simMenor.valorInvestidoCotasUsd, "USD")}) e deixam ${formatarMoeda(simMenor.saldoRestanteUsd, "USD")} de sobra na carteira.`,
        },
        {
          nivel: 3,
          titulo: "Pista 3 — Resumo dos movimentos",
          texto: `IOF = Cobrança · Spread = Margem no preço · Conversão = Troca de moeda · Taxa fixa = Cobrança · Unidades = Compra de cotas · Saldo residual = Sobra na carteira.`,
        },
      ],
    },
  ];
}
