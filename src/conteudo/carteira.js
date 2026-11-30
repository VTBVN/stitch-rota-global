/**
 * Conteúdo educativo da carteira simulada de 197 cotas e dos 4 acontecimentos.
 */

import { formatarMoeda, toCents, divRoundHalfUp, fromCents } from "../calculo/dinheiro.js";
import { simularAporte, simularEventosCarteira } from "../calculo/simulador.js";

/**
 * Calcula a carteira de referência a partir dos parâmetros do JSON (sem valores fixos no código).
 * @param {object} parametros
 * @returns {{ simulacaoBase: object, eventos: Array<object> }}
 */
export function prepararCarteiraReferencia(parametros) {
  const ref = parametros.carteiraReferencia;
  const simulacaoBase = simularAporte(ref.aporteBrl, ref.cenarioId, parametros);
  const eventos = simularEventosCarteira(simulacaoBase, parametros);
  return { simulacaoBase, eventos };
}

/**
 * Retorna a explicação didática para a pergunta central da carteira:
 * "Por que posso ganhar em dólar e ver uma queda em reais?"
 * @param {Array<object>} eventos
 * @returns {object}
 */
export function explicarDolarVsReais(eventos) {
  const inicial = eventos[0];
  const combinado = eventos[3];

  const variacao = (atual, base) => {
    const b = toCents(base);
    const pct = divRoundHalfUp((toCents(atual) - b) * 10000n, b);
    return `${pct > 0n ? "+" : ""}${fromCents(pct).toString().replace(".", ",")}%`;
  };
  return {
    titulo: "Por que posso ganhar em dólar e ver uma queda em reais?",
    resumo:
      "Quando você acompanha o equivalente em reais de um investimento em dólar, dois preços diferentes se mexem ao mesmo tempo: o preço da cota em dólar e o preço do dólar em reais.",
    pontos: [
      "1º movimento (no investimento): suas cotas podem subir de valor em dólar se os ativos da carteira valorizarem.",
      "2º movimento (na moeda): o dólar pode cair em relação ao real, fazendo cada dólar valer menos reais na conversão indicativa.",
      inicial && combinado
        ? `Exemplo no 4º acontecimento: suas ${combinado.quantidade} cotas subiram de ${formatarMoeda(
            inicial.precoCotaUsd,
            "USD"
          )} para ${formatarMoeda(
            combinado.precoCotaUsd,
            "USD"
          )} (${variacao(combinado.precoCotaUsd, inicial.precoCotaUsd)} em dólar, total ${formatarMoeda(
            combinado.valorCotasUsd,
            "USD"
          )}), mas o dólar de referência caiu de ${formatarMoeda(
            inicial.cambioReferenciaBrl,
            "BRL"
          )} para ${formatarMoeda(
            combinado.cambioReferenciaBrl,
            "BRL"
          )} (${variacao(combinado.cambioReferenciaBrl, inicial.cambioReferenciaBrl)}). Multiplicando o valor em dólar pelo câmbio de referência, o equivalente em reais ficou em ${formatarMoeda(
            combinado.valorCotasBrl,
            "BRL"
          )} — variação de ${variacao(combinado.valorCotasBrl, inicial.valorCotasBrl)} em relação aos ${formatarMoeda(
            inicial.valorCotasBrl,
            "BRL"
          )} iniciais.`
        : "Quando um sobe e o outro cai na mesma proporção, o efeito líquido pode resultar em leve queda em reais.",
    ],
  };
}
