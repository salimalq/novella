import type { Metadata } from "next";
import { Inter, Fraunces } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FooterGate from "@/components/layout/FooterGate";
import BookModal from "@/components/book/BookModal";
import FloatingAIButton from "@/components/layout/FloatingAIButton";
import AuthProvider from "@/components/auth/AuthProvider";
import MotionProvider from "@/components/layout/MotionProvider";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz", "SOFT", "WONK"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Novella — Find your next great read",
  description:
    "A modern book discovery platform: search, explore genres, get AI recommendations, scan covers, and build your reading library.",
};

const themeScript = `
(function () {
  try {
    var stored = localStorage.getItem('novella-theme');
    var theme = stored || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    if (theme === 'dark') document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <MotionProvider>
          <AuthProvider>
            {/* Off-screen until focused — the first tab stop on every page,
                so keyboard users can skip the nav and the search field. */}
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-accent focus:px-4 focus:py-2.5 focus:text-meta focus:font-medium focus:text-accent-foreground focus:shadow-e3"
            >
              Skip to content
            </a>

            <Navbar />
            <main id="main" tabIndex={-1} className="flex-1">
              {children}
            </main>
            <FooterGate>
              <Footer />
            </FooterGate>
            <BookModal />
            <FloatingAIButton />
          </AuthProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
