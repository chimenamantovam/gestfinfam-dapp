// src/abi/familyVaultAbi.ts
import factory from "./FamilyVaultFactory.json";
import proxy from "./FamilyVault.json";
import member from "./FamilyVaultMember.json";
import allowance from "./FamilyVaultAllowance.json";
import category from "./FamilyVaultCategory.json";
import fund from "./FamilyVaultFund.json";
import request from "./FamilyVaultRequest.json";
import token from "./FamilyVaultToken.json";

// Junta todos os ABIs em um só
export const wagmiAbi = [
    ...(factory || []),
    ...(proxy || []),
    ...(member || []),
    ...(allowance || []),
    ...(category || []),
    ...(fund || []),
    ...(request || []),
    ...(token || []),
] as const;
