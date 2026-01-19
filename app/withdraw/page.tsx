"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ContractPausedBanner } from "@/components/Common/ContractPauseBanner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { TokenAmountInput } from "@/components/ui/token-amount-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { canPerform, Action } from "@/utils/permissions";
import { SafeTooltip } from "@/components/Common/SafeTooltip";
import { useFundBalance, FundBalanceParams } from "@/hooks/useFundBalance";
import { useUserRoleProvider } from "../providers/UserRoleProvider";
import { useWithdraw } from "@/hooks/useWithdraw";
import { messages } from "@/constants";
import { ProtectedPage } from "@/components/Common/ProtectedPage";
import { isValidAddress, shortenAddress } from "@/utils/address";

export default function WithdrawPage() {
    const { userRole } = useUserRoleProvider();
    const { allTokens, refetchAll } = useFundBalance();
    const { withdraw } = useWithdraw(refetchAll);

    const [open, setOpen] = useState(false);
    const [amount, setAmount] = useState("");
    const [selectedToken, setSelectedToken] = useState<FundBalanceParams | null>(null);
    const [to, setTo] = useState<`0x${string}`>("" as `0x${string}`);

    const handleWithdraw = async () => {
        if (!selectedToken) return;
        const selectedTokenBalance = Number(selectedToken.normalized);

        if (!amount || Number(amount) <= 0) {
            toast.error(messages.errors.ZeroWithdrawNotAllowed);
            return;
        }
        if (Number(amount) > selectedTokenBalance) {
            toast.error(messages.errors.ExceedsFundBalance);
            return;
        }
        if (!to || !isValidAddress(to)) {
            toast.error(messages.errors.InvalidRecipientAddress);
            return;
        }
        try {
            await withdraw.mutateAsync({
                token: selectedToken.token,
                to,
                amount,
            });
            setOpen(false);
            setAmount("");
            setTo("" as `0x${string}`);
        } catch (err: any) {
            console.error(err);
            toast.error(messages.errors.WithdrawError);
        }
    };

    return (
        <ProtectedPage>
            <section className="min-h-screen pt-32 pb-20 bg-gray-100">
                <div className="max-w-[90%] mx-auto space-y-8">
                    <ContractPausedBanner />
                    <Card className="w-full">
                        <CardHeader>
                            <CardTitle className="text-xl">Fundos da Família - Saque</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-hidden border rounded-md border-gray-200 shadow-sm">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="bg-gray-100">
                                            <TableHead>Token</TableHead >
                                            <TableHead>Símbolo</TableHead>
                                            <TableHead>Saldo</TableHead>
                                            <TableHead>Ação</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {allTokens.length === 0 && (
                                            <TableRow>
                                                <TableCell colSpan={4} className="text-center py-4 text-gray-500">
                                                    Nenhum token encontrado
                                                </TableCell>
                                            </TableRow>
                                        )}
                                        {allTokens.map((t) => (
                                            <TableRow key={t.token} >
                                                <TableCell>{shortenAddress(t.token)}</TableCell>
                                                <TableCell>{t.symbol}</TableCell>
                                                <TableCell>{t.normalized}</TableCell>
                                                <TableCell>
                                                    <SafeTooltip text={canPerform(userRole, Action.Withdraw) ? "" : "Apenas o responsável pode sacar"}>
                                                        <Button
                                                            disabled={!canPerform(userRole, Action.Withdraw) || withdraw.isPending}
                                                            onClick={() => {
                                                                setSelectedToken(t);
                                                                setOpen(true)
                                                            }}
                                                            className="bg-red-500 hover:bg-red-600 hover:text-white">
                                                            Sacar
                                                        </Button>
                                                    </SafeTooltip>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div >
                            <Dialog open={open} onOpenChange={(val) => {
                                setOpen(val);
                                if (!val) {
                                    setAmount("");
                                    setTo("" as `0x${string}`);
                                }
                            }} >
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Saque</DialogTitle>
                                        {selectedToken && (
                                            <DialogDescription className="text-gray-600 dark:text-gray-400">
                                                Insira o valor em ({selectedToken.symbol}) para registrar o saque.
                                            </DialogDescription>
                                        )}
                                    </DialogHeader>
                                    {selectedToken && (
                                        <div className="space-y-4 py-3">
                                            <div>
                                                <Label className="mb-2">
                                                    Valor a sacar
                                                </Label>
                                                <TokenAmountInput
                                                    token={selectedToken.token}
                                                    value={amount}
                                                    onChange={setAmount}
                                                    placeholder={`Valor em (${selectedToken.symbol})`}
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
                                    )}
                                    <DialogFooter>
                                        <Button
                                            onClick={handleWithdraw}
                                            disabled={!canPerform(userRole, Action.Withdraw) || withdraw.isPending}
                                            className="bg-gray-800 hover:bg-gray-700 text-white"
                                        >
                                            {withdraw.isPending ? "Sacando..." : "Sacar"}
                                        </Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                        </CardContent>
                    </Card>
                </div>
            </section >
        </ProtectedPage>
    );
}