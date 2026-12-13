import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";
import memoryQueue from "@opennextjs/cloudflare/overrides/queue/memory-queue";
import d1NextTagCache from "@opennextjs/cloudflare/overrides/tag-cache/d1-next-tag-cache";

export default defineCloudflareConfig({
  // ISR 페이지와 fetch revalidate 캐시는 R2(allview-cache)에 저장
  incrementalCache: r2IncrementalCache,
  // revalidatePath 시각은 D1(allview)의 revalidations 테이블에 기록
  tagCache: d1NextTagCache,
  // 기한이 지난 페이지는 WORKER_SELF_REFERENCE로 백그라운드에서 다시 만든다
  queue: memoryQueue,
  // 캐시된 페이지는 Next.js를 거치지 않고 바로 내보내 CPU를 아낀다
  enableCacheInterception: true,
});
