"use client";

import { toast } from "sonner";
import { ContractPausedBanner } from "@/components/Common/ContractPauseBanner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { SafeTooltip } from "@/components/Common/SafeTooltip";
import { ProtectedPage } from "@/components/Common/ProtectedPage";
import { canPerform, Action } from "@/utils/permissions";
import { useUserRoleProvider } from "../providers/UserRoleProvider";
import { messages } from "@/constants";
import { useSecurity } from "@/hooks/useSecurity";

export default function SecurityPage() {
    const { userRole } = useUserRoleProvider();
    const { pause, unpause, isPaused } = useSecurity();

    const handlePause = async () => {
        try {
            await pause.mutateAsync();
            //  toast.success(messages.errors.);
        } catch (err: any) {
            toast.error(messages.errors.PauseError);
        }
    };
    const handleUnpause = async () => {
        try {
            await unpause.mutateAsync();
            //  toast.success("Contrato despausado com sucesso");
        } catch (err: any) {
            toast.error(messages.errors.UnpauseError);
        }
    };

    return (
        <ProtectedPage>
            <section className="min-h-screen pt-32 pb-20 bg-gray-100">
                <div className="max-w-[90%] mx-auto space-y-8">
                    <ContractPausedBanner />
                    <Card className="w-full">
                        <CardHeader>
                            <CardTitle className="text-xl">Segurança</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">

                            {/* Status */}
                            <div className="flex items-center justify-between">
                                <Label className="text-base font-medium">Status do contrato</Label>

                                <span
                                    className={`px-3 py-1 text-base rounded-full font-medium 
                ${isPaused ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}
                                >
                                    {isPaused ? "Pausado" : "Ativo"}
                                </span>
                            </div>

                            {/* Texto explicativo */}
                            <p className="text-gray-600 text-base leading-6">
                                Quando o contrato está <strong>pausado</strong>, nenhuma operação crítica pode ser executada.
                                Utilize esta funcionalidade apenas em situações de emergência ou manutenção.
                            </p>

                            {/* Botão */}
                            <SafeTooltip text={
                                isPaused
                                    ? (canPerform(userRole, Action.UnpauseContract) ? "" : "Apenas o responsável pode despausar")
                                    : (canPerform(userRole, Action.PauseContract) ? "" : "Apenas o responsável/supervisor podem pausar")
                            }>
                                <div>
                                    {isPaused ? (
                                        <Button
                                            onClick={handleUnpause}
                                            className="w-full disabled:w-full disabled:opacity-60"
                                            disabled={unpause.isPending || pause.isPending || isPaused
                                                ? !canPerform(userRole, Action.UnpauseContract)
                                                : !canPerform(userRole, Action.PauseContract)}
                                        >
                                            {unpause.isPending ? "Despausando..." : "Despausar Contrato"}
                                        </Button>
                                    ) : (
                                        <Button
                                            variant="destructive"
                                            onClick={handlePause}
                                            className="w-full disabled:w-full disabled:opacity-60"
                                            disabled={pause.isPending || unpause.isPending || isPaused
                                                ? !canPerform(userRole, Action.UnpauseContract)
                                                : !canPerform(userRole, Action.PauseContract)}
                                        >
                                            {pause.isPending ? "Pausando..." : "Pausar Contrato"}
                                        </Button>
                                    )}
                                </div>
                            </SafeTooltip>
                        </CardContent>
                    </Card>
                </div>
            </section >
        </ProtectedPage>
    );
}
