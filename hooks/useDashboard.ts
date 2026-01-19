// hooks/useDashboard.ts
"use client";

import { useRequest } from "@/hooks/useRequest";
import { RequestStatus } from "@/types/request";
import { useCategory } from "@/hooks/useCategory";
import { useUserRoleProvider } from "@/app/providers/UserRoleProvider";
import { useSpenderMembers } from "@/hooks/useMembersByRole";
import { useMyCategories } from "@/hooks/useMyCategories";
import { ROLE_HASHES, mapRoleHashToLabel } from "@/constants";
import { useAccount } from "wagmi";



export function useDashboard() {
    const { userRole } = useUserRoleProvider();
    const { address } = useAccount();
    const { requests } = useRequest();
    const { categories } = useCategory();
    const { categories: myCategories, isLoading: myCategoriasLoading } = useMyCategories();
    const { members: spenderMembers } = useSpenderMembers();

    const isSpender = spenderMembers.some(m => m.address === address);

    function isValidCategory(categoryId: bigint) {
        return categories.some(
            c => BigInt(c.id) === categoryId && c.active
        );
    }

    const pendingRequests =
        requests
            ?.filter(r => {
                if (r.status !== RequestStatus.PENDING) return false;
                if (!isValidCategory(r.categoryId)) return false;

                // Se for SPENDER → só vê próprias requisições
                if (isSpender) {
                    return r.requester === address;
                }

                // Se NÃO for SPENDER → vê todas as pendentes
                return true;
            }).length ?? 0;


    const recentRequests = requests
        ?.filter(r => {
            // SPENDER → só as dele
            if (isSpender) {
                return r.requester === address;
            }
            return true;
        })
        .sort((a, b) => Number(b.createdAt) - Number(a.createdAt))
        .slice(0, 3);

    const categoriesResult =
        myCategories
            ?.filter(mc => {
                if (isSpender) {
                    return mc.hasAllowance === true;
                }
                return true;
            })


    return {
        pendingRequests,
        recentRequests,
        categoriesResult,
        categoriasLoading: myCategoriasLoading
    };
}