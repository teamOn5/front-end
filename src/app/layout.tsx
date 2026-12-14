import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { Epilogue, JetBrains_Mono } from "next/font/google";

import { AuthProvider } from "@/components/shared/auth/AuthProvider";
import { LivePlayerProvider } from "@/components/user/live/player/LivePlayerProvider";
import { ShortformPipProvider } from "@/components/user/shortform/pip/ShortformPipProvider";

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
  title: "Live Pick",
  description: "라이브로 연결되는 취향과 쇼핑",
  icons: { icon: "/images/favicon01.png" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" className={`${epilogue.variable} ${jetbrainsMono.variable} h-full`}>
      <body className="flex min-h-full flex-col bg-page text-neutral antialiased">
        <AuthProvider>
          {/* 라이브 영상 하나를 앱 전체가 같이 쓴다 → 다른 화면으로 가도 오른쪽 아래(PIP)에서 이어진다 */}
          <LivePlayerProvider>
            {/* 숏폼도 상품 상세 등으로 가면 오른쪽 아래(PIP)에서 이어 본다 */}
            <ShortformPipProvider>
              <Suspense>{children}</Suspense>
            </ShortformPipProvider>
          </LivePlayerProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
