import { keccak256, stringToHex } from "viem";

// Define tudo em um só lugar
const ROLE_INFO = {
    OWNER: {
        label: "Responsável",
        hash: keccak256(stringToHex("OWNER_ROLE")),
    },
    GUARDIAN: {
        label: "Supervisor",
        hash: keccak256(stringToHex("GUARDIAN_ROLE")),
    },
    SPENDER: {
        label: "Executor",
        hash: keccak256(stringToHex("SPENDER_ROLE")),
    },
} as const;


export type RoleKey = keyof typeof ROLE_INFO;
export type SelectableRole = (typeof ROLE_INFO)[keyof typeof ROLE_INFO]["label"];
type RoleHash = (typeof ROLE_INFO)[keyof typeof ROLE_INFO]["hash"];

// Gera ROLE_HASHES automaticamente
export const ROLE_HASHES = Object.fromEntries(
    Object.entries(ROLE_INFO).map(([key, { hash }]) => [key, hash])
) as Record<keyof typeof ROLE_INFO, `0x${string}`>;

// Cria o mapRoleHashToLabel a partir de ROLE_INFO
export const mapRoleHashToLabel = (roleHash?: `0x${string}`): SelectableRole | null => {
    if (!roleHash) return null;
    const match = Object.values(ROLE_INFO).find(({ hash }) => hash === roleHash);
    return match ? match.label : null;
};

export const mapLabelToRoleKey = (label: string): RoleKey | null => {
    const match = Object.entries(ROLE_INFO).find(([, { label: l }]) => l === label);
    return match ? (match[0] as RoleKey) : null;
};

// Cria o getRoleOptions sem repetir nada
export const getRoleOptions = () =>
    Object.values(ROLE_INFO).map(({ label, hash }) => ({
        label,
        value: hash,
    }));


