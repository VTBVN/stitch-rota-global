/**
 * Utilitários puros de aritmética exata em centavos inteiros (BigInt),
 * análise de entrada monetária (vírgula e ponto) e formatação pt-BR.
 * Sem dependências externas nem APIs exclusivas de Node.js.
 */

/**
 * Divide dois BigInts arredondando pela regra half-up (metade para cima).
 * @param {bigint} numerador
 * @param {bigint} denominador
 * @returns {bigint}
 */
export function divRoundHalfUp(numerador, denominador) {
  if (denominador === 0n) {
    throw new Error("Divisão por zero em cálculo monetário.");
  }
  const negativo = (numerador < 0n) !== (denominador < 0n);
  const absNum = numerador < 0n ? -numerador : numerador;
  const absDen = denominador < 0n ? -denominador : denominador;
  const quociente = absNum / absDen;
  const resto = absNum % absDen;
  const arredondado = resto * 2n >= absDen ? quociente + 1n : quociente;
  return negativo ? -arredondado : arredondado;
}

/**
 * Converte um número ou string decimal simples para centavos inteiros BigInt.
 * @param {number|string|bigint} valor
 * @returns {bigint}
 */
export function toCents(valor) {
  if (typeof valor === "bigint") {
    return valor;
  }
  if (typeof valor === "number") {
    if (!Number.isFinite(valor)) {
      throw new Error("Valor numérico inválido para conversão em centavos.");
    }
    const parsed = parseValorMonetario(valor);
    if (!parsed.ok) {
      throw new Error("Falha ao converter número em centavos.");
    }
    return parsed.cents;
  }
  const parsed = parseValorMonetario(valor);
  if (!parsed.ok) {
    throw new Error(`Valor inválido para conversão em centavos: ${String(valor)}`);
  }
  return parsed.cents;
}

/**
 * Converte um percentual decimal (ex.: 0.01 -> 100n bps) para pontos-base (1/10000).
 * @param {number} fator
 * @returns {bigint}
 */
export function fatorParaBps(fator) {
  if (!Number.isFinite(fator)) {
    throw new Error("Percentual inválido.");
  }
  return BigInt(Math.round(fator * 10000));
}

/**
 * Converte centavos em número exato na escala de centavos, ou texto decimal sem perda.
 * @param {bigint} cents
 * @returns {number|string}
 */
export function fromCents(cents) {
  const negativo = cents < 0n;
  const abs = negativo ? -cents : cents;
  const decimal = `${negativo ? "-" : ""}${abs / 100n}.${(abs % 100n).toString().padStart(2, "0")}`;
  // Os campos públicos continuam numéricos somente quando preservam os centavos.
  const numero = Number(decimal);
  if (abs <= BigInt(Number.MAX_SAFE_INTEGER) && Number.isFinite(numero) &&
      parseValorMonetario(numero).cents === cents) return numero;
  return decimal;
}

/**
 * Analisa entradas monetárias em formato brasileiro (vírgula) ou ponto decimal.
 * Aceita prefixo "R$"/"US$", espaços ao redor, números grandes e rejeita textos inválidos.
 * @param {number|string|null|undefined} entrada
 * @returns {{ ok: boolean, cents?: bigint, numero?: number|string, motivo?: string }}
 */
export function parseValorMonetario(entrada) {
  if (
    entrada === null ||
    entrada === undefined ||
    typeof entrada === "boolean" ||
    Array.isArray(entrada) ||
    typeof entrada === "object"
  ) {
    return { ok: false, motivo: "Informe um valor numérico em reais." };
  }

  if (typeof entrada === "number") {
    if (!Number.isFinite(entrada)) {
      return { ok: false, motivo: "Informe um número válido em reais." };
    }
    const negativo = entrada < 0;
    // Expande notação científica sem arredondamento intermediário.
    const [mantissa, expoente = "0"] = Math.abs(entrada).toString().split("e");
    const [inteira, decimal = ""] = mantissa.split(".");
    const digitos = inteira + decimal;
    const posicao = inteira.length + Number(expoente);
    const expandido = posicao <= 0 ? "0," + "0".repeat(-posicao) + digitos
      : posicao >= digitos.length ? digitos + "0".repeat(posicao - digitos.length)
      : digitos.slice(0, posicao) + "," + digitos.slice(posicao);
    const absStr = expandido;
    const parsed = parseStringNumerica(absStr, negativo);
    return parsed;
  }

  if (typeof entrada !== "string") {
    return { ok: false, motivo: "Formato de valor não reconhecido." };
  }

  let texto = entrada.trim();
  if (!texto) {
    return { ok: false, motivo: "Digite um valor em reais para simular." };
  }

  let negativo = false;
  if (texto.startsWith("-")) {
    negativo = true;
    texto = texto.slice(1).trim();
  } else if (texto.startsWith("+")) {
    texto = texto.slice(1).trim();
  }

  // Remove prefixo de moeda opcional
  texto = texto.replace(/^(R\$|US\$)\s*/i, "").trim();

  if (texto.startsWith("-")) {
    negativo = true;
    texto = texto.slice(1).trim();
  }

  if (!texto || !/^[\d.,]+$/.test(texto)) {
    return {
      ok: false,
      motivo: "Use apenas números e vírgula ou ponto decimal (ex.: 10200,00).",
    };
  }

  return parseStringNumerica(texto, negativo);
}

