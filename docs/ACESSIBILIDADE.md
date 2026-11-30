# Verificação de acessibilidade — Rota Global

> Simulação educativa. Não movimenta dinheiro nem representa uma oferta de investimento.

Data: 30/11/2026. Aplicação servida localmente por `scripts/serve.mjs`, Chrome headless, sem dependências externas carregadas pela aplicação.

## Automação de regras

Foi executado axe-core 4.13.0, disponível no ambiente de auditoria, injetado somente na sessão de teste. Escopo: documento renderizado, tags `wcag2a`, `wcag2aa`, `wcag21aa` e `best-practice`.

Resultado após as correções: **zero violações e nenhuma verificação inconclusiva na execução final**. Uma execução intermediária teve `color-contrast` inconclusivo; após os ajustes finais de texto e região de status, isso não se repetiu. Esse resultado não certifica conformidade integral com WCAG AA. O Lighthouse não foi repetido nesta revisão; a nota histórica 100 não é evidência das alterações atuais.

## Interações verificadas no navegador

A verificação usou Chrome DevTools Protocol para preencher campos, enviar formulários, clicar controles, despachar teclas e consultar o DOM. Foram observados:

- Seis abas com seis painéis existentes, relações `aria-controls` válidas e somente um painel visível. End, Home, seta direita e seta esquerda atualizam seleção, foco e painel.
- Alternar KYC preserva o foco no botão do caso correspondente e atualiza uma região `role="status"`, `aria-live="polite"`, com os estados dos documentos. O cálculo permanece separado de KYC.
- As três pistas atualizam o rótulo dos controles nas duas atividades. Acertos após pistas e sem consulta nesta tentativa exibem mensagens diferentes.
- A atividade rejeita sobra vazia e evita repetir a combinação atual de aporte e cenário quando há outra disponível.
- Entradas grandes da auditoria, incluindo texto com 311 dígitos, renderizam sem exceção de JavaScript.
- Sem transbordamento horizontal da página em larguras CSS de 320, 360, 640 e 1280 px. Tabelas mantêm contêineres com rolagem horizontal.
- Sem transbordamento ao ampliar a fonte raiz a 200% em janela de 640 px. A largura de 640 px também exercita o reflow equivalente a uma janela de 1280 px com zoom de 200%; o zoom nativo da interface do navegador não foi operado.
- Os controles visíveis medidos tiveram largura e altura de pelo menos 44 px.
- Sem exceções JavaScript e sem requisições externas da aplicação durante os fluxos exercitados.

## Inspeção do código

Há foco `:focus-visible`, redução de movimento por `prefers-reduced-motion`, labels nos campos, aviso educativo persistente e feedback com texto e ícone além de cor. As regras estão em [styles.css](../src/ui/styles.css). Os campos principais de aporte têm mensagem de erro associada; não se afirma que todos os campos têm `aria-describedby` ou `aria-invalid`.

## Verificação manual e limites

Não houve teste humano com leitor de tela, dispositivo físico, zoom nativo ou participantes nesta rodada. Confirmar leitura dos anúncios KYC e feedbacks, ordem de navegação, contraste nos demais estados e condições de uso, foco durante rolagem e impressão. As verificações automatizadas de DOM e teclado não substituem esses testes.

A compreensão dos termos e a aprendizagem independente continuam pendentes do protocolo [VALIDACAO.md](VALIDACAO.md). Os campos de resultados devem permanecer em branco até sessões reais.
