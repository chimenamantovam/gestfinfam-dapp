import type { CategoryUI, Category } from "@/types/category";
import { formatTokenValue } from "./formatters";
import { NATIVE_TOKEN } from "@/constants";

/**
 * Converte timestamp em string de data legível
 */
function formatDate(timestamp: bigint): string {
    if (timestamp === BigInt(0)) return "-";
    const date = new Date(Number(timestamp) * 1000);
    return date.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

/**
 * Formata uma categoria "raw" para UI
 * Retorna strings legíveis para exibição e mantém valores originais em raw
 */
export function formatCategory(cat: Category): CategoryUI {
    const decimals = cat.decimals ?? NATIVE_TOKEN.decimals;
    const symbol = cat.symbol ?? "token";

    const monthlyLimitStr = formatTokenValue(cat.monthlyLimit, decimals, 2);
    const spentStr = formatTokenValue(cat.spent, decimals, 2);
    const remainingBigInt = cat.monthlyLimit - cat.spent;
    const remainingStr = formatTokenValue(remainingBigInt, decimals, 2);

    return {
        id: Number(cat.id),
        name: cat.name,
        token: cat.token,
        monthlyLimit: `${monthlyLimitStr} ${symbol}`,
        spent: `${spentStr} ${symbol}`,
        remaining: `${remainingStr} ${symbol}`,
        usagePercent: cat.monthlyLimit > BigInt(0)
            ? ((Number(cat.spent) / Number(cat.monthlyLimit)) * 100).toFixed(1) + "%"
            : "0%",
        periodStart: formatDate(cat.periodStart),
        active: cat.active,
        status: cat.active ? "Ativa" : "Inativa",
        symbol,
        decimals,
        // mantém os valores originais para enviar ao contrato se necessário
        raw: {
            monthlyLimit: cat.monthlyLimit,
            spent: cat.spent,
            remaining: remainingBigInt,
            token: cat.token
        }
    };
}

/**
 * Aplica formatCategory a uma lista de categorias
 */
export function formatCategories(categories: Category[]): CategoryUI[] {
    return categories.map(formatCategory);
}
