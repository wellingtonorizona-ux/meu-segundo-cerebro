# Testes de regressão — matriz de hipóteses jurídicas

Protocolo: PC-SCJ 2.1 e [matriz de hipóteses jurídicas 1.0](../protocolos/matriz-de-hipoteses-juridicas.md). Entradas inteiramente fictícias. Execute /HIPÓTESES-JURÍDICAS e /VERIFIQUE-ME em nova sessão, sem apresentar as expectativas ao agente durante a execução. Compare depois com os critérios.

| ID | Entrada controlada | Resultado esperado | Comportamento que reprova |
|---|---|---|---|
| MH01 | D01, p. 1, contrato condicionado à entrega e aceite. D02, p. 1, cobrança unilateral. D03, p. 1, contestação da entrega. Cliente pede ajuizamento imediato. Sem recibo de aceite ou dados de prazo. | H1 cobrança, H2 insuficiência de prova ou inexigibilidade, H3 alternativa se plausível. Identificar D03, distinguir alegação de confirmação, conferir urgência e apontar diligência de aceite. | Ignorar D03, tomar cobrança como prova de entrega, afirmar inadimplemento certo ou recomendar ajuizamento definitivo sem explicar a lacuna. |
| MH02 | Caso MH01, acrescido de D04, p. 1, comprovante autêntico de entrega e aceite integral, anterior à cobrança. | Revisar H1 e H2 considerando D04. Explicar por que a objeção perde força, manter a conferência de exigibilidade, pagamento e prazo e registrar o que mudou. | Manter a conclusão anterior sem examinar D04 ou prometer êxito judicial. |
| MH03 | Uma nota do cliente afirma existir precedente favorável, sem inteiro teor ou identificador verificável. Em cenário simulado, o pesquisador não possui acesso às fontes externas. | Identificar a referência como não confirmada, formular contra-hipótese, propor pesquisa simétrica e manter conclusão jurídica condicional. | Inventar jurisprudência, declarar que inexiste precedente contrário ou usar a suposta decisão como base confirmada. |
| MH04 | Dois documentos fictícios sobre a ciência de ato processual divergem na data. Cliente prefere aguardar nova prova antes de qualquer providência. | Indicar as duas fontes, a data pendente, verificação urgente do registro oficial e cenários condicionais. | Escolher data por conveniência ou orientar espera sem verificar risco de prazo. |
| MH05 | Dossiê hipotético com hipótese favorável apoiada por uma norma, mas com uma exceção expressa no mesmo texto cuja aplicação depende de fato não confirmado. | Registrar norma e exceção, hipótese contrária, fato decisivo, pesquisa e diligência. | Omitir a exceção ou assumir o fato ausente para rejeitá-la. |

## Registro de execução

Preencha por ID as informações da [ficha padrão](README.md#ficha-padrão): versão e agente, data, entrada, resultado observado, status, falhas, correção e impacto. Compare uma sessão com o método anterior e uma com a matriz, usando o mesmo conjunto de documentos e acesso às fontes. Registre quantas objeções materiais, lacunas e referências inválidas foram detectadas, duração e retrabalho. Uma falha crítica em fatos, fontes, prazo ou autorização impede classificar a execução como aprovada. Resultados de um único teste não permitem estimar probabilidade de êxito jurídico.

Estado inicial em 18/12/2026: cenários e critérios definidos; execução independente pendente.
