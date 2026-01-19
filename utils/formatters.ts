import { formatUnits, parseUnits } from "viem";
import { NATIVE_TOKEN } from "@/constants";

/**
 * Normaliza string numérica (troca vírgula por ponto, remove espaços)
 */
export function normalizeNumericString(value: string): string {
    return value.trim().replace(",", ".");
}

/**
 * Converte string decimal (ex: "0.2") em bigint de forma segura.
 * Se for inválido, retorna BigInt(0).
 */
export function safeParseUnits(value: string, decimals = NATIVE_TOKEN.decimals): bigint {
    const normalized = normalizeNumericString(value);
    if (!normalized || isNaN(Number(normalized))) return BigInt(0);
    try {
        return parseUnits(normalized as `${number}`, decimals);
    } catch {
        return BigInt(0);
    }
}

/**
 * Formata um valor BigInt para exibição em token nativo ou outro token
 * Exemplo: 200000000000000000n → "0.20"
 */
export function formatTokenValue(value: bigint, decimals = NATIVE_TOKEN.decimals, digits = 2): string {
    try {
        const formatted = formatUnits(value ?? BigInt(0), decimals);
        return Number(formatted).toFixed(digits);
    } catch {
        return "0.00";
    }
}
