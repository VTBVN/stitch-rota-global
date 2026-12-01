# Rota Global — Grupo STITCH

> **Simulação educativa. Não movimenta dinheiro nem representa uma oferta de investimento.**

Projeto desenvolvido pelo **Grupo STITCH** para o **Hacklab Glina 2026 — Desafio D-2: "Quanto vira em dólar?"** (prazo de entrega: `04/12/2026 às 23h59`, horário de Brasília).

> **Contexto do desafio:** A **Glina** é uma empresa de plataforma e infraestrutura tecnológica para estruturação patrimonial cross-border e acesso a produtos financeiros internacionais. O Rota Global adota identidade visual e personagem próprias do **Grupo STITCH**, citando a Glina apenas como contexto do evento, sem sugerir parceria oficial nem endosso.

---

## O Problema

Quem investe fora do país pela primeira vez envia reais (`BRL`), recebe cotas em dólar (`USD`) e frequentemente se pergunta: ***"para onde foi o meu dinheiro?"***

O projeto resolve cinco dores práticas:
1. **Custos pouco visíveis:** IOF simulado, spread cambial e taxa da estrutura atuam em etapas e moedas diferentes e precisam aparecer separados.
2. **Jargão difícil:** Termos como *remessa*, *câmbio*, *conta em dólar*, *spread*, *cotação efetiva* e *arredondamento* recebem tradução imediata e glossário tocável ao longo da trilha guiada pela **Stitch**. A compreensão real da linguagem ainda depende de validação com participantes.
3. **Falta de conferência:** Memória de cálculo linha a linha, na própria moeda e base de cada etapa, com links de volta aos módulos e opção de copiar ou imprimir o recibo.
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

## Principais Funcionalidades e Experiência Guiada pela Stitch

- **Personagem-guia Stitch e marca centralizada ([marca.js](src/conteudo/marca.js), [guia.js](src/ui/guia.js)):**
  - Mascote original provisória em SVG inline com **5 expressões** (`neutra`, `feliz`, `comemorando`, `pensativa`, `incentivando`), sempre com balões curtos (≤ 2 frases) em HTML real e opção **"Ocultar a guia"**.
- **Mapa visual e lições estilo Duolingo sem punição ([trilha.js](src/conteudo/trilha.js), [src/ui/trilha.js](src/ui/trilha.js), [progresso.js](src/progresso/progresso.js)):**
  - **Parte 1 (`#comecar`):** Campo único em reais, destino claro em USD, botões segmentados de cenário, exemplos rápidos e tratamento amigável de aporte insuficiente com valor mínimo sugerido.
  - **Parte 2 (`#aprender`):** Mapa visual em `<ol>` com **8 nós** (5 módulos na ordem do dinheiro + **Situação nova** + **Recibo** + **E se mudar?**) combinando ícone + rótulo + estilo de borda para cada estado (`Bloqueado`, `Disponível`, `Em andamento`, `Concluído`, `Pulado`), com navegação livre.
  - **Telas curtas por módulo:** explicação simples → acordeão opcional *"Quero entender melhor (5 perguntas)"* → 2 a 3 mini-atividades alternando os **6 formatos acessíveis** (banco de palavras por toque, verdadeiro/falso, escolha da conta certa, ordenação por *Subir/Descer*, classificação de movimento e digitar resultado com conta guiada) → tela comemorativa final. Fluxo `Verificar` → faixa acolhedora com motivo → `Continuar`, pistas em 3 degraus e `"Pular por enquanto"`.
  - **Gamificação não punitiva (`localStorage` local):** XP, sequência de acertos (que apenas recomeça ao errar sem tirar pontos), 6 conquistas, sons curtos via Web Audio **desligados por padrão** ([som.js](src/ui/som.js)), tema claro/escuro manual ou automático, `prefers-reduced-motion` e botão **"Apagar meu progresso"**.
- **Parte 3 (`#recibo`) e Encerramento (`#projecao`):** Diagrama *"O caminho do seu dinheiro"*, comprovante com link *"Rever este passo"*, comparação A × B, explicação própria local, projeção estritamente hipotética por faixas ([projecao.json](data/projecao.json), [src/calculo/projecao.js](src/calculo/projecao.js)) e os 4 acontecimentos de `197` cotas ([carteira.js](src/ui/carteira.js)).
- **Motor puro e KYC isolado:** Cálculos exatos em `BigInt` ([dinheiro.js](src/calculo/dinheiro.js), [simulador.js](src/calculo/simulador.js)) intactos desde a `v1.0.0`, e documentos fictícios `TESTE-001` sem CPF ([kyc-documentos.json](data/kyc-documentos.json), [kyc.js](src/ui/kyc.js)).
- **Limitações declaradas:** Simulação educativa com parâmetros, projeções e documentos 100% fictícios; não realiza remessas reais, não consulta cotações em tempo real e nunca faz previsão ou promessa de retorno.

