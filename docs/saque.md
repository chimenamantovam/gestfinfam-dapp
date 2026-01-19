# Saque


![Tela de Saque](./img/saque.png)


## 1. Objetivo

Permitir que o **OWNER** retire valores do fundo da família (token nativo ou tokens ERC-20 permitidos) enviando para qualquer endereço, garantindo segurança, rastreabilidade e controle sobre quem pode executar essa ação.


---


## 2. Permissões

| Ação               | Quem pode                       | O que faz                                                                |
| ------------------ | ------------------------------- | ------------------------------------------------------------------------ |
| Visualizar saldos  | Membros autenticados da familia | Lista todos os tokens permitidos e seus saldos dentro do fundo familiar. |
| Sacar token nativo | OWNER                           | Retira token nativo do fundo familiar e envia para um endereço.          |
| Sacar token ERC-20 | OWNER                           | Retira token ERC-20 do fundo familiar e envia para um endereço.          |


Consulte: [Modelo de Papéis](./perfis.md)


---

## 3. Regras de Negócio

- Somente o OWNER pode realizar saques
- Saque só é permitido quando o contrato não esta pausado
- Endereço do destinatário é obrigatório e não pode ser inválido
- O valor do saque deve ser maior que zero
- O fundo familiar precisa ter saldo suficiente para completar o saque
- Para tokens ERC-20, somente tokens permitidos podem ser sacados
- Cada saque gera um evento para auditoria, contendo:
  - quem sacou
  - token
  - valor
  - destinatário
  - data/hora
- O saque não utiliza categorias e nem limites, é uma opereação direta do OWNER
- Operação sempre é feita com proteção contra reentrância
  
---

## 4. Como funciona a funcionalidade Saque

### 4.1 Saque de token nativo
- OWNER escolhe sacar
- Seleciona o token nativo
- Informa o valor e o endereço de destino
- Sistema valida todas as regras (permissao, saldo, endereço, etc)
- Se estiver tudo certo:
  - o valor é transferido para o destino
  - sistema registra o evento `NativeWithdrawn`
  - tela atualiza os saldos

### 4.2 Saque de token ERC-20
- OWNER escolhe sacar
- Seleciona um token (somente tokens permitidos)
- Informa o valor e o endereço de destino
- Sistema valida todas as regras (permissao, saldo, endereço, etc)
- Se estiver tudo certo:
  - o valor é transferido para o destino
  - sistema registra o evento `ERC20Withdrawn`
  - tela atualiza os saldos