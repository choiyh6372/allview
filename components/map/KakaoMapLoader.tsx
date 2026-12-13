"use client";

import dynamic from "next/dynamic";

// 카카오맵은 브라우저에서만 그린다 (Next.js 15: ssr:false는 클라이언트 컴포넌트에서만 허용)
const KakaoMapLoader = dynamic(() => import("@/components/map/KakaoMap"), { ssr: false });
export default KakaoMapLoader;
