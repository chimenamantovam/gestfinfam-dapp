"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { ContractPausedBanner } from "@/components/Common/ContractPauseBanner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { SafeTooltip } from "@/components/Common/SafeTooltip";
import { ProtectedPage } from "@/components/Common/ProtectedPage";
import { canPerform, Action } from "@/utils/permissions";
import { getRoleOptions, messages, } from "@/constants";
import { useUserRoleProvider } from "../providers/UserRoleProvider";
import { useMember } from "@/hooks/useMember";
import { isValidAddress } from "@/utils/address";

interface Member {
    address: `0x${string}`;
    role: `0x${string}`;
    paused?: boolean;
}

export default function MemberPage() {
    const { userRole } = useUserRoleProvider();
    const availableRoles = getRoleOptions();
    const [mounted, setMounted] = useState(false);
    const [memberRoles, setMemberRoles] = useState<Record<string, `0x${string}`>>({});
    const [selectedRole, setSelectedRole] = useState<`0x${string}` | "">("");
    const [selectedRoleForAdd, setSelectedRoleForAdd] = useState<`0x${string}` | "">("");
    const [newAddress, setAddress] = useState<`0x${string}`>("" as `0x${string}`);
    type LoadingMember = { address: `0x${string}`, action: "remove" | "pause" } | null;
    const [loadingMember, setLoadingMember] = useState<LoadingMember>(null);
    const {
        members = [],
        isLoading: membersLoading,
        addMember,
        updateMemberRole,
        removeMember,
        pauseMember,
        unpauseMember,
        refetch,
    } = useMember(selectedRole as `0x${string}`);

    useEffect(() => {
        const initialRoles: Record<string, `0x${string}`> = {};
        members.forEach((m) => (initialRoles[m.address] = m.role));

        const isEqual =
            Object.keys(initialRoles).length === Object.keys(memberRoles).length &&
            Object.keys(initialRoles).every((k) => initialRoles[k] === memberRoles[k]);

        if (!isEqual) setMemberRoles(initialRoles);
    }, [members, memberRoles]);

    useEffect(() => setMounted(true), []);

    // --- HANDLERS ---
    const handleAdd = async () => {
        if (!canPerform(userRole, Action.AddMember)) {
            toast.error(messages.errors.AccessControlUnauthorizedAccount);
            return;
        }
        if (!newAddress || !selectedRoleForAdd) {
            toast.warning(messages.errors.InvalidAddress);
            return;
        }
        if (!isValidAddress(newAddress)) {
            toast.warning(messages.errors.InvalidAddress);
            return;
        }
        try {
            await addMember.mutateAsync({ address: newAddress, role: selectedRoleForAdd });
            setAddress("" as `0x${string}`);
            setSelectedRoleForAdd("");
        } catch {
            toast.error(messages.errors.AddMemberError);
        }
    };

    const handleRoleChange = async (member: Member, newRole: `0x${string}`) => {
        if (!canPerform(userRole, Action.UpdateMember)) {
            toast.error(messages.errors.AccessControlUnauthorizedAccount);
            return;
        }
        try {
            await updateMemberRole.mutateAsync({ address: member.address, newRole });
            setMemberRoles((prev) => ({ ...prev, [member.address]: newRole }));
        } catch {
            toast.error(messages.errors.UpdateRoleError);
        }
    };

    const handleRemove = async (member: Member) => {
        if (!canPerform(userRole, Action.RemoveMember)) {
            toast.error(messages.errors.AccessControlUnauthorizedAccount);
            return;
        }
        try {
            setLoadingMember({ address: member.address, action: "remove" });
            await removeMember.mutateAsync(member.address);
        } catch {
            toast.error(messages.errors.RemoveMemberError);
        } finally {
            setLoadingMember(null);
        }
    };

    const handlePauseToggle = async (member: Member) => {
        if (!canPerform(userRole, Action.PauseMember)) {
            toast.error(messages.errors.AccessControlUnauthorizedAccount);
            return;
        }
        try {
            setLoadingMember({ address: member.address, action: "pause" });
            if (member.paused) {
                await unpauseMember.mutateAsync(member.address);
            } else {
                await pauseMember.mutateAsync(member.address);
            }
            refetch();
        } catch {
            toast.error(messages.errors.Default);
        } finally {
            setLoadingMember(null);
        }
    };

    return (
        <ProtectedPage>
            <section className="min-h-screen pt-32 pb-20 bg-gray-100">
                <div className="max-w-[90%] mx-auto space-y-8">
                    <ContractPausedBanner />
                    <Card className="w-full">
                        <CardHeader>
                            <CardTitle className="text-xl">Membros</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-col sm:flex-row flex-wrap gap-2 sm:items-center mt-5 mb-7">
                                <Input
                                    type="text"
                                    id="memberAddress"
                                    placeholder="Digite o endereço do membro (0x...)"
                                    value={newAddress || ("" as `0x${string}`)}
                                    maxLength={42}
                                    onChange={(e) => setAddress(e.target.value as `0x${string}`)}
                                    className="border p-2 rounded w-[300px]"
                                    autoFocus />
                                {mounted && availableRoles.length > 0 && (
                                    <Select value={selectedRoleForAdd ?? ""} onValueChange={(value) => setSelectedRoleForAdd(value as `0x${string}`)}>
                                        <SelectTrigger className="w-[180px]">
                                            <SelectValue placeholder="Selecione um perfil" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {availableRoles.map((opt) => (
                                                <SelectItem key={opt.value} value={opt.value}>
                                                    {opt.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                                <SafeTooltip text={canPerform(userRole, Action.AddMember) ? "" : "Apenas o responsável pode adicionar"}>
                                    <Button
                                        onClick={handleAdd}
                                        disabled={!mounted || !canPerform(userRole, Action.AddMember) || addMember.isPending}
                                        className="disabled:opacity-50 disabled:cursor-not-allowed">
                                        {addMember.isPending ? "Adicionando..." : "Adicionar Membro"}
                                    </Button>
                                </SafeTooltip>
                            </div>
                            <div className="flex flex-wrap gap-2 items-center mb-2 mt-2">
                                <Label>Filtrar por perfil:</Label>
                                {mounted && availableRoles.length > 0 && (
                                    <Select value={selectedRole ?? ""} onValueChange={(value) => setSelectedRole(value as `0x${string}`)}>
                                        <SelectTrigger className="w-[180px]">
                                            <SelectValue placeholder="Selecione um perfil" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {availableRoles.map((opt) => (
                                                <SelectItem key={opt.value} value={opt.value}>
                                                    {opt.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            </div>
                            <div className="overflow-hidden border rounded-md border-gray-200 shadow-sm">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="bg-gray-100">
                                            <TableHead>Membro</TableHead>
                                            <TableHead>Perfil</TableHead>
                                            <TableHead>Situação</TableHead>
                                            <TableHead>Ações</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {membersLoading ? (
                                            <TableRow>
                                                <TableCell colSpan={4} className="text-center py-4 text-gray-500">
                                                    Carregando...
                                                </TableCell>
                                            </TableRow>
                                        ) : members.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={4} className="text-center py-4 text-gray-500">
                                                    Nenhum membro encontrado
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            members.map((member) => (
                                                <TableRow key={member.address}>
                                                    <TableCell>{member.address}</TableCell>
                                                    <TableCell>
                                                        <SafeTooltip text={canPerform(userRole, Action.UpdateMember) ? "" : "Apenas o responsável pode alterar"}>
                                                            <Select
                                                                value={memberRoles[member.address] ?? ""}
                                                                onValueChange={(value) => handleRoleChange(member, value as `0x${string}`)}
                                                                disabled={!canPerform(userRole, Action.UpdateMember)}
                                                            >
                                                                <SelectTrigger className="w-[150px] disabled:bg-gray-100 disabled:cursor-not-allowed">
                                                                    <SelectValue placeholder="Selecione o perfil" />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    {availableRoles.map((opt) => (
                                                                        <SelectItem key={opt.value} value={opt.value}>
                                                                            {opt.label}
                                                                        </SelectItem>
                                                                    ))}
                                                                </SelectContent>
                                                            </Select>
                                                        </SafeTooltip>
                                                    </TableCell>
                                                    <TableCell>
                                                        {member.paused ? (
                                                            <Badge variant="outline" className="border-red-200 text-red-600 bg-red-50">Pausado</Badge>
                                                        ) : (
                                                            <Badge variant="outline" className="border-green-200 text-green-600 bg-green-50">Ativo</Badge>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="px-4 py-2 flex  gap-2">
                                                        <SafeTooltip text={canPerform(userRole, Action.RemoveMember) ? "" : "Apenas o responsável pode remover"}>
                                                            <Button variant="outline"
                                                                onClick={() => handleRemove(member)}
                                                                disabled={!canPerform(userRole, Action.RemoveMember) || removeMember.isPending ||
                                                                    (loadingMember?.address === member.address)}
                                                                className="px-3 py-1 bg-red-500 rounded-md text-white hover:bg-red-600 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                                                            >
                                                                {loadingMember?.address === member.address && loadingMember?.action === "remove" ? "Removendo..." : "Remover"}
                                                            </Button>
                                                        </SafeTooltip>
                                                        <SafeTooltip text={
                                                            member.paused
                                                                ? canPerform(userRole, Action.UnpauseMember)
                                                                    ? ""
                                                                    : "Apenas o responsável pode despausar"
                                                                : canPerform(userRole, Action.PauseMember)
                                                                    ? ""
                                                                    : "Apenas o responsável/supervisor podem pausar"
                                                        }>

                                                            <Button variant="outline"
                                                                onClick={() => handlePauseToggle(member)}
                                                                disabled={
                                                                    member.paused
                                                                        ? userRole !== "Responsável"
                                                                        : !canPerform(userRole, Action.PauseMember) ||
                                                                        (loadingMember?.address === member.address)
                                                                }
                                                                className={`px-3 py-1 rounded-md text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${member.paused
                                                                    ? "bg-green-500 hover:bg-green-600 hover:text-white"
                                                                    : "bg-blue-500 hover:bg-blue-600 hover:text-white"
                                                                    }`}
                                                            >{loadingMember?.address === member.address && loadingMember?.action === "pause"
                                                                ? member.paused
                                                                    ? "Despausando..."
                                                                    : "Pausando..."
                                                                : member.paused
                                                                    ? "Despausar"
                                                                    : "Pausar"}
                                                            </Button>
                                                        </SafeTooltip>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </section >
        </ProtectedPage>

    );
}