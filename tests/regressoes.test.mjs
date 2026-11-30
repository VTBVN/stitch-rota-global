import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseValorMonetario, toCents, formatarMoeda} from '../src/calculo/dinheiro.js';
import {simularAporte, compararCenarios, gerarReciboTexto} from '../src/calculo/simulador.js';
import {prepararCarteiraReferencia, explicarDolarVsReais} from '../src/conteudo/carteira.js';
const p = JSON.parse(readFileSync(new URL('../data/parametros.json', import.meta.url)));

test('Número e texto arredondam uma única vez; notação científica numérica funciona', () => {
  for (const [numero, texto, cents] of [[103.0049999,'103,0049999',10300n], [1.005,'1,005',101n], [1e-7,'0,0000001',0n], [1e21,'1000000000000000000000',10n**23n]]) {
    assert.equal(parseValorMonetario(numero).cents,cents);
    assert.equal(parseValorMonetario(texto).cents,cents);
    assert.equal(toCents(numero),cents);
    if (texto === '103,0049999') assert.equal(parseValorMonetario('103.0049999').cents,cents);
  }
});

test('Apresentação, recibo e comparação preservam centavos e cotas além de Number', () => {
  for (const entrada of ['90071992547409,93','1000000000000000000,00','1'+'0'.repeat(310)]) {
    const a=simularAporte(entrada,'A',p), b=simularAporte(entrada,'B',p);
    assert.equal(toCents(a.aporteBrl),a.cents.aporteCents);
    assert.equal(toCents(a.valorConvertidoUsd),a.cents.valorConvertidoUsdCents);
    assert.equal(BigInt(a.cotas),a.cents.cotasBig);
    assert.equal(BigInt(compararCenarios(entrada,'A','B',p).diferencaCotas),b.cents.cotasBig-a.cents.cotasBig);
    assert.ok(gerarReciboTexto(a,p).includes(`${a.cents.cotasBig} cota(s)`));
    assert.ok(gerarReciboTexto(a,p).includes(formatarMoeda(a.cents.valorConvertidoUsdCents,'USD')));
    assert.equal(toCents(parseValorMonetario(entrada).numero),a.cents.aporteCents);
  }
});

test('Explicação da carteira deriva variações dos parâmetros', () => {
  const alterados=structuredClone(p);
  alterados.eventosCarteira[3].precoCotaUsd=12;
  alterados.eventosCarteira[3].cambioReferenciaBrl=4;
  const {eventos}=prepararCarteiraReferencia(alterados);
  const texto=explicarDolarVsReais(eventos).pontos[2];
  assert.ok(texto.includes('+20%')); assert.ok(texto.includes('-20%'));
  assert.ok(texto.includes('-4%')); assert.ok(!texto.includes('1,10'));
});
