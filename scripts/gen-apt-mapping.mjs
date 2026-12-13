// apt_mapping.txt → lib/aptMappingText.ts (Cloudflare Workers에는 파일 시스템이 없어 빌드 때 코드로 포함한다)
// 사용: node scripts/gen-apt-mapping.mjs (npm run build 전에 자동 실행)
import fs from "fs";
const root = new URL("..", import.meta.url);
const text = fs.readFileSync(new URL("apt_mapping.txt", root), "utf8");
const out = `// 자동 생성 파일: scripts/gen-apt-mapping.mjs 가 apt_mapping.txt 로 만든다. 직접 고치지 말 것.\nexport const APT_MAPPING_TEXT = ${JSON.stringify(text)};\n`;
fs.writeFileSync(new URL("lib/aptMappingText.ts", root), out);
console.log("lib/aptMappingText.ts", text.length, "chars");
