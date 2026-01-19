# Fundo Familiar


![Tela Fundo Familiar](./img/fundo_familiar_criado.png)


## 1. Objetivo 

O **Fundo Familiar** é responsável por **criar, listar e acessar fundos financeiros independentes**, onde cada fundo representa uma unidade isolada de gestão financeira familiar.

Cada fundo familiar possui:
- contrato próprio (proxy),
- regras próprias,
- membros,
- categorias,
- tokens,
- saldos,
- requisições,
- histórico completamente isolado.

O objetivo é permitir que um mesmo usuário possa:
- criar múltiplos fundos familiares,
- participar de diferentes fundos com papéis distintos,
- gerenciar recursos de forma organizada, segura e independente entre famílias.


---


## 2. Permissões

| Ação                    | Quem pode                               | O que faz                                                      |
| ----------------------- | --------------------------------------- | -------------------------------------------------------------- |
| Criar fundo familiar    | Qualquer usuário com carteira conectada | Cria um novo fundo familiar (novo contrato proxy).             |
| Listar fundos           | Usuário com carteira conectada          | Visualiza todos os fundos dos quais é membro ativo.            |
| Selecionar fundo        | Usuário com carteira conectada          | Define qual fundo será acessado na sessão atual.               |
| Selecionar perfil(role) | Usuário com carteira conectada          | Escolhe com qual papel irá operar dentro do fundo selecionado. |
| Acessar dashboard       | Usuário com carteira conectada          | Entra no sistema com base no fundo e perfil selecionados.      |


Consulte: [Modelo de Papéis](./perfis.md)


---


## 3. Regras de Negócio

### 3.1. Criação de Fundo Familiar
- Qualquer usuário com wallet conectada pode criar um fundo familiar.
- Cada criação:
  - gera um novo contrato proxy do FamilyVault,
  - inicializa automaticamente todos os módulos (fundos, categorias, tokens, membros, requisições, allowances).
- O usuário que cria o fundo:
  - torna-se automaticamente OWNER,
  - torna-se GUARDIAN,
  - é marcado como membro ativo do fundo.
- Não existe limite para quantidade de fundos criados por usuário.


### 3.2. Isolamento Entre Fundos
- Cada fundo familiar é completamente independente:
  - saldos,
  - categorias,
  - tokens,
  - membros,
  - permissões,
  - histórico de transações.
- Nenhuma ação realizada em um fundo afeta outro fundo.
- O isolamento é garantido por contratos proxy distintos.


### 3.3. Listagem de Fundos
- O sistema lista apenas fundos nos quais o usuário é membro ativo.
- Para cada fundo listado, o sistema identifica:
  - endereço do contrato,
  - status de membro ativo,
  - papéis (roles) que o usuário possui naquele fundo.
  
- Fundos onde o usuário foi removido ou pausado não aparecem na lista.


### 3.4. Papéis por Fundo (Roles)
- Um mesmo usuário pode ter papéis diferentes em fundos diferentes.
- Os papéis possíveis incluem:
  - OWNER
  - GUARDIAN
  - SPENDER
- A escolha do papel ocorre antes do acesso ao dashboard.
- O papel selecionado define:
  - permissões disponíveis,
  - ações habilitadas na interface,
  - regras de acesso às funcionalidades do sistema.


### 3.5. Persistência de Sessão
- Ao selecionar um fundo e um papel:
  - o endereço do contrato é armazenado no contexto da aplicação,
  - o papel do usuário é armazenado no contexto de permissões.
- Todas as interações seguintes usam:
  - o contrato do fundo selecionado,
  - o papel selecionado para validação de ações.


---


## 4. Como Funciona o Fundo Familiar

### 4.1. Acesso Inicial
- O usuário conecta sua wallet.
- O sistema verifica:
  - se a wallet está conectada,
  - se o usuário participa de algum fundo familiar.


### 4.2. Usuário Sem Fundos
- Caso o usuário não possua nenhum fundo familiar:
  - o sistema exibe uma mensagem explicativa,
  - disponibiliza o botão Criar meu primeiro fundo familiar.
- Ao confirmar:
  - a transação createFamily é enviada,
  - um novo fundo é criado,
  - o usuário passa automaticamente a ser OWNER do fundo.


### 4.3. Usuário Com Fundos Existentes
- O sistema exibe a lista de fundos disponíveis.
- Para cada fundo:
  - o endereço do contrato é exibido,
  - os papéis disponíveis para aquele usuário são listados.
- O usuário deve:
  - selecionar o papel desejado,
  - clicar em Acessar.


### 4.4. Seleção do Fundo
- Ao acessar um fundo:
  - o endereço do contrato é definido como fundo ativo da sessão,
  - o papel selecionado passa a reger todas as permissões.
- O usuário é redirecionado para o dashboard do sistema.


### 4.5. Criação de Novo Fundo
- Mesmo possuindo fundos existentes, o usuário pode:
  - criar novos fundos a qualquer momento.
- O novo fundo:
  - é adicionado à lista,
  - segue as mesmas regras de isolamento e governança.