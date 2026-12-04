import { formatarMoeda as money } from "./dinheiro.js";
export const RECEIPT_ORDER = ['imposto','preco','troca','servico','cotas','sobra'];
export function receiptProgress(value) {
  const source = Array.isArray(value?.order) ? value.order : [];
  const order = [];
  for (let i = 0; i < source.length && i < RECEIPT_ORDER.length; i++) {
    if (source[i] !== RECEIPT_ORDER[i]) break;
    order.push(source[i]);
  }
  return { order, assisted: value?.assisted === true, complete: order.length === RECEIPT_ORDER.length };
}
export function addReceiptStep(previous, id) {
  const p = receiptProgress(previous);
  if (p.complete) return { ...p, accepted: false };
  if (RECEIPT_ORDER[p.order.length] !== id) return { ...p, assisted: true, accepted: false };
  return { ...receiptProgress({ order: [...p.order, id], assisted: p.assisted }), accepted: true };
}
export function receiptRows(s, parameters) {
  const c = s.cents;
  const pct = n => Number(n * 100).toLocaleString('pt-BR') + '%';
  return [
    { id:'inicio', title:'Você escolheu este valor', value:money(c.aporteCents), label:'Valor inicial', text:'É o dinheiro em reais que você quer usar nesta viagem. Todos os valores aqui são de uma simulação.' },
    { id:'imposto', title:'Uma parte dos reais foi para o imposto', value:'− '+money(c.iofCents), label:'IOF simulado · '+pct(parameters.regras.iofSimuladoPercentual), text:`De ${money(c.aporteCents)}, separamos ${money(c.iofCents)} para o imposto fictício. Restaram ${money(c.disponivelCambioCents)} para trocar por dólares.`, hint:'Nesta simulação, o imposto sai dos reais antes da troca de moeda.' },
    { id:'preco', title:'Conferimos quanto custa cada dólar', value:money(c.cotacaoEfetivaCents)+' por US$ 1', label:'Cotação com spread · '+pct(parameters.regras.spreadPercentual), text:`A referência era ${money(c.cotacaoReferenciaCents)}, mas o preço usado na sua troca é ${money(c.cotacaoEfetivaCents)} por dólar. Essa diferença é a margem de quem faz o câmbio, chamada spread. Ela já está no preço; não sai outra vez.`, hint:'Antes de trocar os reais, precisamos saber o preço que será cobrado por cada dólar.' },
    { id:'troca', title:'Trocamos os reais que restaram por dólares', value:money(c.valorConvertidoUsdCents,'USD'), label:'Conversão de moeda', text:`Usamos os ${money(c.disponivelCambioCents)} que sobraram depois do imposto. A ${money(c.cotacaoEfetivaCents)} por dólar, eles viraram ${money(c.valorConvertidoUsdCents,'USD')}. O número mudou porque agora contamos em outra moeda.`, hint:'Já sabemos o preço do dólar. Agora podemos trocar os reais por dólares, antes de pagar a taxa em dólar.' },
    { id:'servico', title:'Pagamos o serviço da operação', value:'− '+money(c.taxaEstruturaUsdCents,'USD'), label:'Taxa da estrutura', text:`Dos ${money(c.valorConvertidoUsdCents,'USD')}, saíram ${money(c.taxaEstruturaUsdCents,'USD')} pelo serviço fictício de preparar e registrar a compra. Ficaram ${money(c.disponivelCotasUsdCents,'USD')} para investir.`, hint:'A taxa deste exemplo é paga em dólares. Ela sai depois da troca e antes de comprar as cotas.' },
    { id:'cotas', title:`O dinheiro comprou ${s.cotas} pedacinhos do investimento`, value:money(c.valorInvestidoCotasUsdCents,'USD'), label:`${s.cotas} cotas · ${money(c.precoCotaUsdCents,'USD')} cada`, text:`Cada pedacinho se chama cota e custa ${money(c.precoCotaUsdCents,'USD')}. Com ${money(c.disponivelCotasUsdCents,'USD')}, dá para comprar ${s.cotas} cotas inteiras. Nesta simulação não compramos pedaços menores de uma cota.`, hint:'Depois dos custos, usamos o dinheiro disponível para comprar a quantidade de cotas inteiras que cabe no valor.' },
    { id:'sobra', title:c.saldoRestanteUsdCents ? 'A sobra continua sendo sua' : 'Todo o valor disponível coube nas cotas', value:money(c.saldoRestanteUsdCents,'USD'), label:'Saldo livre em dólar', text:c.saldoRestanteUsdCents ? `Depois de comprar as cotas, sobraram ${money(c.saldoRestanteUsdCents,'USD')}. Esse valor não foi cobrado nem perdido: fica guardado em dólar na carteira simulada.` : 'Nesta conta não sobrou dinheiro fora das cotas. Em outros valores pode sobrar; essa sobra fica disponível em dólar, sem virar uma taxa.', hint:'Só depois de saber quantas cotas compramos podemos conferir se sobrou dinheiro.' },
  ];
}
