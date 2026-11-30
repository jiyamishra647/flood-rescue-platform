import { IBM_Plex_Sans } from "next/font/google";
import "./globals.css";

const font = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });

export const metadata = {
  title: "ResQFlow — Connecting Help. Coordinating Rescue.",
  description: "Decision-support platform for flood rescue requests, demand clusters and resource planning.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${font.className} min-h-screen antialiased`}>{children}</body>
    </html>
  );
}
