import "./globals.css";
import "katex/dist/katex.min.css";
import type { Metadata } from "next";
import { ThemeProvider } from "@/components/theme-provider";

export const metadata: Metadata = {
  title: "EngiTutor AI",
  description: "Chat para ingeniería/física/matemáticas con respuestas paso a paso y LaTeX."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
