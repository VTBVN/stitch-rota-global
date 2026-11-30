# Checklist e Documentos KYC Fictícios

> *Simulação educativa. Todos os dados cadastrais abaixo são fictícios (`TESTE-001`), sem CPF válido, sem imagem de documento real e sem assinatura de terceiro.*

## Princípio de Separação: Pendência Documental ≠ Cobrança

No desafio **D-2 — "Quanto vira em dólar?"** do Hacklab Glina 2026, o usuário precisa enxergar claramente os documentos didáticos da operação simulada e saber se cada item está **`recebido`**, **`pendente`** ou **`precisa de revisão`**, junto com uma orientação compreensível.

Regras centrais de interface e modelagem:
- **Pendências ou revisões documentais aparecem em seção separada do cálculo de custos.**
- Uma situação cadastral pendente ou inconsistente **nunca aparece como desconto financeiro, multa ou taxa** nem representa aprovação real de identidade.
- O conjunto utiliza identificador sintético **`TESTE-001`**, endereço inventado e declaração fictícia de origem dos recursos, definidos em [kyc-documentos.json](file:///home/vtbvn/.gemini/antigravity/scratch/stitch-rota-global/data/kyc-documentos.json).

---

## Documentos Simulados (Identificador `TESTE-001`)

| Documento | Status padrão na demonstração | Impacta o cálculo de custos? | Próxima ação / Orientação |
| --- | --- | --- | --- |
| **Ficha Cadastral Simplificada (Fictícia — `TESTE-001`)** | `recebido` | Não | Nenhuma ação necessária — ficha sintética recebida na simulação. |
| **Comprovante de Endereço Inventado (Fictício)** | `recebido` | Não | Nenhuma ação necessária — endereço inventado confirmado para o cenário demonstrativo. |
| **Declaração de Origem dos Recursos (Fictícia)** | `pendente` | Não | Informar na declaração simulada a origem fictícia dos recursos (ex.: reserva de salário) para concluir o checklist cadastral. |

---

## Os 3 Casos de Teste KYC do Protótipo

O arquivo [kyc-documentos.json](file:///home/vtbvn/.gemini/antigravity/scratch/stitch-rota-global/data/kyc-documentos.json) também define os 3 casos didáticos para testar a interface e o entendimento do usuário:

1. **Todos os documentos presentes (`todos_presentes`):** Os três itens com status `recebido` e checklist completo.
2. **Comprovante ausente (`comprovante_ausente`):** Ficha `recebido`, Declaração `recebido` e Comprovante de Endereço `pendente` (com orientação para enviar um comprovante fictício recente, mantendo os cálculos inalterados).
3. **Dados inconsistentes (`dados_inconsistentes`):** Declaração de Origem com status `precisa de revisão` devido a divergência fictícia em relação à ficha `TESTE-001`, orientando revisão cadastral sem qualquer impacto financeiro.

---

## Como Explicar ao Usuário

- **Por que esses documentos aparecem?** Em operações reais de câmbio e investimento internacional, instituições financeiras precisam cumprir etapas de verificação cadastral (*KYC — Know Your Customer* — identificação, verificação e diligência).
- **O que acontece se houver pendência ou revisão?** Na simulação, a pessoa continua podendo simular e conferir toda a conta normalmente. A sinalização indica apenas o passo cadastral necessário, separado de qualquer cobrança.
