import { liveMock } from "./liveMock";
import type { LivePort } from "./livePort";

/** API_MODE 에 맞는 구현. 진짜 구현(liveApi.ts)이 생기면 apiMode() 로 고른다. */
export function liveService(): LivePort {
  return liveMock;
}
