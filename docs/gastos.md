# Gastos


![Tela para Gastos](./img/gasto.png)

![Tela para Gastos](./img/gasto2.png)


## 1. Objetivo

A funcionalidade **Gastos** permite que membros autorizados realizem despesas diretamente a partir do fundo da família, respeitando:
- As categorias de gastos configuradas
- Os limites mensais da categoria
- O saldo (allowance) individual do membro
- As regras de segurança e permissões do contrato

O objetivo é permitir autonomia financeira aos membros designados com o perfil **SPENDER**, garantindo que nenhuma despesa ultrapasse os limites definidos pelo responsável e que todas as operações sejam **auditáveis, rastreáveis e protegidas contra uso indevido**, independentemente do frontend utilizado.


---


## 2. Permissões

| Ação              | Quem pode                       | O que faz                                                            |
| ----------------- | ------------------------------- | -------------------------------------------------------------------- |
| Visualizar gastos | Membros autenticados da familia | Visualiza categorias, limites, gastos e saldo disponível.            |
| Executar gastos   | (SPENDER)                       | Transfere fundos respeitando limite da categoria e limite(allowance) |


**Observações:**
- Apenas endereços com perfil **SPENDER** podem executar a função de gasto
- Ter perfil **OWNER** não concede permissão automática para gastar
- Membros pausados não podem executar gastos
- Se o contrato estiver pausado, nenhum gasto pode ser realizado

Consulte: [Modelo de Papéis](./perfis.md)


---


## 3. Regras de Negócio Detalhadas

### 3.1. Acesso e Autorização
- A função de gasto é pública (external), porém:
  - apenas endereços com SPENDER conseguem executar com sucesso
- O membro:
  - deve existir no sistema
  - não pode estar pausado
  - o contrato deve estar despausado
  - a categoria deve existir e estar ativa


### 3.2. Regras de Valor
- O valor do gasto:
  - deve ser maior que zero
  - não pode ultrapassar o limite(allowance) disponível do membro
  - não pode ultrapassar o limite mensal restante da categoria
- Caso qualquer uma dessas regras seja violada, a transação é revertida.


### 3.3. Regras de Categoria
- Cada gasto:
  - incrementa o total gasto da categoria
  - respeita o limite mensal
  - as categorias operam em ciclos de 30 dias
- Ao iniciar um novo ciclo:
  - o gasto acumulado é resetado automaticamente
  - um evento `CategoryReset` é emitido


### 3.4. Regras de Allowance
- Cada membro possui um limite(allowance) por:
  - categoria
  - token associado
- Ao executar um gasto:
  - o allowance é debitado automaticamente
  - o saldo nunca pode ficar negativo
- Caso o allowance seja insuficiente, o gasto é bloqueado

Evento emitido:
- `AllowanceDebited`


### 3.5. Regras de Transferência
- O endereço de destino:
  - deve ser válido
  - não pode ser address(0)
- A transferência pode ocorrer em:
  - token nativo 
  - ERC-20 permitido e ativo no fundo familiar
  - o contrato deve possuir saldo suficiente para concluir a operação
- Caso a transferência falhe, a transação é revertida.


### 3.6. Auditoria e Rastreabilidade
- Cada gasto executado com sucesso emite eventos on-chain:
  - `ExpenseExecuted`
  - `AllowanceDebited`
  - `CategoryReset` (quando aplicável)
- Esses eventos garantem auditoria completa, permitindo reconstrução precisa do histórico de gastos.


---


## 4. Como funciona a funcionalidade Gastos

### 4.1. Visualização das Categorias
- O membro acessa a área de Gastos
- O sistema exibe apenas categorias:
  - ativas
  - com limite(allowance) disponível
- Para cada categoria são exibidos:
  - nome
  - token associado
  - limite mensal
  - total gasto no ciclo
  - percentual do limite utilizado
  - saldo disponível do membro


### 4.2. Iniciar um Gasto
- O membro seleciona uma categoria
- Clica na ação Gastar
- O sistema abre o modal de registro de gasto


### 4.3. Validações no Frontend
- Antes de enviar a transação, o frontend valida:
  - valor maior que zero
  - endereço do destinatário válido
  - allowance suficiente do membro
  - limite mensal da categoria não ultrapassado
- Essas validações melhoram a experiência do usuário, mas não substituem as validações on-chain.


### 4.4. Execução do Gasto
- A chamada a função de gasto no contrato é acionada
- O contrato:
  - valida permissões e estado do membro
  - atualiza o gasto da categoria
  - debita o allowance do membro
  - transfere os fundos
  - emite eventos on-chain
- Após sucesso:
  - os saldos são atualizados
  - as categorias são recarregadas
  - o usuário recebe feedback visual