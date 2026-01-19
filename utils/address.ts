/**
 * Encurta um endereço para exibição amigável
 * Exemplo: 0x1234567890abcdef1234567890abcdef12345678 -> 0x1234...5678
 */
export function shortenAddress(address?: string): string {
    if (!address) return "";
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

/**
 * Verifica se um endereço é válido
 */
export function isValidAddress(address?: string): boolean {
    return /^0x[a-fA-F0-9]{40}$/.test(address || "");
}

/**
 * Gera uma URL do Etherscan para visualizar transações ou endereços
 */
export function getExplorerLink(type: "tx" | "address", value: string, network = "SEPOLIA"): string {
    const baseUrl = network === "MAINNET"
        ? "https://etherscan.io"
        : "https://sepolia.etherscan.io";

    return `${baseUrl}/${type}/${value}`;
}