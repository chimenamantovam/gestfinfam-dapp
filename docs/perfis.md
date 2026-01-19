# Perfis 

Para toda documentação: 

- Onde estiver escrito **(OWNER)** interpretar como → **Responsável**
- Onde estiver escrito **(GUARDIAN)**  interpretar como → **Supervisor**
- Onde estiver escrito **(SPENDER)** interpretar como → **Executor**


A nomenclatura **Responsável**, **Supervisor** e **Executor**, podem ser ajustados no código para outras nomemclaturas.

**roles.ts**
```
const ROLE_INFO = {
    OWNER: {
        label: "Responsável",
        hash: keccak256(stringToHex("OWNER_ROLE")),
    },
    GUARDIAN: {
        label: "Supervisor",
        hash: keccak256(stringToHex("GUARDIAN_ROLE")),
    },
    SPENDER: {
        label: "Executor",
        hash: keccak256(stringToHex("SPENDER_ROLE")),
    },
} as const; 

```

**Obs.: Os membros da familia podem visualizar todas as ações existentes no sistema, porém as ações são executadas conforme perfil.**

Abaixo, exemplo de bloqueio das ações na tela de Categorias. 

Ao passar o mouse no botão **Adicionar Categoria**, onde o perfil não tem acesso, é apresentado uma mensagem com a explicação de qual perfil pode acionar aquela ação.

![Exemplo de bloqueia das ações na tela de Categorias](img/visualizacao_bloqueio.png)