import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Influencer ROI Dashboard | Strictly Boring Test Case",
  description: "Revenue and return rate per influencer discount code",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
