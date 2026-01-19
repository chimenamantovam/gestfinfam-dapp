const NATIVE_ADDRESS = "0x0000000000000000000000000000000000000000";

// Infos do token nativo (ETH, BNB, MATIC, etc.)
export const NATIVE_TOKEN = {
    address: NATIVE_ADDRESS as `0x${string}`,
    symbol: "ETH",    // Pode mudar dependendo da rede
    decimals: 18,     // Quase sempre 18, mas pode ser parametrizado
    active: true,     // sempre ativo
};
