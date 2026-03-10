import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "@/context/ThemeContext";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "NewsBias Detector — AI-Powered Media Bias Analysis",
  description:
    "Detect political bias, sentiment, and framing in news articles using AI. Powered by GPT-4o, OpenAI embeddings, and Supabase vector search.",
  keywords: [
    "news bias",
    "media bias",
    "political bias detector",
    "AI news analysis",
    "fact checking",
    "framing analysis",
  ],
  authors: [{ name: "NewsBias Detector" }],
  openGraph: {
    title: "NewsBias Detector",
    description: "AI-Powered Media Bias Analysis",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a0f1e" },
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <body>
        <ThemeProvider>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              className: "!bg-slate-800 !text-white !border !border-white/10 !text-sm",
              duration: 4000,
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
