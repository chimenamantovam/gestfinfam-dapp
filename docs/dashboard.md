# Dashboard


![Tela do Dashboard](./img/dashboard.png)


## 1. Objetivo

O **Dashboard** é o painel central de visão geral do Fundo Familiar.

Ela consolida as principais informações financeiras e operacionais do sistema em um único local, permitindo que os membros acompanhem rapidamente a situação do fundo, os gastos, os limites e as requisições.

O objetivo é oferecer transparência, controle e tomada de decisão rápida, sem exigir que o usuário navegue por múltiplas telas ou entenda detalhes técnicos do contrato.


---


## 2. Permissões

| Ação                          | Quem pode                       | O que faz                                                                  |
| ----------------------------- | ------------------------------- | -------------------------------------------------------------------------- |
| Visualizar Dashboard          | Membros autenticados da familia | Acessa o painel geral do fundo familiar.                                   |
| Visualiza saldos do fundo     | Membros autenticados da familia | Consulta os saldos de todos os tokens do contrato.                         |
| Visualiza categorias          | Membros autenticados da familia | Consulta categorias e seus gastos, respeitando as regras de visisbilidade. |
| Visualiza requisições         | Membros autenticados da familia | Cosulta requisições recentes, conforme seu papel no sistema.               |
| Visualiza alertas do contrato | Membros autenticados da familia | Visualiza aviso de contrato pausado.                                       |

**Observação:**
O Dashboard é somente leitura. Nenhuma ação crítica (criar, aprovar ou pagar) é executada a partir dele.

Consulte: [Modelo de Papéis](./perfis.md)


---


## 3. Regras de Negócio

### 3.1. Visibilidade por Papel
- OWNER / GUARDIAN
  - Visualizam todas as informações do fundo:
    - saldos completos
    - todas as categorias
    - todas as requisições
- SPENDER
  - Visualiza apenas:
    - categorias nas quais possui allowance
    - suas próprias requisições
    - saldos globais do fundo (visão informativa)
  

### 3.2. Saldos do Fundo
O Dashboard exibe o saldo **real do contrato**, on-chain.
Inclui:
  - Token nativo
  - Tokens ERC-20 cadastrados
- Os valores são apresentados já normalizados (respeitando decimals).

**Importante:**
O saldo do fundo **não considera limites(allowances) nem limites de categorias** — é uma visão global de liquidez.


### 3.3. Requisições Pendentes
- O sistema calcula automaticamente a quantidade de requisições pendentes:
  - apenas requisições com status Pendente
  - apenas requisições ligadas a categorias ativas
- Regras:
  - SPENDER → conta apenas suas próprias requisições
  - OWNER / GUARDIAN → conta todas as requisições pendentes


### 3.4. Categorias no Dashboard
- Apenas categorias ativas entram nos cálculos de gasto.
- Para cada categoria, são exibidos:
  - nome
  - status (ativa ou inativa)
  - token associado
  - limite mensal
  - valor já gasto no período
  - percentual de uso do limite (barra de progresso)
- O percentual é calculado como:
  - `gasto / limite mensal`


### 3.5. Allowance do Membro
- Quando o usuário possui allowance em uma categoria, o Dashboard exibe:
  - total de allowance definido
  - valor ainda disponível para gasto
- Essas informações:
  - são individuais por membro
  - não afetam o saldo da categoria
  - não afetam o saldo do fundo


### 3.6. Últimas Requisições
- O Dashboard exibe as **3 requisições mais recentes**, ordenadas por data.
- Para cada requisição:
  - categoria
  - observação (nota)
  - status atual (Pendente, Aprovado, Negado, Cancelado)
- Regras de visibilidade:
  - SPENDER → apenas suas próprias requisições
  - OWNER / GUARDIAN → requisições de todos os membros


### 3.7. Estado do Contrato
- Caso o contrato esteja pausado:
  - um banner de alerta é exibido no topo do Dashboard
- O aviso informa que:
  - operações críticas estão temporariamente bloqueadas
  - a visualização continua disponível


---


## 4. Como funciona o Dashboard

### 4.1. Acesso ao Dashboard
- O usuário autenticado acessa a página inicial do sistema.
- O sistema valida:
  - wallet conectada
  - papel do usuário
- Após validação, o Dashboard é exibido.


### 4.2. Visualização do Fundo Familiar
- O sistema carrega:
  - token nativo
  - tokens ERC-20 cadastrados
- Para cada token:
  - símbolo
  - saldo atual no contrato

Essa área fornece uma visão imediata da liquidez disponível.


### 4.3. Indicador de Requisições Pendentes
- O sistema calcula automaticamente a quantidade de requisições pendentes.
- O número é exibido em destaque.
- Serve como alerta visual para tomada de ação fora do Dashboard.


### 4.4. Visualização de Gastos por Categoria
- O sistema lista as categorias aplicáveis ao usuário.
- É possível:
  - visualizar gastos
  - acompanhar o consumo do limite mensal
  - identificar categorias próximas do limite
- Existe um campo de busca para filtrar categorias por nome.


### 4.5. Visualização das Últimas Requisições
- O sistema exibe as 3 requisições mais recentes.
- Cada item mostra rapidamente:
 - contexto do gasto
 - situação atual
- Um botão permite navegar para a tela completa de requisições.