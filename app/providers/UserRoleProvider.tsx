"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";
import { useUserRole } from "@/hooks/useUserRole";
import { SelectableRole } from "@/constants";

interface UserRoleProviderParams {
    userRole?: SelectableRole;
    setUserRole: (role: SelectableRole) => void;
    availableRoles: SelectableRole[];
    isLoading: boolean;
}

const UserRoleContext = createContext<UserRoleProviderParams | undefined>(undefined);

export function UserRoleProvider({ children }: { children: ReactNode }) {
    const { roles: availableRoles, isLoading } = useUserRole();
    const [userRole, setUserRole] = useState<SelectableRole | undefined>(undefined);

    return (
        <UserRoleContext.Provider
            value={{
                userRole,
                setUserRole,
                availableRoles,
                isLoading,
            }}
        >
            {children}
        </UserRoleContext.Provider>
    );
}

export function useUserRoleProvider() {
    const context = useContext(UserRoleContext);
    if (!context) throw new Error("useUserRoleContext must be usado dentro do UserRoleProvider");
    return context;
}
