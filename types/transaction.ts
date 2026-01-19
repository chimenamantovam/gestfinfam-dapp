/**
 * Representa uma mensagem derivada de uma transação on-chain,
 * como sucesso, erro ou informação de evento.
 */
export interface TransactionMessage {
    type: "success" | "error" | "info";
    text: string;
}