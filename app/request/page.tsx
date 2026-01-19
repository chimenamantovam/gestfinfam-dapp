"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { toast } from "sonner";
import { ContractPausedBanner } from "@/components/Common/ContractPauseBanner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TokenAmountInput } from "@/components/ui/token-amount-input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge"
import { SafeTooltip } from "@/components/Common/SafeTooltip";
import { ProtectedPage } from "@/components/Common/ProtectedPage";
import { canPerform, Action } from "@/utils/permissions";
import { messages } from "@/constants";
import { useUserRoleProvider } from "../providers/UserRoleProvider";
import { useRequest } from "@/hooks/useRequest";
import { REQUEST_STATUS_OPTIONS } from "@/types/requestStatus";
import { useCategory } from "@/hooks/useCategory";
import type { CategoryUI } from "@/types/category";
import { RequestStatus } from "@/types/request";
import { shortenAddress } from "@/utils/address";
import { formatTokenValue } from "@/utils/formatters";
import { NATIVE_TOKEN } from "@/constants";
import { useAccount } from "wagmi";

export default function RequestPage() {
    const { userRole } = useUserRoleProvider();
    const { address: userAddress } = useAccount();

    const [mounted, setMounted] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState<RequestStatus>(RequestStatus.PENDING);
    const [newCategoryId, setNewCategoryId] = useState<number>(0);
    const [newAmount, setNewAmount] = useState<string>("");
    const [newNote, setNewNote] = useState<string>("");
    const [loadingAction, setLoadingAction] = useState<{ id: number; action: 'approve' | 'deny' | 'cancel' } | null>(null);

    const [denyModal, setDenyModal] = useState<{ open: boolean; id: number | null; reason: string }>({
        open: false,
        id: null,
        reason: "",
    });

    const [detailModal, setDetailModal] = useState<{ open: boolean; request: any | null }>({
        open: false,
        request: null,
    });

    const { categories, isLoading: isLoadingCategories } = useCategory();
    const {
        requests,
        isLoading,
        createRequest,
        approveRequest,
        denyRequest,
        cancelRequest,
        refetchRequestsByStatus,
    } = useRequest(selectedStatus);
    const categoryRef = useRef<HTMLButtonElement | null>(null);

    useEffect(() => setMounted(true), []);
    useEffect(() => {
        categoryRef.current?.focus();
    }, []);

    const selectedCategory = useMemo(() => {
        return categories.find((cat: CategoryUI) => cat.id === newCategoryId);
    }, [categories, newCategoryId]);

    const statusStyles: Record<string, string> = {
        Pendente: "border-yellow-200 text-yellow-600 bg-yellow-50",
        Aprovado: "border-green-200 text-green-600 bg-green-50",
        Negado: "border-red-200 text-red-600 bg-red-50",
        Cancelado: "border-gray-200 text-gray-600 bg-gray-50",
    };

    const handleCreate = async () => {
        if (!newCategoryId || !newAmount) {
            toast.warning("Informe a categoria e o valor");
            return;
        }
        try {
            const category = categories.find(cat => cat.id === newCategoryId);
            if (!category) {
                toast.error("Categoria inválida");
                return;
            }
            await createRequest.mutateAsync({
                selectedCategory: category,
                amount: newAmount,
                note: newNote
            });
            setNewAmount("");
            setNewNote("");
            await refetchRequestsByStatus(selectedStatus);

        } catch (err) {
            console.error(err);
            toast.error(messages.errors.Default);
        }
    }
    const handleApprove = async (id: number) => {
        try {
            setLoadingAction({ id, action: 'approve' });
            await approveRequest.mutateAsync({
                id,
                to: userAddress as `0x${string}`
            });
            await refetchRequestsByStatus(selectedStatus);

        } catch (err) {
            console.error(err);
            toast.error(messages.errors.Default);
        }
    }
    const handleOpenDeny = (id: number) => {
        setDenyModal({ open: true, id, reason: "" });
    }

    const handleConfirmDeny = async () => {
        if (!denyModal.reason.trim()) {
            toast.warning("Informe o motivo da negação");
            return;
        }
        try {
            setLoadingAction({ id: denyModal.id!, action: 'deny' });
            await denyRequest.mutateAsync({ id: denyModal.id!, reason: denyModal.reason });
            await refetchRequestsByStatus(selectedStatus);
        } catch {
            toast.error(messages.errors.Default);
        } finally {
            setLoadingAction(null);
            setDenyModal({ open: false, id: null, reason: "" });
        }
    };

    const handleCancel = async (id: number) => {
        try {
            setLoadingAction({ id, action: 'cancel' });
            await cancelRequest.mutateAsync(id);
            await refetchRequestsByStatus(selectedStatus);
        } catch {
            toast.error(messages.errors.Default);
        } finally {
            setLoadingAction(null);
        }
    }

    return (
        <ProtectedPage>
            <section className="min-h-screen pt-32 pb-20 bg-gray-100">
                <div className="max-w-[90%] mx-auto space-y-8" >
                    <ContractPausedBanner />
                    <Card className="w-full" >
                        <CardHeader>
                            <CardTitle className="text-xl" > Requisições </CardTitle>
                        </CardHeader>
                        < CardContent >
                            <div className="flex flex-col sm:flex-row flex-wrap gap-2 sm:items-center mt-5 mb-7">

                                <Select onValueChange={(value) => setNewCategoryId(Number(value))}
                                    value={newCategoryId ? newCategoryId.toString() : ""}>
                                    <SelectTrigger className=" ref={categoryRef} w-[220px]">
                                        <SelectValue placeholder={isLoadingCategories ? "Carregando..." : "Selecione uma categoria"} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {categories
                                            .filter((cat: CategoryUI) => cat.active)
                                            .map((cat: CategoryUI) => (
                                                <SelectItem key={cat.id.toString()} value={cat.id.toString()}>
                                                    {cat.name} {cat.symbol ? `(${cat.symbol})` : ""}
                                                </SelectItem>
                                            ))}
                                    </SelectContent>
                                </Select>
                                <TokenAmountInput
                                    disabled={!selectedCategory}
                                    token={selectedCategory?.raw.token ?? NATIVE_TOKEN.address}
                                    value={newAmount}
                                    onChange={(v) => setNewAmount(v)}
                                    placeholder={
                                        selectedCategory
                                            ? `Valor (${selectedCategory.symbol ?? "token"})`
                                            : "Valor"
                                    }
                                    className="border p-2 rounded w-[180px] disabled:opacity-50 disabled:cursor-not-allowed"
                                />
                                <Input
                                    type="text"
                                    id="categoryId"
                                    placeholder="Justificativa"
                                    value={newNote}
                                    onChange={(e) => setNewNote(e.target.value)}
                                    className="border p-2 rounded flex-1"
                                />
                                <SafeTooltip text={canPerform(userRole, Action.CreateRequest) ? "" : "Apenas o executor pode criar"}>
                                    <Button
                                        onClick={handleCreate}
                                        disabled={!canPerform(userRole, Action.CreateRequest) || createRequest.isPending}
                                        className="disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {createRequest.isPending ? "Criando..." : "Criar Requisição"}
                                    </Button>
                                </SafeTooltip>
                            </div>
                            <div className="flex flex-wrap gap-2 items-center mb-2 mt-2">
                                <Label>Filtrar por status:</Label>
                                {mounted && (
                                    <Select value={selectedStatus.toString()} onValueChange={(value) => setSelectedStatus(Number(value))}>
                                        <SelectTrigger className="w-[220px]">
                                            <SelectValue placeholder="Selecione um status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {REQUEST_STATUS_OPTIONS.map((s) => (
                                                <SelectItem key={s.value} value={s.value.toString()}>
                                                    {s.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            </div>
                            <div className="overflow-hidden border rounded-md border-gray-200 shadow-sm">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="bg-gray-100">
                                            <TableHead>Requisitor</TableHead>
                                            <TableHead>Categoria</TableHead>
                                            <TableHead>Valor</TableHead>
                                            <TableHead>Situação</TableHead>
                                            <TableHead>Ações</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {isLoading ? (

                                            <TableRow>
                                                <TableCell colSpan={5} className="text-center py-4 text-gray-500">
                                                    Carregando...
                                                </TableCell>
                                            </TableRow>
                                        ) : requests.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={5} className="text-center py-4 text-gray-500">
                                                    Nenhuma requisição encontrada
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            requests.map((req, index) => {
                                                const isRequester = req.requester.toLowerCase() === userAddress?.toLowerCase();
                                                const pending = req.status === RequestStatus.PENDING;
                                                return (
                                                    <TableRow key={req.id}>
                                                        <TableCell>
                                                            {shortenAddress(req.requester)}
                                                        </TableCell>
                                                        <TableCell>
                                                            {categories.find((cat) => Number(cat.id) === Number(req.categoryId))?.name || req.categoryId}
                                                        </TableCell>
                                                        <TableCell>
                                                            {(() => {
                                                                const category = categories.find(cat => BigInt(cat.id) === req.categoryId);
                                                                if (!category) return req.amount;

                                                                const decimals = category.decimals ?? NATIVE_TOKEN.decimals;
                                                                const symbol = category.symbol ?? "";

                                                                return `${formatTokenValue(BigInt(req.amount), decimals)} ${symbol}`;
                                                            })()}

                                                        </TableCell>
                                                        <TableCell>
                                                            <Badge
                                                                variant="outline"
                                                                className={statusStyles[req.statusLabel] ?? "border-gray-200 text-gray-600 bg-gray-50"}
                                                            >
                                                                {req.statusLabel}
                                                            </Badge>
                                                        </TableCell>
                                                        <TableCell className="px-4 py-2 flex  gap-2">
                                                            {pending && (
                                                                <>
                                                                    <SafeTooltip text={canPerform(userRole, Action.ApproveRequest) ? "" : "Apenas o responsável pode aprovar"}>
                                                                        <Button
                                                                            onClick={() => handleApprove(req.id)}
                                                                            disabled={!canPerform(userRole, Action.ApproveRequest) || loadingAction?.id === req.id && loadingAction?.action === 'approve'}
                                                                            className="bg-green-500 hover:bg-green-600 hover:text-white text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                                                        >
                                                                            {loadingAction?.id === req.id && loadingAction?.action === 'approve' ? "Aprovando..." : "Aprovar"}
                                                                        </Button>
                                                                    </SafeTooltip>
                                                                    <SafeTooltip text={canPerform(userRole, Action.DenyRequest) ? "" : "Apenas o responsável pode negar"}>
                                                                        <Button
                                                                            onClick={() => handleOpenDeny(req.id)}
                                                                            disabled={!canPerform(userRole, Action.DenyRequest) || loadingAction?.id === req.id && loadingAction?.action === 'deny'}
                                                                            className="bg-red-500 hover:bg-red-600 hover:text-white text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                                                        >
                                                                            {loadingAction?.id === req.id && loadingAction?.action === 'deny' ? "Negando..." : "Negar"}
                                                                        </Button>
                                                                    </SafeTooltip>
                                                                    <SafeTooltip text={canPerform(userRole, Action.CancelRequest) ? "" : "Apenas o requisitante pode cancelar"}>
                                                                        <Button
                                                                            onClick={() => handleCancel(req.id)}
                                                                            disabled={!canPerform(userRole, Action.CancelRequest) || !isRequester || loadingAction?.id === req.id && loadingAction?.action === 'cancel'}
                                                                            className="bg-gray-800 hover:bg-gray-600 hover:text-white text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                                                        >
                                                                            {loadingAction?.id === req.id && loadingAction?.action === 'cancel' ? "Cancelando..." : "Cancelar"}
                                                                        </Button>
                                                                    </SafeTooltip>
                                                                </>
                                                            )}
                                                        </TableCell>
                                                    </TableRow>
                                                )
                                            })
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>
                    {/* Modal de Negação */}
                    <Dialog open={denyModal.open} onOpenChange={(open) => setDenyModal({ open, id: null, reason: "" })}>
                        <DialogContent className="bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-2xl">
                            <DialogHeader>
                                <DialogTitle className="text-gray-900 dark:text-white">Motivo da negação</DialogTitle>
                                <DialogDescription className="text-gray-600 dark:text-gray-400">
                                    Explique brevemente por que esta solicitação está sendo negada.
                                </DialogDescription>
                            </DialogHeader>
                            <textarea
                                value={denyModal.reason}
                                onChange={(e) => setDenyModal((prev) => ({ ...prev, reason: e.target.value.slice(0, 100) }))}
                                maxLength={100}
                                placeholder="Digite o motivo..."
                                className="w-full p-2 border rounded-md bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white border-gray-300 dark:border-gray-700"
                                rows={4}
                            />

                            <DialogFooter className="flex justify-end gap-2">
                                <Button
                                    onClick={() => setDenyModal({ open: false, id: null, reason: "" })}
                                    className="bg-gray-500 hover:bg-gray-600 text-white"
                                >
                                    Cancelar
                                </Button>
                                <Button
                                    onClick={handleConfirmDeny}
                                    disabled={!denyModal.reason.trim() || loadingAction?.action === 'deny'}
                                    className="bg-green-500 hover:bg-green-600 text-white"
                                >
                                    {loadingAction?.action === 'deny' ? "Negando..." : "Confirmar Negação"}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>

                    <Dialog
                        open={detailModal.open}
                        onOpenChange={(open) => setDetailModal({ open, request: null })}
                    >
                        <DialogContent className="bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-2xl max-w-md">
                            <DialogHeader>
                                <DialogTitle className="text-gray-900 dark:text-white">
                                    Detalhes da Requisição
                                </DialogTitle>
                                <DialogDescription className="text-gray-600 dark:text-gray-400">
                                    {detailModal.request?.status === RequestStatus.DENIED
                                        ? "Motivo da negação:"
                                        : "Justificativa do solicitante:"}
                                </DialogDescription>
                            </DialogHeader>

                            <div className="mt-2 p-3 bg-gray-100 dark:bg-gray-800 rounded-md text-gray-900 dark:text-white">
                                {detailModal.request?.note && detailModal.request.note.trim() !== ""
                                    ? detailModal.request.note
                                    : "Nenhuma justificativa informada."}
                            </div>

                            <DialogFooter className="flex justify-end mt-4">
                                <Button
                                    onClick={() => setDetailModal({ open: false, request: null })}
                                    className="bg-gray-500 hover:bg-gray-600 text-white"
                                >
                                    Fechar
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
            </section>
        </ProtectedPage>
    );
}