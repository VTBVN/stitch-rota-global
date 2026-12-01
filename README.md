# Rota Global — Grupo STITCH

> **Simulação educativa. Não movimenta dinheiro nem representa uma oferta de investimento.**

Projeto desenvolvido pelo **Grupo STITCH** para o **Hacklab Glina 2026 — Desafio D-2: "Quanto vira em dólar?"** (prazo de entrega: `04/12/2026 às 23h59`, horário de Brasília).

---

## O Problema

Quem investe no exterior pela primeira vez informa um valor em reais (`BRL`), recebe uma quantidade de cotas em dólar (`USD`) e frequentemente se pergunta: ***"para onde foi o meu dinheiro?"***

O projeto resolve cinco dores práticas:
1. **Custos pouco visíveis:** IOF simulado, spread cambial e taxa da estrutura atuam em etapas e moedas diferentes e precisam aparecer separados.
2. **Jargão difícil:** Termos como *spread*, *cotação efetiva* e *arredondamento* recebem explicações na interface; o checklist KYC usa documentos fictícios. A compreensão da linguagem ainda precisa ser validada com participantes.
3. **Falta de conferência:** Memória de cálculo linha a linha, na própria moeda e base de cada etapa, com opção de copiar ou imprimir o recibo.
4. **Comparação confusa:** Cenários A (`R$ 5,00`) e B (`R$ 5,50`) exibidos lado a lado para mostrar o impacto de alterar apenas a cotação de referência.
5. **Dependência de terceiros:** Aplicação 100% estática e offline — funciona sem backend, sem APIs externas, sem rastreamento e sem login.

---

## Como Rodar Localmente e Testar

Pré-requisito: **Node.js 20+** (sem `npm install`, pois não há dependências externas em tempo de execução).

### 1. Executar a aplicação no navegador
```bash
npm start
```
Acesse **`http://127.0.0.1:4173`**.  
*(Alternativa com Python: `python3 -m http.server 4173` na raiz do projeto.)*

> **Nota sobre abertura direta (`file://`):** Se você abrir `index.html` diretamente pelo gerenciador de arquivos, o navegador bloqueia o `fetch()` dos JSONs por segurança CORS; por isso recomendamos sempre usar `npm start` ou um servidor estático local (ou acessar via GitHub Pages).

### 2. Executar a suíte de testes automatizados
```bash
npm test
```

---

## Regras da Simulação (Fonte Única: `data/parametros.json`, `versaoTabela: "1.0.0"`)

Os parâmetros, exemplos e cenários financeiros são carregados de [parametros.json](data/parametros.json):

| Parâmetro | Valor fictício | Base / Regra |
| --- | --- | --- |
| **Moeda de entrada / investimento** | `BRL` → `USD` | Entrada única em reais |
| **IOF simulado — parâmetro didático** | `1%` | Descontado do aporte em `BRL` antes do câmbio |
| **Spread cambial** | `2%` | Aplicado uma única vez sobre a cotação de referência |
| **Cenário A / Cenário B (referência)** | `R$ 5,00` / `R$ 5,50` | Câmbio efetivo `R$ 5,10` (A) e `R$ 5,61` (B) |
| **Taxa da estrutura** | `US$ 10,00` | Cobrada em `USD` após a conversão (processamento e registro fictício) |
| **Preço inicial da cota** | `US$ 10,00` | Sem frações (`floor`); sobra permanece como saldo em `USD` na carteira |
| **Aporte mínimo concluído** | `US$ 20,00` convertidos | Se `< US$ 20,00` (taxa + 1 cota), não conclui nem registra cobrança |
| **Arredondamento monetário** | 2 casas decimais por etapa | Aritmética exata em centavos inteiros (`BigInt`, *half-up*) |

> **Regra de ouro:** Nunca somamos percentuais de bases diferentes.

### Exemplos Conferíveis (Cenário A, câmbio efetivo `R$ 5,10`)

| Aporte | IOF (1%) | Disp. câmbio | Convertido | Taxa | Disp. cotas | Cotas | Sobra |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `R$ 1.020,00` | `R$ 10,20` | `R$ 1.009,80` | `US$ 198,00` | `US$ 10,00` | `US$ 188,00` | **18** | `US$ 8,00` |
| `R$ 5.100,00` | `R$ 51,00` | `R$ 5.049,00` | `US$ 990,00` | `US$ 10,00` | `US$ 980,00` | **98** | `US$ 0,00` |
| `R$ 10.200,00` | `R$ 102,00` | `R$ 10.098,00` | `US$ 1.980,00` | `US$ 10,00` | `US$ 1.970,00` | **197** | `US$ 0,00` |

No **Cenário B** (`R$ 5,50` → `R$ 5,61`), `R$ 10.200,00` resultam em `US$ 1.800,00` convertidos e **179 cotas** (`18` a menos que no Cenário A).

---

## Principais Funcionalidades e Decisões

