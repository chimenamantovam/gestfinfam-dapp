"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usePublicClient, useWalletClient } from "wagmi";
import useContractProvider from "@/app/providers/ContractProvider";
import { useTransaction } from "./useTransaction";
import { useTokenMetadataCache } from "@/hooks/useTokenMetadata";
import { safeParseUnits } from "@/utils/formatters";
import { wagmiAbi } from "@/abi/FamilyVaultAbi";
import { messages, NATIVE_TOKEN } from "@/constants";
import { type Abi } from "viem";


export function useWithdraw(refetchAll?: () => void) {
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
    // Saque (TOKEN NATIVO ou ERC20)
    // ------------------------------
    const withdraw = useMutation({
        mutationFn: async ({ token, to, amount, }: {
            token: `0x${string}`;
            to: `0x${string}`;
            amount: string;
        }) => {
            const { wClient, pClient } = getClients();
            if (!contractAddress) throw new Error(messages.errors.Default);

            const selectedToken = await getOrFetchTokenMetadata(token);
            const decimals = selectedToken?.decimals ?? NATIVE_TOKEN.decimals;
            const parsedAmount = safeParseUnits(amount, decimals);

            const fn = token === NATIVE_TOKEN.address ? "withdraw" : "withdrawERC20";
            const args =
                token === NATIVE_TOKEN.address ? [to, parsedAmount] : [token, to, parsedAmount];

            return execute({
                walletClient: wClient,
                publicClient: pClient,
                contractAddress,
                abi: wagmiAbi as Abi,
                fn,
                args,
            });
        },
        onSuccess: (_, vars) => {
            // Atualiza o saldo do token sacado
            queryClient.invalidateQueries({
                queryKey: ["fundBalance", contractAddress, vars.token],
            });
            if (refetchAll) refetchAll();
        },
    });

    return { withdraw };
}