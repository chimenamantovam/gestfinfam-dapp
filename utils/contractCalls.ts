import { getErrorMessage } from "./contractMessages";
import { processTransaction } from "@/utils/processTransaction";
import { TransactionMessage } from "@/types/transaction";
import { messages } from "@/constants";
import type { WalletClient, PublicClient, Abi } from "viem";

interface SafeContractCallParams {
    walletClient: WalletClient;
    publicClient: PublicClient;
    contractAddress: `0x${string}`;
    abi: Abi;
    fn: string;
    args: readonly unknown[];
    value?: bigint;
}

interface SafeCallResult {
    success: boolean;
    txMessages: TransactionMessage[];
    message?: string;
    tx?: `0x${string}`;
}

export async function safeContractCall({
    walletClient,
    publicClient,
    contractAddress,
    abi,
    fn,
    args,
    value,
}: SafeContractCallParams): Promise<SafeCallResult> {
    if (!walletClient) throw new Error(messages.errors.WalletClientNotInitialized);
    if (!walletClient.account) throw new Error(messages.errors.WalletNotConnected);
    if (!publicClient) throw new Error(messages.errors.PublicClientNotDefined);
    if (!contractAddress) throw new Error(messages.errors.ContractNotDefined);

    try {
        // Simula a execução para capturar erro revertido antes de gastar gás
        await publicClient.simulateContract({
            account: walletClient.account,
            address: contractAddress,
            abi,
            functionName: fn,
            args,
            value,
        });

        // Executa a transação real
        const tx = await walletClient.writeContract({
            address: contractAddress,
            abi,
            functionName: fn,
            args,
            chain: undefined,
            account: walletClient.account,
            value,
        });

        // Processa logs e retorna o receipt
        const txHash = tx as `0x${string}`;
        const txMessagesRaw = await processTransaction(txHash, publicClient);

        const txMessages: TransactionMessage[] = txMessagesRaw.map(m => ({
            type: m.type === "success" ? "success" : "error",
            text: m.text
        }));

        return { success: true, txMessages, tx: txHash };

    } catch (err: unknown) {
        // Detecta cancelamento da transação pelo usuário
        if (
            err instanceof Error &&
            (err.name === "UserRejectedRequestError" ||
                err.message?.includes("User denied transaction signature") ||
                err.message?.includes("User rejected the request"))
        ) {
            const userRejectedMessage = messages.errors.UserRejected;
            return {
                success: false,
                txMessages: [{ type: "info", text: userRejectedMessage }],
                message: userRejectedMessage,
            };
        }

        const friendlyMessage = getErrorMessage(err);
        return { success: false, txMessages: [{ type: "error", text: friendlyMessage }], message: friendlyMessage, };
    }
}