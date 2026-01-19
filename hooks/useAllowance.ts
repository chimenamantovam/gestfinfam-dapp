"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { usePublicClient, useWalletClient } from "wagmi";
import useContractProvider from "@/app/providers/ContractProvider";
import { useTransaction } from "./useTransaction";
import { useTokenMetadataCache } from "./useTokenMetadata";
import { safeParseUnits } from "@/utils/formatters";
import { wagmiAbi } from "@/abi/FamilyVaultAbi";
import { messages, NATIVE_TOKEN } from "@/constants";
import type { Abi } from "viem";

export interface AllowanceParams {
    totalAllowance: bigint;
    availableAllowance: bigint;
    hasAllowance: boolean;
}

export function useAllowance() {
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
    // Ler allowance de um membro
    // ------------------------------
    const getAllowance = async (
        member: `0x${string}`,
        categoryId: bigint
    ): Promise<AllowanceParams> => {
        if (!contractAddress || !publicClient) return { totalAllowance: BigInt(0), availableAllowance: BigInt(0), hasAllowance: false };

        const [totalAllowance, availableAllowance] = (await publicClient.readContract({
            address: contractAddress,
            abi: wagmiAbi as Abi,
            functionName: "getAllowance",
            args: [member, categoryId],
        })) as [bigint, bigint];

        const hasAllowance = (await publicClient.readContract({
            address: contractAddress,
            abi: wagmiAbi as Abi,
            functionName: "hasAllowanceSet",
            args: [member, categoryId],
        })) as boolean;

        return { totalAllowance, availableAllowance, hasAllowance };
    };

    // ------------------------------
    // React Query para allowance
    // ------------------------------
    const useAllowanceQuery = (member?: `0x${string}`, categoryId?: bigint) =>
        useQuery({
            queryKey: ["allowance", contractAddress, member, categoryId?.toString()], // ⚡ BigInt serializado
            queryFn: () => getAllowance(member!, categoryId!),
            enabled: !!member && !!categoryId && !!contractAddress,
        });

    // ------------------------------
    // Definir allowance
    // ------------------------------
    type SetAllowanceResult = {
        success: boolean;
        txHash?: `0x${string}`;
        txMessages: string[];
    };

    const setAllowance = useMutation({
        mutationFn: async ({
            member,
            categoryId,
            amount,
            token,
        }: {
            member: `0x${string}`;
            categoryId: bigint;
            amount: string;
            token: `0x${string}`;
        }) => {
            const { wClient, pClient } = getClients();
            if (!contractAddress) throw new Error(messages.errors.Default);

            const selectedToken = await getOrFetchTokenMetadata(token);
            const decimals = selectedToken?.decimals ?? NATIVE_TOKEN.decimals;

            return execute({
                walletClient: wClient,
                publicClient: pClient,
                contractAddress,
                abi: wagmiAbi as Abi,
                fn: "setAllowance",
                args: [member, categoryId, safeParseUnits(amount, decimals)],
            });
        },
        onSuccess: async (_, { member, categoryId, token }) => refreshAfterChange(member, categoryId, token),

    });

    // ------------------------------
    // Helper comum: invalida categorias e token específico
    // ------------------------------
    async function refreshAfterChange(member?: `0x${string}`, categoryId?: bigint, token?: `0x${string}`) {
        await Promise.all([
            queryClient.invalidateQueries({
                queryKey: ["allowance", contractAddress, member, categoryId?.toString()],
            }),
            token ? invalidateToken(token) : Promise.resolve(),
        ]);
    }


    return {
        useAllowanceQuery,
        setAllowance,
        getAllowance,
    };

}