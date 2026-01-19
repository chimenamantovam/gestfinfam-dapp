"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import useContractProvider from "@/app/providers/ContractProvider";
import { NATIVE_TOKEN, messages } from "@/constants";
import { useCallback } from "react";
import { usePublicClient } from "wagmi";
import { erc20Abi, type Abi } from "viem";

export interface TokenMetadataParams {
    symbol: string;
    decimals: number;
}

/**
 * Hook utilitário para buscar símbolo e decimais de um token ERC20.
 * Usa fallback padrão(Token / 18) para o token nativo ou tokens inválidos.
 */
export function useTokenMetadata() {
    const publicClient = usePublicClient();

    async function getTokenMetadata(token: `0x${string}`): Promise<TokenMetadataParams> {
        if (!publicClient) throw new Error(messages.errors.PublicClientNotDefined);

        // Token nativo 
        if (token === NATIVE_TOKEN.address) {
            return { symbol: NATIVE_TOKEN.symbol, decimals: NATIVE_TOKEN.decimals };
        }

        try {
            const [symbol, decimals] = await Promise.all([
                publicClient.readContract({
                    address: token,
                    abi: erc20Abi as Abi,
                    functionName: "symbol",
                }) as Promise<string>,
                publicClient.readContract({
                    address: token,
                    abi: erc20Abi as Abi,
                    functionName: "decimals",
                }) as Promise<number>,
            ]);
            return { symbol, decimals };
        } catch {
            // fallback para tokens não compatíveis
            return { symbol: "TOKEN", decimals: 18 };
        }
    }
    return { getTokenMetadata };
}

// Usa React Query para cache automático
export function useTokenMetadataCache() {
    const queryClient = useQueryClient();
    const { getTokenMetadata } = useTokenMetadata()
    const { contractAddress } = useContractProvider();

    // Obtém metadata do cache ou busca on-chain
    const getOrFetchTokenMetadata = useCallback(async (token: `0x${string}`): Promise<TokenMetadataParams> => {
        if (!token) return { symbol: "TOKEN", decimals: 18 };
        const cacheKey = ["tokenMetadata", contractAddress, token];
        const cached = queryClient.getQueryData<TokenMetadataParams>(cacheKey);

        if (cached) return cached;

        const metadata = await getTokenMetadata(token);
        queryClient.setQueryData(cacheKey, metadata);
        return metadata;
    }, [queryClient, getTokenMetadata, contractAddress]);

    // Hook React Query padrão (opcional para telas que só mostram 1 token)
    function useCachedToken(token?: `0x${string}`) {
        return useQuery<TokenMetadataParams>({
            queryKey: ["tokenMetadata", contractAddress, token],
            queryFn: () => getTokenMetadata(token!),
            enabled: !!token,
            staleTime: Infinity,
            gcTime: 1000 * 60 * 60 * 24,
        });
    }


    // Força atualização manualmente
    function invalidateToken(token: `0x${string}`) {
        queryClient.invalidateQueries({ queryKey: ["tokenMetadata", contractAddress, token] });
    }

    return { getOrFetchTokenMetadata, useCachedToken, invalidateToken };
}