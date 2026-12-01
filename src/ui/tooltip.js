/**
 * Tooltip / glossário acessível por toque, clique e teclado (Escape fecha).
 */

import { el } from "./dom.js";
import { criarIcone } from "./icones.js";

export const GLOSSARIO_TERMOS = [
  {
    chave: "remessa",
    regex: /\b(remessas|remessa)\b/i,
    definicao:
      "Envio de dinheiro de um país para outro, como transferir reais do Brasil para uma conta no exterior.",
  },
  {
    chave: "cambio",
    regex: /\b(câmbio)\b/i,
    definicao:
      "Troca de uma moeda por outra — nesta simulação, transformar reais (BRL) em dólares (USD).",
  },
  {
    chave: "conta_dolar",
    regex: /\b(conta em dólar)\b/i,
    definicao:
      "Conta mantida em dólares americanos (USD) onde ficam os valores convertidos e eventuais sobras.",
  },
  {
    chave: "IOF",
    regex: /\b(IOF)\b/,
    definicao:
      "Imposto sobre Operações Financeiras cobrado pelo governo sobre operações como compra de moeda estrangeira. Aqui usamos 1% fictício para fins didáticos.",
  },
  {
    chave: "spread",
    regex: /\b(Spread cambial|spread cambial|spread)\b/,
    definicao:
      "Margem somada à cotação de referência do dólar para formar o preço oferecido na troca. Já fica embutida no câmbio efetivo.",
  },
  {
    chave: "cotacao",
    regex: /\b(cotação de referência|cotação efetiva|Cotação)\b/,
    definicao:
      "Preço de troca entre duas moedas: quantos reais são necessários para comprar 1 dólar.",
  },
  {
    chave: "taxa_estrutura",
    regex: /\b(taxa da estrutura|Taxa da estrutura)\b/,
    definicao:
      "Tarifa fixa em dólar cobrada após a conversão pelo serviço simulado de processamento e registro da compra.",
  },
  {
    chave: "cota",
    regex: /\b(cotas inteiras|cota|cotas)\b/i,
    definicao:
      "Pequenas partes iguais de um investimento. Sua quantidade mostra quantas unidades você possui.",
  },
  {
    chave: "arredondamento",
    regex: /\b(arredondamento|arredondar para baixo)\b/i,
    definicao:
      "Regra usada quando não se compram frações: ficamos com o maior número inteiro de cotas que cabe no saldo e guardamos a sobra.",
  },
];

let contadorTooltip = 0;

/**
 * Cria um termo interativo com explicação inline acessível por toque e teclado.
 * @param {string} termoVisivel
 * @param {string} definicao
 * @returns {HTMLSpanElement}
 */
export function criarTermoExplicado(termoVisivel, definicao) {
  contadorTooltip += 1;
  const popId = `termo-pop-${contadorTooltip}`;

  const popover = el(
    "span",
    { id: popId, className: "termo-pop", role: "note", hidden: true },
    el("strong", {}, `${termoVisivel}: `),
    definicao
  );

  const btn = el(
    "button",
    {
      type: "button",
      className: "termo-btn",
      "aria-expanded": "false",
      "aria-controls": popId,
      onClick: () => {
        const abrir = popover.hidden;
        popover.hidden = !abrir;
        btn.setAttribute("aria-expanded", abrir ? "true" : "false");
      },
      onKeydown: (e) => {
        if (e.key === "Escape" && !popover.hidden) {
          e.preventDefault();
          popover.hidden = true;
          btn.setAttribute("aria-expanded", "false");
          btn.focus();
        }
      },
    },
    termoVisivel,
    criarIcone("ajuda", { tamanho: 15 })
  );

  return el("span", { className: "termo-wrap" }, btn, popover);
}

/**
 * Renderiza um texto destacando a primeira aparição de termos técnicos do glossário
 * com tooltips acessíveis.
 * @param {string} texto
 * @param {Set<string>} termosJaExplicados
 * @returns {Array<Node|string>}
 */
export function renderizarTextoComGlossario(texto, termosJaExplicados) {
  let partes = [texto];

  for (const item of GLOSSARIO_TERMOS) {
    if (termosJaExplicados.has(item.chave)) {
      continue;
    }

    const novasPartes = [];
    let casou = false;

    for (const parte of partes) {
      if (typeof parte !== "string" || casou) {
        novasPartes.push(parte);
        continue;
      }
      const match = item.regex.exec(parte);
      if (!match) {
        novasPartes.push(parte);
        continue;
      }

      casou = true;
      termosJaExplicados.add(item.chave);
      const antes = parte.slice(0, match.index);
      const termoEncontrado = match[0];
      const depois = parte.slice(match.index + termoEncontrado.length);

      if (antes) novasPartes.push(antes);
      novasPartes.push(criarTermoExplicado(termoEncontrado, item.definicao));
      if (depois) novasPartes.push(depois);
    }

    partes = novasPartes;
  }

  return partes;
}
