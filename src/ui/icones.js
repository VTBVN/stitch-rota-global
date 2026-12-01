/**
 * Biblioteca de ícones SVG inline acessíveis (sem dependências externas).
 */

const SVG_NS = "http://www.w3.org/2000/svg";

const ICONES_PATH = {
  // 5 tipos de movimento financeiro
  cobranca: [
    "M6 3h12v18l-2.5-1.6L13 21l-2.5-1.6L8 21l-2-1.3V3z",
    "M9 8h6M9 12h6M9 16h4",
  ],
  margem: ["M4 17l5-5 4 3 7-8", "M16 7h4v4"],
  troca: ["M4 8h14l-3.5-3.5", "M20 16H6l3.5 3.5"],
  compra: [
    "M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z",
    "M12 12l8-4.5M12 12v9M12 12L4 7.5",
  ],
  sobra: [
    "M4 7a2 2 0 012-2h12a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V7z",
    "M15 12h5",
  ],

  // 6 temas das abas
  iof: ["M6 3h12v18l-3-1.8-3 1.8-3-1.8L6 21V3z", "M9 9h6M9 13h4"],
  cotacao: ["M3 17l5-5 4 4 8-9", "M16 7h4v4"],
  spread: ["M5 12h14", "M8 7l-3 5 3 5", "M16 7l3 5-3 5"],
  taxa: ["M4 10h16v9H4z", "M8 10V7a4 4 0 018 0v3"],
  cotas: ["M4 4h7v7H4z", "M13 4h7v7h-7z", "M4 13h7v7H4z", "M13 13h7v7h-7z"],
  arredondamento: ["M5 17h6v-4h5v-4h3", "M7 7h10"],

  // Status e UI
  recebido: ["M20 6L9 17l-5-5"],
  pendente: ["M12 6v6l4 2", "M12 3a9 9 0 100 18 9 9 0 000-18z"],
  revisao: ["M12 9v4", "M12 17h.01", "M10.3 3.9L2.5 17.3A2 2 0 004.2 20h15.6a2 2 0 001.7-2.7L13.7 3.9a2 2 0 00-3.4 0z"],
  info: ["M12 11v5", "M12 8h.01", "M12 3a9 9 0 100 18 9 9 0 000-18z"],
  sucesso: ["M20 6L9 17l-5-5"],
  alerta: ["M12 9v4", "M12 17h.01", "M10.3 3.9L2.5 17.3A2 2 0 004.2 20h15.6a2 2 0 001.7-2.7L13.7 3.9a2 2 0 00-3.4 0z"],
  copiar: ["M9 9h10v11H9z", "M5 15H4a1 1 0 01-1-1V4a1 1 0 011-1h10a1 1 0 011 1v1"],
  imprimir: ["M6 9V4h12v5", "M6 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h16a1 1 0 011 1v4a1 1 0 01-1 1h-2", "M6 14h12v6H6z"],
  avancar: ["M5 12h14", "M13 6l6 6-6 6"],
  voltar: ["M19 12H5", "M11 6l-6 6 6 6"],
  pista: ["M9 18h6", "M10 21h4", "M12 3a6 6 0 00-3.8 10.6c.7.6 1.2 1.4 1.3 2.4h5c.1-1 .6-1.8 1.3-2.4A6 6 0 0012 3z"],
  escudo: ["M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z", "M9.5 12l2 2 3.5-3.5"],
  documento: ["M7 3h7l5 5v13H7z", "M14 3v5h5", "M10 13h6M10 17h4"],
  ajuda: ["M9.5 9a2.5 2.5 0 015 0c0 1.8-2.5 2-2.5 3.5", "M12 17h.01", "M12 3a9 9 0 100 18 9 9 0 000-18z"],
  seta_cima: ["M12 19V5", "M6 11l6-6 6 6"],
  seta_baixo: ["M12 5v14", "M6 13l6 6 6-6"],

  // Trilha visual, gamificação e preferências
  cadeado: ["M7 11V7a5 5 0 0110 0v4", "M5 11h14v9H5z"],
  estrela: [
    "M12 3l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.8 6.2 20.9l1.1-6.5-4.7-4.6 6.5-.9L12 3z",
  ],
  trofeu: [
    "M8 4h8v5a4 4 0 01-8 0V4z",
    "M8 6H5a2 2 0 00-2 2v1a3 3 0 003 3h2",
    "M16 6h3a2 2 0 012 2v1a3 3 0 01-3 3h-2",
    "M12 13v4M8 21h8M10 17h4",
  ],
  fogo: [
    "M12 3c2 2.5 5 4.8 5 9a5 5 0 11-10 0c0-2.5 1.3-4.6 2.8-6 .2 1.8 1.2 2.6 2.2 2.6-.4-2-.4-3.8 0-5.6z",
  ],
  som_on: [
    "M11 5L6 9H3v6h3l5 4V5z",
    "M15.5 8.5a5 5 0 010 7",
    "M18.5 6a8.5 8.5 0 010 12",
  ],
  som_off: ["M11 5L6 9H3v6h3l5 4V5z", "M22 9l-6 6", "M16 9l6 6"],
  lua: ["M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"],
  sol: [
    "M12 7a5 5 0 100 10 5 5 0 000-10z",
    "M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  ],
  guia_on: ["M12 3a9 9 0 100 18 9 9 0 000-18z", "M9 10h.01M15 10h.01", "M9.5 14.5a3.5 3.5 0 005 0"],
  guia_off: ["M3 3l18 18", "M9.5 4.3A9 9 0 0120.7 14.5", "M5.3 7.5A9 9 0 0016.5 18.7"],
  lixeira: ["M4 7h16", "M9 7V4h6v3", "M6 7l1 13h10l1-13"],
  play: ["M8 5l11 7-11 7V5z"],
  pular: ["M5 5l8 7-8 7V5z", "M14 5l6 7-6 7V5z"],
};

/**
 * Cria um elemento SVG inline acessível.
 * @param {string} nome
 * @param {{ tamanho?: number, className?: string }} [opcoes]
 * @returns {SVGSVGElement}
 */
export function criarIcone(nome, opcoes = {}) {
  const tamanho = opcoes.tamanho ?? 18;
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("width", String(tamanho));
  svg.setAttribute("height", String(tamanho));
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.setAttribute(
    "class",
    `icone-svg${opcoes.className ? ` ${opcoes.className}` : ""}`
  );

  const caminhos = ICONES_PATH[nome] || ICONES_PATH.info;
  for (const d of caminhos) {
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", d);
    svg.appendChild(path);
  }
  return svg;
}
