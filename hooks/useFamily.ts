"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { usePublicClient, useWalletClient } from "wagmi";
import { useTransaction } from "./useTransaction";
import { FACTORY_ADDRESS } from "@/constants";
import { wagmiAbi } from "@/abi/FamilyVaultAbi";
import { messages } from "@/constants";
import { mapRoleHashToLabel, SelectableRole } from "@/constants";
import type { Abi } from "viem";

export interface FamilyParams {
    address: `0x${string}`;
    roles?: SelectableRole[];
    paused?: boolean;
    active?: boolean;
    name?: string;
    createdAt?: number;
}

/**
 * Hook para gerenciar criação e listagem de Families via Factory
 */
export function useFamily() {
    const queryClient = useQueryClient();
    const publicClient = usePublicClient();
    const walletClient = useWalletClient();
    const factoryAddress = FACTORY_ADDRESS;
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
    // Buscar famílias do usuário
    // ------------------------------
    const familiesQuery = useQuery<FamilyParams[]>({
        queryKey: ["familiesForUser", walletClient.data?.account?.address, factoryAddress],
        queryFn: async (): Promise<FamilyParams[]> => {
            if (!factoryAddress || !publicClient || !walletClient.data?.account)
                return [];

            const user = walletClient.data.account.address as `0x${string}`;

            // Busca todas as famílias criadas
            const allFamilies = (await publicClient.readContract({
                address: factoryAddress,
                abi: wagmiAbi as Abi,
                functionName: "getAllFamilies",
            })) as `0x${string}`[];

            const results: FamilyParams[] = [];

            // Verifica se o usuário é membro ativo em cada uma
            for (const familyAddress of allFamilies) {
                try {
                    const [active, roles, paused] = (await publicClient.readContract({
                        address: familyAddress,
                        abi: wagmiAbi as Abi,
                        functionName: "isMemberActive",
                        args: [user],
                    })) as [boolean, string[], boolean];

                    if (!active) continue;

                    const mappedRoles: SelectableRole[] =
                        roles
                            ?.map((r) => mapRoleHashToLabel(r.toLowerCase() as `0x${string}`))
                            .filter((role): role is SelectableRole => Boolean(role)) ?? [];

                    results.push({
                        address: familyAddress,
                        active,
                        roles: mappedRoles,
                        paused,
                    });
                } catch (error) {
                    console.warn(`Erro ao verificar membro em ${familyAddress}:`, error);
                }
            }

            return results;
        },
        enabled: !!factoryAddress && !!walletClient.data?.account,
    });

    // ------------------------------
    // Criar nova família
    // ------------------------------
    const createFamily = useMutation({
        mutationFn: async () => {
            const { wClient, pClient } = getClients();
            if (!factoryAddress) throw new Error(messages.errors.Default);

            const result = await execute({
                walletClient: wClient,
                publicClient: pClient,
                contractAddress: factoryAddress,
                abi: wagmiAbi as Abi,
                fn: "createFamily",
                args: [],
            });
            if (!result.txHash) return;//throw new Error(messages.errors.MissingTxHash);

            return result.txHash;
        },
        onSuccess: async (txHash) => {
            if (!txHash) return;
            if (!publicClient || !walletClient.data?.account) return;

            await publicClient.waitForTransactionReceipt({ hash: txHash });
            queryClient.invalidateQueries({ queryKey: ["familiesForUser"] });
        },
    });

    // ------------------------------
    // Retorno
    // ------------------------------
    return {
        families: familiesQuery.data ?? [],
        isLoading: familiesQuery.isLoading,
        refetch: familiesQuery.refetch,
        createFamily,
    };
}