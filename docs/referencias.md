# Referências Comentadas e Termos de Estudo

> *Pesquisa e revisão de referência: 28/10/2026 (materiais de apoio do Desafio D-2 — Hacklab Glina 2026). Referências externas podem mudar ao longo do tempo.*

---

## Referências Comentadas

1. **Banco Central do Brasil — Valor Efetivo Total (VET)**  
   - **Link:** https://www.bcb.gov.br/meubc/faqs/p/o-que-e-valor-efetivo-total-vet  
   - **Idioma:** Português  
   - **Como usamos no projeto:** Explica como a taxa de câmbio, tarifas e tributos compõem o custo efetivo da operação cambial. No **Rota Global**, ajuda a diferenciar o custo da troca de moeda (câmbio + spread + IOF simulado) das cobranças posteriores da estrutura (`US$ 10,00`).

2. **FATF / GAFI — Guidance on Digital Identity**  
   - **Link:** https://www.fatf-gafi.org/content/dam/fatf/documents/recommendations/Guidance-on-Digital-Identity.pdf  
   - **Idioma:** Inglês (PDF)  
   - **Como usamos no projeto:** Referência conceitual sobre identificação, verificação e diligência do cliente (*KYC / Customer Due Diligence*). Não constitui lista universal obrigatória para o protótipo — fundamenta a separação didática do nosso checklist fictício (`TESTE-001`) em [kyc-documentos.json](file:///home/vtbvn/.gemini/antigravity/scratch/stitch-rota-global/data/kyc-documentos.json).

3. **Python — Aritmética Decimal (`decimal`)**  
   - **Link:** https://docs.python.org/3/library/decimal.html  
   - **Idioma:** Inglês  
   - **Como usamos no projeto:** Trata da precisão numérica e das regras de arredondamento em cálculos financeiros. No motor em JavaScript ([simulador.js](file:///home/vtbvn/.gemini/antigravity/scratch/stitch-rota-global/src/engine/simulador.js)), aplicamos a mesma preocupação com arredondamento explícito em centavos (`roundCents`) por etapa e arredondamento inteiro para baixo na compra de cotas (`Math.floor`), evitando desvios de ponto flutuante e mantendo as contas conferíveis em planilha ou cálculo manual.

---

## Termos para Aprofundamento

- `Banco Central VET custo efetivo câmbio`
- `aritmética decimal arredondamento financeiro`
- `KYC identificação verificação diligência`
