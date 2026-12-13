// Cloudflare Worker 진입점: OpenNext가 만든 Next.js 핸들러에 예약 실행(Cron Triggers)을 더한다.
// wrangler.jsonc의 triggers.crons 시간에 맞춰 기존 /api/cron/* 라우트를 내부 호출한다.
// @ts-expect-error -- 빌드 때 생성되는 파일 (npm run deploy가 먼저 opennextjs-cloudflare build를 실행)
import handler from "./.open-next/worker.js";

// 사용하지 않더라도 OpenNext 산출물의 Durable Object 클래스는 그대로 내보내야 한다
// @ts-expect-error -- 빌드 때 생성되는 파일
export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "./.open-next/worker.js";

type Env = { CRON_SECRET?: string; [key: string]: unknown };

/** 크론 시간 → 호출할 라우트 (UTC 기준, wrangler.jsonc triggers.crons와 같아야 함) */
const JOBS: Record<string, string> = {
  "0 18 * * *": "/api/cron/update-trade", // 매일 03:00 KST 실거래 갱신
  "30 18 * * *": "/api/cron/purge-inquiries", // 매일 03:30 KST 오래된 문의 삭제
};

export default {
  // allview.kr(맨 도메인)·http 요청은 https://www.allview.kr로 영구 이동, 나머지는 Next.js가 처리
  async fetch(request: Request, env: Env, ctx: { waitUntil(p: Promise<unknown>): void }) {
    const url = new URL(request.url);
    if (url.hostname === "allview.kr" || (url.protocol === "http:" && url.hostname === "www.allview.kr")) {
      url.hostname = "www.allview.kr";
      url.protocol = "https:";
      return Response.redirect(url.toString(), 308);
    }
    return handler.fetch(request, env, ctx);
  },

  async scheduled(event: { cron: string }, env: Env, ctx: { waitUntil(p: Promise<unknown>): void }) {
    const path = JOBS[event.cron];
    if (!path) return;
    const req = new Request(`https://www.allview.kr${path}`, {
      headers: { authorization: `Bearer ${env.CRON_SECRET ?? ""}` },
    });
    ctx.waitUntil(
      Promise.resolve(handler.fetch(req, env, ctx)).then(async (res: Response) => {
        console.log(`[cron] ${event.cron} ${path} → ${res.status}`, (await res.text()).slice(0, 300));
      })
    );
  },
};
