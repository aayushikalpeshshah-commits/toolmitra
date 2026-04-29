import "./globals.css";
import type { Metadata } from "next";
import { SessionProvider } from "../lib/store";

export const metadata: Metadata = {
  title: "ToolMitra Industrial Kiosk",
  description: "Manufacturing Tool Lifecycle and Cost Allocation Sandbox",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark bg-background text-foreground">
      <body className="min-h-screen antialiased flex flex-col">
        <SessionProvider>
          {children}
        </SessionProvider>
      </body>
    </html>
  );
}
