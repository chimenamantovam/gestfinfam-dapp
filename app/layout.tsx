
import Header from "@/components/Header";
import ScrollToTop from "@/components/ScrollToTop";
import { TooltipProvider } from "@/components/ui/tooltip";
import WalletProviders from "./providers/WalletProvider";
import { ContractProvider } from "./providers/ContractProvider";
import { UserRoleProvider } from "./providers/UserRoleProvider";
import "./globals.css";
import { Toaster } from "sonner";


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html suppressHydrationWarning lang="en">
      <head />
      <body>
        <WalletProviders>
          <ContractProvider>
            <UserRoleProvider>
              <TooltipProvider delayDuration={100}>
                <Toaster richColors position="top-center" duration={5000} />
                <Header />
                {children}
                <ScrollToTop />
              </TooltipProvider>
            </UserRoleProvider>
          </ContractProvider>
        </WalletProviders>
      </body>
    </html>
  );
}
