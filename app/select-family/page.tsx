"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAccount, usePublicClient } from "wagmi";
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, } from "@/components/ui/card"
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useFamily } from "@/hooks/useFamily";
import { getRoleOptions, messages } from "@/constants";
import { SelectableRole } from "@/constants";
import { useUserRoleProvider } from "../providers/UserRoleProvider";
import useContractProvider from "../providers/ContractProvider";

export default function SelectFamily() {
    const router = useRouter();
    const { isConnected } = useAccount();
    const { families, isLoading, createFamily, refetch } = useFamily();
    const { setContractAddress } = useContractProvider();
    const { setUserRole } = useUserRoleProvider();
    const publicClient = usePublicClient();

    const [selectedRoles, setSelectedRoles] = useState<Record<`0x${string}`, SelectableRole | "">>({});

    const handleRoleChange = (familyAddress: `0x${string}`, role: SelectableRole | "") => {
        setSelectedRoles((prev) => ({ ...prev, [familyAddress]: role }));
    };

    const handleAccess = (familyAddress: `0x${string}`) => {
        const role = selectedRoles[familyAddress];
        setContractAddress(familyAddress);
        if (role) setUserRole(role as SelectableRole);
        router.push("/dashboard");
    };

    const handleCreate = async () => {
        try {
            const txHash = await createFamily.mutateAsync();
            if (!txHash) return null;
            if (!publicClient) throw new Error(messages.errors.PublicClientNotDefined);

            const receipt = await publicClient.waitForTransactionReceipt({ hash: txHash });
            if (receipt.status !== "success") throw new Error(messages.errors.FailCreateFamily);

            const { data: updatedVaults } = await refetch();
            const newVaultAddress = updatedVaults?.[updatedVaults.length - 1]?.address;
            if (!newVaultAddress) return console.warn("Nenhum novo vault encontrado após o deploy");

            setContractAddress(newVaultAddress);

        } catch (err) {
            console.error("Erro ao criar o fundo:", err);
        }
    };

    if (!isConnected) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
                <p className="text-xl sm:text-2xl font-medium text-gray-700 max-w-md leading-relaxed">
                    <span className="text-blue-600 font-semibold">
                        Conecte sua carteira digital
                    </span>{" "}
                    para acessar o fundo familiar e gerenciar o dinheiro com segurança e transparência.
                </p>
            </div>
        );
    }

    if (isLoading || families === undefined) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
                <p className="text-xl sm:text-2xl font-medium text-gray-700 max-w-md leading-relaxed">
                    Carregando fundos familiares...
                </p>
            </div>
        );
    }

    if (families.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
                <p className="text-xl sm:text-2xl font-medium text-gray-700 max-w-2xl leading-relaxed mb-6">
                    Você ainda não possui nenhum fundo familiar cadastrado. <br />
                    <span className="text-green-600 font-semibold">
                        Crie seu primeiro fundo
                    </span>{" "}
                    e comece a gerenciar suas finanças com autonomia e segurança.
                </p>

                <Button variant="default" size="lg"
                    onClick={handleCreate}
                    disabled={createFamily.isPending}
                    className={`px-6 py-6 rounded-lg text-base text-white transition ${createFamily.isPending
                        ? "bg-green-400 cursor-not-allowed"
                        : "bg-green-600 hover:bg-green-700"
                        }`}
                >
                    {createFamily.isPending ? "Criando fundo..." : "Criar meu primeiro fundo familiar"}
                </Button>
            </div>

        );
    } else {

        return (
            <section className="min-h-screen pt-32 pb-20 px-4 bg-gray-100">
                <div className="max-w-4xl mx-auto space-y-8">
                    <h1 className="text-3xl font-bold text-center mb-10">Fundos Familiares</h1>

                    {families.map((family) => {
                        const address = family.address;
                        const availableRoles =
                            family.roles?.filter((r): r is SelectableRole =>
                                getRoleOptions().map((opt) => opt.label).includes(r)
                            ) ?? [];

                        return (
                            <Card key={address} className="shadow-md border border-gray-200 hover:shadow-lg transition-all duration-300">
                                <CardHeader>
                                    <CardTitle className="text-lg font-semibold text-gray-800">Fundo</CardTitle>
                                </CardHeader>

                                <CardContent>
                                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                        {/* Endereço */}
                                        <Label>Endereço: </Label>
                                        <p className="text-sm text-gray-600 flex-1 break-all">{address}</p>
                                        <Label>Perfil: </Label>
                                        {/* Select */}
                                        {availableRoles.length > 0 && (
                                            <Select
                                                value={selectedRoles[address] ?? ""}
                                                onValueChange={(value) => handleRoleChange(address, value as SelectableRole | "")}
                                            >
                                                <SelectTrigger className="w-full sm:w-48">
                                                    <SelectValue placeholder="Selecione o perfil" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {availableRoles.map((role) => (
                                                        <SelectItem key={role} value={role}>
                                                            {role}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        )}

                                        {/* Botão */}
                                        <Button
                                            onClick={() => handleAccess(address)}
                                            disabled={!selectedRoles[address] && availableRoles.length > 0}
                                            className="w-full sm:w-auto"
                                        >
                                            Acessar
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>

                        );
                    })}

                    <div className="pt-6 border-t text-center">
                        <Button
                            onClick={handleCreate}
                            disabled={createFamily.isPending}
                            className="px-6 py-5 text-base"
                        >
                            {createFamily.isPending ? "Criando fundo..." : "Criar novo fundo familiar"}
                        </Button>
                    </div>
                </div>
            </section>

        );
    }
}