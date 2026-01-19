"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { usePublicClient, useWalletClient } from "wagmi";
import useContractProvider from "@/app/providers/ContractProvider";
import { useTransaction } from "./useTransaction";
import { wagmiAbi } from "@/abi/FamilyVaultAbi";
import { messages } from "@/constants";
import type { Abi } from "viem";

export interface MemberParams {
    address: `0x${string}`;
    role: `0x${string}`;
    paused?: boolean;
}

interface UpdateRoleParams {
    address: `0x${string}`;
    newRole: `0x${string}`;
}

export function useMember(selectedRole?: `0x${string}`) {
    const queryClient = useQueryClient();
    const publicClient = usePublicClient();
    const walletClient = useWalletClient();

    const { contractAddress } = useContractProvider();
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
    //  Listar membros com status
    // ------------------------------
    const membersQuery = useQuery<MemberParams[]>({
        queryKey: ["members", contractAddress, selectedRole],
        queryFn: async (): Promise<MemberParams[]> => {
            if (!contractAddress || !publicClient || !selectedRole) return [];

            const addresses = await publicClient.readContract({
                address: contractAddress,
                abi: wagmiAbi as Abi,
                functionName: "listMembersByRole",
                args: [selectedRole],
            }) as `0x${string}`[];

            const membersWithStatus = await Promise.all(
                addresses.map(async (addr) => {
                    const paused = await publicClient.readContract({
                        address: contractAddress,
                        abi: wagmiAbi as Abi,
                        functionName: "isMemberPaused",
                        args: [addr],
                    }) as boolean;

                    return {
                        address: addr,
                        role: selectedRole,
                        paused,
                    };
                })
            );

            return membersWithStatus;
        },
        enabled: !!contractAddress && !!publicClient && !!selectedRole,
    });

    async function refreshMembers() {
        await queryClient.invalidateQueries({ queryKey: ["members", contractAddress, selectedRole] });
    }

    // ------------------------------
    // Adicionar membro
    //------------------------------
    const addMember = useMutation({
        mutationFn: async ({ address, role }: { address: `0x${string}`; role: `0x${string}` }) => {
            const { wClient, pClient } = getClients();
            if (!contractAddress || !role) throw new Error(messages.errors.Default);

            return execute({
                walletClient: wClient,
                publicClient: pClient,
                contractAddress,
                abi: wagmiAbi as Abi,
                fn: "addMember",
                args: [address, role],
            });

        },
        onSuccess: refreshMembers,
    });

    // ------------------------------
    // Remover membro
    // ------------------------------
    const removeMember = useMutation({
        mutationFn: async (address: `0x${string}`) => {
            const { wClient, pClient } = getClients();
            if (!contractAddress) throw new Error(messages.errors.Default);

            return execute({
                walletClient: wClient,
                publicClient: pClient,
                contractAddress,
                abi: wagmiAbi as Abi,
                fn: "removeMember",
                args: [address],
            });

        },

        onSuccess: refreshMembers,
    });

    // ------------------------------
    // Atualizar role
    // ------------------------------
    const updateMemberRole = useMutation({
        mutationFn: async ({ address, newRole }: UpdateRoleParams) => {
            const { wClient, pClient } = getClients();
            if (!contractAddress) throw new Error(messages.errors.Default);


            // Concede nova role
            return execute({
                walletClient: wClient,
                publicClient: pClient,
                contractAddress,
                abi: wagmiAbi as Abi,
                fn: "updateMemberRole",
                args: [address, newRole],
            });
        },

        onSuccess: () => {
            queryClient.invalidateQueries({
                predicate: (query) =>
                    Array.isArray(query.queryKey) &&
                    query.queryKey[0] === "members" &&
                    query.queryKey[1] === contractAddress,
            });
        },

    });

    // ------------------------------
    // Pausar membro
    // ------------------------------
    const pauseMember = useMutation({
        mutationFn: async (address: `0x${string}`) => {
            const { wClient, pClient } = getClients();
            if (!contractAddress) throw new Error(messages.errors.Default);

            return execute({
                walletClient: wClient,
                publicClient: pClient,
                contractAddress,
                abi: wagmiAbi as Abi,
                fn: "pauseMember",
                args: [address],
            });

        },

        onSuccess: refreshMembers,
    });

    // ------------------------------
    // Despausar membro
    // ------------------------------
    const unpauseMember = useMutation({
        mutationFn: async (address: `0x${string}`) => {
            const { wClient, pClient } = getClients();
            if (!contractAddress) throw new Error(messages.errors.Default);

            return execute({
                walletClient: wClient,
                publicClient: pClient,
                contractAddress,
                abi: wagmiAbi as Abi,
                fn: "unpauseMember",
                args: [address],
            });

        },

        onSuccess: refreshMembers,
    });

    return {
        members: membersQuery.data ?? [],
        isLoading: membersQuery.isLoading,
        refetch: membersQuery.refetch,
        addMember,
        removeMember,
        updateMemberRole,
        pauseMember,
        unpauseMember,
    };
}