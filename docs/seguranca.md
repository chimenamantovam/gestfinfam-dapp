# Segurança


![Tela de Segurança](./img/seguranca.png)


![Tela de Segurança](./img/seguranca_pausado.png)


![Tela Dashboard com Aviso de Contrato Pausado](./img/dashboard_pausa.png)


![Tela Membros com Aviso de Contrato Pausado](./img/membro_pausado.png)


## 1. Objetivo

A funcionalidade **Pausar/Despausar** permite **pausar e despausar o contrato principal do fundo familiar**, interrompendo temporariamente todas as operações críticas do sistema.

O objetivo é fornecer um **mecanismo de proteção global**, utilizado em situações de emergência, risco operacional, manutenção ou comportamento inesperado, garantindo que nenhum gasto ou movimentação sensível seja executado enquanto o sistema estiver pausado.

Essa funcionalidade assegura maior controle, governança e proteção dos fundos da família.


---


## 2. Permissões

A funcionalidade de Segurança é restrita a perfis específicos e segue regras rígidas de autorização.

| Ação               | Quem pode                       | Descrição                                                   |
| ------------------ | ------------------------------- | ----------------------------------------------------------- |
| Visualizar status  | Membros autenticados da familia | Visualiza se o contrato está Ativo ou Pausado               |
| Pausar contrato    | (OWNER / GUARDIAN)              | Pausa globalmente o contrato, bloqueando operações críticas |
| Despausar contrato | (OWNER)                         | Reativa o contrato, liberando novamente as  operações       |


**Observações importantes:**
- O perfil **GUARDIAN** pode pausar, mas não pode despausar.
- Apenas o perfil **OWNER** pode retornar o sistema ao estado ativo.

Consulte: [Modelo de Papéis](./perfis.md)


---


## 3. Regras de Negócio

### 3.1. Estado do Contrato
- O contrato possui dois estados globais:
  - ativo
  - pausado
- O estado é único e se aplica a todo o sistema


### 3.2. Contrato Pausado
Quando o contrato está **pausado**, o sistema  bloqueia automaticamente:
- criação de Requisições
- aprovação de Requisições
- execução de Gastos
  
**Observações importantes**
- Nenhum saldo é alterado durante a pausa
- Nenhum limite(allowance) é consumido ou recalculado
- Nenhum dado histórico é apagado ou modificado


### 3.3. Contrato Despausado
- Quando o contrato está **despausado**, o sistema  desbloqueia automaticamente:
  - criação de requisições
  - aprovação de requisições
  - execução de gastos


---


## 4. Como funciona a funcionalidade de Pausar/Despausar

### 4.1. Acesso a tela de Segurança
- O usuário  autenticado acessa a área de **Segurança**
- O sistema consulta o contrato e exibe:
  - status atual (Ativo ou Pausado)
  - indicador visual (verde ou vermelho)


### 4.2. Contrato Ativo
- Quando o contrato está ativo:
  - usuários autorizados visualizam a opção de **Pausar Contrato**
  - usuários sem permissão veem o botão desabilitado com explicação


### 4.3. Contrato Pausado
- Quando o contrato está pausado:
  - um banner de alerta é exibido em todo o sistema
  - a opção disponível passa a ser **Despausar Contrato** (apenas para OWNER)
  - todas as operações de criar e aprovar requisições e realizar gastos ficam indisponíveis