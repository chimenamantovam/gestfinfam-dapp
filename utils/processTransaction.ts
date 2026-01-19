import { decodeEventLog, PublicClient, TransactionReceipt, Log, Abi, AbiEvent } from "viem";
import { wagmiAbi } from "@/abi/FamilyVaultAbi";
import { TransactionMessage } from "@/types/transaction";
import getEventMessage from "./contractMessages";

// -------------------------------
// Processa a transação, lendo logs do receipt
// -------------------------------
export async function processTransaction(
    tx: `0x${string}`,
    publicClient: PublicClient
): Promise<TransactionMessage[]> {
    const receipt: TransactionReceipt = await publicClient.waitForTransactionReceipt({ hash: tx });
    const results: TransactionMessage[] = [];

    for (const log of receipt.logs as Log[]) {
        try {
            const decoded = decodeEventLog({
                abi: wagmiAbi as Abi,
                data: log.data,
                topics: log.topics,
            });

            if (!decoded.eventName) continue;

            const abiEvent = wagmiAbi.find(
                (item) => item.type === "event" && item.name === decoded.eventName
            ) as AbiEvent | undefined;

            const message = getEventMessage(decoded.eventName, decoded.args, abiEvent);

            if (message) {
                results.push({ type: "success", text: message });
            }
        } catch {
            // log não corresponde a evento conhecido
            continue;
        }
    }

    return results;
}
