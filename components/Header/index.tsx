"use client";

import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuIndicator,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { Menu } from "lucide-react";
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useUserRoleProvider } from "@/app/providers/UserRoleProvider";

const Header = () => {
    const pathname = usePathname();
    /*const [sticky, setSticky] = useState(false);

    const handleStickyNavbar = () => {
        if (window.scrollY >= 80) setSticky(true);
        else setSticky(false);
    };

    useEffect(() => {
        window.addEventListener("scroll", handleStickyNavbar);
        return () => window.removeEventListener("scroll", handleStickyNavbar);
    }, []);*/

    const hideMenuPaths = ["/", "/select-family"];
    const hidePerfilPaths = ["/", "/select-family"];
    const showMenu = !hideMenuPaths.includes(pathname);
    const showPerfil = !hidePerfilPaths.includes(pathname);
    const { userRole } = useUserRoleProvider();

    return (
        <header className="absolute top-0 left-0 w-full z-50 bg-transparent">
            <div className="max-w-screen-xl mx-auto flex items-center justify-between px-4 lg:px-6 h-[88px]">
                {/* LOGO */}
                <Link href="/" className="shrink-0 flex items-center">
                    <div className="relative h-[42px] lg:h-[48px] w-[160px] lg:w-[180px]">
                        <Image
                            src="/images/logo/logo-2.svg"
                            alt="logo"
                            fill
                            className="object-contain"
                            priority
                        />
                    </div>
                </Link>

                {/* ===== MENU DESKTOP ===== */}
                {showMenu && (
                    <NavigationMenu viewport={false} className="hidden lg:flex relative">
                        <NavigationMenuList className="flex items-center gap-1 xl:gap-2">
                            <NavigationMenuItem>
                                <NavigationMenuLink asChild className="menu-simple" data-active={pathname === "/dashboard"}>
                                    <Link href="/dashboard">Dashboard</Link>
                                </NavigationMenuLink>
                            </NavigationMenuItem>

                            {/* Cadastros */}
                            <NavigationMenuItem className="navigation-menu-item">
                                <NavigationMenuTrigger className="menu-trigger"
                                    data-active={
                                        pathname.startsWith("/member") ||
                                        pathname.startsWith("/token") ||
                                        pathname.startsWith("/category") ||
                                        pathname.startsWith("/allowance")
                                    }>
                                    Cadastros
                                </NavigationMenuTrigger>
                                <NavigationMenuContent className="submenu-box">
                                    <ul className="grid w-[220px] gap-2 ">
                                        <li>
                                            <NavigationMenuLink asChild>
                                                <Link href="/member">Membros</Link>
                                            </NavigationMenuLink>
                                        </li>
                                        <li>
                                            <NavigationMenuLink asChild>
                                                <Link href="/token">Tokens</Link>
                                            </NavigationMenuLink>
                                        </li>
                                        <li>
                                            <NavigationMenuLink asChild>
                                                <Link href="/category">Categorias</Link>
                                            </NavigationMenuLink>
                                        </li>
                                        <li>
                                            <NavigationMenuLink asChild>
                                                <Link href="/allowance">Limites</Link>
                                            </NavigationMenuLink>
                                        </li>
                                    </ul>
                                </NavigationMenuContent>
                            </NavigationMenuItem>

                            {/* Transações */}
                            <NavigationMenuItem className="navigation-menu-item">
                                <NavigationMenuTrigger className="menu-trigger"
                                    data-active={
                                        pathname.startsWith("/deposit") ||
                                        pathname.startsWith("/withdraw") ||
                                        pathname.startsWith("/spend")
                                    }>
                                    Transações
                                </NavigationMenuTrigger>
                                <NavigationMenuContent className="submenu-box">
                                    <ul className="grid w-[220px] gap-2">
                                        <li>
                                            <NavigationMenuLink asChild>
                                                <Link href="/deposit">Depósito</Link>
                                            </NavigationMenuLink>
                                        </li>
                                        <li>
                                            <NavigationMenuLink asChild>
                                                <Link href="/withdraw">Saque</Link>
                                            </NavigationMenuLink>
                                        </li>
                                        <li>
                                            <NavigationMenuLink asChild>
                                                <Link href="/spend">Gasto</Link>
                                            </NavigationMenuLink>
                                        </li>
                                    </ul>
                                </NavigationMenuContent>
                            </NavigationMenuItem>

                            <NavigationMenuItem>
                                <NavigationMenuLink asChild className="menu-simple" data-active={pathname === "/request"}>
                                    <Link href="/request">Requisições</Link>
                                </NavigationMenuLink>
                            </NavigationMenuItem>
                            <NavigationMenuItem>
                                <NavigationMenuLink asChild className="menu-simple" data-active={pathname === "/security"}>
                                    <Link href="/security">Segurança</Link>
                                </NavigationMenuLink>
                            </NavigationMenuItem>
                            <NavigationMenuItem>
                                <NavigationMenuLink asChild className="menu-simple" data-active={pathname === "/select-family"}>
                                    <Link href="/select-family">Fundos Familiares</Link>
                                </NavigationMenuLink>
                            </NavigationMenuItem>
                        </NavigationMenuList>

                        <NavigationMenuIndicator className="top-full z-50 flex h-2 items-end justify-center">
                            <div className="h-2 w-2 rotate-45 bg-gray-200" />
                        </NavigationMenuIndicator>


                    </NavigationMenu>
                )}

                <div className="flex items-center gap-3">
                    {/* ===== BOTÃO DESKTOP ===== */}
                    <ConnectButton showBalance={false} label="Conectar" chainStatus={{ smallScreen: "none", largeScreen: "icon" }} accountStatus="address" />


                    {/* ===== MENU MOBILE ===== */}
                    {showMenu && (
                        <Sheet>
                            <SheetTrigger asChild>
                                <button
                                    aria-label="Abrir menu"
                                    className="lg:hidden rounded-md border p-2 hover:bg-gray-100"
                                >
                                    <Menu className="h-6 w-6" />
                                </button>
                            </SheetTrigger>

                            <SheetContent
                                side="left"
                                className="w-full max-w-full p-0 bg-white flex flex-col"
                            >
                                {/* HEADER DO MENU MOBILE */}
                                <SheetHeader className="border-b p-4">
                                    <SheetTitle className="flex justify-center">
                                        <Image
                                            src="/images/logo/logo-2.svg"
                                            alt="logo"
                                            width={140}
                                            height={30}
                                            className="w-auto"
                                        />
                                    </SheetTitle>
                                </SheetHeader>

                                {/* LINKS DO MENU MOBILE */}
                                <nav className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
                                    <Link href="/dashboard" className="block text-lg font-medium text-gray-700 hover:text-primary">
                                        Dashboard
                                    </Link>

                                    <div>
                                        <p className="text-sm font-semibold text-gray-500 mb-2 uppercase tracking-wide">
                                            Cadastros
                                        </p>
                                        <div className="ml-2 space-y-2">
                                            <Link href="/member" className="block text-gray-700 hover:text-primary">
                                                Membros
                                            </Link>
                                            <Link href="/token" className="block text-gray-700 hover:text-primary">
                                                Tokens
                                            </Link>
                                            <Link href="/category" className="block text-gray-700 hover:text-primary">
                                                Categorias
                                            </Link>
                                            <Link href="/allowance" className="block text-gray-700 hover:text-primary">
                                                Limites
                                            </Link>
                                        </div>
                                    </div>

                                    <div>
                                        <p className="text-sm font-semibold text-gray-500 mb-2 uppercase tracking-wide">
                                            Transações
                                        </p>
                                        <div className="ml-2 space-y-2">
                                            <Link href="/deposit" className="block text-gray-700 hover:text-primary">
                                                Depósito
                                            </Link>
                                            <Link href="/withdraw" className="block text-gray-700 hover:text-primary">
                                                Saque
                                            </Link>
                                            <Link href="/spend" className="block text-gray-700 hover:text-primary">
                                                Gasto
                                            </Link>
                                        </div>
                                    </div>

                                    <Link href="/request" className="block text-lg font-medium text-gray-700 hover:text-primary">
                                        Requisições
                                    </Link>
                                    <Link href="/security" className="block text-lg font-medium text-gray-700 hover:text-primary">
                                        Segurança
                                    </Link>
                                    <Link href="/select-family" className="block text-lg font-medium text-gray-700 hover:text-primary">
                                        Fundos Familiares
                                    </Link>
                                </nav>
                            </SheetContent>
                        </Sheet>
                    )}
                </div>
            </div>
            {showPerfil && (
                <div className="max-w-screen-xl mx-auto flex justify-end px-4 pb-2 -mt-2">
                    <span className="text-xs text-black-500">Perfil: {userRole}</span>
                </div>
            )}
        </header>
    );
};

export default Header;
