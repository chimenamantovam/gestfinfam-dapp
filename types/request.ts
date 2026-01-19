/**
 * Enum de status de Request conforme o contrato FamilyVaultRequest.
 */

export enum RequestStatus {
    NONE = 0,
    PENDING = 1,
    APPROVED = 2,
    DENIED = 3,
    CANCELED = 4,
}

/**
 * Estrutura bruta retornada diretamente do contrato (solidity struct)
 */
export interface RequestStruct {
    id: bigint;
    requester: `0x${string}`;
    categoryId: bigint;
    amount: bigint;
    status: number; // enum RequestStatus
    createdAt: bigint;
    note?: string;
}

/**
 * Estrutura tratada para exibição no frontend (UI layer)
 */
export interface RequestUI {
    id: number;
    requester: `0x${string}`;
    categoryId: bigint;
    amount: string; // ex: "0.5"
    status: number;
    statusLabel: string;
    createdAt: string; // formato legível (ex: "10/10/2025 14:33")
    note?: string;
}

/**
 * Estrutura usada como payload para criar Requests no contrato
 */
export interface RequestArgs {
    categoryId: bigint;
    amount: bigint;
    note: string;
}
