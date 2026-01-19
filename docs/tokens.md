# Tokens


![Tela de Tokens](./img/tokens.png)


## 1. Objetivo

A funcionalidade **Tokens** gerencia quais ativos podem ser utilizados nas operações do sistema — incluindo gastos, requisições e saldos de categorias.

O sistema trabalha com **dois tipos de tokens:**


### 1.1. Token Nativo da Rede (ETH, BNB, MATIC, etc.)
- Não é um token ERC-20
- Não possui contrato
- Seus dados **precisam ser configurados manualmente** (símbolo, decimals e endereço)  `constants/tokens.ts`
- Está sempre ativo e disponível para uso
- O usuário pode optar por usar **somente o token nativo**, sem cadastrar nenhum ERC-20


### 1.2. Tokens ERC-20 Cadastráveis
- Possuem contrato
- Precisam seguir o padrão ERC-20
- Podem ser adicionados pelo OWNER
- Podem ser ativados ou desativados conforme necessidade
- São opcionais

A funcionalidade garante que apenas tokens válidos e confiáveis sejam utilizados nas operações do sistema. Isso assegura **controle financeiro, segurança, compatibilidade com diferentes redes EVM e flexibilidade para uso de tokens ERC20 ou token nativo da rede.**

---

## 2. Permissões

| Ação                   | Quem pode                       | O que faz                                                             |
| ---------------------- | ------------------------------- | --------------------------------------------------------------------- |
| Cadastrar token ERC-20 | (OWNER)                         | Registra um novo token, incluindo símbolo e status ativo.             |
| Desativar token        | (OWNER)                         | Bloqueia o uso daquele token sem removê-lo do histórico.              |
| Ativar token           | (OWNER)                         | Permite que o token seja usado em depósitos, gastos e transferências. |
| Consultar tokens       | Membros autenticados da familia | Visualizam todos os tokens já registrados e seu status.               |

**Observação:**
Tokens **não podem ser editados** após cadastrados, exceto ativar/desativar.

Consulte: [Modelo de Papéis](./perfis.md)


---


## 3. Regras de Negócio

### 3.1 Cadastro de Token
- Somente o Responsável pode cadastrar novos tokens.
- O endereço informado deve representar um token real, já existente na blockchain.
- Não é permitido cadastrar o mesmo token duas vezes.
- Cada token cadastrado deve armazenar:
  - endereço do contrato do token,
  - símbolo (ex.: USDC, DAI),
  - quantidade de casas decimais,
  - status ativo ou inativo.


### 3.2 Ativação / Desativação
- Um token pode ser marcado como ativo ou inativo.
- Apenas tokens ativos podem ser usados nas operações da plataforma, como:
  depósitos, solicitações de gastos, aprovações e pagamentos.
- Desativar um token:
  - não remove o token do histórico,
  - apenas impede novos usos,
  - mantém registros anteriores intactos.


### 3.3 Consulta de Tokens
- A lista sempre retorna **todos os tokens já registrados**, inclusive inativos (histórico completo).
- Para cada token, são retornados:
  - endereço,
  - símbolo armazenado no contrato,
  - status ativo/inativo,
  - metadados adicionais obtidos via cache (símbolo e decimais do ERC20).


### 3.4 Validações
- Não é permitido informar um endereço vazio ou inválido.
- Apenas o OWNER pode alterar estado (ativar/desativar).
- Qualquer tentativa de uso de token inativo deve ser bloqueada.
- Sempre que um token é cadastrado ou alterado, o sistema registra o evento para fins de auditoria e rastreabilidade.


---


## 4. Como funciona a funcionalidade Tokens

### 4.1 Adição de um Token ERC-20
- O OWNER acessa a área de Tokens.
- Informa o endereço do token que deseja adicionar.
- O sistema valida se esse endereço corresponde a um token ERC-20 válido.
- O sistema identifica automaticamente:
  - símbolo,
  - casas decimais.
- O token é registrado e marcado como ativo.
- Ele passa a ser exibido na lista e pode ser utilizado nas operações.


### 4.2 Ativação ou Desativação
- O OWNER localiza o token na lista.
- Escolhe “Ativar” ou “Desativar”.
- O sistema atualiza o status:
  - Se ativo → pode ser usado normalmente.
  - Se inativo → não pode ser usado em transações.


### 4.3 Consulta de Lista de Tokens
- O usuário acessa a área de Tokens.
- O sistema mostra todos os tokens registrados, incluindo:
  - token nativo,
  - tokens ERC-20 cadastrados anteriormente.
- Para cada token, o sistema exibe:
  - símbolo,
  - endereço,
  - tipo (nativo / ERC-20),
  - status ativo/inativo.