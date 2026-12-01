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

- **Trilha guiada de aprendizagem em 3 partes + encerramento ([index.html](index.html), [app.js](src/ui/app.js)):**
  - **Parte 1 (`#comecar`):** Campo único em reais, destino claro em USD, botões segmentados de cenário, exemplos rápidos e tratamento amigável de aporte insuficiente com valor mínimo sugerido calculado do JSON.
  - **Parte 2 (`#aprender`, [trilha.js](src/conteudo/trilha.js), [src/ui/trilha.js](src/ui/trilha.js)):** 5 módulos na ordem do dinheiro (IOF simulado, Cotação/spread, Conversão, Taxa da estrutura, Cotas/sobra), cada um com explicação simples (até 4 frases), acordeão opcional em 5 perguntas e atividade acessível em formato alternado (banco de palavras por toque, verdadeiro/falso, escolha da conta, ordenar por *Subir/Descer* e *"Onde seu dinheiro mudou?"*), com pistas em 3 degraus, opção de pular e desafio final **Situação nova**.
  - **Parte 3 (`#recibo`, [recibo.js](src/ui/recibo.js), [fluxo.js](src/ui/fluxo.js), [comparacao.js](src/ui/comparacao.js)):** Diagrama *"O caminho do seu dinheiro"*, comprovante em tabela (desktop) ou cartões (mobile) com link *"Rever este passo"*, conferência matemática, copiar/imprimir, comparação A × B e campo local opcional *"Explique este recibo com suas palavras"*.
  - **Encerramento (`#projecao`, [projecao.json](data/projecao.json), [projecao.js](src/calculo/projecao.js), [src/ui/projecao.js](src/ui/projecao.js), [carteira.js](src/ui/carteira.js)):** Projeção estritamente hipotética por faixas (incluindo queda) com alavancas de aporte, câmbio e horizonte, mais os 4 acontecimentos da carteira de `197` cotas.
- **Motor puro isolado ([dinheiro.js](src/calculo/dinheiro.js), [simulador.js](src/calculo/simulador.js)):** Aritmética exata em centavos `BigInt`, sem dependências de Node.js e sem leitura de arquivos KYC.
- **KYC fictício separado ([kyc-documentos.json](data/kyc-documentos.json), [kyc.js](src/ui/kyc.js)):** Identificador sintético `TESTE-001`, sem CPF real e com os 3 casos (`todos_presentes`, `comprovante_ausente`, `dados_inconsistentes`) sem qualquer impacto financeiro.
- **Limitações declaradas:** Simulação educativa com parâmetros, projeções e documentos 100% fictícios; não realiza remessas reais, não consulta cotações em tempo real e nunca faz previsão ou promessa de retorno.

---

## Documentação do Projeto

- [PLANO.md](docs/PLANO.md) — Arquitetura e plano de execução
- [DECISOES.md](docs/DECISOES.md) — Decisões de matemática, stack e acessibilidade
- [PESQUISA-DESIGN.md](docs/PESQUISA-DESIGN.md) — Pesquisa UX (Wise, Duolingo, Khan Academy, Brilliant.org, design systems) e licenças
- [DECISOES-DESIGN.md](docs/DECISOES-DESIGN.md) — Sistema de design, 5 identidades, modo escuro e trilha guiada
- [ACESSIBILIDADE.md](docs/ACESSIBILIDADE.md) — Resultados (`axe-core`: 0 violações nas 10 rotas; Lighthouse: 100/100) e limitações
- [VALIDACAO.md](docs/VALIDACAO.md) — Protocolo de teste e tabela em branco para validação com usuários
- [ROTEIRO-DEMO.md](docs/ROTEIRO-DEMO.md) — Roteiro de demonstração de 3 a 5 minutos seguindo as 3 partes + encerramento
- [CHECKLIST-ENTREGA.md](docs/CHECKLIST-ENTREGA.md) — Passo a passo final para publicação, troca de visibilidade para público e envio
- [docs/screenshots/](docs/screenshots/) — Comparativos visuais em desktop (`1280×1200`) e mobile (`360×900`)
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
