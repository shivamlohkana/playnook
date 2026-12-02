import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import { SideNav } from "@/components/SideNav";
import "./globals.css";

const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Playnook — Free Online Games", template: "%s | Playnook" },
  description: "Play free browser games instantly. No downloads, no sign-up.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${nunito.variable} h-full antialiased`}>
      <body className="min-h-full">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-4 p-3 md:flex-row md:p-4">
          <SideNav />
          <main className="min-w-0 flex-1">{children}</main>
        </div>
      </body>
    </html>
  );
}
