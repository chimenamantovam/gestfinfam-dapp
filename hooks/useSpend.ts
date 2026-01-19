"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import useContractProvider from "@/app/providers/ContractProvider";
import { useTransaction } from "./useTransaction";
import { useFundBalance } from "./useFundBalance";
import { wagmiAbi } from "@/abi/FamilyVaultAbi";
import { messages } from "@/constants";
import { type Abi } from "viem";


export function useSpend() {
    const queryClient = useQueryClient();
    const publicClient = usePublicClient();
    const walletClient = useWalletClient();
    const { address } = useAccount();

    const { contractAddress } = useContractProvider();
    const { execute } = useTransaction();
    const { refetchAll } = useFundBalance();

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
    // Gastar (spender)
    // ------------------------------

    const spend = useMutation({
        mutationFn: async ({ categoryId, amount, to, }: {
            categoryId: bigint;
            amount: bigint;
            to: `0x${string}`;
        }) => {
            const { wClient, pClient } = getClients();
            if (!contractAddress) throw new Error(messages.errors.Default);

            return execute({
                walletClient: wClient,
                publicClient: pClient,
                contractAddress,
                abi: wagmiAbi as Abi,
                fn: "spend",
                args: [categoryId, amount, to],
            });
        },
        onSuccess: (_, vars) => {
            // Atualiza o saldo do token e refaz os dados gerais
            queryClient.invalidateQueries({ queryKey: ["fundBalance", contractAddress], });
            queryClient.invalidateQueries({ queryKey: ["categories", contractAddress] });
            queryClient.invalidateQueries({ queryKey: ["myCategories", address, contractAddress] });
            refetchAll();
        },
    });

    return { spend };
}
