import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = { title: "Members" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", margin: 0, padding: "1rem 2rem" }}>{children}</body>
    </html>
  );
}