### Como Substituir o Nome ou a Mascote da Guia por Arquivos Oficiais
1. Adicione as 5 expressões oficiais em `/assets/marca/` (`neutra.svg`, `feliz.svg`, `comemorando.svg`, `pensativa.svg`, `incentivando.svg`, ou outro formato de imagem local).
2. Edite **apenas** [src/conteudo/marca.js](src/conteudo/marca.js), atualizando `nomeGuia`, `arquivosMascote` (se mudar a extensão) e trocando `modoMascote: "svg_inline"` para `"arquivo_local"`.

---

## Documentação e Screenshots

- [PLANO.md](docs/PLANO.md) — Arquitetura e plano de execução
- [DECISOES.md](docs/DECISOES.md) — Matemática, stack, acessibilidade e configuração da marca/guia
- [PESQUISA-DESIGN.md](docs/PESQUISA-DESIGN.md) — Pesquisa UX (Wise, Duolingo, Zogo, Khan Academy, Brilliant.org, design systems) e licenças
- [DECISOES-DESIGN.md](docs/DECISOES-DESIGN.md) — Tokens, tema escuro, mapa visual, lições curtas e gamificação não punitiva
- [ACESSIBILIDADE.md](docs/ACESSIBILIDADE.md) — `axe-core` (0 violações em 11 rotas claras e 5 escuras), Lighthouse (`100/100`), teclado e limitações
- [VALIDACAO.md](docs/VALIDACAO.md) — Protocolo de teste e tabela em branco para validação com usuários
- [ROTEIRO-DEMO.md](docs/ROTEIRO-DEMO.md) — Roteiro de demonstração de 3 a 5 minutos
- [CHECKLIST-ENTREGA.md](docs/CHECKLIST-ENTREGA.md) — Passo a passo final para publicação e entrega
- [docs/screenshots/](docs/screenshots/) — Capturas em `1280px` e `360px`:
  - Mapa visual: [guia-mapa-desktop.png](docs/screenshots/guia-mapa-desktop.png) | [guia-mapa-mobile-360.png](docs/screenshots/guia-mapa-mobile-360.png)
  - Lição curta: [guia-licao-desktop.png](docs/screenshots/guia-licao-desktop.png) | [guia-licao-mobile-360.png](docs/screenshots/guia-licao-mobile-360.png)
  - Feedback de erro: [guia-feedback-erro-desktop.png](docs/screenshots/guia-feedback-erro-desktop.png) | [guia-feedback-erro-mobile-360.png](docs/screenshots/guia-feedback-erro-mobile-360.png)
  - Feedback de acerto: [guia-feedback-acerto-desktop.png](docs/screenshots/guia-feedback-acerto-desktop.png) | [guia-feedback-acerto-mobile-360.png](docs/screenshots/guia-feedback-acerto-mobile-360.png)
  - Situação nova: [guia-situacao-nova-desktop.png](docs/screenshots/guia-situacao-nova-desktop.png) | [guia-situacao-nova-mobile-360.png](docs/screenshots/guia-situacao-nova-mobile-360.png)
  - Recibo final: [guia-recibo-desktop.png](docs/screenshots/guia-recibo-desktop.png) | [guia-recibo-mobile-360.png](docs/screenshots/guia-recibo-mobile-360.png)
- [declaracao-uso-ia.md](docs/declaracao-uso-ia.md) e [referencias.md](docs/referencias.md)

---

## Precisão e limites da entrada

O motor calcula em centavos `BigInt`. Os campos monetários públicos retornam `number` quando há retorno exato aos centavos e texto decimal com duas casas nos demais casos. Contagens retornam número inteiro seguro ou texto inteiro. A interface e o recibo aceitam ambas as representações; cálculos posteriores devem usar `cents` ou converter com `toCents`, evitando operações aritméticas diretas sobre esses campos.

Entradas textuais preservam os dígitos informados, inclusive em valores maiores que a capacidade de `Number`. Números JavaScript são interpretados pela sua representação decimal disponível: precisão perdida antes da chamada não pode ser recuperada. Para valores grandes, use texto. Não foi imposto limite financeiro artificial; memória e capacidade do navegador continuam finitas.

O parser arredonda uma única vez para centavos. Por compatibilidade, `1.020` significa mil e vinte, enquanto `1,020` significa um real e dois centavos. Use duas casas decimais para evitar ambiguidade. Formatos numéricos científicos são aceitos quando recebidos como `number`; texto científico não é uma entrada monetária aceita.

A suíte possui 32 testes automatizados verdes (`npm test`). A verificação de navegador e suas limitações estão em [ACESSIBILIDADE.md](docs/ACESSIBILIDADE.md). Resultados reais com usuários continuam pendentes.

## Créditos e Aviso Final

- **Grupo STITCH** — Hacklab Glina 2026 (Desafio D-2: *"Quanto vira em dólar?"*)
- **Licença:** MIT ([LICENSE](LICENSE))
- **Aviso obrigatório:** *Simulação educativa. Não movimenta dinheiro nem representa uma oferta de investimento.*

> **Nota de visibilidade:** Este repositório é mantido **privado** durante a construção e revisão. A alteração para **público**, ativação do GitHub Pages e submissão no concurso devem ser feitas manualmente pela equipe seguindo [CHECKLIST-ENTREGA.md](docs/CHECKLIST-ENTREGA.md).
