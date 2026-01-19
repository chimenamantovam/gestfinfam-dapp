import { useAccount } from "wagmi";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import useContractProvider from "@/app/providers/ContractProvider";

export function ProtectedPage({ children }: { children: React.ReactNode }) {
    const { isConnected } = useAccount();
    const { contractAddress } = useContractProvider();
    const [ready, setReady] = useState(false);
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => setReady(true), []);

    useEffect(() => {
        if (!ready) return;

        const isPublic = pathname === "/" || pathname === "/select-family";

        // Se não estiver conectada e tentar acessar algo privado → volta pra "/"
        if (!isConnected && !isPublic) {
            router.push("/");
            return;
        }

        // Se estiver conectada mas ainda sem família → redireciona para "/select-family"
        if (isConnected && !contractAddress && pathname !== "/select-family") {
            router.push("/select-family");
            return;
        }

    }, [ready, isConnected, contractAddress, pathname, router]);

    if (!ready) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
                <p className="text-xl sm:text-2xl font-medium text-gray-700 max-w-md leading-relaxed">
                    <span className="animate-pulse">Verificando acesso...</span>
                </p>
            </div>
        );
    }

    return <>{children}</>;
}