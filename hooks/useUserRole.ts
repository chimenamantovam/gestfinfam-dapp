"use client";

import { useQuery } from "@tanstack/react-query";
import { wagmiAbi } from "@/abi/FamilyVaultAbi";
import { Abi } from "viem";
import { usePublicClient, useAccount } from "wagmi";
import { SelectableRole, mapRoleHashToLabel } from "@/constants";
import useContractProvider from "@/app/providers/ContractProvider";


interface UserRoleParams {
    roles: SelectableRole[];
    active: boolean;
    paused: boolean;
    isLoading: boolean;
}

export function useUserRole(): UserRoleParams {
    const { contractAddress } = useContractProvider();
    const { address } = useAccount();
    const publicClient = usePublicClient();

    const query = useQuery({
        queryKey: ["userRole", contractAddress, address],
        queryFn: async () => {
            if (!contractAddress || !publicClient || !address) {
                return { active: false, roles: [], paused: false };
            }

            const [active, roles, paused] = (await publicClient.readContract({
                address: contractAddress,
                abi: wagmiAbi as Abi,
                functionName: "isMemberActive",
                args: [address],
            })) as [boolean, `0x${string}`[], boolean];

            return { active, roles, paused };
        },
        enabled: !!contractAddress && !!publicClient && !!address,
    });

    const mappedRoles: SelectableRole[] =
        query.data?.roles
            ?.map(mapRoleHashToLabel)
            .filter((role): role is SelectableRole => Boolean(role)) ?? [];

    return {
        roles: mappedRoles,
        active: query.data?.active ?? false,
        paused: query.data?.paused ?? false,
        isLoading: query.isLoading,
    };
}
