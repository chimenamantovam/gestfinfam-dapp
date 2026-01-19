"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { usePublicClient, useWalletClient } from "wagmi";
import useContractProvider from "@/app/providers/ContractProvider";
import { useTransaction } from "./useTransaction";
import { wagmiAbi } from "@/abi/FamilyVaultAbi";
import { messages } from "@/constants";
import { RequestStatus } from "@/types/request";
import { mapStatusToLabel } from "@/types/requestStatus";
import { CategoryUI } from "@/types/category";
import { safeParseUnits } from "@/utils/formatters";
import type { RequestStruct, RequestUI } from "@/types/request";
import type { Abi } from "viem";


export function useRequest(status: RequestStatus = RequestStatus.PENDING) {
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

    function formatRequest(req: RequestStruct): RequestUI {
        const statusLabel = RequestStatus[req.status] || "UNKNOWN";
        return {
            id: Number(req.id),
            requester: req.requester,
            categoryId: req.categoryId,
            amount: req.amount.toString(), // será formatado no componente
            statusLabel: mapStatusToLabel(Number(req.status)),
            createdAt: new Date(Number(req.createdAt) * 1000).toLocaleString(),
            status: Number(req.status),
            note: req.note,
        };
    }

    // Buscar requests por status
    async function fetchRequestsByStatus(currentStatus: RequestStatus): Promise<RequestUI[]> {
        if (!contractAddress || !publicClient) return [];

        const data = await publicClient.readContract({
            address: contractAddress,
            abi: wagmiAbi as Abi,
            functionName: "getRequestsByStatus",
            args: [currentStatus],
        }) as RequestStruct[];

        return data.map(formatRequest);
    }

    // Buscar request específica por ID
    async function getRequestById(requestId: bigint): Promise<RequestUI | null> {
        if (!contractAddress || !publicClient) return null;

        try {
            const [requester, categoryId, amount, status, createdAt, note] =
                await publicClient.readContract({
                    address: contractAddress,
                    abi: wagmiAbi as Abi,
                    functionName: "getRequestById",
                    args: [requestId],
                }) as [string, bigint, bigint, number, bigint, string];

            const req: RequestStruct = {
                id: requestId,
                requester: requester as `0x${string}`,
                categoryId,
                amount,
                status,
                createdAt,
                note,
            };

            return formatRequest(req);
        } catch {
            return null;
        }
    }

    // Query automática
    const requestsQuery = useQuery({
        queryKey: ["requests", contractAddress, status],
        queryFn: () => fetchRequestsByStatus(status),
        enabled: !!contractAddress,
    });

    // Refetch manual (para mudar o status sem recriar o hook)
    async function refetchRequestsByStatus(customStatus: RequestStatus) {
        const formatted = await fetchRequestsByStatus(customStatus);
        queryClient.setQueryData(["requests", contractAddress, customStatus], formatted);
        return formatted;
    }

    // Criação
    const createRequest = useMutation({
        mutationFn: async ({
            selectedCategory,
            amount,
            note,
        }: { selectedCategory: CategoryUI; amount: string; note: string }) => {
            if (!contractAddress) throw new Error(messages.errors.Default);
            const { wClient, pClient } = getClients();

            const amountConverted = safeParseUnits(amount, selectedCategory.decimals);

            return execute({
                walletClient: wClient,
                publicClient: pClient,
                contractAddress,
                abi: wagmiAbi as Abi,
                fn: "createRequest",
                args: [BigInt(selectedCategory.id), amountConverted, note],
            });
        },
        onSuccess: () =>
            queryClient.invalidateQueries({ queryKey: ["requests", contractAddress] }),
    });

    // Aprovação
    const approveRequest = useMutation({
        mutationFn: async ({ id, to }: { id: number; to: `0x${string}` }) => {
            if (!contractAddress) throw new Error(messages.errors.Default);
            const { wClient, pClient } = getClients();

            return execute({
                walletClient: wClient,
                publicClient: pClient,
                contractAddress,
                abi: wagmiAbi as Abi,
                fn: "approveRequest",
                args: [BigInt(id), to],
            });
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["requests"] }),
    });

    // Negação
    const denyRequest = useMutation({
        mutationFn: async ({ id, reason }: { id: number; reason: string }) => {
            if (!contractAddress) throw new Error(messages.errors.Default);
            const { wClient, pClient } = getClients();
            return execute({
                walletClient: wClient,
                publicClient: pClient,
                contractAddress,
                abi: wagmiAbi as Abi,
                fn: "denyRequest",
                args: [BigInt(id), reason],
            });
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["requests"] }),
    });

    // Cancelamento
    const cancelRequest = useMutation({
        mutationFn: async (id: number) => {
            if (!contractAddress) throw new Error(messages.errors.Default);
            const { wClient, pClient } = getClients();
            return execute({
                walletClient: wClient,
                publicClient: pClient,
                contractAddress,
                abi: wagmiAbi as Abi,
                fn: "cancelRequest",
                args: [BigInt(id)],
            });
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["requests"] }),
    });

    return {
        requests: requestsQuery.data ?? [],
        isLoading: requestsQuery.isLoading,
        createRequest,
        approveRequest,
        denyRequest,
        cancelRequest,
        refetchRequestsByStatus,
        getRequestById,
    };
}