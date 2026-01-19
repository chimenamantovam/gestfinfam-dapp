"use client";

import { useQuery } from "@tanstack/react-query";
import { useAccount, usePublicClient } from "wagmi";
import useContractProvider from "@/app/providers/ContractProvider";
import { useCategory } from "./useCategory";
import { useAllowance } from "./useAllowance";
import type { CategoryUI } from "@/types/category";
import { formatTokenValue } from "@/utils/formatters";

export interface MyCategory {
    id: number;
    name: string;
    active: boolean;
    token: string;
    symbol?: string;
    decimals?: number;
    monthlyLimit: string;
    spent: string;
    available: string;
    totalAllowance: string;
    hasAllowance: boolean;
    raw: {
        token: `0x${string}`;
        monthlyLimit: bigint;
        spent: bigint;
        available: bigint;
        totalAllowance: bigint;
    };

}

export function useMyCategories() {
    const { address } = useAccount();
    const publicClient = usePublicClient();
    const { contractAddress } = useContractProvider();
    const { categories = [], isLoading } = useCategory();
    const { getAllowance } = useAllowance();

    const query = useQuery({
        queryKey: ["myCategories", address, contractAddress, categories.map(c => ({
            id: c.id,
            active: c.active,
            monthlyLimit: c.monthlyLimit,
            spent: c.spent,
            token: c.token
        }))],
        queryFn: async (): Promise<MyCategory[]> => {
            if (!address || !publicClient) return [];

            const activeCategories = categories.filter(c => c.active);

            const results = await Promise.all(
                activeCategories.map(async (cat: CategoryUI) => {

                    const { totalAllowance, availableAllowance, hasAllowance } = await getAllowance(
                        address as `0x${string}`,
                        BigInt(cat.id)
                    );

                    return {
                        id: cat.id,
                        name: cat.name,
                        active: cat.active,
                        token: cat.token,
                        symbol: cat.symbol,
                        decimals: cat.decimals,
                        monthlyLimit: cat.monthlyLimit,
                        spent: cat.spent,
                        available: formatTokenValue(availableAllowance, cat.decimals),
                        totalAllowance: formatTokenValue(totalAllowance, cat.decimals),
                        hasAllowance,
                        raw: {
                            token: cat.token as `0x${string}`,
                            monthlyLimit: cat.raw.monthlyLimit,
                            spent: cat.raw.spent,
                            available: availableAllowance,
                            totalAllowance,
                        },
                    };
                })
            );

            return results;
        },
        enabled: !!address && !!contractAddress && !isLoading,
    });

    return {
        categories: query.data ?? [],
        isLoading: query.isLoading,
        refetch: query.refetch,
    };
}
