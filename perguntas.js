import { formatarMoeda as money } from "./dinheiro.js";
export function answerQuestion(question, s) {
  const q = String(question)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  if (!s?.concluida)
    return {
      text: "Primeiro faça uma simulação válida. Assim consigo explicar usando seus números.",
      source: "Regras do simulador",
      lesson: null,
    };
  const c = s.cents;
  if (
    /previ|amanha|comprar agora|melhor investimento|vai subir|vai cair|recomenda|garant/.test(
      q,
    )
  )
    return {
      text: "Não tenho uma previsão do dólar nem indico investimentos. Posso mostrar cenários hipotéticos e explicar como cada mudança afetaria sua simulação.",
      source: "Limites do demonstrador",
      lesson: null,
    };
  if (/iof|imposto/.test(q))
    return {
      text: `Nesta simulação, o imposto fictício é 1% de ${money(c.aporteCents)}: ${money(c.iofCents)}. Sai antes do câmbio e deixa ${money(c.disponivelCambioCents)}. O percentual é didático, não uma alíquota oficial.`,
      source: "Tabela de parâmetros · imposto e ordem das cobranças",
      lesson: "iof",
    };
  if (/spread|margem/.test(q))
    return {
      text: `A referência de ${money(c.cotacaoReferenciaCents)} recebe a margem de 2% e vira ${money(c.cotacaoEfetivaCents)} por dólar. Sem a margem, o saldo compraria ${money(c.valorSemSpreadUsdCents, "USD")}; com ela, compra ${money(c.valorConvertidoUsdCents, "USD")}. Não cobramos essa margem de novo.`,
      source: "Memória de cálculo · formação do câmbio",
      lesson: "spread",
    };
  if (/sobr|rest|arredond/.test(q))
    return {
      text: `Depois da taxa, há ${money(c.disponivelCotasUsdCents, "USD")}. ${s.cotas} cotas usam ${money(c.valorInvestidoCotasUsdCents, "USD")}, e ${money(c.saldoRestanteUsdCents, "USD")} continuam disponíveis. O saldo livre também é seu patrimônio.`,
      source: "Memória de cálculo · cotas e saldo residual",
      lesson: "cotas",
    };
  if (/taxa|servico|fix/.test(q))
    return {
      text: `O serviço fictício de processamento e registro custa ${money(c.taxaEstruturaUsdCents, "USD")} por operação. É descontado dos ${money(c.valorConvertidoUsdCents, "USD")} após a troca. Sobram ${money(c.disponivelCotasUsdCents, "USD")} para cotas.`,
      source: "Tabela de parâmetros · taxa da estrutura",
      lesson: "taxa",
    };
  if (/document|cadastro|kyc/.test(q))
    return {
      text: "O checklist documental fictício é separado das contas. Uma pendência pode impedir a conclusão formal do cadastro, mas não cria uma taxa nem muda o resultado matemático da simulação. Você não precisa enviar documentos reais.",
      source: "Checklist de documentos fictícios",
      lesson: null,
    };
  if (
    /cai|sub|rende|valor|ganh|perd|reais/.test(q) &&
    /dolar|cota|carteira|reais/.test(q)
  )
    return {
      text: "O valor da carteira em reais depende do preço da cota em dólar e do câmbio. Se a cota sobe 10% e o dólar cai 10%, a parte em cotas varia por 1,10 × 0,90 = 0,99: queda de 1%. O saldo livre participa apenas da mudança do câmbio. Explore isso na carteira.",
      source: "Cenários hipotéticos · cota × câmbio",
      lesson: null,
    };
  if (/cota|menos|dinheiro|receb|204/.test(q))
    return {
      text: `Seu aporte de ${money(c.aporteCents)} passou pelo imposto, câmbio com margem e taxa de serviço. Os ${money(c.disponivelCotasUsdCents, "USD")} restantes compram ${s.cotas} cotas de ${money(c.precoCotaUsdCents, "USD")}. O recibo mostra cada transformação.`,
      source: "Recibo da simulação atual",
      lesson: "cotas",
    };
  if (/cambio|cotacao|dolar|converter/.test(q))
    return {
      text: `Para trocar os ${money(c.disponivelCambioCents)} disponíveis, dividimos pelo preço efetivo de ${money(c.cotacaoEfetivaCents)} por dólar. O resultado é ${money(c.valorConvertidoUsdCents, "USD")}. Um número menor em outra moeda não é, por si só, dinheiro perdido.`,
      source: "Memória de cálculo · conversão",
      lesson: "conversao",
    };
  return {
    text: "Não encontrei uma resposta segura na base deste demonstrador. Tente uma pergunta sobre imposto, spread, taxa, cotas, sobra ou os cenários. Para regras de um produto real, consulte a instituição responsável.",
    source: "Fora da base disponível · resposta não inferida",
    lesson: null,
  };
}
