"use client";

import Link from "next/link";
import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { ContractPausedBanner } from "@/components/Common/ContractPauseBanner";
import { ProtectedPage } from "@/components/Common/ProtectedPage";
import { useFundBalance } from "@/hooks/useFundBalance";
import { useDashboard } from "@/hooks/useDashboard";
import { useCategory } from "@/hooks/useCategory";


export default function DashboardPage() {
    const { allTokens } = useFundBalance();
    const { pendingRequests, recentRequests, categoriesResult: dashCategories, categoriasLoading } = useDashboard();

    const [search, setSearch] = useState("");
    const filteredCategories = useMemo(() => {
        if (!search) return dashCategories;
        return dashCategories.filter((c) =>
            c.name.toLowerCase().includes(search.toLowerCase())
        );
    }, [search, dashCategories]);

    const { categories } = useCategory();

    const statusStyles: Record<string, string> = {
        Pendente: "border-yellow-200 text-yellow-600 bg-yellow-50",
        Aprovado: "border-green-200 text-green-600 bg-green-50",
        Negado: "border-red-200 text-red-600 bg-red-50",
        Cancelado: "border-gray-200 text-gray-600 bg-gray-50",
    };

    return (
        <ProtectedPage>
            <section className="min-h-screen pt-32 pb-20 bg-gray-100">
                <div className="max-w-[90%] mx-auto space-y-8">
                    <ContractPausedBanner />
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6">
                        <Card >
                            <CardHeader>
                                <CardTitle className="text-xl">Fundo Familiar</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="w-full">
                                    <div className="border rounded-md border-gray-200 shadow-sm max-h-30 overflow-y-auto">
                                        <Table>
                                            <TableHeader>
                                                <TableRow className="bg-gray-100">
                                                    <TableHead>Símbolo</TableHead>
                                                    <TableHead>Saldo</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {allTokens.length === 0 && (
                                                    <TableRow>
                                                        <TableCell colSpan={2} className="text-center py-4 text-gray-500">
                                                            Nenhum token encontrado
                                                        </TableCell>
                                                    </TableRow>
                                                )}
                                                {allTokens.map((t) => (
                                                    <TableRow key={t.token}>
                                                        <TableCell>{t.symbol}</TableCell>
                                                        <TableCell>{t.normalized}</TableCell>
                                                    </TableRow>
                                                ))}

                                            </TableBody>
                                        </Table>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-xl">Requisições Pendentes</CardTitle>
                            </CardHeader>
                            <CardContent className="text-center items-center justify-center">
                                <Card className="bg-gray-100">
                                    <CardContent >
                                        <div className="text-3xl font-bold mt-1">{pendingRequests} </div>
                                    </CardContent>
                                </Card>
                            </CardContent>
                        </Card>
                    </div>
                    <div className="grid grid-cols-1  gap-6">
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
                                ) : dashCategories.length === 0 ? (
                                    <div className="grid grid-cols-1 sm:grid-cols-1 gap-6 mb-7">
                                        <p className="text-gray-500 text-center">Você ainda não possui categorias com saldo disponível</p>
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
                                                            {category.hasAllowance && (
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
                                                            )}
                                                        </CardContent>
                                                    </Card>
                                                );
                                            })}
                                        </div>
                                    </>
                                )}
                            </CardContent>
                        </Card>

                    </div>

                    {/* Últimas requisições */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="text-xl">Últimas Requisições</CardTitle>
                            <Button asChild variant="outline" size="sm">
                                <Link href="/request">Ver todas</Link>
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {recentRequests.length === 0 ? (
                                <p className="text-gray-500 text-center">Nenhuma requisição recente</p>
                            ) : (
                                <div className="space-y-4">
                                    {recentRequests.map(r => (
                                        <div key={r.id} className="flex items-center justify-between border-b pb-3">
                                            <div>
                                                <div className="font-medium">{categories.find((cat) => Number(cat.id) === Number(r.categoryId))?.name || r.categoryId}</div>
                                                <div className="text-sm text-gray-600">{r.note}</div>
                                            </div>
                                            <Badge
                                                variant="outline"
                                                className={statusStyles[r.statusLabel] ?? "border-gray-200 text-gray-600 bg-gray-50"}
                                            >
                                                {r.statusLabel}
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </section >
        </ProtectedPage >
    )
}