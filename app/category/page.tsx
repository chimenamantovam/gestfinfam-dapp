"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { ContractPausedBanner } from "@/components/Common/ContractPauseBanner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TokenAmountInput } from "@/components/ui/token-amount-input";
import { Badge } from "@/components/ui/badge";
import { SafeTooltip } from "@/components/Common/SafeTooltip";
import { ProtectedPage } from "@/components/Common/ProtectedPage";
import { messages } from "@/constants";
import { canPerform, Action } from "@/utils/permissions";
import { useUserRoleProvider } from "../providers/UserRoleProvider";
import { useCategory } from "@/hooks/useCategory";
import { useTokens } from "@/hooks/useToken";
import { NATIVE_TOKEN } from "@/constants";
import { formatTokenValue } from "@/utils/formatters";


export default function CategoryPage() {
    const { userRole } = useUserRoleProvider();
    const { categories, isLoading: categoriasLoading, refetch, createCategory, updateCategory, deactivateCategory, reactivateCategory, resetCategoryPeriod } = useCategory();
    const { tokens } = useTokens();

    const [mounted, setMounted] = useState(false);

    // Campos do formulário de criação
    const [name, setName] = useState("");
    const [monthlyLimit, setMonthlyLimit] = useState("");
    const [token, setToken] = useState<`0x${string}`>(NATIVE_TOKEN.address);

    // Campos de edição
    const [editingId, setEditingId] = useState<bigint | null>(null);
    const [editingName, setEditingName] = useState("");
    const [editingLimit, setEditingLimit] = useState("");
    const [editingToken, setEditingToken] = useState<`0x${string}`>(NATIVE_TOKEN.address);

    useEffect(() => {
        setMounted(true);
    }, []);

    const handleCreate = async () => {
        if (!canPerform(userRole, Action.CreateCategory)) {
            toast.error(messages.errors.AccessControlUnauthorizedAccount);
            return;
        }
        if (!name.trim()) {
            toast.warning(messages.errors.CategoryNameRequired);
            return;
        }
        if (!monthlyLimit || Number(monthlyLimit) <= 0) {
            toast.warning(messages.errors.CategoryLimitRequired);
            return;
        }
        try {

            await createCategory.mutateAsync({ name, monthlyLimit, token, });
            setName("");
            setMonthlyLimit("");
            setToken(NATIVE_TOKEN.address);
            refetch();
        } catch {
            toast.error(messages.errors.CategoryError);
        }
    };

    const handleUpdate = async (id: bigint) => {
        if (!canPerform(userRole, Action.UpdateCategory)) {
            toast.error(messages.errors.AccessControlUnauthorizedAccount);
            return;
        }
        if (!editingName.trim()) {
            toast.warning(messages.errors.CategoryNameRequired);
            return;
        }
        if (!editingLimit || Number(editingLimit) <= 0) {
            toast.warning(messages.errors.CategoryLimitRequired);
            return;
        }
        try {
            await updateCategory.mutateAsync({
                id, newName: editingName, newLimit: editingLimit, newToken: editingToken
            });
            setEditingId(null);
            refetch();
        } catch {
            toast.error(messages.errors.CategoryError);
        }
    };

    const handleToggleActive = async (categoryId: bigint, active: boolean) => {
        if (active) {
            if (!canPerform(userRole, Action.DeactivateCategory)) {
                toast.error(messages.errors.AccessControlUnauthorizedAccount);
                return;
            }
            await deactivateCategory.mutateAsync(categoryId);
        } else {
            if (!canPerform(userRole, Action.ReactivateCategory)) {
                toast.error(messages.errors.AccessControlUnauthorizedAccount);
                return;
            }
            await reactivateCategory.mutateAsync(categoryId);
        }
        // refetch();
    };

    const handleResetPeriod = async (categoryId: bigint) => {
        if (!canPerform(userRole, Action.ResetCategoryPeriod)) {
            toast.error(messages.errors.AccessControlUnauthorizedAccount);
            return;
        }
        try {
            await resetCategoryPeriod.mutateAsync(categoryId);
        } catch {
            toast.error(messages.errors.CategoryError);
        }
    };

    return (
        <ProtectedPage>
            <section className="min-h-screen pt-32 pb-20 bg-gray-100">
                <div className="max-w-[90%] mx-auto space-y-8">
                    <ContractPausedBanner />
                    <Card className="w-full">
                        <CardHeader>
                            <CardTitle className="text-xl">Categorias</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-col sm:flex-row flex-wrap gap-2 sm:items-center mt-5 mb-7">
                                <Input
                                    type="text"
                                    placeholder="Nome da categoria"
                                    value={name}
                                    maxLength={30}
                                    onChange={(e) => setName(e.target.value)}
                                    className="border p-2 rounded w-[250px]"
                                />
                                <TokenAmountInput
                                    token={token}
                                    tokens={tokens}
                                    value={monthlyLimit}
                                    onChange={setMonthlyLimit}
                                    placeholder="Valor do limite mensal"
                                    className="border p-2 rounded w-[180px]"
                                />
                                <Select value={token} onValueChange={(value) => setToken(value as `0x${string}`)}>
                                    <SelectTrigger className="w-[160px]">
                                        <SelectValue placeholder="Token" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value={NATIVE_TOKEN.address}>{NATIVE_TOKEN.symbol} (nativo)</SelectItem>
                                        {tokens.map((opt) => (
                                            <SelectItem key={opt.address} value={opt.address}>
                                                {opt.symbol ?? opt.address}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <SafeTooltip text={canPerform(userRole, Action.CreateCategory) ? "" : "Apenas o responsável pode adicionar"}>
                                    <Button
                                        onClick={handleCreate}
                                        disabled={!mounted || !canPerform(userRole, Action.CreateCategory) || createCategory.isPending}
                                        className="disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {createCategory.isPending ? "Adicionando..." : "Adicionar Categoria"}
                                    </Button>
                                </SafeTooltip>
                            </div>
                            <div className="overflow-hidden border rounded-md border-gray-200 shadow-sm">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="bg-gray-100">
                                            <TableHead>Categoria</TableHead>
                                            <TableHead>Limite Mensal</TableHead>
                                            <TableHead>Token</TableHead>
                                            <TableHead>Situação</TableHead>
                                            <TableHead>Ações</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {categoriasLoading ? (
                                            <TableRow>
                                                <TableCell colSpan={5} className="text-center py-4 text-gray-500">
                                                    Carregando...
                                                </TableCell>
                                            </TableRow>
                                        ) : categories.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={5} className="text-center py-4 text-gray-500">
                                                    Nenhuma categoria encontrada
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            categories.map((category) => (
                                                <TableRow key={category.id.toString()}>
                                                    <TableCell>
                                                        {editingId === BigInt(category.id) ? (
                                                            <Input
                                                                type="text"
                                                                value={editingName}
                                                                maxLength={30}
                                                                onChange={(e) => setEditingName(e.target.value)}
                                                                className="border p-1 rounded w-[150px]"
                                                            />
                                                        ) : (
                                                            category.name
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        {editingId === BigInt(category.id) ? (
                                                            <TokenAmountInput
                                                                token={token}
                                                                tokens={tokens}
                                                                value={editingLimit}
                                                                onChange={setEditingLimit}
                                                                placeholder="Valor do limite mensal"
                                                                className="border p-2 rounded w-[180px]"
                                                            />
                                                        ) : (formatTokenValue(category.raw.monthlyLimit, category.decimals ?? NATIVE_TOKEN.decimals)

                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        {editingId === BigInt(category.id) ? (
                                                            <Select value={editingToken} onValueChange={(value) => setEditingToken(value as `0x${string}`)}>
                                                                <SelectTrigger className="w-[160px]">
                                                                    <SelectValue />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    <SelectItem value={NATIVE_TOKEN.address}>{NATIVE_TOKEN.symbol} (nativo)</SelectItem>
                                                                    {tokens.map((opt) => (
                                                                        <SelectItem key={opt.address} value={opt.address}>
                                                                            {opt.symbol ?? opt.address}
                                                                        </SelectItem>
                                                                    ))}
                                                                </SelectContent>
                                                            </Select>
                                                        ) : category.token === NATIVE_TOKEN.address ? (
                                                            NATIVE_TOKEN.symbol
                                                        ) : (
                                                            tokens.find((t) => t.address === category.token)?.symbol ?? category.token
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        {category.active ? (
                                                            <Badge variant="outline" className="border-green-200 text-green-600 bg-green-50">Ativa</Badge>
                                                        ) : (
                                                            <Badge variant="outline" className="border-red-200 text-red-600 bg-red-50">Inativa</Badge>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="px-4 py-2 flex  gap-2">
                                                        {editingId === BigInt(category.id) ? (
                                                            <>
                                                                <Button variant="outline"
                                                                    onClick={() => handleUpdate(BigInt(category.id))}
                                                                    disabled={updateCategory.isPending}
                                                                    className="bg-green-500 hover:bg-green-600 hover:text-white text-white"
                                                                >Salvar
                                                                </Button>
                                                                <Button variant="outline"
                                                                    onClick={() => setEditingId(null)}
                                                                    className="bg-gray-400 hover:bg-gray-500 hover:text-white text-white"
                                                                >Cancelar
                                                                </Button>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <SafeTooltip text={canPerform(userRole, Action.UpdateCategory) ? "" : "Apenas o responsável pode editar"}>
                                                                    <Button variant="outline"
                                                                        onClick={() => {
                                                                            setEditingId(BigInt(category.id));
                                                                            setEditingName(category.name);
                                                                            setEditingLimit(formatTokenValue(category.raw.monthlyLimit,
                                                                                category.decimals ?? NATIVE_TOKEN.decimals)
                                                                            );
                                                                            setEditingToken(category.token as `0x${string}`);
                                                                        }}
                                                                        disabled={!canPerform(userRole, Action.UpdateCategory)}
                                                                        className="bg-blue-500 hover:bg-blue-600 hover:text-white text-white"
                                                                    >Editar
                                                                    </Button>
                                                                </SafeTooltip>
                                                                <SafeTooltip text={
                                                                    category.active
                                                                        ? canPerform(userRole, Action.DeactivateCategory)
                                                                            ? ""
                                                                            : "Apenas o responsável pode desativar"
                                                                        : canPerform(userRole, Action.ReactivateCategory)
                                                                            ? ""
                                                                            : "Apenas o responsável pode reativar"
                                                                }
                                                                >
                                                                    <Button variant="outline"
                                                                        onClick={() => handleToggleActive(BigInt(category.id), category.active)}
                                                                        disabled={
                                                                            (category.active && !canPerform(userRole, Action.DeactivateCategory)) ||
                                                                            (!category.active && !canPerform(userRole, Action.ReactivateCategory))
                                                                        }
                                                                        className={`text-white ${category.active ? "bg-red-500 hover:bg-red-600 hover:text-white" : "bg-green-500 hover:bg-green-600 hover:text-white"
                                                                            }`}
                                                                    >{category.active ? "Desativar" : "Reativar"}
                                                                    </Button>
                                                                </SafeTooltip>
                                                                <SafeTooltip text={
                                                                    canPerform(userRole, Action.ResetCategoryPeriod)
                                                                        ? ""
                                                                        : "Apenas o responsável pode resetar ciclo mensal"
                                                                }>
                                                                    <Button variant="outline"
                                                                        onClick={() => handleResetPeriod(BigInt(category.id))}
                                                                        disabled={!canPerform(userRole, Action.ResetCategoryPeriod)}
                                                                        className="bg-yellow-500 hover:bg-yellow-600 hover:text-white text-white"
                                                                    >Resetar ciclo mensal
                                                                    </Button>
                                                                </SafeTooltip>
                                                            </>
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </section >
        </ProtectedPage>
    );
}