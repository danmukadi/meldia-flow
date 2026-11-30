import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "App",
};

// App side: full-screen workspace with no website header or footer.
export default function AppLayout({ children }: LayoutProps<"/app">) {
  return <div className="flex-1">{children}</div>;
}
