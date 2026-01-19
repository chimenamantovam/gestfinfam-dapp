import { RequestStatus } from "@/types/request";


/**
 * Labels legíveis e traduzidas para exibição.
 */
export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
    [RequestStatus.NONE]: "Nenhum",
    [RequestStatus.PENDING]: "Pendente",
    [RequestStatus.APPROVED]: "Aprovado",
    [RequestStatus.DENIED]: "Negado",
    [RequestStatus.CANCELED]: "Cancelado",
};

// Lista pronta pra selects
export const REQUEST_STATUS_OPTIONS = Object.entries(REQUEST_STATUS_LABELS)
    .filter(([key]) => key !== RequestStatus.NONE.toString()) // se quiser ignorar o "NONE"
    .map(([value, label]) => ({
        value: Number(value),
        label,
    }));

// Função auxiliar pra mapear status numérico → label
export function mapStatusToLabel(status: number): string {
    return REQUEST_STATUS_LABELS[status as RequestStatus] || "Desconhecido";
}