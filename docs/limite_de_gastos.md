# Limite por Membro (Allowance)


![Tela de Limite (Allowance)](./img/limite_de_gastos.png)


## 1. Objetivo

A funcionalidade **Limite (Allowance)** permite que o **OWNER** defina quanto cada membro da família pode gastar dentro de uma categoria específica.

O objetivo é garantir controle granular, permitindo que cada pessoa tenha um limite individual por categoria — independente do limite mensal total daquela categoria.
Assim, o gasto sempre respeita duas barreiras:

1. Limite da Categoria (valor máximo que pode ser gasto por qualquer membro)

2. Limite do Membro na Categoria (quanto aquele membro tem permissão para gastar)

Essa funcionalidade cria um processo seguro e auditável, onde membros só podem gastar até o valor que o Responsável permitiu.


---


## 2. Permissões

| Ação             | Quem pode                       | O que faz                                                        |
| ---------------- | ------------------------------- | ---------------------------------------------------------------- |
| Definir limite   | (OWNER)                         | Define o limite total que o membro pode gastar em uma categoria. |
| Ajustar limite   | (OWNER)                         | Aumenta ou reduz o limite já definido.                           |
| Consultar limite | Membros autenticados da familia | Apresenta o limite total e o limite disponível.                  |

Consulte: [Modelo de Papéis](./perfis.md)


---


## 3. Regras de Negócio

### 3.1 Definição de Limite
- Somente o OWNER pode definir ou atualizar limites.
- Um limite sempre é definido por membro e por categoria.
- O limite deve ser maior ou igual a zero.
- Um membro pausado não pode ter limite definido.
- O limite só é criado se a categoria estiver ativa.
- Ao definir o limite:
  - ele é registrado para o token daquela categoria.
  - ele passa a valer imediatamente.

  
### 3.2 Atualização de Limite
- O OWNER pode aumentar ou reduzir o limite de um membro.
- Não é permitido reduzir o limite para um valor negativo.
- Atualizações substituem imediatamente o limite vigente.
- Caso o membro já tenha gastos acumulados no mês, a atualização respeita esses gastos (não zera nada).
- Se o OWNER informar um valor zero, o membro fica **sem permissão de gastar** na categoria.


### 3.3 Condições que Impedem Definir ou Atualizar Limite
- Categoria inativa.
- Membro pausado.


### 3.4 Visualização de Limites
- Todos os membros podem visualizar:
  - limite total da categoria
  - quanto ainda resta da categoria no mês
  - limite definido para o membro
  - quanto ainda resta do limite individual
- Isso garante transparência e previsibilidade antes de um gasto ser solicitado.


---


## 4. Como funciona a funcionalidade Limite (Allowance)

### 4.1 Definir Limite para um Membro
- O OWNER seleciona:
  - membro que receberá o limite
  - categoria de gasto
  - valor do limite
- O sistema valida:
  - categoria ativa
  - membro existente
  - membro não pausado
- O limite é gravado e passa a valer imediatamente.


### 4.2 Atualizar um Limite Existente
- O OWNER seleciona o membro e a categoria.
- Informa o novo valor.
- O sistema recalcula automaticamente o que o membro pode usar.
- Se o novo limite definido pelo OWNER for inferior ao valor já gasto pelo membro no mês, o limite disponível será zero até o próximo reset mensal.


### 4.3 Visualização de Limites
- Ao visualizar um limite, o sistema mostra:
  - limite mensal da categoria
  - disponível da categoria
  - limite total do membro
  - disponível para o membro gastar
- Isso ajuda o OWNER a tomar decisões de ajuste e permite ao membro saber exatamente quanto pode gastar.