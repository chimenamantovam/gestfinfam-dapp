# Categorias


![Tela de Categorias](./img/categorias.png)



## 1. Objetivo

A funcionalidade **Categorias** permite organizar e controlar os gastos da família por meio da criação de áreas específicas (como “Mercado”, “Saúde”, “Lazer”).

Cada categoria possui um limite mensal e um token associado, garantindo que os gastos sejam planejados, rastreáveis e impossíveis de ultrapassar o limite definido.

O objetivo é permitir que o responsável estabeleça regras de controle financeiro e que os demais membros utilizem essas categorias de forma segura e transparente.


---


## 2. Permissões

| Ação                  | Quem pode                       | O que faz                                        |
| --------------------- | ------------------------------- | ------------------------------------------------ |
| Criar categoria       | (OWNER)                         | Cria nova categoria.                             |
| Atualizar categoria   | (OWNER)                         | Altera nome, limite mensal e token da categoria. |
| Desativar categoria   | (OWNER)                         | Marca categoria como inativa.                    |
| Ativar categoria      | (OWNER)                         | Ativa uma categoria inativa.                     |
| Resetar ciclo mensal  | (OWNER)                         | Zera gastos da categoria e reinicia o período.   |
| Visualizar categorias | Membros autenticados da familia | Visualizam lista de categorias e seus limites.   |

Consulte: [Modelo de Papéis](./perfis.md)


---


## 3. Regras de Negócio

### 3.1. Criação
- O nome da categoria é obrigatório
- O limite mensal deve ser maior que zero
- O token deve ser válido e permitido pelo sistema (nativo setado no inicio do sistema ou ERC-20 cadastrado)
- Toda nova categoria nasce **ativa**
- O contador de gastos mensais inicia zero


### 3.2. Atualização
- Apenas categorias **ativas** podem ser atualizadas
- É permitido alterar, nome, limite e token.
- Continua valendo a regra: limite deve ser maior que zero


### 3.3. Ativação / Desativação
- Desativar não apaga os dados; apenas impede uso em novos gastos
- Reativar deixa a categoria utilizável novamente
- O histórico não é perdido ao desativar


### 3.4. Limite Mensal
- O sistema impede gastos que ultrapassem o limite definido
- A cada mês, o ciclo pode ser:
  - resetado automaticamente pelo contrato
  - resetado manualmente pelo OWNER através do botão de "Resetar ciclo"


### 3.5. Token Associado
- Cada categoria deve possuir um token único para definir o tipo de saldo gastável
- Podem ser token nativo ou ERC-20 permitido no fundo da família
- Alterar o token redefine a forma como o limite é calculado.


### 3.6. Resetar Período
- Ao resetar o ciclo:
  - o valor gasto mensalmente é zerado
  - a data de início do ciclo é atualizada para o momento do reset.


---


## 4. Como funciona a funcionalidade Categorias

### 4.1. Criar Categoria
- O OWNER acessa a àrea de Categorias
- Informa o nome da categoria, o limite mensal e escolhe o token que será utilizado
- Confirma a criação
- A categoria passa a estar ativa e disponível para uso imediato


### 4.2. Atualizar Categoria
- O OWNER pode alterar:
  - Nome
  - Limite mensal
  - Token vinculado
- As atualizações passam a valer imediatamente
- Não é permitido definir limite igual ou menor que zero


### 4.3. Desativar Categoria
- Quando uma categoria não deve mais ser utilizada, o OWNER pode desativá-la
- Categorias desativadas **não aparecem** para seleção de gastos
- O histórico e os valores acumulados são preservados


### 4.4. Ativar Categoria
- O OWNER pode ativar categoria previamente desativadas
- Ao ativar:
  - ela volta a aparecer para seleção de gastos
  - retorna o uso normal dentro das regras de limite


### 4.5. Resetar Ciclo Mensal
- Utilizado quando é necessário zerar os gastos acumulados da categoria
- O OWNER pode acionar a função manualmente
- Após o reset:
  - o total gasto volta para zero
  - um novo ciclo mensal inicia imediatamente
  

### 4.6. Visualização das Categorias
- Todos os membros podem visualizar:
  - nome da categoria
  - token associado
  - limite mensal
  - total gasto no ciclo
  - status (ativa ou desativada)

Isso garante transparência e auxilia na tomada de decisão