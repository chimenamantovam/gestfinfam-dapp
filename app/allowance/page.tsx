"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ContractPausedBanner } from "@/components/Common/ContractPauseBanner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { TokenAmountInput } from "@/components/ui/token-amount-input";
import { SafeTooltip } from "@/components/Common/SafeTooltip";
import { ProtectedPage } from "@/components/Common/ProtectedPage";
import { canPerform, Action } from "@/utils/permissions";
import { useUserRoleProvider } from "../providers/UserRoleProvider";
import { useAllowance } from "@/hooks/useAllowance";
import { useCategory } from "@/hooks/useCategory";
import { useSpenderMembers } from "@/hooks/useMembersByRole";
import { CategoryUI } from "@/types/category";
import { messages, NATIVE_TOKEN } from "@/constants";
import { formatTokenValue } from "@/utils/formatters";

export default function AllowancePage() {
    const { userRole } = useUserRoleProvider();
    const { categories } = useCategory();
    const { useAllowanceQuery, setAllowance } = useAllowance();
    const { members: spenderMembers } = useSpenderMembers();

    const [selectedMember, setSelectedMember] = useState<`0x${string}` | undefined>();
    const [selectedCategory, setSelectedCategory] = useState<CategoryUI | undefined>();
    const [amount, setAmount] = useState<string>("");

    const { data: allowance, refetch, isFetching } = useAllowanceQuery(
        selectedMember,
        selectedCategory ? BigInt(selectedCategory.id) : undefined
    );

    const getSymbol = (category?: CategoryUI) => category?.symbol ?? NATIVE_TOKEN.symbol

    const handleSetAllowance = async () => {
        if (!selectedMember || !selectedCategory) {
            toast.warning(messages.errors.SelectMemberAndCategory);
            return;
        }
        if (!amount || Number(amount) < 0) {
            toast.warning(messages.errors.ZeroAllowanceNotAllowed);
            return;
        }
        try {
            await setAllowance.mutateAsync({
                member: selectedMember,
                categoryId: BigInt(selectedCategory.id),
                amount,
                token: selectedCategory.raw.token
            });
            refetch();
            setAmount(""); // limpa o campo
        } catch (err) {
            toast.error(messages.errors.AllowanceError);
        }
    };

    return (
        <ProtectedPage>
            <section className="min-h-screen pt-32 pb-20 bg-gray-100">
                <div className="max-w-[90%] mx-auto space-y-8">
                    <ContractPausedBanner />
                    <Card className="w-full">
                        <CardHeader>
                            <CardTitle className="text-xl">Limites de Gasto por Membro e Categoria</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-wrap gap-4 mb-7 mt-5">
                                <div className="flex-1 min-w-[250px] pr-0 sm:pr-4">
                                    <Label className="block mb-2">Membro</Label>
                                    <Select value={selectedMember ?? ""} onValueChange={(value) => setSelectedMember(value as `0x${string}`)}>
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Selecione o membro que receberá o limite" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {spenderMembers.map((opt) => (
                                                <SelectItem key={opt.address} value={opt.address}>
                                                    {opt.address}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="flex-1 min-w-[250px]">
                                    <Label className="block mb-2">Categoria</Label>
                                    <Select onValueChange={(value) => {
                                        const selected = categories.find((c) => c.id.toString() === value);
                                        setSelectedCategory(selected);
                                    }}>
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Selecione a categoria de gasto" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {categories
                                                .filter((c) => c.active)
                                                .map((c) => (
                                                    <SelectItem key={c.id.toString()} value={c.id.toString()}>
                                                        {c.name} {c.symbol ? `(${c.symbol})` : `(${NATIVE_TOKEN.address})`}
                                                    </SelectItem>
                                                ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            {selectedMember && selectedCategory && (
                                <>
                                    {isFetching ? (
                                        <div className="grid grid-cols-1 sm:grid-cols-1 gap-6 mb-7 justify-items-center">
                                            <p className="text-center sm:text-xl text-gray-700 max-w-md leading-relaxed">
                                                Carregando limite de gastos...
                                            </p>
                                        </div>
                                    ) : allowance && selectedCategory && allowance.hasAllowance ? (
                                        <>
                                            <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 mb-7">

                                                <Card className="text-center shadow-md hover:shadow-lg transition bg-blue-50 border-blue-300">
                                                    <CardHeader>
                                                        <CardTitle className="text-sm text-blue-500">Limite Mensal da Categoria</CardTitle>
                                                    </CardHeader>
                                                    <CardContent>
                                                        <p className="text-4xl font-bold text-gray-900">{formatTokenValue(selectedCategory.raw.monthlyLimit, selectedCategory.decimals ?? NATIVE_TOKEN.decimals)}{" "}
                                                            {getSymbol(selectedCategory)}
                                                        </p>
                                                    </CardContent>
                                                </Card>
                                                <Card className="text-center shadow-md hover:shadow-lg transition bg-blue-50 border-blue-300">
                                                    <CardHeader>
                                                        <CardTitle className="text-sm text-blue-500">Disponível da Categoria</CardTitle>
                                                    </CardHeader>
                                                    <CardContent>
                                                        <p className="text-4xl font-bold text-gray-900">{formatTokenValue(selectedCategory.raw.remaining, selectedCategory.decimals ?? NATIVE_TOKEN.decimals)}{" "}
                                                            {getSymbol(selectedCategory)}
                                                        </p>
                                                    </CardContent>
                                                </Card>
                                                <Card className="text-center shadow-md hover:shadow-lg transition bg-green-50 border-green-300">
                                                    <CardHeader>
                                                        <CardTitle className="text-sm text-green-500">Limite restante do Membro</CardTitle>
                                                    </CardHeader>
                                                    <CardContent>
                                                        <p className="text-4xl font-bold text-gray-900">{formatTokenValue(allowance.totalAllowance, selectedCategory.decimals ?? NATIVE_TOKEN.decimals)}{" "}
                                                            {getSymbol(selectedCategory)}
                                                        </p>
                                                    </CardContent>
                                                </Card>
                                                <Card className="text-center shadow-md hover:shadow-lg transition bg-green-50 border-green-300">
                                                    <CardHeader>
                                                        <CardTitle className="text-sm text-green-500">Disponível para gastar</CardTitle>
                                                    </CardHeader>
                                                    <CardContent>
                                                        <p className="text-4xl font-bold text-gray-900">{formatTokenValue(allowance.availableAllowance, selectedCategory.decimals ?? NATIVE_TOKEN.decimals)}{" "}
                                                            {getSymbol(selectedCategory)}</p>
                                                    </CardContent>
                                                </Card>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-7">

                                            <Card className="text-center shadow-md hover:shadow-lg transition bg-blue-50 border-blue-300">
                                                <CardHeader>
                                                    <CardTitle className="text-sm text-blue-500">Limite Mensal da Categoria</CardTitle>
                                                </CardHeader>
                                                <CardContent>
                                                    <p className="text-4xl font-bold text-gray-900">{formatTokenValue(selectedCategory.raw.monthlyLimit, selectedCategory.decimals ?? NATIVE_TOKEN.decimals)}{" "}
                                                        {getSymbol(selectedCategory)}
                                                    </p>
                                                </CardContent>
                                            </Card>
                                            <Card className="text-center shadow-md hover:shadow-lg transition bg-blue-50 border-blue-300">
                                                <CardHeader>
                                                    <CardTitle className="text-sm text-blue-500">Disponível da Categoria</CardTitle>
                                                </CardHeader>
                                                <CardContent>
                                                    <p className="text-4xl font-bold text-gray-900">{formatTokenValue(selectedCategory.raw.remaining, selectedCategory.decimals ?? NATIVE_TOKEN.decimals)}{" "}
                                                        {getSymbol(selectedCategory)}
                                                    </p>
                                                </CardContent>
                                            </Card>
                                        </div>

                                    )}
                                </>
                            )}
                            <div className="mb-7">
                                <Label className="block mb-2">Limite de gasto em ({getSymbol(selectedCategory)})</Label>
                                <TokenAmountInput
                                    token={selectedCategory?.raw.token ?? NATIVE_TOKEN.address}
                                    tokens={categories.map(c => ({
                                        address: c.raw.token ?? "",
                                        symbol: c.symbol ?? NATIVE_TOKEN.symbol,
                                        decimals: c.decimals ?? NATIVE_TOKEN.decimals
                                    }))}
                                    value={amount}
                                    onChange={setAmount}
                                    placeholder={`Valor em ${getSymbol(selectedCategory)}`}
                                    className="border p-2 rounded w-full"
                                />
                            </div>
                            <SafeTooltip text={canPerform(userRole, Action.SetAllowance) ? "" : "Apenas o responsável pode definir limite"}>
                                <div>
                                    <Button onClick={handleSetAllowance}
                                        disabled={!canPerform(userRole, Action.SetAllowance) || setAllowance.isPending}
                                        className="disabled:opacity-50 disabled:cursor-not-allowed w-full">
                                        {setAllowance.isPending ? "Definindo Limite..." : "Definir Limite"}
                                    </Button>
                                </div>
                            </SafeTooltip>
                        </CardContent>
                    </Card>
                </div>
            </section >
        </ProtectedPage>
    );
}