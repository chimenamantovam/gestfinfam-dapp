# Requisições de Gasto


![Tela de Requisições](./img/Requisicao1_SPENDER.png)


## 1. Objetivo

A funcionalidade **Requisições** permite que membros da família solicitem autorização para realizar despesas **fora do seu limite automático**, mantendo o controle financeiro sem bloquear situações excepcionais.

O objetivo principal é permitir **flexibilidade com responsabilidade**, garantindo que gastos não planejados, emergenciais ou pontuais possam acontecer **mediante aprovação**, sem comprometer os limites mensais e as regras de autonomia definidas para cada membro.


---


## 2. Permissões

| Ação                   | Quem pode                       | Descrição                                                                   |
| ---------------------- | ------------------------------- | --------------------------------------------------------------------------- |
| Criar Requisição       | (SPENDER)                       | Solicita autorização para um gasto específico                               |
| Aprovar Requisição     | (OWNER)                         | Autoriza o gasto solicitado transferindo o valor para o solicitante         |
| Negar Requisição       | (OWNER)                         | Rejeita o pedido e informa o motivo                                         |
| Cancelar Requisição    | (SPENDER)                       | Cancela sua própria requisição ainda não analisada                          |
| Visualizar Requisições | Membros autenticados da familia | Acompanha o status das solicitações (pendente, aprovada, negada, cancelada) |


Consulte: [Modelo de Papéis](./perfis.md)


---


## 3. Regras de Negócio

### 3.1. Quando usar Requisição
- A requisição deve ser utilizada quando:
  - o membro **não possui allowance suficiente**
  - o gasto foge do padrão mensal
  - a despesa exige avaliação ou consenso
- Trata-se de uma exceção (educacional, emergencial, pontual)
- Requisições **não substituem** o gasto direto — elas complementam o sistema.


### 3.2. Relação com Allowance
- Requisições **não utilizam o allowance do membro.**
- O allowance representa **autonomia pré-aprovada**, ou seja:
  - gastos que o membro pode fazer sozinho
  - sem intervenção de outro responsável
- Quando uma requisição é aprovada:
  - o gasto é executado normalmente 
  - o valor não reduz o allowance
  - o limite mensal da categoria é respeitado

**Motivo**:
Requisições representam **exceções aprovadas manualmente**, não gastos automáticos. Misturar requisições com allowance enfraqueceria o controle e incentivaria limites inflados.


### 3.3. Aprovação e Controle
- Toda requisição nasce com status **Pendente**
- 
- Apenas o Owner pode:
  - sprovar
  - negar

- Uma vez decidida, a requisição não pode ser alterada
- Cada decisão gera eventos rastreáveis para auditoria
  
 
### 3.4. Categorias e Limites
- Toda requisição está vinculada a uma categoria
- 
- Ao ser aprovada:
  - o valor é contabilizado na categoria correspondente
  - o limite mensal da categoria é validado
  
- Requisições não permitem ultrapassar o limite da categoria


### 3.5. Cancelamento
- O próprio solicitante pode cancelar a requisição
- Apenas enquanto ela estiver pendente
- Requisições canceladas não geram impacto financeiro


---


## 4. Como Funcionam as Requisições

### 4.1. Criação da Requisição
- O membro acessa a área de gastos
- Seleciona a categoria
- Informa:
  - valor desejado
  - observação (nota)
- O sistema registra a requisição como Pendente


### 4.2. Listagem 
- O membro visualiza as requisições contendo:
  - quem criou a requisição
  - categoria
  - valor
  - situação (Pendente, Aprovado, Negado, Cancelado)
  - ações diponíveis
- O usuário pode filtrar as requisições por **status**
- A lista e atualizada automaticamente após qualquer ação  


### 4.3. Análise da Requisição
- O Owner visualiza todas as requisições pendentes
- Para cada requisição, pode:
  - aprovar
  - negar, informando o motivo


### 4.4. Aprovação
- Ao aprovar:
  - o pagamento é executado
  - o valor é transferido ao destinatário
  - o gasto é registrado como despesa do membro solicitante
  - a categoria é atualizada
- O allowance do membro permanece inalterado


### 4.5. Negativa
- Ao negar:
  - nenhum valor é transferido
  - a requisição é encerrada
  - o motivo da negativa fica registrado


### 4.6. Cancelamento pelo Solicitante
- Enquanto a requisição estiver **Pendente:**
  - o próprio solicitante pode cancelá-la
- Ao cancelar:
  - nenhum valor é movimentado
  - o status muda para **Cancelado**
- Requisições já analisadas não podem ser canceladas.
  

### 4.5. Acompanhamento
- O solicitante pode acompanhar:
  - status da requisição
  - histórico de decisões
- O sistema mantém registro completo para transparência e auditoria