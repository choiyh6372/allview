import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { parseAptMapping } from "@/lib/parseAptMapping";
import { APT_COMPLEXES, type AptComplex } from "@/lib/mapData";
import { complexData, getComplexFullName } from "@/lib/vrData";
import { TRADE_PAGE_COMPLEXES } from "@/lib/complexTrades";
import KakaoMap from "@/components/map/KakaoMapLoader";

export const metadata: Metadata = {
  title: "단지 지도 | AllView360(올뷰360) - 부산 강서구 부동산 통합 플랫폼",
  description: "명지오션시티, 명지국제신도시, 에코델타시티 아파트 단지 위치를 지도로 확인하세요. 단지별 세대수·준공연도·세대당 주차대수와 VR 투어·실거래가 바로가기를 함께 정리했습니다.",
  alternates: { canonical: "/map" },
};

const REGIONS: { id: AptComplex["region"]; name: string; intro: string }[] = [
  { id: "ocean", name: "명지오션시티", intro: "명지동 남쪽, 바다 쪽에 먼저 조성된 택지지구입니다. 단지 사이에 학교와 상가가 모여 있습니다." },
  { id: "kukje", name: "명지국제신도시", intro: "명지오션시티 북쪽에 조성된 신도시로, 대단지 비중이 높습니다." },
  { id: "ecodelta", name: "에코델타시티", intro: "서낙동강과 평강천 사이에 조성 중인 스마트시티로, 단지별 입주가 이어지고 있는 신축 지역입니다." },
];

function linkOf(id: string) {
  const vr = complexData.find((c) => c.id === id);
  if (!vr) return null;
  const name = getComplexFullName(vr);
  if (!vr.noVR) return { href: `/vr-tour/${vr.regionId}/${vr.slug}`, label: "VR 투어", name };
  if (TRADE_PAGE_COMPLEXES.includes(vr.id)) return { href: `/real-estate/${vr.regionId}/${vr.slug}`, label: "실거래가", name };
  return { href: null, label: null, name };
}

export default function MapPage() {
  const apiKey = process.env.KAKAO_MAP_KEY ?? "";
  const { areaTypeMap, supplyAreaMap } = parseAptMapping();
  return (
    <>
      <div className="h-[calc(100vh-64px)] w-full">
        <h1 className="sr-only">부산 강서구 아파트 단지 지도 – 명지오션시티·명지국제신도시·에코델타시티</h1>
        <Suspense fallback={null}>
          <KakaoMap apiKey={apiKey} areaTypeMap={areaTypeMap} supplyAreaMap={supplyAreaMap} />
        </Suspense>
      </div>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h2 className="text-xl sm:text-2xl font-black text-gray-900">지역별 아파트 단지 목록</h2>
        <p className="mt-2 text-sm text-gray-600 leading-relaxed">
          지도에 표시된 부산 강서구 아파트 단지를 지역별로 정리했습니다. 세대수·준공연도·주차대수는 국토교통부 공동주택 기본정보 기준이며,
          단지 이름을 누르면 VR 투어 또는 실거래가 페이지로 이동합니다. 지역끼리 시세는 <Link href="/real-estate/kukje" className="text-accent underline">지역별 시세 비교</Link>에서 볼 수 있습니다.
        </p>

        {REGIONS.map((r) => {
          const list = APT_COMPLEXES.filter((a) => a.region === r.id);
          const households = list.reduce((s, a) => s + (a.hoCnt ?? 0), 0);
          const years = list.map((a) => a.buildYear).filter((y): y is number => !!y);
          const span = years.length ? `${Math.min(...years)}~${Math.max(...years)}년 준공` : "";
          return (
            <div key={r.id} className="mt-8">
              <h3 className="text-lg font-bold text-gray-900">
                {r.name}{" "}
                <span className="text-sm font-normal text-gray-500">
                  {[`${list.length}개 단지`, households ? `${households.toLocaleString()}세대` : "", span].filter(Boolean).join(" · ")}
                </span>
              </h3>
              <p className="mt-1 text-sm text-gray-600">{r.intro}</p>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-border text-left text-gray-500">
                      <th className="py-2 pr-3 font-medium">단지</th>
                      <th className="py-2 pr-3 font-medium text-right">세대수</th>
                      <th className="py-2 pr-3 font-medium text-right">준공</th>
                      <th className="py-2 pr-3 font-medium text-right">세대당 주차</th>
                      <th className="py-2 font-medium">주소</th>
                    </tr>
                  </thead>
                  <tbody>
                    {list.map((a) => {
                      const l = linkOf(a.id);
                      const name = l?.name ?? a.name;
                      return (
                        <tr key={a.id} className="border-b border-border/60">
                          <td className="py-2 pr-3 whitespace-nowrap">
                            {l?.href ? (
                              <Link href={l.href} className="text-gray-900 hover:text-accent hover:underline underline-offset-2">{name}</Link>
                            ) : (
                              <span className="text-gray-900">{name}</span>
                            )}
                            {l?.label && <span className="ml-1.5 text-[11px] text-gray-400">{l.label}</span>}
                          </td>
                          <td className="py-2 pr-3 text-right tabular-nums">{a.hoCnt ? a.hoCnt.toLocaleString() : "-"}</td>
                          <td className="py-2 pr-3 text-right tabular-nums">{a.buildYear ?? "-"}</td>
                          <td className="py-2 pr-3 text-right tabular-nums">{a.hoCnt && a.parkingCnt ? `${(a.parkingCnt / a.hoCnt).toFixed(2)}대` : "-"}</td>
                          <td className="py-2 text-gray-500 whitespace-nowrap">{a.address}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </section>
    </>
  );
}
