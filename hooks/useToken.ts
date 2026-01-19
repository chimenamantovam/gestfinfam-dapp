"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { usePublicClient, useWalletClient } from "wagmi";
import useContractProvider from "@/app/providers/ContractProvider";
import { useTransaction } from "./useTransaction";
import { useTokenMetadataCache } from "./useTokenMetadata";
import { wagmiAbi } from "@/abi/FamilyVaultAbi";
import { messages } from "@/constants";
import type { Abi } from "viem";

export interface TokenParams {
    address: `0x${string}`;
    symbol: string;
    active: boolean;
    decimals: number;
}

export function useTokens() {
    const queryClient = useQueryClient();
    const publicClient = usePublicClient();
    const walletClient = useWalletClient();

    const { contractAddress } = useContractProvider();
    const { getOrFetchTokenMetadata } = useTokenMetadataCache();
    const { execute } = useTransaction();


    // ------------------------------
    // Helper: valida clients
    // ------------------------------
    function getClients() {
        if (!walletClient.data?.account)
            throw new Error(messages.errors.WalletNotConnected);
        if (!publicClient)
            throw new Error(messages.errors.PublicClientNotDefined);
        return { wClient: walletClient.data, pClient: publicClient };
    }

    // ------------------------------
    // Listar tokens registrados
    // ------------------------------
    const tokensQuery = useQuery<TokenParams[]>({
        queryKey: ["tokens", contractAddress],
        queryFn: async (): Promise<TokenParams[]> => {
            if (!contractAddress || !publicClient) return [];

            // 1. Lê todos os endereços registrados
            const tokenAddresses = await publicClient.readContract({
                address: contractAddress,
                abi: wagmiAbi as Abi,
                functionName: "getAllTokens",
                args: [],
            }) as `0x${string}`[];

            if (!tokenAddresses.length) return [];

            // 2. Para cada token, busca as infos
            const tokensWithInfo = await Promise.all(
                tokenAddresses.map(async (token) => {
                    try {

                        const metadata = await getOrFetchTokenMetadata(token);

                        const info = await publicClient.readContract({
                            address: contractAddress,
                            abi: wagmiAbi as Abi,
                            functionName: "getToken",
                            args: [token],
                        }) as { symbol: string; active: boolean };


                        return {
                            address: token,
                            symbol: info.symbol || metadata.symbol,
                            decimals: metadata.decimals,
                            active: info.active,
                        };
                    } catch {
                        return {
                            address: token,
                            symbol: "TOKEN",
                            decimals: 18,
                            active: false,
                        };
                    }
                })
            );
            const uniqueTokens = Array.from(
                new Map(tokensWithInfo.map(t => [t.address, t])).values()
            ).sort((a, b) => a.symbol.localeCompare(b.symbol));

            return uniqueTokens;
        },

        enabled: !!contractAddress && !!publicClient,

    });

    async function refreshTokens() {
        await queryClient.invalidateQueries({ queryKey: ["tokens", contractAddress] });
    }

    // ------------------------------
    //  Adicionar ou atualizar token
    // ------------------------------
    const setToken = useMutation({
        mutationFn: async ({ token, active }: { token: `0x${string}`; active: boolean }) => {
            const { wClient, pClient } = getClients();
            if (!contractAddress) throw new Error(messages.errors.Default);
            if (!token) throw new Error(messages.errors.InvalidAddress);

            return execute({
                walletClient: wClient,
                publicClient: pClient,
                contractAddress,
                abi: wagmiAbi as Abi,
                fn: "setToken",
                args: [token, active],
            });
        },
        onSuccess: refreshTokens,
    });

    return {
        tokens: tokensQuery.data ?? [],
        isLoading: tokensQuery.isLoading,
        refetch: tokensQuery.refetch,
        setToken,
    };

}