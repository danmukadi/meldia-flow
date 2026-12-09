import type { Metadata } from "next";
import { AppThemeShell } from "@/components/app/appTheme";
import DesktopOnly from "@/components/app/DesktopOnly";

export const metadata: Metadata = {
  title: "App",
};

// App side: full-screen workspace with no website header or footer. Laptops and up only.
export default function AppLayout({ children }: LayoutProps<"/app">) {
  return (
    <AppThemeShell>
      <DesktopOnly>{children}</DesktopOnly>
    </AppThemeShell>
  );
}
