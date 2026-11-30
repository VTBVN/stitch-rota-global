# Declaração de Uso de Inteligência Artificial

**Projeto:** Rota Global — Investimento Demonstrativo  
**Grupo:** STITCH  
**Desafio:** D-2 — “Quanto vira em dólar?” (Hacklab Glina 2026)

---

## 1. Ferramentas de IA Utilizadas

*(Atualizar esta tabela antes da entrega final com todas as ferramentas efetivamente usadas pela equipe.)*

| Ferramenta / Modelo | Finalidade de uso | Etapas apoiadas |
| --- | --- | --- |
| ChatGPT / Antigravity | Apoio na leitura do edital, estruturação pedagógica das explicações em 5 perguntas, modelagem dos cenários fictícios, criação da estrutura inicial do repositório e testes do motor de cálculo. | Ideação, documentação técnica, motor de cálculo (`src/engine/simulador.js`) e testes (`tests/simulador.test.mjs`). |

---

## 2. Revisão e Responsabilidade da Equipe

- Todos os textos educativos, fórmulas matemáticas e parâmetros fictícios foram revisados pela equipe **STITCH**.
- Os percentuais e valores utilizados na simulação (`1%` de IOF simulado, `2%` de spread, `US$ 10,00` de taxa da estrutura e cotações de referência `R$ 5,00` e `R$ 5,50`) são explicitamente identificados como parâmetros didáticos fictícios.
- Os cálculos determinísticos são verificados por testes automatizados (`npm test`), sem dependência de geração probabilística em tempo de execução.
