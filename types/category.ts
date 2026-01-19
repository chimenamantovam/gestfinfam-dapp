/**
 * Categoria "raw" retornada pelo contrato
 */
export interface CategoryRaw {
    id: bigint;
    name: string;
    monthlyLimit: bigint; // antes era limit
    spent: bigint;
    periodStart: bigint;
    token: `0x${string}`;
    active: boolean;
}


/**
 * Categoria com metadados (decimals/symbol)
 * usada internamente na app
 */
export interface Category extends CategoryRaw {
    symbol?: string;
    decimals?: number;
}

/**
 * Categoria formatada para UI
 */
export interface CategoryUI {
    id: number;
    name: string;
    token: string;
    monthlyLimit: string; // ex: "1000.00 ETH"
    spent: string;        // ex: "120.50 ETH"
    remaining: string;    // ex: "879.50 ETH"
    usagePercent: string; // ex: "12.1%"
    periodStart: string;  // ex: "10/09/2024"
    active: boolean;
    status: string;
    symbol?: string;
    decimals?: number;
    raw: {
        monthlyLimit: bigint;
        spent: bigint;
        remaining: bigint;
        token: `0x${string}`;
    }
}

/**
 * Payload esperado pelo contrato ao criar ou atualizar categoria
 */
export interface CategoryArgs {
    name: string;
    monthlyLimit: bigint;
    token: `0x${string}`;
}


