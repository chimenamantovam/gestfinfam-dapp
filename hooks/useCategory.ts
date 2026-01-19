"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { usePublicClient, useWalletClient } from "wagmi";
import useContractProvider from "@/app/providers/ContractProvider";
import { useTransaction } from "./useTransaction";
import { useTokenMetadataCache } from "./useTokenMetadata";
import { wagmiAbi } from "@/abi/FamilyVaultAbi";
import { messages, NATIVE_TOKEN } from "@/constants";
import { formatCategories } from "@/utils/formatCategory";
import { CategoryUI, Category } from "@/types/category";
import { safeParseUnits } from "@/utils/formatters";
import type { TokenMetadataParams } from "./useTokenMetadata";
import type { Abi } from "viem";


export function useCategory() {
    const queryClient = useQueryClient();
    const publicClient = usePublicClient();
    const walletClient = useWalletClient();
    const { contractAddress } = useContractProvider();
    const { getOrFetchTokenMetadata, invalidateToken } = useTokenMetadataCache();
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
    // Listar todas as categorias (com cache de tokens)
    // ------------------------------
    const categoriesQuery = useQuery<CategoryUI[]>({
        queryKey: ["categories", contractAddress],
        queryFn: async (): Promise<CategoryUI[]> => {
            if (!contractAddress || !publicClient) return [];

            const rawCategories = (await publicClient.readContract({
                address: contractAddress,
                abi: wagmiAbi as Abi,
                functionName: "getAllCategories",
                args: [],
            })) as Category[];

            // adiciona symbol e decimals
            const enrichedCategories = await Promise.all(
                rawCategories.map(async (c) => {
                    // tenta pegar do cache primeiro
                    let metadata = queryClient.getQueryData<TokenMetadataParams>([
                        "tokenMetadata",
                        contractAddress,
                        c.token,
                    ]);
                    // se não tiver no cache, busca on-chain e armazena
                    if (!metadata) {
                        metadata = await getOrFetchTokenMetadata(c.token);
                    }

                    const { symbol, decimals } = metadata;

                    return { ...c, symbol: symbol || "TOKEN", decimals: decimals || 18 };
                })
            );

            // formata para UI
            return formatCategories(enrichedCategories);
        },
        enabled: !!contractAddress && !!publicClient,
    });

    // ------------------------------
    // Helper comum: invalida categorias e token específico
    // ------------------------------
    async function refreshAfterChange(token?: `0x${string}`) {
        await Promise.all([
            queryClient.invalidateQueries({ queryKey: ["categories", contractAddress] }),
            token ? invalidateToken(token) : Promise.resolve(),
        ]);
    }

    // ------------------------------
    // Criar categoria
    // ------------------------------
    const createCategory = useMutation({
        mutationFn: async (args: { name: string; monthlyLimit: string; token: `0x${string}` }) => {
            const { wClient, pClient } = getClients();
            if (!contractAddress) throw new Error(messages.errors.Default);

            const selectedToken = await getOrFetchTokenMetadata(args.token);
            const decimals = selectedToken?.decimals ?? NATIVE_TOKEN.decimals;

            return execute({
                walletClient: wClient,
                publicClient: pClient,
                contractAddress,
                abi: wagmiAbi as Abi,
                fn: "createCategory",
                args: [args.name, safeParseUnits(args.monthlyLimit, decimals), args.token],
            });
        },
        onSuccess: async (_, { token }) => await refreshAfterChange(token),
    });

    // ------------------------------
    // Atualizar categoria
    // ------------------------------
    const updateCategory = useMutation({
        mutationFn: async (args: {
            id: bigint; newName: string; newLimit: string; newToken: `0x${string}`;
        }) => {
            const { wClient, pClient } = getClients();
            if (!contractAddress) throw new Error(messages.errors.Default);

            const decimals = (await getOrFetchTokenMetadata(args.newToken))?.decimals ?? NATIVE_TOKEN.decimals;

            return execute({
                walletClient: wClient,
                publicClient: pClient,
                contractAddress,
                abi: wagmiAbi as Abi,
                fn: "updateCategory",
                args: [args.id, args.newName, safeParseUnits(args.newLimit, decimals), args.newToken],
            });
        },
        onSuccess: async (_, { newToken }) => await refreshAfterChange(newToken),
    });

    // ------------------------------
    // Desativar categoria
    // ------------------------------
    const deactivateCategory = useMutation({
        mutationFn: async (id: bigint) => {
            const { wClient, pClient } = getClients();
            if (!contractAddress)
                throw new Error(messages.errors.Default);

            return execute({
                walletClient: wClient,
                publicClient: pClient,
                contractAddress,
                abi: wagmiAbi as Abi,
                fn: "deactivateCategory",
                args: [id],
            });
        },
        onSuccess: async () => await refreshAfterChange(),
    });

    // ------------------------------
    // Reativar categoria
    // ------------------------------
    const reactivateCategory = useMutation({
        mutationFn: async (id: bigint) => {
            const { wClient, pClient } = getClients();
            if (!contractAddress)
                throw new Error(messages.errors.Default);

            return execute({
                walletClient: wClient,
                publicClient: pClient,
                contractAddress,
                abi: wagmiAbi as Abi,
                fn: "reactivateCategory",
                args: [id],
            });
        },
        onSuccess: async () => await refreshAfterChange(),
    });

    // ------------------------------
    // Resetar período
    // ------------------------------
    const resetCategoryPeriod = useMutation({
        mutationFn: async (id: bigint) => {
            const { wClient, pClient } = getClients();
            if (!contractAddress)
                throw new Error(messages.errors.Default);

            return execute({
                walletClient: wClient,
                publicClient: pClient,
                contractAddress,
                abi: wagmiAbi as Abi,
                fn: "resetCategoryPeriod",
                args: [id],
            });
        },
        onSuccess: async () => await refreshAfterChange(),
    });

    return {
        categories: categoriesQuery.data ?? [],
        isLoading: categoriesQuery.isLoading,
        refetch: categoriesQuery.refetch,
        createCategory,
        updateCategory,
        deactivateCategory,
        reactivateCategory,
        resetCategoryPeriod,
    };
}
