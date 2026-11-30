# Checklist e Documentos KYC Fictícios

> *Simulação educativa. Todos os dados cadastrais abaixo são fictícios e não representam envio real de documentos.*

## Princípio de Separação: Pendência Documental ≠ Cobrança

No desafio D-2 do Hacklab Glina 2026, o usuário precisa enxergar claramente os documentos exigidos em uma operação simulada e saber o que está **presente** ou **pendente**, junto com a **próxima ação recomendada**.

Regra central de interface e modelagem:
- **Pendências documentais aparecem em seção separada do cálculo de custos.**
- A ausência de um documento na simulação **não gera multa, tarifa extra nem alteração nas alíquotas ou na cotação**.
- Os dados estruturados deste checklist ficam em [kyc-documentos.json](file:///home/vtbvn/.gemini/antigravity/scratch/stitch-rota-global/data/kyc-documentos.json).

---

## Documentos Simulados no Protótipo

| Documento | Status na simulação | Impacta o cálculo de custos? | Próxima ação |
| --- | --- | --- | --- |
| **Ficha Cadastral Simplificada (Fictícia)** | Presente | Não | Nenhuma ação necessária — documento validado na simulação. |
| **Comprovante de Endereço Simulado** | Presente | Não | Nenhuma ação necessária — endereço confirmado para o cenário demonstrativo. |
| **Declaração de Origem dos Recursos (Fictícia)** | Pendente | Não | Confirmar na ficha simulada a origem fictícia dos recursos (ex.: reserva de salário) para liberar o registro completo da operação. |

---

## Como Explicar ao Usuário

- **Por que esses documentos aparecem?** Em operações reais de câmbio e investimento internacional, instituições financeiras precisam cumprir etapas de verificação cadastral (conhecidas como *KYC — Know Your Customer*).
- **O que acontece se houver pendência?** Na simulação, a pessoa continua podendo simular e conferir toda a conta normalmente. A pendência apenas sinaliza que, antes de concluir um registro formal, seria necessário completar o documento indicado.
