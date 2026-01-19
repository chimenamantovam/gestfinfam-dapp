import { ROLE_HASHES } from "@/constants/roles";
import { useMember, MemberParams } from "./useMember";

type MemberHookReturn = {
    members: MemberParams[];
    isLoading: boolean;
    refetch: () => void;
    pauseMember: (address: `0x${string}`) => Promise<void>;
    unpauseMember: (address: `0x${string}`) => Promise<void>;
};

// Função que cria o hook
function createRoleHook(roleHash: `0x${string}`) {
    return function useMembersByRole() {
        return useMember(roleHash);
    };
}

// Cria todos os hooks automaticamente
//export const useOwnerMembers = () => useMember(ROLE_HASHES.OWNER);
//export const useGuardianMembers = () => useMember(ROLE_HASHES.GUARDIAN);
export const useSpenderMembers = () => useMember(ROLE_HASHES.SPENDER);
