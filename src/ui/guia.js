/**
 * Componente da personagem-guia Stitch: mascote SVG inline original (com 5 expressões)
 * ou imagem local de /assets/marca/, sempre acompanhada de balão em texto HTML real.
 */

import { EXPRESSOES_VALIDAS, MARCA_CONFIG } from "../conteudo/marca.js";
import { el } from "./dom.js";
import { renderizarTextoComGlossario } from "./tooltip.js";

const SVG_NS = "http://www.w3.org/2000/svg";

function normalizarExpressao(expressao) {
  return EXPRESSOES_VALIDAS.includes(expressao) ? expressao : "neutra";
}

function criarSvgEl(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, String(v));
  }
  return node;
}

/**
 * Cria o avatar da guia usando SVG inline provisório original do Grupo STITCH
 * (bússola-globo em tons oceano/turquesa/âmbar) ou arquivo local de /assets/marca/.
 * @param {string} [expressao]
 * @param {{ tamanho?: number, decorativa?: boolean }} [opcoes]
 * @returns {HTMLElement|SVGSVGElement}
 */
export function criarMascoteElemento(expressao = "neutra", opcoes = {}) {
  const exp = normalizarExpressao(expressao);
  const tamanho = opcoes.tamanho ?? 64;
  const decorativa = Boolean(opcoes.decorativa);
  const altTexto = decorativa
    ? ""
    : MARCA_CONFIG.expressoesDescricao[exp] || MARCA_CONFIG.expressoesDescricao.neutra;

  if (MARCA_CONFIG.modoMascote === "arquivo_local") {
    const src = MARCA_CONFIG.arquivosMascote[exp] || MARCA_CONFIG.arquivosMascote.neutra;
    const attrs = {
      src,
      width: String(tamanho),
      height: String(tamanho),
      className: `guia-avatar-img guia-exp-${exp}`,
      alt: altTexto,
    };
    if (decorativa) {
      attrs["aria-hidden"] = "true";
    }
    return el("img", attrs);
  }

  const svg = criarSvgEl("svg", {
    width: tamanho,
    height: tamanho,
    viewBox: "0 0 80 80",
    class: `guia-avatar-svg guia-exp-${exp}`,
    focusable: "false",
  });

  if (decorativa) {
    svg.setAttribute("aria-hidden", "true");
  } else {
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", altTexto);
  }

  // Fundo circular suave e ponteiro superior de bússola (identidade própria STITCH)
  svg.appendChild(
    criarSvgEl("circle", {
      cx: 40,
      cy: 42,
      r: 32,
      fill: "#0a4c7d",
      stroke: "#07385d",
      "stroke-width": 2.5,
    })
  );
  svg.appendChild(
    criarSvgEl("path", {
      d: "M40 5 L46 15 L34 15 Z",
      fill: "#f59e0b",
      stroke: "#07385d",
      "stroke-width": 1.8,
      "stroke-linejoin": "round",
    })
  );

  // Rosto interno claro e arco de meridiano sutil
  svg.appendChild(
    criarSvgEl("circle", {
      cx: 40,
      cy: 43,
      r: 23,
      fill: "#f8fafc",
      stroke: "#0f766e",
      "stroke-width": 2,
    })
  );
  svg.appendChild(
    criarSvgEl("ellipse", {
      cx: 40,
      cy: 43,
      rx: 13,
      ry: 22,
      fill: "none",
      stroke: "#cbd5e1",
      "stroke-width": 1.2,
    })
  );

  // Bochechas amigáveis
  svg.appendChild(criarSvgEl("circle", { cx: 26, cy: 48, r: 3.2, fill: "#fecaca", opacity: 0.75 }));
  svg.appendChild(criarSvgEl("circle", { cx: 54, cy: 48, r: 3.2, fill: "#fecaca", opacity: 0.75 }));

  // Olhos e sobrancelhas por expressão
  if (exp === "feliz" || exp === "comemorando") {
    svg.appendChild(
      criarSvgEl("path", {
        d: "M27 40 Q31 34 35 40",
        fill: "none",
        stroke: "#0f172a",
        "stroke-width": 2.6,
        "stroke-linecap": "round",
      })
    );
    svg.appendChild(
      criarSvgEl("path", {
        d: "M45 40 Q49 34 53 40",
        fill: "none",
        stroke: "#0f172a",
        "stroke-width": 2.6,
        "stroke-linecap": "round",
      })
    );
  } else {
    svg.appendChild(criarSvgEl("circle", { cx: 31, cy: 39, r: 3, fill: "#0f172a" }));
    svg.appendChild(criarSvgEl("circle", { cx: 49, cy: 39, r: 3, fill: "#0f172a" }));
    svg.appendChild(criarSvgEl("circle", { cx: 32, cy: 38, r: 1, fill: "#ffffff" }));
    svg.appendChild(criarSvgEl("circle", { cx: 50, cy: 38, r: 1, fill: "#ffffff" }));
  }

  if (exp === "pensativa") {
    svg.appendChild(
      criarSvgEl("path", {
        d: "M26 32 L35 33",
        fill: "none",
        stroke: "#0f172a",
        "stroke-width": 2,
        "stroke-linecap": "round",
      })
    );
    svg.appendChild(
      criarSvgEl("path", {
        d: "M45 31 Q50 28 54 32",
        fill: "none",
        stroke: "#0f172a",
        "stroke-width": 2,
        "stroke-linecap": "round",
      })
    );
    svg.appendChild(criarSvgEl("circle", { cx: 67, cy: 19, r: 2.2, fill: "#f59e0b" }));
    svg.appendChild(criarSvgEl("circle", { cx: 72, cy: 13, r: 3.1, fill: "#f59e0b" }));
  }

  if (exp === "incentivando") {
    svg.appendChild(
      criarSvgEl("path", {
        d: "M26 32 Q31 29 36 32",
        fill: "none",
        stroke: "#0f172a",
        "stroke-width": 2,
        "stroke-linecap": "round",
      })
    );
    svg.appendChild(
      criarSvgEl("path", {
        d: "M44 32 Q49 29 54 32",
        fill: "none",
        stroke: "#0f172a",
        "stroke-width": 2,
        "stroke-linecap": "round",
      })
    );
  }

  // Boca por expressão
  if (exp === "comemorando") {
    svg.appendChild(
      criarSvgEl("path", {
        d: "M31 48 Q40 58 49 48 Z",
        fill: "#0f766e",
        stroke: "#0f172a",
        "stroke-width": 2,
        "stroke-linejoin": "round",
      })
    );
    // Faíscas comemorativas
    svg.appendChild(
      criarSvgEl("path", {
        d: "M12 18 L14 23 L19 25 L14 27 L12 32 L10 27 L5 25 L10 23 Z",
        fill: "#f59e0b",
      })
    );
    svg.appendChild(
      criarSvgEl("path", {
        d: "M68 18 L70 22 L74 24 L70 26 L68 30 L66 26 L62 24 L66 22 Z",
        fill: "#047857",
      })
    );
  } else if (exp === "feliz") {
    svg.appendChild(
      criarSvgEl("path", {
        d: "M32 48 Q40 55 48 48",
        fill: "none",
        stroke: "#0f172a",
        "stroke-width": 2.4,
        "stroke-linecap": "round",
      })
    );
  } else if (exp === "pensativa") {
    svg.appendChild(
      criarSvgEl("path", {
        d: "M35 50 Q41 48 46 50",
        fill: "none",
        stroke: "#0f172a",
        "stroke-width": 2.2,
        "stroke-linecap": "round",
      })
    );
  } else if (exp === "incentivando") {
    svg.appendChild(
      criarSvgEl("path", {
        d: "M33 49 Q40 54 47 48",
        fill: "none",
        stroke: "#0f172a",
        "stroke-width": 2.3,
        "stroke-linecap": "round",
      })
    );
  } else {
    svg.appendChild(
      criarSvgEl("path", {
        d: "M34 49 Q40 53 46 49",
        fill: "none",
        stroke: "#0f172a",
        "stroke-width": 2.2,
        "stroke-linecap": "round",
      })
    );
  }

  return svg;
}

