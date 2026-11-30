# Plano de Execução — Rota Global (Grupo STITCH)

> *Simulação educativa. Não movimenta dinheiro nem representa uma oferta de investimento.*

**Projeto:** Rota Global — Desafio D-2 ("Quanto vira em dólar?") — Hacklab Glina 2026  
**Prazo final de entrega:** 04/12/2026 às 23h59 (horário de Brasília)  
**Repositório:** `VTBVN/stitch-rota-global` (mantido privado até revisão final e alteração manual de visibilidade pelo time)

---

## Arquitetura Alvo

```text
stitch-rota-global/
├── index.html                        # Aplicação estática offline-first (HTML semântico)
├── package.json                      # Scripts start (servidor estático) e test (node --test)
├── LICENSE                           # Licença MIT + nota sobre o edital Hacklab Glina 2026
├── README.md                         # Documentação principal e instruções de execução
├── .github/workflows/pages.yml       # Publicação automática no GitHub Pages
├── data/
│   ├── parametros.json               # Fonte única de parâmetros (versaoTabela: "1.0.0")
│   └── kyc-documentos.json           # Checklist KYC fictício (TESTE-001), isolado do cálculo
├── scripts/
│   └── serve.mjs                     # Servidor HTTP estático local sem dependências externas
├── src/
│   ├── calculo/
│   │   ├── dinheiro.js               # Aritmética BigInt em centavos inteiros, parser e formatação pt-BR
│   │   └── simulador.js              # Pipeline completo, comparação A×B, carteira e recibo em texto
│   ├── conteudo/
│   │   ├── abas.js                   # Abas de aprofundamento (6 temas × 5 perguntas com números ao vivo)
│   │   ├── atividades.js             # "Onde você acha que seu dinheiro mudou?" + "Situação nova" (3 pistas)
│   │   └── carteira.js               # Explicação dólar × reais e acontecimentos da carteira
│   └── ui/
│       ├── styles.css                # Estilos responsivos mobile-first, contraste WCAG AA+, print
│       ├── app.js                    # Orquestração da interface e gerenciamento de estado
│       ├── recibo.js                 # Renderização do simulador, recibo e tabela de parâmetros
│       ├── comparacao.js             # Renderização da comparação lado a lado (Cenário A × B)
│       ├── abas.js                   # Renderização acessível das abas (tablist/tabpanel + teclado)
│       ├── atividades.js             # Renderização das atividades interativas e pistas em 3 níveis
│       ├── carteira.js               # Renderização da carteira simulada de 197 cotas
│       └── kyc.js                    # Renderização isolada do checklist KYC fictício (TESTE-001)
├── tests/
│   ├── calculo.test.mjs              # Testes unitários, limites, vírgula/ponto, valores altos e invariantes
│   ├── kyc.test.mjs                  # Isolamento estrito entre KYC e módulo de cálculo + ausência de CPF
│   └── integridade.test.mjs          # Aviso obrigatório, zero CDNs externas, conteúdos e situações novas
└── docs/
    ├── PLANO.md                      # Este plano de execução
    ├── DECISOES.md                   # Registro de decisões técnicas e matemáticas
    ├── ACESSIBILIDADE.md             # Auditoria automatizada e checklist WCAG AA
    ├── VALIDACAO.md                  # Protocolo de validação com pessoas que nunca investiram (em branco)
    ├── ROTEIRO-DEMO.md               # Roteiro de demonstração de 3 a 5 minutos
    ├── CHECKLIST-ENTREGA.md          # Passo a passo final para tornar público, publicar Pages e submeter
    └── (documentação complementar de referência e apoio)
```

---

## Etapas de Execução (11 Marcos)

1. **Inspeção e planejamento:** Registrar plano em [PLANO.md](file:///home/vtbvn/.gemini/antigravity/scratch/stitch-rota-global/docs/PLANO.md), decisões em [DECISOES.md](file:///home/vtbvn/.gemini/antigravity/scratch/stitch-rota-global/docs/DECISOES.md) e adicionar `LICENSE`.
2. **Fonte única e motor puro:** Atualizar `data/parametros.json` (`versaoTabela: "1.0.0"`) e implementar `src/calculo/dinheiro.js` + `src/calculo/simulador.js` em centavos inteiros (`BigInt`), cobrindo todos os casos em `tests/calculo.test.mjs`.
3. **Conteúdo pedagógico e servidor local:** Criar módulos `src/conteudo/` (6 abas de 5 perguntas, atividades com pistas de 3 níveis, carteira) e `scripts/serve.mjs`.
4. **Interface do simulador, recibo e comparação A × B:** Construir `index.html`, `src/ui/styles.css`, `src/ui/recibo.js`, `src/ui/comparacao.js` e núcleo de `src/ui/app.js`, incluindo tratamento explícito de aporte insuficiente.
5. **Abas de 5 perguntas e atividades interativas:** Implementar `src/ui/abas.js` e `src/ui/atividades.js` com navegação por teclado e toque (sem drag-and-drop, sem limite de tempo).
6. **Carteira simulada e checklist KYC fictício:** Implementar `src/ui/carteira.js` (4 acontecimentos de 197 cotas) e `src/ui/kyc.js` (`TESTE-001` com os 3 casos).
7. **Testes de isolamento KYC e integridade:** Criar `tests/kyc.test.mjs` e `tests/integridade.test.mjs` e validar `npm test` 100% verde.
8. **Acessibilidade e revisão de linguagem simples:** Auditar via ferramenta automatizada em navegador headless e registrar em [ACESSIBILIDADE.md](file:///home/vtbvn/.gemini/antigravity/scratch/stitch-rota-global/docs/ACESSIBILIDADE.md), garantindo linguagem simples sem jargão sem explicação.
9. **Validação com usuários:** Criar [VALIDACAO.md](file:///home/vtbvn/.gemini/antigravity/scratch/stitch-rota-global/docs/VALIDACAO.md) com protocolo de observação e tabelas em branco para preenchimento pela equipe.
10. **Publicação e documentação:** Configurar GitHub Pages (`.github/workflows/pages.yml`), atualizar `README.md` completo e criar [ROTEIRO-DEMO.md](file:///home/vtbvn/.gemini/antigravity/scratch/stitch-rota-global/docs/ROTEIRO-DEMO.md).
11. **Checklist de entrega e varredura final:** Criar [CHECKLIST-ENTREGA.md](file:///home/vtbvn/.gemini/antigravity/scratch/stitch-rota-global/docs/CHECKLIST-ENTREGA.md), executar varredura de dados sensíveis/dependências externas, manter o repositório **privado** e fazer push para `origin main`.
