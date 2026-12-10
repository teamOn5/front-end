import { mockOk } from "@/service/mockOk";
import { hasMockSamples } from "@/service/mockSampleAccount";
import type { ApiResponse } from "@/types/response/apiResponse";

import {
  MOCK_EMAIL_SECURITY_CODE,
  MOCK_TAKEN_NICKNAMES,
  MOCK_VERIFICATION_CODE,
  mockMyAccountProfile,
  mockRecentViews,
} from "./meProfileData";
import type { MeProfilePort, MyAccountProfile } from "./meProfilePort";

function mockFail<T>(status: number, code: string, message: string): ApiResponse<T> {
  return { status, code, message, data: null, errors: null, timestamp: new Date().toISOString() };
}

/** 개발 모드에서 화면끼리 값이 같도록 globalThis 에 하나만 둔다 */
type Store = Map<string, MyAccountProfile>;
const globalStore = globalThis as typeof globalThis & {
  __livepickMyProfileStoreV1?: Store;
  __livepickRecentViewsClearedV1?: Set<string>;
};

function cleared() {
  globalStore.__livepickRecentViewsClearedV1 ??= new Set();
  return globalStore.__livepickRecentViewsClearedV1;
}

function store(): Store {
  globalStore.__livepickMyProfileStoreV1 ??= new Map();
  return globalStore.__livepickMyProfileStoreV1;
}

function current(accountUuid: string) {
  const saved = store().get(accountUuid);
  if (saved) return saved;
  const created = mockMyAccountProfile(accountUuid);
  store().set(accountUuid, created);
  return created;
}

export const meProfileMock: MeProfilePort = {
  async getMe(viewer) {
    return mockOk(current(viewer.accountUuid));
  },
  async updateMe(viewer, request) {
    const before = current(viewer.accountUuid);
    const next: MyAccountProfile = {
      ...before,
      nickname: request.nickname ?? before.nickname,
      displayName: request.displayName ?? before.displayName,
      imageUrl: request.imageRef === "" ? null : (request.imageRef ?? before.imageUrl),
      contact: request.contact ?? before.contact,
      updatedAt: new Date().toISOString(),
    };
    store().set(viewer.accountUuid, next);
    return mockOk(next);
  },
  async checkNickname(viewer, nickname) {
    const mine = current(viewer.accountUuid).nickname === nickname;
    return mockOk({ nickname, available: mine || !MOCK_TAKEN_NICKNAMES.includes(nickname) });
  },
  async requestContactCode() {
    return mockOk({ expiresInSeconds: 180 });
  },
  async verifyContactCode(viewer, contact, code) {
    if (code !== MOCK_VERIFICATION_CODE) {
      return mockFail(400, "USER4001", "인증번호가 올바르지 않습니다.");
    }
    store().set(viewer.accountUuid, { ...current(viewer.accountUuid), contact });
    return mockOk(null);
  },
  async requestEmailCode() {
    return mockOk({ expiresInSeconds: 600 });
  },
  async verifyEmailCode(viewer, email, code) {
    if (code !== MOCK_EMAIL_SECURITY_CODE) {
      return mockFail(400, "USER4002", "보안 코드가 올바르지 않습니다.");
    }
    store().set(viewer.accountUuid, { ...current(viewer.accountUuid), email });
    return mockOk(null);
  },
  async changePassword(_viewer, currentPassword) {
    if (!currentPassword) return mockFail(400, "AUTH4000", "현재 비밀번호를 입력해 주세요.");
    return mockOk(null);
  },
  async withdraw() {
    return mockOk(null);
  },
  async getRecentViews(viewer) {
    return mockOk(
      cleared().has(viewer.accountUuid) || !hasMockSamples(viewer.accountUuid)
        ? []
        : mockRecentViews(Date.now())
    );
  },
  async clearRecentViews(viewer) {
    cleared().add(viewer.accountUuid);
    return mockOk(null);
  },
};
