"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ContractPausedBanner } from "@/components/Common/ContractPauseBanner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { TokenAmountInput } from "@/components/ui/token-amount-input";
import { Button } from "@/components/ui/button";
import { useFundBalance, FundBalanceParams } from "@/hooks/useFundBalance";
import { useDeposit } from "@/hooks/useDeposit";
import { Label } from "@/components/ui/label";
import { messages } from "@/constants";
import { ProtectedPage } from "@/components/Common/ProtectedPage";
import { shortenAddress } from "@/utils/address";


export default function DepositPage() {
  const { allTokens, refetchAll } = useFundBalance();
  const { deposit } = useDeposit(refetchAll);

  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [selectedToken, setSelectedToken] = useState<FundBalanceParams | null>(null);

  const handleDeposit = async () => {
    if (!selectedToken) return;
    if (!amount || Number(amount) <= 0) {
      toast.error(messages.errors.ZeroDepositNotAllowed);
      return;
    }

    try {
      await deposit.mutateAsync({
        token: selectedToken.token,
        amount,
      });
      setOpen(false);
      setAmount("");
    } catch (err: any) {
      console.error(err);
      toast.error(messages.errors.DepositError);
    }
  };

  return (
    <ProtectedPage>
      <section className="min-h-screen pt-32 pb-20 bg-gray-100">
        <div className="max-w-[90%] mx-auto space-y-8">
          <ContractPausedBanner />
          <Card className="w-full">
            <CardHeader>
              <CardTitle className="text-xl">Fundos da Família - Depósito</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-hidden border rounded-md border-gray-200 shadow-sm">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-100">
                      <TableHead>Token</TableHead>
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

                          <Button
                            onClick={() => {
                              setSelectedToken(t);
                              setOpen(true)
                            }}
                            className="bg-green-500 hover:bg-green-600 hover:text-white">
                            Depositar
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div >
            </CardContent>

            <Dialog open={open} onOpenChange={(val) => {
              setOpen(val);
              if (!val) setAmount("");
            }} >
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Depósito</DialogTitle>
                  {selectedToken && (
                    <DialogDescription className="text-gray-600 dark:text-gray-400">
                      Insira o valor em ({selectedToken.symbol}) para registrar o depósito.
                    </DialogDescription>
                  )}
                </DialogHeader>
                {selectedToken && (
                  <div className="space-y-4 py-3">
                    <div>
                      <Label className="mb-2">
                        Valor a depositar
                      </Label>
                      <TokenAmountInput
                        token={selectedToken.token}
                        value={amount}
                        onChange={setAmount}
                        placeholder={`Valor em (${selectedToken.symbol})`}
                        className="border p-2 rounded w-full"
                      />
                    </div>
                  </div>
                )}
                <DialogFooter>
                  <Button
                    onClick={handleDeposit}
                    disabled={deposit.isPending}
                    className="bg-gray-800 hover:bg-gray-700 text-white"
                  >
                    {deposit.isPending ? "Depositando..." : "Depositar"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

          </Card>
        </div>
      </section >
    </ProtectedPage>
  );
}