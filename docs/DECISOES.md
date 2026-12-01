# Registro de Decisões Técnicas — Rota Global (Grupo STITCH)

> *Simulação educativa. Não movimenta dinheiro nem representa uma oferta de investimento.*

Este documento registra as decisões autônomas de arquitetura, matemática, interface e publicação tomadas durante o desenvolvimento do **Rota Global**.

---

## 1. Stack e Funcionamento Offline

- **Decisão:** Utilizar **HTML5 semântico + CSS3 + JavaScript ES Modules puro**, sem bundler, sem framework externo e sem CDNs ou serviços externos em tempo de execução (os JSONs são obtidos do próprio servidor).
- **Justificativa:**
  - Elimina qualquer dependência externa de runtime (funciona 100% offline e sem etapa obrigatória de compilação).
  - Roda diretamente no **GitHub Pages** e localmente via `npm start` (`node scripts/serve.mjs`) ou `python3 -m http.server`.
  - Mantém o código pequeno, auditável e fácil de revisar por qualquer membro do grupo STITCH ou avaliador do Hacklab Glina 2026.
- **Nota sobre abertura direta via `file://`:** Navegadores modernos bloqueiam `fetch()` e `<script type="module">` sob `file://` por política CORS. Para acolher quem abrir `index.html` diretamente no explorador de arquivos, a página inclui um aviso explicativo automático indicando o comando `npm start` ou `python3 -m http.server`.

---

## 2. Aritmética Exata em Centavos Inteiros (`BigInt`)

- **Decisão:** Implementar toda a aritmética monetária em `src/calculo/dinheiro.js` e `src/calculo/simulador.js` usando **`BigInt` em centavos inteiros** (1 real ou 1 dólar = `100n` centavos) com arredondamento **half-up** em cada etapa do pipeline.
- **Justificativa:**
  - Elimina erros binários de ponto flutuante (`0.1 + 0.2 !== 0.3`) e perda de precisão em valores muito grandes (ex.: `R$ 1.000.000.000,00`).
  - Garante que a propriedade estrutural $\text{cotas} \times 10{,}00 + 10{,}00 + \text{sobra} = \text{convertido}$ feche **centavo por centavo** para qualquer aporte concluído.
  - Não usa APIs exclusivas de Node.js (`node:fs`, `node:path`) dentro de `src/calculo/`, permitindo importar exatamente o mesmo módulo no navegador e no `node --test`.

---

## 3. Entrada Flexível em Reais (`parseValorMonetario`)

- **Decisão:** Aceitar entradas com vírgula decimal (`"10.200,00"`, `"10200,50"`), ponto decimal (`"10200.50"`, `"103.01"`), espaços e prefixo `"R$"` opcional. O simulador rejeita valores menores ou iguais a zero; o parser rejeita texto inválido (`"abc"`, `"R$ dez"`) e formatos com múltiplos separadores inválidos.
- **Justificativa:** Quem usa teclado brasileiro alterna naturalmente entre ponto e vírgula. Suportar os dois padrões reduz atrito sem comprometer a validação rigorosa.

---

## 4. Parâmetros Exatos dos 4 Acontecimentos da Carteira (197 Cotas)

- **Problema a conferir:** Reproduzir exatamente os 4 valores da carteira simulada a partir de `197` cotas adquiridas no Cenário A (`R$ 10.200,00`, cota inicial `US$ 10,00`, dólar de referência inicial `R$ 5,00`).
- **Parâmetros verificados matematicamente e salvos em `data/parametros.json`:**
  1. **Registro inicial:** `197 × US$ 10,00 = US$ 1.970,00`; `US$ 1.970,00 × R$ 5,00 = R$ 9.850,00`.
  2. **Só a cota sobe (+10%):** cota = `US$ 11,00`, câmbio = `R$ 5,00` → `197 × 11,00 = US$ 2.167,00`; `2.167,00 × 5,00 = R$ 10.835,00`.
  3. **Só o dólar cai (-10%):** cota = `US$ 10,00`, câmbio = `R$ 4,50` → `197 × 10,00 = US$ 1.970,00`; `1.970,00 × 4,50 = R$ 8.865,00`.
  4. **A cota sobe (+10%) e o dólar cai (-10%):** cota = `US$ 11,00`, câmbio = `R$ 4,50` → `197 × 11,00 = US$ 2.167,00`; `2.167,00 × 4,50 = R$ 9.751,50` (`-1%` exato sobre `R$ 9.850,00`, pois `1,10 × 0,90 = 0,99`).

---

## 5. Situações Novas para Validação de Aprendizagem

- **Decisão:** Armazenar um catálogo `situacoesNovas` dentro de `data/parametros.json` (exemplos e parâmetros financeiros centralizados no JSON), alternando cenários (ex.: `R$ 2.040,00` no Cenário B, `R$ 1.020,00` no Cenário A, `R$ 1.400,00` no Cenário B) para que a pessoa resolva um caso novo sozinha após praticar.
- **Justificativa:** Atende ao critério eliminatório do edital (*"consegue resolver uma situação nova sem ajuda"*), sem repetir apenas os números do exemplo principal.

