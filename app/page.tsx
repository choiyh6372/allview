import type { Metadata } from "next";
import HeroSection from "@/components/home/HeroSection";
import StatsSection from "@/components/home/StatsSection";
import AboutSection from "@/components/home/AboutSection";
import DataOperationsSection from "@/components/home/DataOperationsSection";
import PriceGuideSection from "@/components/home/PriceGuideSection";
import { SiteJsonLd } from "@/components/seo/JsonLd";
import ServiceCards from "@/components/home/ServiceCards";
import BlogSection from "@/components/home/BlogSection";
import SubscriptionStrip from "@/components/home/SubscriptionStrip";

export const revalidate = 600;

export const metadata: Metadata = {
  title: "AllView360(올뷰360) - 명지오션시티·명지국제신도시·에코델타시티",
  description: "부산 강서구 명지오션시티, 명지국제신도시, 에코델타시티 아파트 실거래가와 VR투어를 한 곳에서 확인하세요.",
  keywords: "명지오션시티, 명지국제신도시, 에코델타시티, 부산 강서구 아파트, 실거래가, VR투어, 부산 부동산",
  alternates: { canonical: "/" },
  openGraph: {
    title: "AllView360(올뷰360) - 명지오션시티·명지국제신도시·에코델타시티",
    description: "부산 강서구 명지오션시티, 명지국제신도시, 에코델타시티 아파트 실거래가와 VR투어를 한 곳에서 확인하세요.",
    url: "https://www.allview.kr",
    images: [
      {
        url: "https://pub-1abde15af80a47a3838045eddaca3717.r2.dev/og-image.jpg",
        width: 1200,
        height: 630,
      },
    ],
  },
};

export default function HomePage() {
  return (
    <>
      <SiteJsonLd />
      <SubscriptionStrip />
      <HeroSection />
      <StatsSection />
      <ServiceCards />
      <AboutSection />
      <PriceGuideSection />
      <DataOperationsSection />
      <BlogSection />
    </>
  );
}
