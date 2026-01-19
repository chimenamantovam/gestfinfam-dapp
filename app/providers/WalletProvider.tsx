"use client";
import '@rainbow-me/rainbowkit/styles.css';

import { getDefaultConfig, RainbowKitProvider } from '@rainbow-me/rainbowkit';
import { WagmiProvider, http } from 'wagmi';
import { mainnet, sepolia, Chain } from 'wagmi/chains';
import { QueryClientProvider, QueryClient } from "@tanstack/react-query";

export const anvil: Chain = {
    id: 31337,
    name: "Anvil",
    nativeCurrency: {
        decimals: 18,
        name: "Ether",
        symbol: "ETH",
    },
    rpcUrls: {
        default: {
            http: ["http://127.0.0.1:8545"],
        },
        public: {
            http: ["http://127.0.0.1:8545"],
        },
    },
};

const config = getDefaultConfig({
    appName: "Gestfinfam",
    projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID!,
    chains: [anvil, sepolia, mainnet],
    transports: {
        [anvil.id]: http("http://127.0.0.1:8545"),
        [sepolia.id]: http(),
        [mainnet.id]: http(),
    },
});

const queryClient = new QueryClient();
const WalletProviders = ({ children }: { children: React.ReactNode }) => {
    return (
        <WagmiProvider config={config}>
            <QueryClientProvider client={queryClient}>
                <RainbowKitProvider>{children}</RainbowKitProvider>
            </QueryClientProvider>
        </WagmiProvider>
    );
}

export default WalletProviders;