---

## 6. Isolamento Estrito do KYC Fictício

- **Decisão:** Manter `data/kyc-documentos.json` totalmente isolado de `src/calculo/`. O motor de cálculo nunca recebe, lê ou referencia dados de KYC. Somente `src/ui/kyc.js` exibe os 3 casos (`todos_presentes`, `comprovante_ausente`, `dados_inconsistentes`) com o identificador sintético `TESTE-001`.
- **Justificativa:** Garante por arquitetura — e por teste automatizado em `tests/kyc.test.mjs` — que nenhuma pendência cadastral altera tarifas, câmbio ou quantidade de cotas.

---

## 7. Acessibilidade e Interação Sem Fricção

- **Decisão:** Substituir qualquer mecânica de arrastar (*drag-and-drop*) ou temporizador na atividade *"Onde você acha que seu dinheiro mudou?"* por botões/seletores acessíveis por toque e teclado, acompanhados de ícone + rótulo textual (nunca cor isolada) e pistas progressivas em 3 níveis.
- **Justificativa:** Busca atender aos requisitos de acessibilidade, com alvos ≥ 44px, foco visível e movimento reduzido. As verificações realizadas e pendências estão em [ACESSIBILIDADE.md](ACESSIBILIDADE.md); não equivalem a certificação WCAG.

---

## 8. Licença do Repositório (`LICENSE`)

- **Decisão:** Adotar **Licença MIT** para o código-fonte do Grupo STITCH, registrando nota informativa sobre as regras de propriedade intelectual previstas no edital do **Hacklab Glina 2026** (cessão para os três primeiros colocados e licença de uso à organizadora para demais participantes).
- **Justificativa:** A licença MIT é amplamente aceita em hackathons de código aberto e mantém clareza jurídica durante a avaliação, enquanto preserva a transparência sobre o regulamento do evento.


## 9. Correções decorrentes da auditoria técnica

- Valores em centavos e contagens preservam exatidão até a apresentação. `fromCents` retorna número somente se a conversão de volta conserva os centavos e eles estão na faixa inteira segura; caso contrário retorna texto decimal. `fromInteger` usa texto fora da faixa inteira segura. Comparações de quantidades são calculadas em `BigInt`.
- O parser de números expande sua representação decimal, inclusive expoentes, sem `toFixed(6)`. Texto com ponto agrupado em milhares mantém a interpretação histórica (`1.020` = 1020); com vírgula decimal, `1,020` = 1,02. Para valores além da precisão numérica de JavaScript, a entrada deve ser textual.
- Os cartões de grid têm `min-width: 0`; tabelas mantêm rolagem interna e textos extensos podem quebrar linha.
- As seis abas mantêm painéis associados no DOM, com apenas o ativo visível. Trocar o caso KYC restaura o foco no botão correspondente e atualiza uma região de status.
- Pistas atualizam seus controles. O acerto distingue consulta de pistas nesta tentativa; isso não comprova, por si só, aprendizagem independente. A validação com participantes continua necessária.
- A escolha sequencial de desafios filtra a combinação atual de aporte/cenário quando existe alternativa. Ao mudar o desafio, respostas e pistas são reiniciadas.
- A explicação de variações da carteira deriva os percentuais dos resultados; os parâmetros financeiros da versão 1.0.0 foram preservados.

---

## 10. Nome da Organizadora, Marca e Personagem-Guia (`src/conteudo/marca.js`)

- **Grafia oficial da organizadora:** **`Glina`** (confirmada no edital oficial do *Hacklab Glina 2026*; a grafia incorreta `"Gina"` não deve ser usada em nenhum arquivo e é bloqueada por teste automatizado em `tests/integridade.test.mjs`).
- **Contexto de marca:** A **Glina** atua como empresa de plataforma e infraestrutura tecnológica para estruturação patrimonial cross-border e acesso a produtos financeiros internacionais. O projeto utiliza identidade visual própria do **Grupo STITCH** e cita a Glina apenas para situar o desafio (*"Hacklab Glina 2026 · Desafio D-2"*), sem sugerir parceria oficial, patrocínio ou endosso e sem reutilizar logos ou cores da organizadora.
- **Personagem-guia centralizada em `src/conteudo/marca.js`:**
  - Nome padrão adotado pelo projeto: **`"Stitch"`**, acompanhado por mascote original em **SVG inline** (bússola-globo na paleta própria do Grupo STITCH, sem referência visual ao Duolingo) com 5 expressões (`neutra`, `feliz`, `comemorando`, `pensativa`, `incentivando`).
  - **Como substituir por nome/ativos oficiais no futuro:** caso a equipe receba autorização e arquivos oficiais, coloque as 5 imagens em `/assets/marca/` (`neutra.svg`, `feliz.svg`, `comemorando.svg`, `pensativa.svg`, `incentivando.svg` ou extensões ajustadas em `arquivosMascote`) e atualize apenas `MARCA_CONFIG` (`nomeGuia` e `modoMascote: "arquivo_local"`) dentro de `src/conteudo/marca.js`.