/**
 * Renderiza um balão da personagem-guia com no máximo 2 frases curtas em texto HTML real.
 * Retorna null quando o usuário ocultou a guia nas preferências.
 * @param {{
 *   expressao?: string,
 *   titulo?: string,
 *   falas?: string[],
 *   ocultarGuia?: boolean,
 *   compacto?: boolean,
 *   decorativa?: boolean,
 *   termosExplicados?: Set<string>|null,
 *   tom?: string
 * }} opcoes
 * @returns {HTMLElement|null}
 */
export function renderBalaoGuia({
  expressao = "neutra",
  titulo = "",
  falas = [],
  ocultarGuia = false,
  compacto = false,
  decorativa = false,
  termosExplicados = null,
  tom = "padrao",
} = {}) {
  if (ocultarGuia) return null;

  const frases = (Array.isArray(falas) ? falas : [falas])
    .filter((f) => typeof f === "string" && f.trim().length > 0)
    .slice(0, 2);

  if (!frases.length) return null;

  const cabecalho = titulo || MARCA_CONFIG.nomeGuia;
  const setGlossario = termosExplicados instanceof Set ? termosExplicados : new Set();

  return el(
    "aside",
    {
      className: `guia-balao guia-tom-${tom}${compacto ? " guia-compacto" : ""}`,
      "aria-label": `Orientação da guia ${MARCA_CONFIG.nomeGuia}`,
    },
    el(
      "div",
      { className: "guia-avatar-wrap" },
      criarMascoteElemento(expressao, { tamanho: compacto ? 52 : 64, decorativa })
    ),
    el(
      "div",
      { className: "guia-fala" },
      el("span", { className: "guia-nome" }, cabecalho),
      frases.map((frase) =>
        el(
          "p",
          { className: "guia-frase" },
          ...renderizarTextoComGlossario(frase, setGlossario)
        )
      )
    )
  );
}
