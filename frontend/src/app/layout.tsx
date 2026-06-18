import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/providers";
import { CommandPalette } from "@/components/ui/command-palette";
import { ConnectionStatus } from "@/components/ui/connection-status";
import { GlobalDropZone } from "@/components/ui/global-drop-zone";
import { KeyboardShortcuts } from "@/components/ui/keyboard-shortcuts";
import { NavProgress } from "@/components/ui/nav-progress";
import { NotificationPopup } from "@/components/ui/notification-popup";
import { ShortcutsHelp } from "@/components/ui/shortcuts-help";
import { ThemeProvider } from "@/components/ui/theme-provider";
import { ToastProvider } from "@/components/ui/toast";
import { ConfirmProvider } from "@/hooks/use-confirm";

export const metadata: Metadata = {
  title: "Directus Admin",
  description: "Directus Admin Panel - Next.js Frontend",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <AuthProvider>
            <ToastProvider>
              <ConfirmProvider>
                <NavProgress />
                {children}
                <CommandPalette />
                <ShortcutsHelp />
                <KeyboardShortcuts />
                <NotificationPopup />
                <ConnectionStatus />
                <GlobalDropZone />
              </ConfirmProvider>
            </ToastProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