function parseStringNumerica(texto, negativo) {
  let parteInteira = "";
  let parteDecimal = "";

  if (/^\d+$/.test(texto)) {
    parteInteira = texto;
  } else if (/^\d{1,3}(\.\d{3})*,\d+$/.test(texto) || /^\d+,\d+$/.test(texto)) {
    // Formato brasileiro com vírgula decimal e separador de milhar "." opcional
    const [inteira, decimal] = texto.split(",");
    parteInteira = inteira.replace(/\./g, "");
    parteDecimal = decimal;
  } else if (/^\d{1,3}(\.\d{3})+$/.test(texto)) {
    // Somente separadores de milhar com ponto (ex.: 1.020 ou 1.000.000)
    parteInteira = texto.replace(/\./g, "");
  } else if (/^\d+\.\d+$/.test(texto)) {
    // Formato com ponto decimal (ex.: 10200.50 ou 103.01 ou 1000000000.00)
    const [inteira, decimal] = texto.split(".");
    parteInteira = inteira;
    parteDecimal = decimal;
  } else if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(texto)) {
    // Formato internacional com vírgula de milhar e ponto decimal (ex.: 10,200.50)
    const [inteira, decimal = ""] = texto.split(".");
    parteInteira = inteira.replace(/,/g, "");
    parteDecimal = decimal;
  } else {
    return {
      ok: false,
      motivo: "Formato de número inválido. Exemplo aceito: 10.200,00 ou 10200.00.",
    };
  }

  // Converte para centavos com arredondamento half-up caso haja mais de 2 casas decimais
  const decPad = parteDecimal.padEnd(2, "0");
  const duasCasas = decPad.slice(0, 2);
  const restoCasas = decPad.slice(2);
  let cents = BigInt(parteInteira) * 100n + BigInt(duasCasas);

  if (restoCasas.length > 0) {
    const primeiroDigitoExtra = Number(restoCasas[0]);
    if (primeiroDigitoExtra >= 5) {
      cents += 1n;
    }
  }

  const finalCents = negativo ? -cents : cents;
  return {
    ok: true,
    cents: finalCents,
    // Avaliação sob demanda evita converter para Number durante o cálculo.
    get numero() { return fromCents(finalCents); },
  };
}

/**
 * Formata um valor em centavos BigInt ou número para moeda brasileira (R$ / US$).
 * @param {bigint|number} valorOuCents
 * @param {"BRL"|"USD"} [moeda="BRL"]
 * @returns {string}
 */
export function formatarMoeda(valorOuCents, moeda = "BRL") {
  const cents =
    typeof valorOuCents === "bigint" ? valorOuCents : toCents(valorOuCents);
  const negativo = cents < 0n;
  const abs = negativo ? -cents : cents;
  const inteira = abs / 100n;
  const dec = (abs % 100n).toString().padStart(2, "0");
  const inteiraFormatada = inteira
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const prefixo = moeda === "USD" ? "US$ " : "R$ ";
  return `${negativo ? "-" : ""}${prefixo}${inteiraFormatada},${dec}`;
}

/**
 * Formata um percentual decimal (ex.: 0.01 -> "1%", 0.025 -> "2,5%").
 * @param {number} fator
 * @returns {string}
 */
export function formatarPercentual(fator) {
  const pct = fator * 100;
  return `${Number.isInteger(pct) ? String(pct) : pct.toFixed(2).replace(".", ",")}%`;
}

/** Contagem exata: número seguro ou texto inteiro para apresentação. */
export function fromInteger(valor) {
  return valor <= BigInt(Number.MAX_SAFE_INTEGER) && valor >= BigInt(Number.MIN_SAFE_INTEGER)
    ? Number(valor) : valor.toString();
}
