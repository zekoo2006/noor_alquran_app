import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "نور | حلقات نور القرآن",
  description: "منصة إدارة حلقات تحفيظ القرآن الكريم",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl">
      <body className="antialiased text-slate-800 min-h-screen pb-24 md:pb-8 relative">
        <div className="fixed inset-0 pointer-events-none z-[1] overflow-hidden">
          <svg width="100%" height="100%">
            <defs>
              <pattern id="mosque-star" width="96" height="96" patternUnits="userSpaceOnUse">
                <g fill="none" stroke="#1e40af" strokeOpacity="0.18" strokeWidth="1.4">
                  <rect x="24" y="24" width="48" height="48" />
                  <rect x="24" y="24" width="48" height="48" transform="rotate(45 48 48)" />
                  <polygon points="48,6 56,36 90,48 56,60 48,90 40,60 6,48 40,36" />
                  <circle cx="48" cy="48" r="14" stroke="#b45309" strokeOpacity="0.22" />
                  <path d="M0,0 L24,24 M96,0 L72,24 M0,96 L24,72 M96,96 L72,72" />
                </g>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#mosque-star)" />
          </svg>
        </div>
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}