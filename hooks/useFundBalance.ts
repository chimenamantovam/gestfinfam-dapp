"use client";

import { useMemo } from "react";
import { useQuery, useQueries } from "@tanstack/react-query";
import { usePublicClient } from "wagmi";
import useContractProvider from "@/app/providers/ContractProvider";
import { useTokenMetadataCache } from "./useTokenMetadata";
import { useTokens } from "./useToken";
import { formatTokenValue } from "@/utils/formatters";
import { wagmiAbi } from "@/abi/FamilyVaultAbi";
import { NATIVE_TOKEN } from "@/constants";
import type { Abi } from "viem";

export interface FundBalanceParams {
    token: `0x${string}`;
    symbol?: string;
    decimals?: number;
    balance: bigint;
    normalized: string;
}

export function useFundBalance() {
    const publicClient = usePublicClient();

    const { contractAddress } = useContractProvider();
    const { getOrFetchTokenMetadata } = useTokenMetadataCache();
    const { tokens } = useTokens();


    const fetchFundBalance = async (token: `0x${string}`): Promise<FundBalanceParams> => {
        if (!contractAddress || !publicClient)
            return { token, balance: BigInt(0), normalized: "0", decimals: 18 };

        const metadata = await getOrFetchTokenMetadata(token);
        const { symbol, decimals } = metadata;

        let balance: bigint = BigInt(0);
        try {
            balance = (await publicClient.readContract({
                address: contractAddress,
                abi: wagmiAbi as Abi,
                functionName: "contractBalance",
                args: [token === NATIVE_TOKEN.address ? NATIVE_TOKEN.address : token],
            })) as bigint;
        } catch (err) {
            console.warn(`Erro ao ler saldo de ${symbol ?? token}:`, err);
        }

        const normalized = formatTokenValue(balance, decimals);
        return { token, symbol, decimals, balance, normalized };
    }

    // --- Consulta token nativo ---
    const nativeQuery = useQuery({
        queryKey: ["fundBalance", contractAddress, NATIVE_TOKEN.address],
        queryFn: () => fetchFundBalance(NATIVE_TOKEN.address),
        enabled: !!contractAddress && !!publicClient,
    });


    // --- Consultas ERC20 ---
    const erc20Queries = useQueries({
        queries: tokens.map((t) => ({
            queryKey: ["fundBalance", contractAddress, t.address],
            queryFn: () => fetchFundBalance(t.address),
            enabled: !!contractAddress && !!publicClient && !!t.address,
            staleTime: 30_000,
        })),
    });

    const erc20Balances = erc20Queries
        .map((q) => q.data)
        .filter(Boolean) as FundBalanceParams[];

    /**
       * Lista unificada (nativo + ERC20)
       */
    const allTokens = useMemo(() => {
        const nativeData = nativeQuery.data ? [nativeQuery.data] : [];
        return [...nativeData, ...erc20Balances];
    }, [nativeQuery.data, erc20Balances]);


    return {
        nativeQuery,
        erc20Balances,
        allTokens,
        fetchFundBalance,
        refetchAll: () => {
            nativeQuery.refetch();
            erc20Queries.forEach((q) => q.refetch && q.refetch());
        },
    };
}
