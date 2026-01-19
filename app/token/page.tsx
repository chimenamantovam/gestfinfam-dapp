"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ContractPausedBanner } from "@/components/Common/ContractPauseBanner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge"
import { SafeTooltip } from "@/components/Common/SafeTooltip";
import { ProtectedPage } from "@/components/Common/ProtectedPage";
import { canPerform, Action } from "@/utils/permissions";
import { messages } from "@/constants";
import { useUserRoleProvider } from "../providers/UserRoleProvider";
import { useTokens } from "@/hooks/useToken";
import { isValidAddress } from "@/utils/address";

export default function TokenPage() {
    const { userRole } = useUserRoleProvider();
    const { tokens, isLoading: tokensLoading, refetch, setToken } = useTokens();
    const [newTokenAddress, setNewTokenAddress] = useState<`0x${string}`>("" as `0x${string}`);
    const [loadingToken, setLoadingToken] = useState<{ address: `0x${string}`, action: "active" } | null>(null);

    const handleAddToken = async () => {
        if (!canPerform(userRole, Action.AddToken)) {
            toast.error(messages.errors.AccessControlUnauthorizedAccount);
            return;
        }
        if (!newTokenAddress || !isValidAddress(newTokenAddress)) {
            toast.warning(messages.errors.InvalidTokenAddress);
            return;
        }
        try {
            await setToken.mutateAsync({ token: newTokenAddress, active: true });
            setNewTokenAddress("" as `0x${string}`);
            refetch();
        } catch {
            toast.error(messages.errors.SetAllowedTokenError);
        }
    };

    const handleToggleToken = async (tokenAddress: `0x${string}`, active: boolean) => {
        if (!canPerform(userRole, Action.ToggleToken)) {
            toast.error(messages.errors.AccessControlUnauthorizedAccount);
            return;
        }
        try {
            setLoadingToken({ address: tokenAddress, action: "active" });
            await setToken.mutateAsync({ token: tokenAddress, active: !active });
            refetch();
        } catch {
            toast.error(messages.errors.SetAllowedTokenError);
        } finally {
            setLoadingToken(null);
        }
    };

    return (
        <ProtectedPage>
            <section className="min-h-screen pt-32 pb-20 bg-gray-100">
                <div className="max-w-[90%] mx-auto space-y-8">
                    <ContractPausedBanner />
                    <Card className="w-full">
                        <CardHeader>
                            <CardTitle className="text-xl">Tokens</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-col sm:flex-row flex-wrap gap-2 sm:items-center mt-5 mb-7">
                                <Input
                                    type="text"
                                    id="tokenAddress"
                                    placeholder="Endereço do token (0x...)"
                                    value={newTokenAddress || ("" as `0x${string}`)}
                                    maxLength={42}
                                    onChange={(e) => setNewTokenAddress(e.target.value as `0x${string}`)}
                                    className="border p-2 rounded w-[300px]"
                                    autoFocus />
                                <SafeTooltip text={canPerform(userRole, Action.AddToken) ? "" : "Apenas o responsável pode adicionar"}>
                                    <Button
                                        onClick={handleAddToken}
                                        disabled={!canPerform(userRole, Action.AddMember) || setToken.isPending}
                                        className="disabled:opacity-50 disabled:cursor-not-allowed">
                                        {setToken.isPending ? "Adicionando..." : "Adicionar Token"}
                                    </Button>
                                </SafeTooltip>
                            </div>
                            <div className="overflow-hidden border rounded-md border-gray-200 shadow-sm">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="bg-gray-100">
                                            <TableHead>Token</TableHead>
                                            <TableHead>Símbolo</TableHead>
                                            <TableHead>Situação</TableHead>
                                            <TableHead>Ações</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {tokensLoading ? (
                                            <TableRow>
                                                <TableCell colSpan={4} className="text-center py-4 text-gray-500">
                                                    Carregando...
                                                </TableCell>
                                            </TableRow>
                                        ) : tokens.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={4} className="text-center py-4 text-gray-500">
                                                    Nenhum token encontrado
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            tokens.map((token) => (
                                                <TableRow key={token.address}>
                                                    <TableCell>{token.address} </TableCell>
                                                    <TableCell>{token.symbol || "N/A"} </TableCell>
                                                    <TableCell>
                                                        {token.active ? (
                                                            <Badge variant="outline" className="border-green-200 text-green-600 bg-green-50">Ativo</Badge>
                                                        ) : (
                                                            <Badge variant="outline" className="border-red-200 text-red-600 bg-red-50">Inativo</Badge>
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        <SafeTooltip text={canPerform(userRole, Action.ToggleToken) ? "" : "Apenas o responsável pode ativar/desativar"}>
                                                            <Button variant="outline"
                                                                onClick={() => handleToggleToken(token.address, token.active)}
                                                                disabled={!canPerform(userRole, Action.ToggleToken) || setToken.isPending}
                                                                className={`px-3 py-1 rounded-md text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${token.active
                                                                    ? "bg-red-500 hover:bg-red-600 hover:text-white"
                                                                    : "bg-green-500 hover:bg-green-600 hover:text-white"
                                                                    } `}>
                                                                {loadingToken?.address === token.address && loadingToken?.action === "active"
                                                                    ? token.active
                                                                        ? "Desativando..."
                                                                        : "Ativando..."
                                                                    : token.active
                                                                        ? "Desativar"
                                                                        : "Ativar"}
                                                            </Button>
                                                        </SafeTooltip>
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