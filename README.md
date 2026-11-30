# Rota Global — Grupo STITCH

> **Hacklab Glina 2026 — Desafio D-2: "Quanto vira em dólar?"**
>
> *Simulação educativa. Não movimenta dinheiro nem representa uma oferta de investimento.*

## Visão Geral do Projeto

O **Rota Global** é um simulador educativo desenvolvido pelo **Grupo STITCH** para responder a uma dor central de quem investe no exterior pela primeira vez: a pessoa informa um valor em reais, vê o número final de cotas em dólar e não consegue reconstruir o caminho do dinheiro — gerando dúvidas como *"para onde foi meu dinheiro?"*, mesmo quando todos os cálculos estão corretos.

Em vez de apresentar apenas o resultado final ou jargões técnicos isolados, o projeto trata a transparência como uma jornada em etapas: explica **o que é**, **por que existe**, **como afeta o dinheiro**, **por que o valor pode mudar** e **como foi calculado** na simulação, usando uma única tabela pública de parâmetros fictícios.

---

## Principais Dores Endereçadas

1. **Custos pouco visíveis:** IOF, spread cambial e taxa da estrutura parecem pequenos isoladamente, mas reduzem juntos o valor convertido.
2. **Jargão difícil:** Termos como *spread*, *cotação efetiva* e *arredondamento* afastam quem está começando.
3. **Falta de conferência:** Sem memória de cálculo clara, a pessoa não consegue refazer a conta para confirmar quantas cotas deveria receber.
4. **Comparação confusa:** Quando a cotação ou os custos mudam, fica difícil identificar o que causou a diferença no resultado.
5. **Insegurança e dependência:** Sem explicação didática e recibo legível, o usuário depende de atendimento humano para ler uma conta simples.

---

## Pilares da Solução

- **Entrada simples:** Um único campo de aporte em reais (`BRL`) com validação clara para entradas vazias, zeradas ou insuficientes.
- **Jornada em 8 etapas:** Separação transparente de imposto simulado, cálculo do câmbio com spread, conversão, taxa fixa da estrutura, compra de cotas inteiras, destino da sobra e emissão do recibo.
- **Abas aprofundadas em 5 perguntas:** Para IOF simulado, cotação, spread cambial, taxa da estrutura, cotas e arredondamento/sobra.
- **Recurso didático "Onde você acha que seu dinheiro mudou?":** Atividade interativa antes do recibo completo para distinguir cobrança, margem no preço, troca de moeda, compra de participação e sobra de saldo.
- **Comparação de cenários (A vs. B):** Mesmo aporte comparado sob duas cotações diferentes (`R$ 5,00` vs. `R$ 5,50` de referência), destacando exatamente o que mudou.
- **Origem auditável ("Ver origem"):** Todos os cálculos e documentos leem os mesmos arquivos em `data/` (`parametros.json` e `kyc-documentos.json`).
- **Checklist KYC separado:** Documentos fictícios (ficha cadastral, comprovante de endereço e declaração de origem dos recursos) exibidos fora do cálculo de custos.
- **Carteira simulada com linha do tempo:** Mostra como o preço da cota em dólar e o câmbio em reais podem atuar na mesma direção ou em direções opostas.

---

## Estrutura do Repositório

```text
stitch-rota-global/
├── README.md
├── package.json
├── .gitignore
├── data/
│   ├── parametros.json              # Tabela única de parâmetros, cenários e eventos da carteira
│   └── kyc-documentos.json          # Documentos fictícios e checklist KYC separado dos custos
├── docs/
│   ├── ficha-investimento.md        # Ficha do produto fictício Rota Global e regras da simulação
│   ├── explicacoes-aprofundadas.md  # Roteiro das 5 perguntas, atividade interativa e acessibilidade
│   ├── memoria-de-calculo.md        # Fórmulas, ordem das operações, arredondamento e exemplos
│   ├── kyc-checklist.md             # Documentos fictícios e separação entre pendência e cobrança
│   ├── entregas-hacklab.md          # Prazos, entregáveis, critérios do edital e pontos de atenção
│   ├── declaracao-uso-ia.md         # Modelo de declaração obrigatória de uso de IA
│   ├── validacao-usuarios.md        # Roteiro de validação e teste de compreensão com usuários
│   └── referencias.md               # Referências comentadas (BCB VET, FATF/GAFI, Decimal) e termos
├── src/
│   └── engine/
│       └── simulador.js             # Motor determinístico da jornada, comparação A/B e carteira
└── tests/
    └── simulador.test.mjs           # Testes automatizados (node --test) com os cenários oficiais
```

---

## Como Executar os Testes do Motor de Cálculo

O motor de cálculo utiliza JavaScript puro em módulos ES (Node.js sem dependências externas):

```bash
npm test
```

Isso executa a suíte em [simulador.test.mjs](file:///home/vtbvn/.gemini/antigravity/scratch/stitch-rota-global/tests/simulador.test.mjs) cobrindo:
- Os três aportes de demonstração do Cenário A (`R$ 1.020`, `R$ 5.100`, `R$ 10.200`);
- O Cenário B (`R$ 10.200` → `179` cotas) e a comparação A vs. B (`-18` cotas);
- O impacto do spread em dólares;
- Entradas inválidas, zero e aportes insuficientes;
- Os quatro acontecimentos simulados da carteira (`R$ 9.850,00`, `R$ 10.835,00`, `R$ 8.865,00` e `R$ 9.751,50`).

---

## Checklist de Entrega — Hacklab Glina 2026

- **Prazo final:** `04/12/2026 às 23h59` (horário de Brasília) — consulte detalhes em [entregas-hacklab.md](file:///home/vtbvn/.gemini/antigravity/scratch/stitch-rota-global/docs/entregas-hacklab.md).
- **Atenção antes da submissão:** Este repositório foi criado inicialmente como **privado** durante o desenvolvimento. Antes de enviar o link oficial no Hacklab, lembre-se de alterá-lo para **público** nas configurações do GitHub (`gh repo edit --visibility public`) conforme exigido pelo edital.
