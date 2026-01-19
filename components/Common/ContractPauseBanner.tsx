"use client";

import { AlertCircle } from "lucide-react";
import { useSecurity } from "@/hooks/useSecurity";

export function ContractPausedBanner() {
    const { isPaused, isLoadingStatus } = useSecurity();

    // Enquanto carrega o estado, não mostra nada
    if (isLoadingStatus) return null;

    // Se não estiver pausado, some
    if (!isPaused) return null;

    return (
        <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />

            <div className="text-sm text-red-700 leading-5 mt-0.5">
                <p className="font-medium">Contrato Pausado - durante a pausa, não é possível criar e aprovar requisições e nem executar gastos.
                </p>
            </div>
        </div>
    );
}
