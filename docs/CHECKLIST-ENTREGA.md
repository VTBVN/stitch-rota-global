# Checklist Final de Entrega — Hacklab Glina 2026

> **Prazo final oficial:** `04/12/2026 às 23h59` (horário de Brasília)  
> **Atenção:** A mudança de visibilidade do repositório e o envio oficial na plataforma são ações manuais de responsabilidade da equipe.

---

## 1. O Que Já Está Pronto no Código

- [x] Motor puro em centavos inteiros `BigInt` ([dinheiro.js](../src/calculo/dinheiro.js), [simulador.js](../src/calculo/simulador.js)) lendo apenas [parametros.json](../data/parametros.json) (`versaoTabela: "1.0.0"`).
- [x] Interface estática offline (`index.html` + `src/ui/` + `src/conteudo/`), zero dependências externas, aviso obrigatório visível em todas as telas.
- [x] Suíte de testes automatizados (`npm test` — 20 testes; todos os cenários obrigatórios, fronteiras, formatos vírgula/ponto, valores grandes, carteira 4 eventos e isolamento KYC).
- [x] Auditoria de acessibilidade executada (axe-core 4.13.0: `0` violações; nenhuma verificação inconclusiva na rodada final; sem repetição atual do Lighthouse) documentada em [ACESSIBILIDADE.md](ACESSIBILIDADE.md).
- [x] Workflow de publicação no GitHub Pages configurado em [pages.yml](../.github/workflows/pages.yml).

---

- [ ] Concluir verificação manual de contraste e testes com leitores de tela, conforme [ACESSIBILIDADE.md](ACESSIBILIDADE.md).
- [ ] Conferir o vídeo final com até 3 minutos.

## 2. Ações Pendentes que Dependem de Você (Antes de 04/12/2026 23h59 BRT)

### Passo A — Realizar e registrar os testes reais com usuários
- [ ] Aplicar o roteiro de [VALIDACAO.md](VALIDACAO.md) com 3 a 5 pessoas que nunca investiram no exterior.
- [ ] Preencher a tabela em branco de [VALIDACAO.md](VALIDACAO.md) com os resultados reais observados e eventuais ajustes feitos.
- [ ] Fazer commit e push dessas anotações para `main`.

### Passo B — Revisar a declaração de uso de IA e gravar o Pitch
- [ ] Revisar [declaracao-uso-ia.md](declaracao-uso-ia.md) garantindo que todas as ferramentas usadas pela equipe estejam listadas.
- [ ] Gravar vídeo pitch de até **3 minutos** (ou preparar slides públicos) seguindo [ROTEIRO-DEMO.md](ROTEIRO-DEMO.md).

### Passo C — Eventual publicação futura (exige autorização da equipe)
O repositório deve permanecer **privado** durante esta revisão. As instruções abaixo descrevem uma eventual entrega futura e não autorizam alteração de visibilidade ou publicação. Somente após decisão explícita da equipe, para torná-lo público na interface do GitHub:
1. Acesse `https://github.com/VTBVN/stitch-rota-global` autenticado na conta `VTBVN`.
2. Clique em **Settings** (aba superior do repositório).
3. Role até a seção **Danger Zone** no final da página.
4. Em **Change repository visibility**, clique em **Change visibility** → escolha **Make public** → confirme digitando `VTBVN/stitch-rota-global`.

*(Alternativa via CLI, quando você decidir liberar: `gh repo edit VTBVN/stitch-rota-global --visibility public --accept-visibility-change-consequences`.)*

### Passo D — Ativar o GitHub Pages para a demo pública no navegador
1. No mesmo repositório no GitHub, vá em **Settings** → **Pages** (menu lateral esquerdo).
2. Em **Build and deployment → Source**, selecione **GitHub Actions**.
3. O workflow `.github/workflows/pages.yml` publicará automaticamente a demo estática em `https://vtbvn.github.io/stitch-rota-global/` (você pode acionar manualmente na aba **Actions → Publicar demo estática no GitHub Pages → Run workflow** após tornar o repo público).
4. Teste a URL pública no navegador (desktop e celular, sem login).

### Passo E — Enviar na plataforma do Hacklab Glina 2026
- [ ] Confirmar que o desafio selecionado na inscrição do **Grupo STITCH** é o **D-2 — "Quanto vira em dólar?"**.
- [ ] Submeter:
  - Link da demo pública no navegador (`https://vtbvn.github.io/stitch-rota-global/`);
  - Link do repositório público (`https://github.com/VTBVN/stitch-rota-global`);
  - Link público do vídeo pitch (até 3 min) ou slides;
  - Documentação técnica e declaração de uso de IA (já presentes no repositório).