- **Jornada guiada em 4 etapas + KYC secundário ([index.html](index.html), [app.js](src/ui/app.js)):** Fluxo com roteamento por hash (`#simular` → `#entender` → `#praticar` → `#depois`) e seção independente `#documentos` para KYC fictício, mantendo o valor simulado e cenário entre etapas.
- **Sistema de design próprio sem CDNs ([tokens.css](src/ui/tokens.css), [icones.js](src/ui/icones.js), [tooltip.js](src/ui/tooltip.js), [fluxo.js](src/ui/fluxo.js)):** 5 identidades semânticas combinando cor + ícone SVG inline + padrão de borda, modo escuro automático (`prefers-color-scheme`), tooltips tocáveis na primeira aparição de termos técnicos, diagrama visual *"O caminho do seu dinheiro"* e comprovante em tabela (desktop) ou cartões (mobile).
- **Motor puro isolado ([dinheiro.js](src/calculo/dinheiro.js), [simulador.js](src/calculo/simulador.js)):** Aritmética exata em centavos `BigInt`, sem dependências de Node.js e sem leitura de arquivos KYC.
- **Comparação A × B e Abas em 5 perguntas ([comparacao.js](src/ui/comparacao.js), [abas.js](src/ui/abas.js), [src/conteudo/abas.js](src/conteudo/abas.js)):** Comparação lado a lado com barra visual e blocos *o que mudou / o que ficou igual*; acordeões respondendo às 5 perguntas com destaque ao cálculo real do aporte atual.
- **Prática ativa sem fricção ([atividades.js](src/ui/atividades.js), [src/conteudo/atividades.js](src/conteudo/atividades.js)):** Atividade *"Onde você acha que seu dinheiro mudou?"* (1 movimento por vez com progresso e resumo final) + *"Resolva uma situação nova sozinho"* com pistas progressivas em 3 níveis, sem *drag-and-drop* e sem limite de tempo.
- **Carteira simulada ([carteira.js](src/ui/carteira.js), [src/conteudo/carteira.js](src/conteudo/carteira.js)):** Gráfico comparativo em SVG puro dos 4 acontecimentos sobre `197` cotas (`R$ 9.850,00`, `R$ 10.835,00`, `R$ 8.865,00`, `R$ 9.751,50`) explicando *"Por que posso ganhar em dólar e ver uma queda em reais?"*.
- **KYC fictício separado ([kyc-documentos.json](data/kyc-documentos.json), [kyc.js](src/ui/kyc.js)):** Identificador sintético `TESTE-001`, sem CPF real e com os 3 casos (`todos_presentes`, `comprovante_ausente`, `dados_inconsistentes`) sem qualquer impacto financeiro.
- **Limitações declaradas:** Simulação educativa com parâmetros e documentos 100% fictícios; não realiza remessas reais, não consulta cotações de mercado em tempo real e não substitui orientação financeira oficial.

---

## Documentação do Projeto

- [PLANO.md](docs/PLANO.md) — Arquitetura e plano em 11 marcos
- [DECISOES.md](docs/DECISOES.md) — Decisões de matemática, stack e acessibilidade
- [PESQUISA-DESIGN.md](docs/PESQUISA-DESIGN.md) — Pesquisa de referências UX, design systems e licenças
- [DECISOES-DESIGN.md](docs/DECISOES-DESIGN.md) — Decisões do redesign, tokens, 5 identidades e modo escuro
- [ACESSIBILIDADE.md](docs/ACESSIBILIDADE.md) — Resultados observados (`axe-core` 0 violações nas 5 rotas, Lighthouse 100/100) e limitações
- [VALIDACAO.md](docs/VALIDACAO.md) — Protocolo de teste e tabela em branco para validação com usuários
- [ROTEIRO-DEMO.md](docs/ROTEIRO-DEMO.md) — Roteiro de demonstração de até 3 minutos
- [CHECKLIST-ENTREGA.md](docs/CHECKLIST-ENTREGA.md) — Passo a passo final para publicação, troca de visibilidade para público e envio
- [docs/screenshots/](docs/screenshots/) — Comparativos visuais *antes* e *depois* em desktop e mobile (360px)
- [declaracao-uso-ia.md](docs/declaracao-uso-ia.md) e [referencias.md](docs/referencias.md)

---

## Precisão e limites da entrada

O motor calcula em centavos `BigInt`. Os campos monetários públicos retornam `number` quando há retorno exato aos centavos e texto decimal com duas casas nos demais casos. Contagens retornam número inteiro seguro ou texto inteiro. A interface e o recibo aceitam ambas as representações; cálculos posteriores devem usar `cents` ou converter com `toCents`, evitando operações aritméticas diretas sobre esses campos.

Entradas textuais preservam os dígitos informados, inclusive em valores maiores que a capacidade de `Number`. Números JavaScript são interpretados pela sua representação decimal disponível: precisão perdida antes da chamada não pode ser recuperada. Para valores grandes, use texto. Não foi imposto limite financeiro artificial; memória e capacidade do navegador continuam finitas.

O parser arredonda uma única vez para centavos. Por compatibilidade, `1.020` significa mil e vinte, enquanto `1,020` significa um real e dois centavos. Use duas casas decimais para evitar ambiguidade. Formatos numéricos científicos são aceitos quando recebidos como `number`; texto científico não é uma entrada monetária aceita.

A suíte possui 20 testes. A verificação de navegador e suas limitações estão em [ACESSIBILIDADE.md](docs/ACESSIBILIDADE.md). Resultados reais com usuários continuam pendentes.

## Créditos e Aviso Final

- **Grupo STITCH** — Hacklab Glina 2026 (Desafio D-2: *"Quanto vira em dólar?"*)
- **Licença:** MIT ([LICENSE](LICENSE))
- **Aviso obrigatório:** *Simulação educativa. Não movimenta dinheiro nem representa uma oferta de investimento.*

> **Nota de visibilidade:** Este repositório é mantido **privado** durante a construção e revisão. A alteração para **público**, ativação do GitHub Pages e submissão no concurso devem ser feitas manualmente pela equipe seguindo [CHECKLIST-ENTREGA.md](docs/CHECKLIST-ENTREGA.md).
