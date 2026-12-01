/**
 * Configuração centralizada de marca e personagem-guia do Rota Global.
 * Para adotar um nome ou arquivos oficiais no futuro, altere apenas este arquivo
 * e adicione os SVGs/imagens correspondentes em ./assets/marca/.
 */

export const EXPRESSOES_VALIDAS = [
  "neutra",
  "feliz",
  "comemorando",
  "pensativa",
  "incentivando",
];

export const MARCA_CONFIG = {
  nomeGuia: "Stitch",
  organizadora: "Glina",
  evento: "Hacklab Glina 2026 · Desafio D-2",
  grupo: "Grupo STITCH",
  /**
   * "svg_inline" usa a mascote provisória desenhada em SVG no próprio app.
   * Troque para "arquivo_local" quando colocar as 5 expressões em ./assets/marca/.
   */
  modoMascote: "svg_inline",
  arquivosMascote: {
    neutra: "./assets/marca/neutra.svg",
    feliz: "./assets/marca/feliz.svg",
    comemorando: "./assets/marca/comemorando.svg",
    pensativa: "./assets/marca/pensativa.svg",
    incentivando: "./assets/marca/incentivando.svg",
  },
  expressoesDescricao: {
    neutra: "Stitch, guia de navegação do Rota Global, com expressão atenta.",
    feliz: "Stitch, guia do Rota Global, sorrindo após um acerto.",
    comemorando: "Stitch, guia do Rota Global, comemorando a conclusão da etapa.",
    pensativa: "Stitch, guia do Rota Global, pensando com você sobre uma pista.",
    incentivando: "Stitch, guia do Rota Global, acolhendo e incentivando você a tentar de novo.",
  },
};

export function obterNomeGuia() {
  return MARCA_CONFIG.nomeGuia;
}

export function obterFalaGuiaInicialComecar() {
  const nome = obterNomeGuia();
  return [
    `Oi! Eu sou a ${nome}. Investir fora do país envolve fazer uma remessa, passar pelo câmbio até uma conta em dólar e lidar com custos no caminho.`,
    "Escolha um valor em reais abaixo e vamos acompanhar cada etapa sem pressa e sem jargão difícil.",
  ];
}
