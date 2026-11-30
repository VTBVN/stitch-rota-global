/**
 * Conteúdo e lógica das atividades interativas:
 * 1) "Onde você acha que seu dinheiro mudou?"
 * 2) "Resolva uma situação nova sozinho" com pistas progressivas em 3 níveis.
 * Tudo por toque/clique e teclado, sem drag-and-drop e sem limite de tempo.
 */

import { formatarMoeda, formatarPercentual } from "../calculo/dinheiro.js";
import { simularAporte } from "../calculo/simulador.js";

export const CATEGORIAS_MOVIMENTO = [
  {
    id: "cobranca",
    rotulo: "Cobrança",
    icone: "🧾",
    descricao: "Imposto ou tarifa fixa descontada do seu saldo.",
  },
  {
    id: "margem",
    rotulo: "Margem no preço",
    icone: "📊",
    descricao: "Diferença incluída no preço do dólar oferecido (spread).",
  },
  {
    id: "troca",
    rotulo: "Troca de moeda",
    icone: "💱",
    descricao: "Reais convertidos para dólares; muda a unidade, não é taxa.",
  },
  {
    id: "compra",
    rotulo: "Compra de cotas",
    icone: "📦",
    descricao: "Dólares transformados em unidades de participação.",
  },
  {
    id: "sobra",
    rotulo: "Sobra na carteira",
    icone: "💰",
    descricao: "Saldo que não completou mais 1 cota inteira e continua seu.",
  },
];

/**
 * Seleciona os movimentos do recibo para a atividade "Onde você acha que seu dinheiro mudou?".
 * @param {object} simulacao
 * @returns {Array<object>}
 */
export function obterItensClassificacao(simulacao) {
  if (!simulacao || !simulacao.concluida) {
    return [];
  }
  const idsAtividade = new Set([
    "iof",
    "spread",
    "conversao",
    "taxa_estrutura",
    "cotas",
    "sobra",
  ]);
  return simulacao.linhasRecibo.filter((linha) => idsAtividade.has(linha.id));
}

/**
 * Gera pistas progressivas em 3 níveis para a atividade "Onde você acha que seu dinheiro mudou?".
 * @param {object} simulacao
 * @param {object} parametros
 * @param {number} nivel 1 | 2 | 3
 * @returns {{ nivel: number, titulo: string, texto: string }}
 */
export function gerarPistasOndeMudou(simulacao, parametros, nivel) {
  const { regras, exemplosDidaticos } = parametros;
  const exemploMenor = simularAporte(
    exemplosDidaticos.exemploMenorAporteBrl,
    "A",
    parametros
  );

  if (nivel === 1) {
    return {
      nivel: 1,
      titulo: "Pista 1 — Observe o sinal e a unidade de cada linha",
      texto: `Linhas com sinal "−" indicam saída direta de dinheiro (Cobrança: ${regras.iofRotulo} em BRL e Taxa da estrutura em USD). Quando o valor muda de "R$" para "US$" pelo câmbio, houve apenas Troca de moeda.`,
    };
  }

  if (nivel === 2) {
    return {
      nivel: 2,
      titulo: `Pista 2 — Exemplo menor (${formatarMoeda(
        exemploMenor.aporteBrl,
        "BRL"
      )})`,
      texto: `Em ${formatarMoeda(
        exemploMenor.aporteBrl,
        "BRL"
      )}: saem ${formatarMoeda(
        exemploMenor.iofBrl,
        "BRL"
      )} de Cobrança (IOF), o câmbio inclui Margem no preço (${formatarMoeda(
        exemploMenor.cotacaoEfetivaBrl,
        "BRL"
      )}), ocorre a Troca para ${formatarMoeda(
        exemploMenor.valorConvertidoUsd,
        "USD"
      )}, sai a Cobrança fixa de ${formatarMoeda(
        exemploMenor.taxaEstruturaUsd,
        "USD"
      )}, vira Compra de ${exemploMenor.cotas} cotas e resta ${formatarMoeda(
        exemploMenor.saldoRestanteUsd,
        "USD"
      )} de Sobra.`,
    };
  }

  const refStr = simulacao?.cenario
    ? formatarMoeda(simulacao.cenario.cotacaoReferenciaBrl, "BRL")
    : formatarMoeda(parametros.cenarios.A.cotacaoReferenciaBrl, "BRL");

  return {
    nivel: 3,
    titulo: "Pista 3 — Gabarito explicado passo a passo",
    texto: `1) IOF simulado = Cobrança. 2) Spread sobre ${refStr} = Margem no preço. 3) Reais virando dólares = Troca de moeda. 4) Taxa fixa = Cobrança. 5) Unidades adquiridas = Compra de cotas. 6) Saldo residual = Sobra na carteira. Experimente mudar a resposta acima ou simular outro aporte para praticar de novo!`,
  };
}

