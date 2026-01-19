import { mapLabelToRoleKey, ROLE_HASHES } from "@/constants";

// -------------------------------------------
// Enum de ações possíveis
// -------------------------------------------
export enum Action {
    // Membros
    AddMember = "addMember",
    RemoveMember = "removeMember",
    UpdateMember = "updateMember",
    PauseMember = "pauseMember",
    UnpauseMember = "unpauseMember",
    ListMemberByRole = "listMemberByRole",

    // Tokens
    AddToken = "addToken",
    ToggleToken = "toggleToken",
    ListTokens = "listTokens",

    // Categorias
    CreateCategory = "createCategory",
    UpdateCategory = "updateCategory",
    DeactivateCategory = "deactivateCategory",
    ReactivateCategory = "reactivateCategory",
    ResetCategoryPeriod = "resetCategoryPeriod",
    ListCategories = "listCategories",

    // Allowances
    SetAllowance = "setAllowance",
    AdjustAllowance = "adjustAllowance",
    GetAllowance = "getAllowance",

    // Fund 
    Spend = "spend",
    Deposit = "deposit",
    Withdraw = "withdraw",
    ViewBalance = "viewBalance",

    // Requests 
    CreateRequest = "createRequest",
    ApproveRequest = "approveRequest",
    DenyRequest = "denyRequest",
    CancelRequest = "cancelRequest",
    ViewRequests = "viewRequests",

    // Pausar, Despausar Contrato
    PauseContract = "pauseContract",
    UnpauseContract = "unpauseContract",
}

// -------------------------------------------
// Tipos 
// -------------------------------------------
export type RoleKey = "OWNER" | "GUARDIAN" | "SPENDER";


// -------------------------------------------
//  Permissões por role (sem labels amigáveis)
// -------------------------------------------

const permissions: Record<RoleKey, Action[]> = {
    OWNER: [
        // Membros
        Action.AddMember,
        Action.RemoveMember,
        Action.UpdateMember,
        Action.PauseMember,
        Action.UnpauseMember,
        Action.ListMemberByRole,

        // Tokens
        Action.AddToken,
        Action.ToggleToken,
        Action.ListTokens,

        // Categorias
        Action.CreateCategory,
        Action.UpdateCategory,
        Action.DeactivateCategory,
        Action.ReactivateCategory,
        Action.ResetCategoryPeriod,
        Action.ListCategories,

        // Allowances
        Action.SetAllowance,
        Action.AdjustAllowance,
        Action.GetAllowance,

        // Fund
        Action.Deposit,
        Action.Withdraw,
        Action.ViewBalance,

        // Requests
        Action.ApproveRequest,
        Action.DenyRequest,
        Action.ViewRequests,

        //Contrato
        Action.PauseContract,
        Action.UnpauseContract

    ],
    GUARDIAN: [
        // Membros
        Action.PauseMember,
        Action.ListMemberByRole,

        // Tokens
        Action.ListTokens,

        // Categorias
        Action.ListCategories,

        // Allowances
        Action.GetAllowance,

        // Fund
        Action.Deposit,
        Action.ViewBalance,

        // Requests 
        Action.ViewRequests,

        //Contrato
        Action.PauseContract
    ],
    SPENDER: [
        // Membros
        Action.ListMemberByRole,

        // Tokens
        Action.ListTokens,

        // Categorias
        Action.ListCategories,

        // Allowances
        Action.GetAllowance,

        // Fund
        Action.Spend,
        Action.Deposit,
        Action.ViewBalance,

        // Requests
        Action.CreateRequest,
        Action.CancelRequest,
        Action.ViewRequests,
    ],
};

// -------------------------------------------
// Função auxiliar para mapear label/hash → key
// -------------------------------------------
function resolveRoleKey(roleInput?: string | null): RoleKey | null {
    if (!roleInput) return null;

    // Se já for uma key (OWNER, GUARDIAN, SPENDER)
    if (["OWNER", "GUARDIAN", "SPENDER"].includes(roleInput)) {
        return roleInput as RoleKey;
    }

    // Se for hash
    const hashMatch = (Object.entries(ROLE_HASHES) as [RoleKey, `0x${string}`][])
        .find(([, hash]) => hash === roleInput)?.[0];
    if (hashMatch) return hashMatch;

    // Se for label amigável
    const labelMatch = mapLabelToRoleKey(roleInput);
    return labelMatch ?? null;
}
// -------------------------------------------
// Função principal — checa permissão
// -------------------------------------------
export function canPerform(roleInput: string | null | undefined, action: Action): boolean {
    const key = resolveRoleKey(roleInput);
    if (!key) return false;
    return permissions[key]?.includes(action) ?? false;
}

