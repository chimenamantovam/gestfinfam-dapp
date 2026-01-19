"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { usePublicClient, useWalletClient } from "wagmi";
import useContractProvider from "@/app/providers/ContractProvider";
import { useTransaction } from "./useTransaction";
import { messages } from "@/constants";
import { wagmiAbi } from "@/abi/FamilyVaultAbi";
import type { Abi } from "viem";

export function useSecurity() {
    const queryClient = useQueryClient();
    const publicClient = usePublicClient();
    const walletClient = useWalletClient();

    const { contractAddress } = useContractProvider();
    const { execute } = useTransaction();

    // ---------------------------------------------
    // Helper: valida clients
    // ---------------------------------------------
    function getClients() {
        if (!walletClient.data?.account)
            throw new Error(messages.errors.WalletNotConnected);
        if (!publicClient)
            throw new Error(messages.errors.PublicClientNotDefined);

        return { wClient: walletClient.data, pClient: publicClient };
    }

    // ---------------------------------------------
    // STATUS: paused()
    // ---------------------------------------------
    const {
        data: isPaused,
        isLoading: isLoadingStatus,
        refetch: refetchStatus,
    } = useQuery({
        queryKey: ["contractStatus", contractAddress],
        queryFn: async () => {
            if (!contractAddress || !publicClient) return false;

            return publicClient.readContract({
                address: contractAddress,
                abi: wagmiAbi as Abi,
                functionName: "paused",
            }) as Promise<boolean>;
        },
        enabled: Boolean(contractAddress),
        refetchOnWindowFocus: false,
    });

    // ---------------------------------------------
    // PAUSE
    // ---------------------------------------------
    const pause = useMutation({
        mutationFn: async () => {
            const { wClient, pClient } = getClients();
            if (!contractAddress) throw new Error(messages.errors.Default);

            return execute({
                walletClient: wClient,
                publicClient: pClient,
                contractAddress,
                abi: wagmiAbi as Abi,
                fn: "pause",
                args: []
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["contractStatus", contractAddress] });
        }
    });

    // ---------------------------------------------
    // UNPAUSE
    // ---------------------------------------------
    const unpause = useMutation({
        mutationFn: async () => {
            const { wClient, pClient } = getClients();
            if (!contractAddress) throw new Error(messages.errors.Default);

            return execute({
                walletClient: wClient,
                publicClient: pClient,
                contractAddress,
                abi: wagmiAbi as Abi,
                fn: "unpause",
                args: []
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["contractStatus", contractAddress] });
        }
    });

    return {
        pause,
        unpause,
        isPaused,
        isLoadingStatus,
        refetchStatus
    };
}
