"use client";

import { safeContractCall } from "@/utils/contractCalls";
import { getErrorMessage } from "@/utils/contractMessages";
import { messages as contractMessages } from "@/constants";
import { toast } from "sonner";
import type { WalletClient, PublicClient, Abi } from "viem";
import type { TransactionMessage } from "@/types/transaction";

interface TransactionParams {
    walletClient: WalletClient;
    publicClient: PublicClient;
    contractAddress: `0x${string}`;
    abi: Abi;
    fn: string;
    args: readonly unknown[];
    value?: bigint;
}

export function useTransaction() {
    const execute = async ({
        walletClient,
        publicClient,
        contractAddress,
        abi,
        fn,
        args,
        value,
    }: TransactionParams): Promise<{ success: boolean; txMessages: TransactionMessage[]; txHash?: `0x${string}` }> => {
        try {
            const { success, txMessages = [], message, tx } = await safeContractCall({
                walletClient,
                publicClient,
                contractAddress,
                abi,
                fn,
                args,
                value,
            });


            if (txMessages.length > 0) {
                txMessages.forEach((m) => {
                    toast[m.type](m.text);
                });
            } else if (!success) {
                toast.error(message ?? contractMessages.errors.Default);
            }

            return {
                success,
                txMessages,
                txHash: tx as `0x${string}` | undefined,
            };
        } catch (err: unknown) {
            const friendlyMessage = getErrorMessage(err);
            toast.error(friendlyMessage);
            console.error("Erro inesperado em useTransactionHandler:", err);

            return {
                success: false,
                txMessages: [{ type: "error", text: friendlyMessage }],
            };
        }
    };

    return { execute };
}