/**
 * Gera pistas progressivas em 3 níveis para o desafio "Resolva uma situação nova sozinho".
 * @param {object} desafio
 * @param {object} parametros
 * @param {number} nivel 1 | 2 | 3
 * @returns {{ nivel: number, titulo: string, texto: string }}
 */
export function gerarPistasSituacaoNova(desafio, parametros, nivel) {
  const { regras, exemplosDidaticos } = parametros;
  const simDesafio = simularAporte(desafio.aporteBrl, desafio.cenarioId, parametros);
  const simMenor = simularAporte(
    exemplosDidaticos.exemploMenorAporteBrl,
    "A",
    parametros
  );
  const iofPct = formatarPercentual(regras.iofSimuladoPercentual);
  const spreadPct = formatarPercentual(regras.spreadPercentual);

  if (nivel === 1) {
    return {
      nivel: 1,
      titulo: "Pista 1 — Dados importantes deste cenário",
      texto: `Você está no ${simDesafio.cenario.nome}. Primeiro tire ${iofPct} de ${formatarMoeda(
        simDesafio.aporteBrl,
        "BRL"
      )}. Depois divida o restante em reais pelo câmbio efetivo de ${formatarMoeda(
        simDesafio.cotacaoEfetivaBrl,
        "BRL"
      )} (que já inclui ${spreadPct} de spread). Por fim, tire ${formatarMoeda(
        regras.taxaEstruturaUsd,
        "USD"
      )} e divida por ${formatarMoeda(regras.precoInicialCotaUsd, "USD")}.`,
    };
  }

  if (nivel === 2) {
    return {
      nivel: 2,
      titulo: `Pista 2 — Exemplo menor resolvido (${formatarMoeda(
        simMenor.aporteBrl,
        "BRL"
      )} no Cenário A)`,
      texto: `${formatarMoeda(simMenor.aporteBrl, "BRL")} − ${formatarMoeda(
        simMenor.iofBrl,
        "BRL"
      )} = ${formatarMoeda(
        simMenor.disponivelCambioBrl,
        "BRL"
      )}. Dividido por ${formatarMoeda(
        simMenor.cotacaoEfetivaBrl,
        "BRL"
      )} = ${formatarMoeda(
        simMenor.valorConvertidoUsd,
        "USD"
      )}. Menos ${formatarMoeda(
        simMenor.taxaEstruturaUsd,
        "USD"
      )} = ${formatarMoeda(
        simMenor.disponivelCotasUsd,
        "USD"
      )}. Dividindo por ${formatarMoeda(
        regras.precoInicialCotaUsd,
        "USD"
      )}, dá ${simMenor.cotas} cotas inteiras e sobram ${formatarMoeda(
        simMenor.saldoRestanteUsd,
        "USD"
      )}.`,
    };
  }

  return {
    nivel: 3,
    titulo: "Pista 3 — Resolução passo a passo deste desafio",
    texto: `1) IOF (${iofPct}): ${formatarMoeda(
      simDesafio.iofBrl,
      "BRL"
    )} → restam ${formatarMoeda(
      simDesafio.disponivelCambioBrl,
      "BRL"
    )}. 2) Conversão a ${formatarMoeda(
      simDesafio.cotacaoEfetivaBrl,
      "BRL"
    )}: ${formatarMoeda(
      simDesafio.valorConvertidoUsd,
      "USD"
    )}. 3) Menos taxa de ${formatarMoeda(
      simDesafio.taxaEstruturaUsd,
      "USD"
    )}: ${formatarMoeda(
      simDesafio.disponivelCotasUsd,
      "USD"
    )}. 4) Resultado: ${simDesafio.cotas} cotas inteiras e sobra de ${formatarMoeda(
      simDesafio.saldoRestanteUsd,
      "USD"
    )}. Clique em "Novo desafio" abaixo para tentar outra situação sozinho!`,
  };
}
