"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usePublicClient, useWalletClient } from "wagmi";
import useContractProvider from "@/app/providers/ContractProvider";
import { useTransaction } from "@/hooks/useTransaction";
import { useTokenMetadataCache } from "@/hooks/useTokenMetadata";
import { safeParseUnits } from "@/utils/formatters";
import { NATIVE_TOKEN } from "@/constants";
import { wagmiAbi } from "@/abi/FamilyVaultAbi";
import { messages } from "@/constants";
import { type Abi, erc20Abi } from "viem";


export function useDeposit(refetchAll?: () => void) {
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

    const deposit = useMutation({
        mutationFn: async ({
            token,
            amount,
        }: {
            token: `0x${string}`;
            amount: string;
        }) => {
            const { wClient, pClient } = getClients();
            if (!contractAddress) throw new Error(messages.errors.Default);

            const selectedToken = await getOrFetchTokenMetadata(token);
            const decimals = selectedToken?.decimals ?? NATIVE_TOKEN.decimals;
            const parsedAmount = safeParseUnits(amount, decimals);

            if (parsedAmount <= BigInt(0))
                throw new Error(messages.errors.ZeroDepositNotAllowed);
            try {
                if (token.toLowerCase() === NATIVE_TOKEN.address.toLowerCase()) {
                    return execute({
                        walletClient: wClient,
                        publicClient: pClient,
                        contractAddress,
                        abi: wagmiAbi as Abi,
                        fn: "depositNative",
                        args: [],
                        value: parsedAmount,
                    });
                }

                // Aprova o contrato do cofre gastar os tokens
                await execute({
                    walletClient: wClient,
                    publicClient: pClient,
                    contractAddress: token,
                    abi: erc20Abi as Abi,
                    fn: "approve",
                    args: [contractAddress, parsedAmount],
                });

                // Deposita
                return execute({
                    walletClient: wClient,
                    publicClient: pClient,
                    contractAddress,
                    abi: wagmiAbi as Abi,
                    fn: "depositERC20",
                    args: [token, parsedAmount],
                });
            } catch (err: any) {
                console.error(err);
                throw new Error(messages.errors.Default);
            }
        },
        onSuccess: (_, vars) => {
            queryClient.invalidateQueries({
                queryKey: ["fundBalance", contractAddress, vars.token],
            });
            if (refetchAll) refetchAll();
        },
    });

    return { deposit };
}