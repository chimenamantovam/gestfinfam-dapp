# Depósito  


![Tela de Depósito](./img/deposito.png)


## 1. Objetivo

A funcionalidade **Depósito** permite que membros autorizados adicionem fundos ao fundo da família, utilizando tanto o token nativo configurado na configuração do sistema, quanto tokens ERC-20 previamente aprovados.

O depósito aumenta o saldo disponível do fundo familiar, que será utilizado para gastos diretos, pagamentos e demais funcionalidades financeiras do sistema.

O objetivo principal é garantir uma forma segura, rastreável e padronizada de abastecer o fundo familiar com recursos financeiros.


---


## 2. Permissões

| Ação                   | Quem pode                       | O que faz                                                                |
| ---------------------- | ------------------------------- | ------------------------------------------------------------------------ |
| Visualizar saldos      | Membros autenticados da familia | Lista todos os tokens permitidos e seus saldos dentro do fundo familiar. |
| Depositar token nativo | Qualquer membro autenticado     | Envia token nativo para o fundo familiar.                                |
| Depositar token ERC-20 | Qualquer membro autenticado     | Envia token ERC-20 para o fundo familiar, após aprovação do contrato.    |


Consulte: [Modelo de Papéis](./perfis.md)


---


## 3. Regras de Negócio

### 3.1. Tokens Permitidos
- O fundo familiar aceita:
  - o token nativo do sistema
  - tokens ERC-20 previamente autorizados pelo OWNER


### 3.2. Depósito de Token Nativo
- É obrigatório enviar um valor maior que zero.
- O valor depositado é automaticamente adicionado ao saldo do fundo familiar.
- O depósito não depende de aprovação prévia.
- Cada operação gera um evento de rastreamento para auditoria.
- O depósito só ocorre se o contrato não estiver pausado globalmente.
  

### 3.3. Depósito de Tokens ERC-20
- O membro deve possuir saldo suficiente na própria wallet.
- Antes do depósito, o membro deve aprovar que o fundo familiar possa transferir os tokens.
- O valor a ser depositado deve ser maior que zero.
- Tokens depositados são transferidos do usuário para o fundo familiar.
- Apenas tokens marcados como permitidos podem ser depositados.
- Cada depósito gera um evento on-chain para auditoria.
- O depósito só ocorre se o contrato não estiver pausado globalmente.


### 3.4. Validações Gerais
- Não é permitido informar valor igual ou menor que zero.
- Não é permitido realizar depósito quando o contrato está pausado.
- Não existe limite máximo de depósito.
- Não existe limite de quantidade de depósitos.
- O sistema não faz conversão entre tokens — cada depósito aumenta apenas o saldo do próprio token.


---


## 4. Como Funciona o Depósito 

### 4.1. Acesso à tela de Depósito
- O usuário autenticado acessa a área de Fundos da Família.
- O sistema lista todos os tokens permitidos no fundo familiar:
  - endereço do token
  - símbolo
  - saldo atual no fundo familiar


### 4.2. Iniciar Depósito
- O usuário seleciona o token desejado.
- O sistema abre o modal de depósito.
- O usuário informa o valor que deseja enviar ao fundo familiar.


### 4.3. Depósito de token nativo conforme a rede (ETH, BNB, MATIC, etc.)
- Ao confirmar, o usuário envia o valor em token nativo diretamente para o fundo familiar.
- Caso o valor seja maior que zero:
  - o depósito é aceito.
  - o saldo do fundo familiar aumenta imediatamente.
  - um evento de depósito nativo é emitido na blockchain.


### 4.4. Depósito de ERC-20
- O usuário deve aprovar o fundo familiar para movimentar os tokens informados.
- Após a aprovação:
  - o usuário confirma o depósito.
  - o token é transferido da wallet para o fundo familiar.
  - o saldo do fundo familiar é atualizado.
  - um evento de depósito ERC-20 é emitido.


### 4.5. Visualização de Saldos
- Após qualquer depósito:
  - a lista de tokens é atualizada automaticamente.
  - o saldo do token depositado é exibido já com o novo valor.
  - o usuário pode repetir depósitos quantas vezes desejar.