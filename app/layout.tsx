import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Project Cost Estimator (IOT591U)",
  description:
    "Constructive Cost Model (COCOMO) cost estimation tool for effort, development time, staffing and salary-based cost.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">{children}</body>
    </html>
  );
}
