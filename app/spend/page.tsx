"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
import { ContractPausedBanner } from "@/components/Common/ContractPauseBanner";
import { Card, CardHeader, CardContent, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { TokenAmountInput } from "@/components/ui/token-amount-input";
import { Label } from "@/components/ui/label";
import { ProtectedPage } from "@/components/Common/ProtectedPage";
import { messages } from "@/constants";
import { useMyCategories } from "@/hooks/useMyCategories";
import { useSpend } from "@/hooks/useSpend";
import { isValidAddress } from "@/utils/address";
import { safeParseUnits } from "@/utils/formatters";

export default function SpendLayout() {
    const [search, setSearch] = useState("");
    const [open, setOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<any | null>(null);
    const [amount, setAmount] = useState("");
    const [to, setTo] = useState("");

    const { categories, isLoading: categoriasLoading } = useMyCategories();
    const categoriesHasAllowance = categories.filter(r => r.hasAllowance === true);
    const { spend } = useSpend();

    const filteredCategories = useMemo(() => {
        if (!search) return categoriesHasAllowance;
        return categoriesHasAllowance.filter((c) =>
            c.name.toLowerCase().includes(search.toLowerCase())
        );
    }, [search, categoriesHasAllowance]);



    const handleSpend = async () => {
        if (!selectedCategory) return;
        if (!amount || Number(amount) <= 0) {
            toast.error(messages.errors.ZeroAmountNotAllowed);
            return;
        }
        if (safeParseUnits(amount, selectedCategory.decimals) > selectedCategory.raw.available) {
            toast.error(messages.errors.InsufficientAllowance);
            return;
        }
        if (safeParseUnits(amount, selectedCategory.decimals) > selectedCategory.raw.monthlyLimit) {
            toast.error(messages.errors.OverCategoryLimit);
            return;
        }
        if (!to || !isValidAddress(to)) {
            toast.error(messages.errors.InvalidRecipientAddress);
            return;
        }
        try {
            await spend.mutateAsync({
                categoryId: BigInt(selectedCategory?.id),
                amount: safeParseUnits(amount, selectedCategory.decimals),
                to: to as `0x${string}`,
            });
        } catch (error: any) {
            console.error(error);
            toast.error(messages.errors.TransferFailed);
        }
        setOpen(false);
        setAmount("");
        setTo("");
    };

    return (
        <ProtectedPage>
            <section className="min-h-screen pt-32 pb-20 bg-gray-100">
                <div className="max-w-[90%] mx-auto space-y-8">
                    <ContractPausedBanner />
                    <Card className="w-full">
                        <CardHeader>
                            <CardTitle className="text-xl">Gasto das Categorias</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {categoriasLoading ? (
                                <div className="grid grid-cols-1 sm:grid-cols-1 gap-6 mb-7 justify-items-center">
                                    <p className="text-center sm:text-xl text-gray-700 max-w-md leading-relaxed">
                                        Carregando categorias...
                                    </p>
                                </div>
                            ) : categoriesHasAllowance.length === 0 ? (
                                <div className="grid grid-cols-1 sm:grid-cols-1 gap-6 mb-7">
                                    <Card className="text-center shadow-md transition bg-orange-50 border-orange-300">
                                        <CardContent>
                                            <p className="text-sm text-orange-500">Você ainda não possui categorias com saldo disponível</p>
                                        </CardContent>
                                    </Card>
                                </div>
                            ) : (
                                <>
                                    <Input
                                        placeholder="Buscar categoria..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="mb-4 border border-gray-300 rounded p-2 w-full"
                                    />
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {filteredCategories.map((category) => {
                                            const spentPct =
                                                Number(category.raw.monthlyLimit) > 0 ? (Number(category.raw.spent) / Number(category.raw.monthlyLimit)) * 100 : 0;

                                            return (
                                                <Card key={category.id} className="p-4 rounded-xl shadow-md border border-gray-300" >
                                                    <CardHeader className="flex justify-between items-center">
                                                        <h3 className="font-semibold"> {category.name} </h3>
                                                        <span className={`px-2 py-1 text-xs rounded-full ${category.active
                                                            ? "bg-green-100 text-green-700"
                                                            : "bg-gray-200 text-gray-700"
                                                            }`}
                                                        >
                                                            {category.active ? "Ativa" : "Inativa"}
                                                        </span>
                                                    </CardHeader>
                                                    <CardContent className="space-y-1 text-sm text-gray-700">
                                                        <p>Token: {category.symbol}</p>
                                                        <p>Limite da Categoria:{" "}
                                                            <span className="font-medium">{category.monthlyLimit}</span>
                                                        </p>
                                                        <p>Gasto da Categoria:{" "}
                                                            <span className="font-medium"> {category.spent}</span>
                                                        </p>
                                                        <Progress value={spentPct} className={`h-2 mt-2 ${spentPct > 80
                                                            ? "[&>div]:bg-red-500"
                                                            : "[&>div]:bg-blue-600"
                                                            }`}
                                                        />
                                                        <p className="text-xs text-right">{spentPct.toFixed(1)}% do limite usado</p>
                                                        <div className="mt-3 pt-2 border-t border-gray-200 text-gray-800">
                                                            <p>
                                                                <span className="font-medium">Saldo do Membro:</span>{" "}
                                                                {category.totalAllowance}
                                                            </p>
                                                            <p>
                                                                <span className="font-medium">Disponível para Gasto: </span>{" "}
                                                                {category.available}
                                                            </p>
                                                        </div>
                                                    </CardContent>
                                                    <CardFooter className="flex justify-end">
                                                        <Button
                                                            disabled={!category.active}
                                                            onClick={() => {
                                                                setSelectedCategory(category);
                                                                setOpen(true);
                                                            }}
                                                            className="bg-blue-600 hover:bg-blue-700 text-white"
                                                        >
                                                            Gastar
                                                        </Button>
                                                    </CardFooter>
                                                </Card>
                                            );
                                        })}
                                    </div>

                                    {/* Modal de gasto */}
                                    <Dialog open={open} onOpenChange={setOpen}>
                                        <DialogContent className="p-4 rounded-xl border border-gray-300">
                                            <DialogHeader>
                                                <DialogTitle>
                                                    Registrar Gasto — {selectedCategory?.name}
                                                </DialogTitle>
                                                <DialogDescription>
                                                    Insira o valor em ({selectedCategory?.symbol}) e o destinatário para registrar o gasto.
                                                </DialogDescription>
                                            </DialogHeader>

                                            <div className="space-y-4 py-2">
                                                <div>
                                                    <Label className="mb-2">
                                                        Valor a gastar
                                                    </Label>
                                                    <TokenAmountInput
                                                        token={selectedCategory?.token}
                                                        value={amount}
                                                        onChange={setAmount}
                                                        placeholder={`Valor em (${selectedCategory?.symbol})`}
                                                        className="border p-2 rounded w-full"
                                                    />
                                                </div>
                                                <div>
                                                    <Label className="mb-2">
                                                        Endereço do destinatário
                                                    </Label>
                                                    <Input
                                                        type="text"
                                                        value={to}
                                                        maxLength={42}
                                                        onChange={(e) => setTo(e.target.value as `0x${string}`)}
                                                        placeholder="0x..."
                                                        className="border p-2 rounded w-full"
                                                    />
                                                </div>

                                            </div>

                                            <DialogFooter>
                                                <Button
                                                    disabled={!amount || !to}
                                                    onClick={handleSpend}
                                                    className="bg-gray-800 hover:bg-gray-700 text-white"
                                                >
                                                    Gastar
                                                </Button>
                                            </DialogFooter>
                                        </DialogContent>
                                    </Dialog>
                                </>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </section>
        </ProtectedPage>
    );
}
