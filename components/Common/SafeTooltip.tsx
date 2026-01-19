"use client";

import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";

interface SafeTooltipProps {
    text?: string | null;
    children: React.ReactElement; // precisa ser um único elemento
}

export function SafeTooltip({ text, children }: SafeTooltipProps) {
    if (!text) return children;

    // detecta se o filho está desabilitado
    const isDisabled = (children.props as any)?.disabled;

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                {isDisabled ? (
                    // o span evita que o disabled bloqueie o hover
                    <span className="inline-block cursor-not-allowed">{children}</span>
                ) : (
                    children
                )}
            </TooltipTrigger>
            <TooltipContent>{text}</TooltipContent>
        </Tooltip>
    );
}
