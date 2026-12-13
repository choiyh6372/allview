import { NextRequest, NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { r2, BUCKET, R2_PUBLIC_URL } from "@/lib/r2Client";


const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get("file") as File | null;
    const storeId = (form.get("storeId") as string) ?? "unknown";
    const index = (form.get("index") as string) ?? "0";

    if (!file) return NextResponse.json({ error: "파일이 없습니다" }, { status: 400 });
    if (!file.type.startsWith("image/")) return NextResponse.json({ error: "이미지 파일만 업로드할 수 있습니다" }, { status: 400 });
    if (file.size > MAX_FILE_SIZE) return NextResponse.json({ error: `파일 크기가 너무 큽니다 (${(file.size / 1024 / 1024).toFixed(1)}MB → 최대 10MB)` }, { status: 413 });

    const input = Buffer.from(await file.arrayBuffer());
    // 브라우저에서 이미 줄이고 JPEG로 바꿔 보낸다 (lib/clientImage.ts)
    const output = input;

    const key = `promotion/${storeId}/photo-${index}.jpg`;
    console.log("[upload] R2 PUT 시작:", { bucket: BUCKET, key, endpoint: process.env.R2_ENDPOINT });
    try {
      await r2.send(
        new PutObjectCommand({
          Bucket: BUCKET,
          Key: key,
          Body: output,
          ContentType: "image/jpeg",
        })
      );
    } catch (r2Err) {
      const e = r2Err as NodeJS.ErrnoException & { $metadata?: unknown; Code?: string };
      console.error("[upload] R2 PUT 실패:", {
        message: e.message,
        code: e.code,
        r2Code: e.Code,
        metadata: e.$metadata,
        endpoint: process.env.R2_ENDPOINT,
        bucket: BUCKET,
      });
      throw r2Err;
    }

    return NextResponse.json({ url: `${R2_PUBLIC_URL}/${key}` });
  } catch (err) {
    const e = err as NodeJS.ErrnoException;
    console.error("[upload] 최종 오류:", { message: e.message, code: e.code, stack: e.stack });
    return NextResponse.json({ error: "서버 오류로 업로드에 실패했습니다" }, { status: 500 });
  }
}
