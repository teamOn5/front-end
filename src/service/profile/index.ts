import { profileMock } from "./profileMock";
import type { ProfilePort } from "./profilePort";

/** API_MODE 에 맞는 구현. 진짜 구현(profileApi.ts)이 생기면 apiMode() 로 고른다. */
export function profileService(): ProfilePort {
  return profileMock;
}
