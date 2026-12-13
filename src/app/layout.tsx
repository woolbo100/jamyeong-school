import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Script from "next/script";
import MainLayoutWrapper from "@/components/MainLayoutWrapper";
import JsonLd from "@/components/seo/JsonLd";
import { buildBrandGraphJsonLd } from "@/lib/jsonld";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/seo";

const naverVerification =
  process.env.NEXT_PUBLIC_NAVER_SITE_VERIFICATION?.trim() ||
  "3fd7b6cee7dbc0419bec8bb046c2a09d400798fc";
const bingVerification = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim();
const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();
const verificationOther: Record<string, string> = {};
if (naverVerification) verificationOther["naver-site-verification"] = naverVerification;
if (bingVerification) verificationOther["msvalidate.01"] = bingVerification;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  ...(googleVerification || Object.keys(verificationOther).length > 0
    ? {
        verification: {
          ...(googleVerification ? { google: googleVerification } : {}),
          ...(Object.keys(verificationOther).length > 0 ? { other: verificationOther } : {}),
        },
      }
    : {}),
  alternates: {
    types: {
      "application/rss+xml": `${SITE_URL}/rss.xml`,
    },
  },
  title: "자명스쿨 | AI로 마음을 그리다",
  description: "AI로 마음을 이해하고 콘텐츠로 표현하며 삶의 성장과 새로운 가치로 연결하는 혁신 교육 플랫폼",
  openGraph: {
    title: "자명스쿨 | AI로 마음을 그리다",
    description: "AI로 마음을 이해하고 콘텐츠로 표현하며 삶의 성장과 새로운 가치로 연결하는 혁신 교육 플랫폼",
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
    locale: "ko_KR",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1672,
        height: 941,
        alt: "자명스쿨 | AI로 마음을 그리다",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "자명스쿨 | AI로 마음을 그리다",
    description: "AI로 마음을 이해하고 콘텐츠로 표현하며 삶의 성장과 새로운 가치로 연결하는 혁신 교육 플랫폼",
    images: [DEFAULT_OG_IMAGE],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        {/* Google Analytics */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-LS23JH5RZX"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-LS23JH5RZX');
          `}
        </Script>
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen text-white bg-black`}
      >
        <JsonLd data={buildBrandGraphJsonLd()} />
        <MainLayoutWrapper>
          {children}
        </MainLayoutWrapper>
      </body>
    </html>
  );
}
