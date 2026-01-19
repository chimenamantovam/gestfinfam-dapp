# Membros


![Tela de Membros](./img/membros.png)


## 1. Objetivo

A funcionalidade **Membros** tem como objetivo gerenciar as pessoas que possuem acesso ao sistema, definindo **quem pode realizar ações, quais permissões cada pessoa possui e se estão ativas ou bloqueadas.**

Ela garante que a operação financeira tenha **controle, segurança e rastreabilidade**, evitando que usuários sem permissão realizem ações críticas.


---


## 2. Permissões

| Ação             | Quem pode            | O que faz                         |
| ---------------- | -------------------- | --------------------------------- |
| Adicionar membro | (OWNER)              | Cria membro com uma ou mais roles |
| Atualizar role   | (OWNER)              | Troca ou adiciona permissões      |
| Remover membro   | (OWNER)              | Remove totalmente o membro        |
| Pausar           | (OWNER) / (GUARDIAN) | Bloqueia temporariamente o membro |
| Despausar        | (OWNER)              | Restaura o acesso do membro       |

**Observação:**
**(SPENDER)** é um membro comum que pode realizar transações, mas não gerencia outros membros.

Consulte: [Modelo de Papéis](./perfis.md)


---


## 3. Regras de Negócio 

### 3.1. Todo membro precisa ter pelo menos uma *role*
- OWNER, SPENDER ou GUARDIAN.
- Um membro pode ter mais de uma *role* ao mesmo tempo.
  

### 3.2. Somente membros marcados como ativos podem operar
- `isMember[addr]` precisa ser **true**.  
- Se for **false**, o sistema considera como inexistente.
  

### 3.3. Membro pausado não pode executar nenhuma ação
- `pausedMembers[addr] = true` bloqueia operações financeiras ou administrativas.  
- A pausa funciona como suspensão temporária, sem excluir o membro.
  

### 3.4. Um membro removido perde todas as suas roles
- Roles OWNER, SPENDER e GUARDIAN são totalmente apagadas.  
- Após a remoção, ele volta a ser “ninguém” no sistema.
  

### 3.5. OWNER — maior autoridade
- Pode criar, editar, pausar, despausar e remover qualquer membro.
  

### 3.6. GUARDIAN — supervisão
- Pode pausar membros, mas não pode criar ou excluir.  
- Serve como camada adicional de controle e emergência.
  

### 3.7. SPENDER — operacional
- Pode fazer solicitações e operações financeiras permitidas pelo sistema.  
- Não gerencia outros membros.
  

### 3.8. Consulta de Membro retorna:
- Se é membro ativo  
- Se está pausado  
- Quais *roles* possui  
  

Garante transparência e facilita auditorias internas.


---


## 4. Como funciona a funcionalidade Membros 

### 4.1. Cadastro de Membro
- O OWNER acessa a área de Membros e informa o endereço da pessoa.  
- Seleciona as roles que ela deve possuir.  
- Confirma a criação.  
- O novo membro passa a ter acesso imediato.
  

### 4.2. Atualização de Permissões (Roles)
O OWNER pode adicionar ou remover roles de qualquer membro.


**Exemplos:**
- Transformar um SPENDER em GUARDIAN.  
- Dar permissões adicionais sem removê-lo.
  

### 4.3. Pausar um Membro
- OWNER ou GUARDIAN identifica comportamento suspeito ou necessidade de congelamento.  
- Clica em “Pausar”.  
- O membro é bloqueado de qualquer ação.  
- Ideal para emergências ou investigações.
  

### 4.4. Despausar um Membro
- Apenas o OWNER pode desbloquear.  
- O membro volta a operar normalmente.


### 4.5. Remover um Membro
- Quando alguém não faz mais parte da operação, o OWBER remove.  
- Todas as roles são excluídas automaticamente.  
- O acesso é encerrado definitivamente.

### 4.6. Consulta de Membro
- Qualquer área do sistema pode consultar:
  - se o usuário existe  
  - quais roles ele tem  
  - se está pausado  

  Garante que todas as operações obedeçam às regras de segurança.