# Rota Global — Grupo STITCH

> **Simulação educativa. Não movimenta dinheiro nem representa uma oferta de investimento.**

Aplicação web educativa desenvolvida pelo **Grupo STITCH** para o **Hacklab Glina 2026 — Desafio D-2: "Quanto vira em dólar?"**.

[Assista ao vídeo do projeto no YouTube](https://youtu.be/tRLfMYHsOuA)

> **Contexto do desafio:** A **Glina** é uma empresa de plataforma e infraestrutura tecnológica para estruturação patrimonial cross-border e acesso a produtos financeiros internacionais. O **Rota Global** adota identidade visual e a guia **Cecília** próprias do **Grupo STITCH**, citando a Glina apenas como contexto do evento, sem sugerir parceria oficial nem endosso.

---

## O Problema

Quem investe fora do país pela primeira vez envia reais (`BRL`), recebe cotas em dólar (`USD`) e frequentemente se pergunta: ***"para onde foi o meu dinheiro?"***

O **Rota Global** resolve cinco dores práticas em uma jornada única e interativa guiada pela **Cecília**:
1. **Custos pouco visíveis:** IOF simulado, spread cambial e taxa da estrutura atuam em etapas e moedas diferentes e aparecem separados na ordem real da conta.
2. **Jargão difícil:** Termos como *IOF*, *cotação*, *spread*, *conversão*, *taxa da estrutura* e *arredondamento* recebem explicação simples do dia a dia, glossário tocável e aprofundamento opcional em 5 perguntas.
3. **Falta de conferência:** Após concluir as 6 paradas, a pessoa monta seu próprio recibo linha a linha, verifica a prova real em dólar, compara os cenários A (`R$ 5,00`) e B (`R$ 5,50`) e pode baixar o comprovante em texto ou imprimir.
4. **Dúvida entre ganhar em dólar e perder em reais:** A carteira simulada e o laboratório de acontecimentos independentes mostram como cota e câmbio atuam ao mesmo tempo sem cobranças extras escondidas.
5. **Dependência de backend ou cadastros reais:** Funciona 100% de forma estática no navegador (`localStorage`, backup em JSON e dados fictícios `TESTE-001`), sem exigir servidor externo para simular (sincronização por e-mail via Supabase é opcional e vem desativada por padrão em [configuracao-nuvem.js](configuracao-nuvem.js)).

---

## Como Rodar Localmente e Testar

Pré-requisito: **Node.js 20+** (sem `npm install`, pois não há dependências externas).

### 1. Executar a aplicação no navegador
```bash
npm start
```
Acesse **`http://127.0.0.1:4173`** (ou defina outra porta com `PORT=4182 npm start`).  
*(Alternativa estática com Python: `python3 -m http.server 4173` na raiz do repositório.)*

> **Nota sobre abertura direta (`file://`):** Se você abrir `index.html` diretamente pelo gerenciador de arquivos, o navegador bloqueia o `fetch()` dos arquivos em `data/` por política de CORS. Use sempre `npm start`, um servidor HTTP local ou o site publicado no GitHub Pages.

### 2. Executar a suíte de testes automatizados
```bash
npm test
```

---

## Regras da Simulação (`data/parametros.json`, `versaoTabela: "1.0.0"`)

Todos os parâmetros, cenários e acontecimentos são carregados de [parametros.json](data/parametros.json):

| Parâmetro | Valor fictício | Base / Regra |
| --- | --- | --- |
| **Moeda de entrada / investimento** | `BRL` → `USD` | Entrada única em reais |
| **IOF simulado — parâmetro didático** | `1%` | Descontado do aporte em `BRL` antes do câmbio |
| **Spread cambial** | `2%` | Aplicado uma única vez sobre a cotação de referência |
| **Cenário A / Cenário B (referência)** | `R$ 5,00` / `R$ 5,50` | Câmbio efetivo `R$ 5,10` (A) e `R$ 5,61` (B) |
| **Taxa da estrutura** | `US$ 10,00` | Cobrada em `USD` após a conversão (processamento e registro fictício) |
| **Preço inicial da cota** | `US$ 10,00` | Somente unidades inteiras (`floor`); a sobra continua como saldo em `USD` |
| **Mínimo para concluir** | `US$ 20,00` convertidos | Abaixo de `US$ 20,00` (taxa + 1 cota), não conclui nem registra cobrança (`R$ 103,01` no Cenário A) |
| **Arredondamento monetário** | 2 casas decimais por etapa | Aritmética exata em centavos inteiros (`BigInt`, *half-up*) |

> **Regra de ouro:** Percentuais de bases diferentes nunca são somados entre si.

### Exemplos Conferíveis (Cenário A, câmbio efetivo `R$ 5,10`)

| Aporte | IOF (1%) | Disp. câmbio | Convertido | Taxa | Disp. cotas | Cotas | Sobra |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `R$ 1.020,00` | `R$ 10,20` | `R$ 1.009,80` | `US$ 198,00` | `US$ 10,00` | `US$ 188,00` | **18** | `US$ 8,00` |
| `R$ 5.100,00` | `R$ 51,00` | `R$ 5.049,00` | `US$ 990,00` | `US$ 10,00` | `US$ 980,00` | **98** | `US$ 0,00` |
| `R$ 10.200,00` | `R$ 102,00` | `R$ 10.098,00` | `US$ 1.980,00` | `US$ 10,00` | `US$ 1.970,00` | **197** | `US$ 0,00` |

No **Cenário B** (`R$ 5,50` → `R$ 5,61`), `R$ 10.200,00` resultam em `US$ 1.800,00` convertidos e **179 cotas** (`18` a menos que no Cenário A).

---

## Experiência Guiada pela Cecília

- **Mascote ilustrada Cecília:** Cinco expressões em PNG local na raiz ([cecilia-neutra.png](cecilia-neutra.png), [cecilia-feliz.png](cecilia-feliz.png), [cecilia-comemorando.png](cecilia-comemorando.png), [cecilia-pensativa.png](cecilia-pensativa.png) e [cecilia-incentivando.png](cecilia-incentivando.png)) acompanham a pessoa da tela inicial até a carteira.
- **Simulação inicial e 6 paradas sequenciais ([jornada.js](jornada.js), [licoes.js](licoes.js)):**
  1. `IOF` (*O imposto*) — separação do percentual em reais antes do câmbio.
  2. `Cotação` (*O preço do dólar*) — quanto custa cada dólar em reais.
  3. `Spread` (*A margem do câmbio*) — detecção do erro de cobrar o spread duas vezes.
  4. `Conversão` (*A troca de moeda*) — montagem da conta de divisão pelo câmbio efetivo.
  5. `Taxa da estrutura` (*O serviço*) — impacto proporcional de uma tarifa fixa em `USD`.
  6. `Cotas e sobra` (*O destino e a sobra*) — compra de cotas inteiras e manutenção do saldo residual em dólar.
  - Cada parada conta com analogia do dia a dia, termos clicáveis ([glossario.js](glossario.js)), aprofundamento em 5 perguntas reais da simulação ([aprofundamento.js](aprofundamento.js)) e desafio prático com feedback acolhedor e dica.
- **Construtor de recibo e recibo explicado ([recibo.js](recibo.js)):** Ao fim das 6 paradas, a pessoa monta as etapas do próprio recibo na ordem correta (`#montar-recibo`), confere o comprovante completo (`#recibo`), compara os cenários **A × B**, testa o **desafio extra** (`R$ 2.040,00` no Cenário B) e pode exportar em texto ou imprimir.
- **Carteira e laboratório de acontecimentos ([carteira.js](carteira.js)):** Armazena viagens simuladas em `localStorage`, permite exportar/importar backup em JSON e explora 4 cenários independentes (`Ponto de partida`, `Cota sobe 10%`, `Dólar cai 10%`, `Os dois acontecem`), mostrando o papel do saldo livre e da multiplicação `1,10 × 0,90 = 0,99` (`-1%`).
- **Central de dúvidas determinística ([perguntas.js](perguntas.js)):** Responde sobre imposto, câmbio, spread, taxa, sobra, KYC e carteira usando os números reais da simulação atual, sem IA externa e recusando previsões de mercado ou recomendações de investimento.
- **Bastidores e KYC fictício isolado (`TESTE-001`):** A aba de documentos exibe os parâmetros de [parametros.json](data/parametros.json) e os 3 casos de [kyc-documentos.json](data/kyc-documentos.json), mantendo os documentos sintéticos totalmente separados do cálculo financeiro em [dinheiro.js](dinheiro.js) e [simulador.js](simulador.js).

---

## Estrutura do Projeto

```text
.
├── index.html                   # Entrada principal publicada na raiz (GitHub Pages)
├── app.js                       # Controlador da interface e rotas da jornada com a Cecília
├── estilos.css                  # Design system, layout responsivo e enquadramento da mascote
├── favicon.svg                  # Ícone da aplicação
├── cecilia-neutra.png           # Expressão neutra da Cecília
├── cecilia-feliz.png            # Expressão feliz da Cecília
├── cecilia-comemorando.png      # Expressão comemorando da Cecília
├── cecilia-pensativa.png        # Expressão pensativa da Cecília
├── cecilia-incentivando.png     # Expressão incentivando da Cecília
├── dinheiro.js                  # Aritmética em BigInt centavos (half-up) e parser/formatador
├── simulador.js                 # Motor financeiro puro, comparação A × B e recibo em texto
├── jornada.js                   # Controle das 6 paradas sequenciais e reinício da trilha
├── licoes.js                    # Conteúdo didático e validação dos 6 mini-desafios
├── aprofundamento.js            # 6 abas × 5 perguntas com os valores reais da simulação
├── glossario.js                 # Definições curtas e marcação interativa de termos
├── recibo.js                    # Ordem do construtor de recibo e linhas explicadas
├── perguntas.js                 # Central local de dúvidas determinística
├── carteira.js                  # Persistência local, backup, cálculo de eventos em BigInt
├── sincronizacao.js             # Cliente opt-in para sincronização em nuvem via Supabase
├── configuracao-nuvem.js        # Configuração pública opt-in (vazia por padrão)
├── data/
│   ├── parametros.json          # Fonte única das regras financeiras e acontecimentos
│   └── kyc-documentos.json      # Documentos fictícios TESTE-001 e 3 casos de checklist
├── docs/                        # Documentação técnica, pesquisa, cálculo e entregáveis Hacklab
├── scripts/
│   └── serve.mjs                # Servidor HTTP estático local sem dependências externas
└── tests/
    ├── calculo.test.mjs         # Tabela oficial, fronteiras, BigInt e eventos da carteira
    ├── integridade.test.mjs     # Aviso obrigatório, assets da Cecília, URLs e grafia Glina
    ├── jornada.test.mjs         # Jornada, lições, construtor de recibo, dúvidas e carteira
    ├── kyc.test.mjs             # Isolamento do motor financeiro e regras TESTE-001
    └── regressoes.test.mjs      # Regressões de parsing, precisão BigInt e saldo residual
```

---

## Documentação e Entregáveis (`docs/`)

- [PLANO.md](docs/PLANO.md) — Arquitetura e plano de execução
- [memoria-de-calculo.md](docs/memoria-de-calculo.md) — Memória de cálculo detalhada e tabela de parâmetros
- [ficha-investimento.md](docs/ficha-investimento.md) — Ficha do investimento fictício demonstrativo
- [kyc-checklist.md](docs/kyc-checklist.md) — Explicação do checklist cadastral fictício `TESTE-001`
- [explicacoes-aprofundadas.md](docs/explicacoes-aprofundadas.md) — Estrutura pedagógica das explicações e atividades
- [DECISOES.md](docs/DECISOES.md) — Decisões de matemática, stack e arquitetura
- [PESQUISA-DESIGN.md](docs/PESQUISA-DESIGN.md) — Pesquisa de UX e referências de produtos educativos
- [DECISOES-DESIGN.md](docs/DECISOES-DESIGN.md) — Decisões de interface, contraste e fluxo guiado
- [ACESSIBILIDADE.md](docs/ACESSIBILIDADE.md) — Auditoria de acessibilidade e critérios verificados
- [VALIDACAO.md](docs/VALIDACAO.md) e [validacao-usuarios.md](docs/validacao-usuarios.md) — Roteiro e protocolo de validação com usuários
- [ROTEIRO-DEMO.md](docs/ROTEIRO-DEMO.md) — Roteiro de demonstração
- [CHECKLIST-ENTREGA.md](docs/CHECKLIST-ENTREGA.md) e [entregas-hacklab.md](docs/entregas-hacklab.md) — Cronograma e checklist de entrega
- [declaracao-uso-ia.md](docs/declaracao-uso-ia.md), [contexto-ia.md](docs/contexto-ia.md) e [referencias.md](docs/referencias.md) — Uso de IA e fontes oficiais de referência

---

## Precisão Numérica e Limites da Entrada

- O motor calcula exclusivamente em centavos `BigInt` ([dinheiro.js](dinheiro.js), [simulador.js](simulador.js)), usando arredondamento *half-up* etapa a etapa e `floor` apenas para a quantidade inteira de cotas.
- Entradas textuais preservam todos os dígitos informados mesmo além do limite seguro de `Number`. Para compatibilidade, `1.020` representa mil e vinte e `1,020` representa um real e dois centavos; recomenda-se informar duas casas decimais quando houver centavos.
- Todos os **25 testes automatizados** (`npm test`) validam cálculo, KYC, jornada, recibo, carteira, regressões e integridade.

---

## Créditos e Aviso Final

- **Grupo STITCH** — Hacklab Glina 2026 (Desafio D-2: *"Quanto vira em dólar?"*)
- **Licença:** MIT ([LICENSE](LICENSE))
- **Aviso obrigatório:** *Simulação educativa. Não movimenta dinheiro nem representa uma oferta de investimento.*
