// src/constants/messages.ts
import { shortenAddress } from "@/utils/address";
import { NATIVE_TOKEN } from "@/constants";
import { formatTokenValue } from "@/utils/formatters";

export const messages = {
    errors: {
        // Geral
        WalletClientNotInitialized: "WalletClient não está inicializado",
        PublicClientNotDefined: "Cliente público não definido",
        ContractNotDefined: "Endereço do contrato não definido",
        MissingTxHash: "Transação não retornou hash",
        FailCreateFamily: "Falha ao criar família",
        UserRejected: "Transação cancelada pelo usuário",
        WalletNotConnected: "Wallet não conectada",
        AccessControlUnauthorizedAccount: "Você não tem permissão para realizar esta ação",
        NotAuthorized: "Você não tem permissão para realizar esta ação",
        InvalidRole: "Perfil inválido ",
        Default: "Ocorreu um erro inesperado",

        // Membros
        NotMember: "Você não faz parte do grupo, por isso não pode executar esta ação",
        ZeroAddress: "Endereço inválido",
        CannotRemoveLastOwner: "Não é possível remover o último Responsável ",
        CannotDowngradeLastOwner: "Não é possível rebaixar o último Responsável ",
        MemberAlreadyPaused: "Membro já está pausado",
        MemberNotPaused: "Membro não está pausado",
        RemoveMemberError: "Erro ao remover membro",
        InvalidAddress: "Endereço Inválido",
        AddMemberError: "Erro ao adicionar o membro",
        UpdateRoleError: "Erro ao atualizar o perfil",

        // Tokens
        InvalidTokenAddress: "Endereço do token inválido",
        TokenAlreadyAllowed: "Este token já está cadastrado",
        TokenNotAllowed: "Não esta permitido fazer operações com esse token",
        SetAllowedTokenError: "Erro ao atualizar token",

        // Categorias
        CategoryNameRequired: "O nome da categoria é obrigatório",
        CategoryLimitRequired: "O limite mensal da categoria deve ser maior que zero",
        CategoryNotFound: "Categoria não encontrada",
        CategoryInactive: "A categoria está desativada",
        CategoryAlreadyActive: "A categoria já está ativa",
        CategoryError: "Erro ao processar categoria",
        SelectMemberAndCategory: "Selecione o membro e a categoria",

        // Allowance
        ZeroAllowanceNotAllowed: "O limite de gasto deste membro deve ser maior que zero",
        AllowanceCannotBeNegative: "O ajuste deixaria o limite de gasto negativo",
        MemberIsPaused: "O membro está pausado e não pode receber limite de gasto",
        CategoryNotSet: "A categoria informada não existe",
        AllowanceError: "Erro ao definir ou ajustar o limite de gasto",

        // Fund / Transações
        ZeroDepositNotAllowed: "Valor do depósito não pode ser zero",
        ZeroWithdrawNotAllowed: "Saque não pode ter valor zero",
        InvalidRecipientAddress: "Endereço do destinatário inválido",
        InsufficientBalance: "Saldo insuficiente no cofre",
        TransferFailed: "Falha na transferência de fundos",
        ZeroAmountNotAllowed: "Não é permitido gastar valor zero",
        OverCategoryLimit: "O gasto excede o limite mensal da categoria",
        InsufficientAllowance: "O gasto excede o limite disponível para este membro",
        ExceedsFundBalance: "O valor ultrapassa o saldo disponível do token no fundo",
        DepositError: "Erro ao realizar o depósito",
        WithdrawError: "Erro ao realizar o saque",

        // Requests
        RequestNotFound: "Requisição não encontrada",
        AlreadyDecided: "Requisição já foi aprovada ou negada",
        NotYourRequest: "Você só pode cancelar suas próprias requisições",
        RequestCannotBeCanceled: "Requisição não pode ser cancelada",

        //Contrato Pausado e Despausado
        PauseSuccess: "Contrato pausado com sucesso",
        PauseError: "Erro ao pausar contrato",
        UnpauseSuccess: "Contrato despausado com sucesso",
        UnpauseError: "Erro ao despausar contrato",
    },

    events: {
        // Membros
        MemberAdded: (normalizedArgs: Record<string, unknown>) =>
            `Membro ${shortenAddress(normalizedArgs.member as string)} adicionado com sucesso`,

        MemberRemoved: (normalizedArgs: Record<string, unknown>) =>
            `Membro ${shortenAddress(normalizedArgs.member as string)} removido com sucesso`,

        MemberUpdated: (normalizedArgs: Record<string, unknown>) =>
            `Perfil do membro ${shortenAddress(normalizedArgs.member as string)} atualizado com sucesso`,

        MemberPaused: (normalizedArgs: Record<string, unknown>) =>
            `Membro ${shortenAddress(normalizedArgs.member as string)} pausado`,

        MemberUnpaused: (normalizedArgs: Record<string, unknown>) =>
            `Membro ${shortenAddress(normalizedArgs.member as string)} despausado`,

        // Tokens
        TokenSet: (args: Record<string, unknown>) => {
            const token = shortenAddress(args.token as string);
            const symbol = args.symbol as string ?? "UNKNOWN";
            const active = args.active as boolean;
            return `Token ${symbol} (${token}) foi ${active ? "ativado" : "desativado"} com sucesso.`;
        },

        // Categorias
        CategoryCreated: (args: Record<string, unknown>) =>
            `Categoria "${args.name}" criada com sucesso`,

        CategoryUpdated: (args: Record<string, unknown>) =>
            `Categoria "${args.name}" atualizada com sucesso`,

        CategoryDeactivated: (args: Record<string, unknown>) =>
            `Categoria desativada com sucesso`,

        CategoryReactivated: (args: Record<string, unknown>) =>
            `Categoria reativada com sucesso`,

        CategoryReset: (args: Record<string, unknown>) =>
            `Ciclo da categoria foi reiniciado`,

        // Allowance
        AllowanceSet: (args: Record<string, unknown>) =>
            `Limite definido para ${shortenAddress(args.member as string)}`,

        AllowanceAdjusted: (args: Record<string, unknown>) =>
            `Limite ajustado para ${shortenAddress(args.member as string)}`,

        // Fund / Cofre
        NativeDeposited: (args: Record<string, unknown>) =>
            `Depósito realizado com sucesso`,

        NativeWithdrawn: (args: Record<string, unknown>) =>
            `Valor enviado para ${shortenAddress(args.to as string)} com sucesso`,

        ERC20Deposited: (args: Record<string, unknown>) =>
            `Depósito realizado com sucesso`,

        ERC20Withdrawn: (args: Record<string, unknown>) =>
            `Valor enviado para ${shortenAddress(args.to as string)} com sucesso`,

        ExpenseExecuted: (args: Record<string, unknown>) =>
            `Gasto realizado com sucesso e enviado para ${shortenAddress(args.to as string)}`,

        AllowanceDebited: (args: Record<string, unknown>) =>
            ``,

        // Requests
        RequestCreated: (args: Record<string, unknown>) =>
            `Requisição criada com sucesso`,

        RequestApproved: (args: Record<string, unknown>) =>
            `Requisição aprovada com sucesso`,

        RequestDenied: (args: Record<string, unknown>) =>
            `Requisição negada com sucesso`,

        RequestCanceled: (args: Record<string, unknown>) =>
            `Requisição cancelada com sucesso`,

        // Factory
        FamilyCreated: (args: Record<string, unknown>) => {
            const owner = args.owner ? shortenAddress(args.owner as string) : "desconhecido";
            const proxy = args.proxy ? shortenAddress(args.proxy as string) : "desconhecido";
            return `Novo fundo familiar criado.`;
        },

    } as Record<string, (args: Record<string, unknown>) => string>,
};
