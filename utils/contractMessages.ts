import { ContractFunctionRevertedError, RpcError, AbiEvent } from "viem";
import { messages } from "@/constants";

/**
 * Retorna mensagem amigável para erro de contrato
 */
const getErrorMessage = (error: unknown): string => {
    // Erro revertido do contrato
    if (error instanceof ContractFunctionRevertedError) {
        const errorName = error.data?.errorName ?? "";
        return messages.errors[errorName as keyof typeof messages.errors] ?? messages.errors.Default;
    }

    // Erro RPC
    if (error instanceof RpcError) {
        return messages.errors.Default;
    }

    // Mensagem de string contida
    const message = (error as Error)?.message ?? "";
    for (const key of Object.keys(messages.errors)) {
        if (message.includes(key)) {
            return messages.errors[key as keyof typeof messages.errors];
        }
    }

    return messages.errors.Default;
}

/**
 * Retorna mensagem amigável para evento
 */
const getEventMessage = (
    eventName: string,
    args?: readonly unknown[] | Record<string, unknown>,
    abiEvent?: AbiEvent
): string | null => {

    const handler = messages.events[eventName as keyof typeof messages.events];
    if (!handler) return null;

    const normalizedArgs = normalizeEventArgs(args, abiEvent);
    return handler(normalizedArgs);
}

// Normaliza args, usando o ABI para mapear nomes dos parâmetros
const normalizeEventArgs = (args: readonly unknown[] | Record<string, unknown> | undefined, abiEvent?: AbiEvent): Record<string, unknown> => {
    if (!args) return {};

    // Se já for objeto, devolve direto
    if (!Array.isArray(args)) {
        return args as Record<string, unknown>;
    }

    // Se for array → mapeia com base nos inputs do evento do ABI
    const namedArgs: Record<string, unknown> = {};
    if (abiEvent?.inputs) {
        abiEvent.inputs.forEach((input, index) => {
            const name = input.name || `arg${index}`;
            namedArgs[name] = args[index];
        });
    } else {
        // fallback se não tem inputs
        args.forEach((value, index) => {
            namedArgs[`arg${index}`] = value;
        });
    }

    return namedArgs;
}

export default getEventMessage;
export { getErrorMessage };