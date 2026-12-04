import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { Epilogue, JetBrains_Mono } from "next/font/google";

import { AuthProvider } from "@/components/shared/providers/AuthProvider";

import "./globals.css";

// 제목·포인트 글꼴. 본문 Pretendard 는 globals.css 에서 CDN 으로 불러온다.
const epilogue = Epilogue({
  variable: "--font-epilogue",
  subsets: ["latin"],
});

// 라벨·숫자 글꼴 (푸터 저작권 줄 등)
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LIVE PICK",
  description: "라이브로 연결되는 취향과 쇼핑",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" className={`${epilogue.variable} ${jetbrainsMono.variable} h-full`}>
      <body className="flex min-h-full flex-col bg-page text-neutral antialiased">
        <AuthProvider>
          <Suspense>{children}</Suspense>
        </AuthProvider>
      </body>
    </html>
  );
}
