import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Project Cost Estimator — IOT591U",
  description:
    "FPA-driven cost estimation tool that follows the Green (2006) process and makes scope, risk, contingency and uncertainty visible.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">{children}</body>
    </html>
  );
}
