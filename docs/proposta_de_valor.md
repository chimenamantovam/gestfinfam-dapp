# Proposta de Valor - Visão Técnica

Este documento descreve o racional e o modelo conceitual do projeto.
Para detalhes de uso e funcionalidades, consulte:
- [README - principal](../README.md)
- [Documentação Funcional](../docs/)
  

## 1. O Problema Estrutural

Atualmente, **não há um modelo on-chain amplamente adotado ou padronizado que represente de forma adequada a gestão financeira cotidiana entre múltiplos participantes.**

As soluções disponíveis abordam partes do problema, mas falham estruturalmente quando aplicadas a cenários recorrentes, como famílias ou grupos com relações de confiança parcial.


### 1.1 Carteiras Compartilhadas
- Não há segregação de responsabilidade;
- Qualquer participante pode gastar todo o saldo;
- Auditoria ocorre apenas após o dano;
- Não existe noção de orçamento ou previsibilidade.

### 1.2 Allowance Simples (ERC20 approve)
- Permissões são genéricas e descontextualizadas;
- Não existe vínculo com orçamento mensal;
- O sistema não entende por que um gasto ocorreu;
- Exceções exigem aumento permanente de permissão.

**Exemplo prático:**
Para permitir um gasto médico pontual, o responsável precisa aumentar o allowance do membro.
Após o gasto, essa permissão permanece válida, criando uma autorização permanente para um evento que era excepcional.

### 1.3 Multisig
- Trata todo gasto como crítico;
- Introduz atrito excessivo para operações recorrentes;
- Não escala para despesas pequenas e frequentes;
- Transforma o cotidiano em exceção.

**Exemplo:**
Uma despesa mensal previsível (como mercado ou escola) exige múltiplas assinaturas todas as vezes, mesmo quando está dentro do orçamento esperado.

### 1.4 DAOs e Governança Genérica
- Overhead operacional elevado;
- Complexidade desnecessária para relações privadas;
- Modelo inadequado para núcleos familiares ou grupos pequenos;
- Processo decisório incompatível com uso diário.

**Síntese do problema:**
Os modelos existentes oferecem **controle excessivo** ou **controle insuficiente**.
Não existe hoje um **meio-termo funcional e nativo on-chain**, onde esses conceitos sejam tratados como primitivas de primeira classe, e não como composições frágeis.


---


## 2. A Proposta do FamilyVault

O **FamilyVault** propõe um modelo **on-chain, não custodial e orientado a regras**, especificamente desenhado para **gestão financeira recorrente entre múltiplos participantes**, um domínio recorrente que hoje é atendido por soluções genéricas, que exigem adapatações excessivas para esse domínio.

O objetivo não é apenas movimentar fundos, mas **estruturar autoridade financeira de forma explícita, verificável e sustentável ao longo do tempo.**

- O sistema introduz, de forma nativa:
  - Separação clara entre:
  - Planejamento orçamentário;
  - Autonomia operacional;
  - Exceções pontuais;

- Limites mensais definidos por **categoria**, não por endereço;
  **Exemplo:**
  O orçamento de "Saúde" permanece controlado independentemente de qual membro execute o gasto.
- Allowances **contextualizadas**, e não permissões genéricas;
- Exceções explícitas via requisição, em vez de permissões infladas;
- Papéis com responsabilidades assimétricas, refletindo relações reais.

Esses elementos **não existem hoje de forma integrada** em nenhum modelo on-chain amplamente utilizado.


---


## 3. Princípios de Design que Enfrentam o Problema Real

### 3.1 Gastos Recorrentes Não Devem Exigir Consenso
Modelos como multisig assumem que todo gasto é crítico.
O FamilyVault parte da premissa oposta: **a maioria dos gastos é previsível e recorrente.**
O sistema é otimizado para o fluxo normal, não para o caso excepcional.


### 3.2 Exceções Devem Permanecer Exceções
Em vez de ampliar permissões ou contornar regras:
- A exceção é explícita;
- A exceção é aprovada conscientemente;
- A exceção não altera o modelo base;
- A exceção não se torna uma permissão permanente.
Isso reduz risco estrutural e evita a degradação do modelo ao longo do tempo.

**Exemplo:**
Um gasto emergencial fora do orçamento mensal é tratado como uma requisição específica, aprovada conscientemente, que consome o limite da categoria sem alterar allowances futuros ou permissões permanentes.

### 3.3 Autoridade Financeira Não É Binária
O modelo tradicional é simples demais:
- Ou alguém controla tudo;
- Ou não controla nada.
O FamilyVault introduz **autoridade granular**, formalizando papéis distintos:
- `OWNER` define regras e limites;
- `SPENDER` executa dentro dessas regras;
- `GUARDIAN` atua em situações de emergência.

**Exemplo:**
Um GUARDIAN pode pausar operações em caso de comportamento suspeito, sem ter autoridade para movimentar fundos ou alterar regras financeiras.

Todas as decisões são:
- On-chain;
- Verificáveis;
- Auditáveis.


### 3.4 O Frontend Não É Fonte de Verdade
O projeto assume explicitamente um princípio que muitos sistemas evitam declarar:
Interfaces são descartáveis. Regras não.
Isso não é uma escolha de UX, mas de modelo:
- O estado financeiro e as permissões existem independentemente da interface utilizada.
Nenhuma lógica crítica reside fora da blockchain;
Nenhuma decisão financeira depende de backend;
O frontend apenas reflete e orquestra o estado on-chain.
Isso elimina classes inteiras de falhas operacionais e de confiança.


---


## 4. Diferenciação Técnica

O FamilyVault não é:
- Um multisig;
- Uma DAO;
- Um cofre genérico.

Ele é um **modelo financeiro on-chain com semântica de uso cotidiano**, algo que hoje **não é comumente oferecido de forma explícita ou nativa em modelos on-chain amplamente utilizados.**

O projeto formaliza conceitos que normalmente são tratados de forma informal:
- “Isso é gasto recorrente”;
- “Isso exige aprovação”;
- “Isso é exceção”;
- “Isso é planejamento mensal”.

E transforma esses conceitos em regras imutáveis, executáveis e auditáveis.


---


## 5. Declaração Técnica Resumida

FamilyVault é um framework on-chain para gestão financeira recorrente entre múltiplos participantes, estruturado para separar planejamento orçamentário, autonomia operacional e exceções de forma explícita e verificável.