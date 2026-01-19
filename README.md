# GESTFINFAM  dApp


## 1. Visão Geral

A **GESTFINFAM** dApp é a interface web do sistema **FamilyVault**, permitindo que usuários interajam com cofres financeiros familiares on-chain de forma segura, transparente e não custodial.

A aplicação funciona apenas como uma interface de acesso aos contratos inteligentes já implantados:
- Todas as transações são assinadas diretamente pela carteira do usuário;
- As chaves privadas nunca são expostas, armazenadas ou manipuladas pela aplicação;
- Todos os fundos permanecem sob custódia exclusiva dos contratos on-chain;
- Todas as regras de negócio (roles, limites, allowances, aprovações e pausas) são executadas integralmente na blockchain.

Este repositório contém **apenas o frontend**, responsável por exibir informações, organizar fluxos de uso e encaminhar ações dos usuários para o backend on-chain, sem qualquer poder custodial ou decisório.


**DOCUMENTAÇÃO COMPLEMENTAR**
- 📌 [Proposta de Valor e Fundamentação Técnica](docs/proposta_de_valor.md)
- 👥 [Modelo de Papéis e Autoridade](docs/perfis.md)
- 📚 [Documentação Funcional (menus e fluxos)](docs/)


---

## 2. Fluxo Principal do Usuário

### 2.1. Landing Page
A landing page apresenta duas ações principais:
- Conectar Carteira
- Iniciar minha gestão familiar

A conexão é feita via carteira compatível com EVM.


![Imagem da Landinpage](docs/img/landingpage.png)



### 2.2. Seleção de Fundo Familiar
Ao clicar em **Iniciar minha gestão familiar**, o comportamento depende do estado do usuário:

- **Carteira não conectada**
É exibida a mensagem:
_“Conecte sua carteira digital para acessar o fundo familiar e gerenciar o dinheiro com segurança e transparência.”_


![Tela de Seleção de Fundo Familiar - Carteira não conectada](docs/img/carteira_nao_conectada.png)

- **Carteira conectada, sem fundo familiar**
É exibida a mensagem:
_"Você ainda não possui nenhum fundo familiar cadastrado. Crie seu primeiro fundo e comece a gerenciar suas finanças com autonomia e segurança.”_
Com a ação:
- Criar meu primeiro fundo familiar
  
![Tela de Seleção de Fundo Familiar - Carteira conectada sem fundo familiar](docs/img/carteira_conectada_sem_fundo.png)


- **Carteira conectada, com fundo existente**
É exibida a lista de fundos familiares associados ao usuário, contendo:
- Endereço do contrato do fundo familiar;
- Papéis (roles) do usuário naquele fundo;
- Botão Acessar.
O usuário pode aternar entre fundos caso possua mais de um.


![Tela de Seleção de Fundo Familiar](docs/img/fundo_familiar_criado.png)


## 2.3. Acesso ao Fundo
Ao acessar um fundo familiar:
- O contrato selecionado passa a ser o **contexto ativo da aplicação**;
- O usuário tem acesso às funcionalidades conforme seus papéis (`OWNER, SPENDER, GUARDIAN`);
- O menu principal é exibido.
 
 
Menus disponíveis:

![Menu](docs/img/menu.png)

- [Dashboard](docs/dashboard.md)
- Cadastros
  - [Membros](docs/membros.md)
  - [Tokens](docs/tokens.md)
  - [Categorias](docs/categorias.md)
  - [Limites / Allowances](docs/limite_de_gastos.md)
- Transações
  - [Depósito](docs/deposito.md)
  - [Saque](docs/saque.md)
  - [Gastos](docs/gastos.md)
- [Requisições](docs/requisicoes.md)
- [Segurança](docs/seguranca.md)
- [Fundo Familiar (retorna à seleção de fundos )](docs/fundo_familiar.md)


---


## 3. Arquitetura do Frontend

A aplicação foi construída com foco em modularidade, segurança e escalabilidade.

**Stack principal:**
- Next.js (React)
- TypeScript
- Wagmi e Viem para integração Web3
- RainbowKit para conexão de carteiras
- TanStack React Query para gerenciamento de estado assíncrono
- Tailwind CSS e Radix UI para interface
- Recharts para visualização de dados

**Princípios arquiteturais:**
- Nenhuma regra crítica é aplicada apenas no frontend;
- Toda validação final ocorre on-chain;
- O frontend apenas reflete o estado real dos contratos;
- A UI reage dinamicamente às permissões do usuário.


---

## 4. Integração com Smart Contracts

A dApp interage diretamente com os contratos do FamilyVault para:
- Leitura de estado (membros, categorias, limites, saldo);
- Execução de transações (gastos, depósitos, requisições);
- Simulação prévia de chamadas;
- Tratamento de erros e reverts on-chain;
- Atualização de estado após confirmação em bloco.

Todas as operações financeiras são executadas exclusivamente pelos contratos.


---


## 5. Controle de Acesso e Segurança

O frontend respeita rigorosamente os papéis definidos on-chain:
- Ações são exibidas ou bloqueadas conforme as roles do usuário;
- Mesmo que uma ação seja forçada via UI, o contrato bloqueia execuções inválidas;
- A segurança nunca depende apenas da interface.


---

## 6. Instalação e Execução Local

**Pré-requisitos**
- Node.js >= 18
- npm, yarn ou pnpm

**Instalação**
`npm install`

**Desenvolvimento**
`npm run dev`


---


## 7. Limitações Conhecidas

- A dApp não possui indexador próprio;
- Listagens extensas podem depender de chamadas múltiplas;
- Algumas informações agregadas podem ser otimizadas futuramente via indexação off-chain.


---


## 8. Licença

MIT License.
