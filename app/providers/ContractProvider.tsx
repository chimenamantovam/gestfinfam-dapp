"use client";

import React, { createContext, useContext, useState } from "react";
import { wagmiAbi as FamilyVaultAbi } from "@/abi/FamilyVaultAbi";


interface ContractContextType {
    contractAddress?: `0x${string}`;
    setContractAddress: (address: `0x${string}`) => void;
    abi: typeof FamilyVaultAbi;
}


const ContractContext = createContext<ContractContextType | undefined>(undefined);

const ContractProvider = ({ children }: { children: React.ReactNode }) => {

    const [contractAddress, setContractAddress] = useState<`0x${string}` | undefined>();
    const value: ContractContextType = {
        contractAddress,
        setContractAddress,
        abi: FamilyVaultAbi,

    }

    return (
        <ContractContext.Provider value={value}>{children}</ContractContext.Provider>
    );
};

const useContractProvider = () => {
    const context = useContext(ContractContext);
    if (!context) {
        throw new Error("useContractContext deve ser usado dentro do ContractProvider");
    }
    return context;
}

export default useContractProvider;
export { ContractProvider };