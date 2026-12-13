// 브라우저에서 이미지를 줄여 JPEG로 바꾼다 (서버에서 sharp를 쓰지 않기 위해 업로드 전에 처리).
// cover: 정해진 크기로 가운데를 잘라 채움 / width: 가로를 maxWidth 이하로 줄임(작으면 그대로)

type Resize = { mode: "cover"; width: number; height: number } | { mode: "width"; maxWidth: number };

export async function resizeImage(file: Blob, resize: Resize, quality = 0.85): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const { width: sw, height: sh } = bitmap;

  let dw: number, dh: number, sx = 0, sy = 0, cw = sw, ch = sh;
  if (resize.mode === "cover") {
    dw = resize.width;
    dh = resize.height;
    const scale = Math.max(dw / sw, dh / sh);
    cw = dw / scale;
    ch = dh / scale;
    sx = (sw - cw) / 2;
    sy = (sh - ch) / 2;
  } else {
    const scale = Math.min(1, resize.maxWidth / sw);
    dw = Math.round(sw * scale);
    dh = Math.round(sh * scale);
  }

  const canvas = document.createElement("canvas");
  canvas.width = dw;
  canvas.height = dh;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("이미지를 처리할 수 없습니다");
  ctx.fillStyle = "#fff"; // 투명 PNG를 JPEG로 바꿀 때 검은 배경 방지
  ctx.fillRect(0, 0, dw, dh);
  ctx.drawImage(bitmap, sx, sy, cw, ch, 0, 0, dw, dh);
  bitmap.close();

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("이미지를 처리할 수 없습니다"))), "image/jpeg", quality)
  );
}
