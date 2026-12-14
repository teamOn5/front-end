import { randomBytes, randomUUID } from "node:crypto";

import { couponManageMock } from "@/service/coupon/manage/couponManageMock";
import type { ShopCoupon } from "@/service/coupon/manage/couponManagePort";
import { MOCK_PLAYBACK_URL } from "@/service/live/detail/liveDetailData";
import type {
  LiveCategory,
  LiveCoupon,
  LiveDetail,
  LiveEndReason,
  LiveHost,
  LiveProduct,
  LiveStatus,
} from "@/service/live/detail/liveDetailPort";
import { mockOk } from "@/service/mockOk";
import { productManageMock } from "@/service/product/manage/productManageMock";
import type { SellerProduct } from "@/service/product/manage/productManagePort";
import type { ApiResponse } from "@/types/response/apiResponse";

import { SELLER_LIVE_RULES, mockSeedLives, type SeedLive } from "./sellerLiveData";
import type {
  PreflightBlockedReason,
  SellerLiveCreateBody,
  SellerLiveItem,
  SellerLivePort,
  SellerLiveRequest,
  SellerLiveUpdateBody,
} from "./sellerLivePort";

const MINUTE = 60_000;
/** 가짜 송출 서버 주소 (백엔드 live.stream.ingest-url 기본값과 같다). 진짜는 preflight 의 ingestUrl */
const MOCK_INGEST_URL = "rtmps://ingest.livepick/live";
/** 가짜 OBS 가 송출을 시작하기까지 걸리는 시간 (장비 테스트 화면에서 첫 점검 뒤) */
const MOCK_INGEST_DELAY_MS = 8_000;

type StoredLive = {
  shopUuid: string;
  shopName: string;
  liveId: string;
  status: LiveStatus;
  title: string;
  description: string | null;
  category: LiveCategory;
  hashtags: string[];
  thumbnailUrl: string | null;
  scheduledStartAt: number;
  scheduledEndAt: number;
  createdAt: number;
  startedAt: number | null;
  endedAt: number | null;
  canceledAt: number | null;
  endReason: LiveEndReason | null;
  hosts: LiveHost[];
  productRefs: { productId: string; productOptionId: string }[];
  couponIds: string[];
  chatEnabled: boolean;
  notice: { content: string; updatedAt: number } | null;
  streamKey: string;
  /** 가짜 OBS 가 송출을 붙이는 시각 (장비 테스트에서 첫 점검 때 정한다) */
  ingestAt: number | null;
  /** 처음 송출이 들어온 시각 (백엔드 LiveStream.ingestCheckedAt = 장비 테스트 통과) */
  ingestCheckedAt: number | null;
};

/** 화면(라우트)마다 모듈이 따로 올라올 수 있어서 globalThis 에 하나만 둔다 */
const shared = globalThis as typeof globalThis & {
  __livepickSellerLiveStoreV3?: Map<string, StoredLive[]>;
};
shared.__livepickSellerLiveStoreV3 ??= new Map();
const store = shared.__livepickSellerLiveStoreV3;

/** 가짜 모드는 올린 사진을 S3 에 보내지 않아 주소가 없다 → 새 라이브 썸네일은 이 사진으로 보여 준다 */
const MOCK_NEW_THUMBNAIL =
  "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=max&w=1600&q=85";

const WAITING: LiveStatus[] = ["CREATED", "READY"];
const ON_AIR: LiveStatus[] = ["RUNNING", "PAUSED"];

function fail<T>(status: number, message: string): ApiResponse<T> {
  return { status, code: `LIVE${status}`, message, data: null, errors: null };
}

const iso = (time: number | null) => (time === null ? null : new Date(time).toISOString());

/** 예정 시각 + 10분이 지나도 시작 안 한 라이브는 자동 취소 (백엔드 autoCancelAt) */
const autoCancelAt = (live: StoredLive) =>
  live.scheduledStartAt + SELLER_LIVE_RULES.autoCancelMinutes * MINUTE;

/** OBS 가 지금 송출 중인지 (가짜: 붙은 뒤로는 계속 켜 둔 것으로 본다) */
const connectedNow = (live: StoredLive, now: number) =>
  [...WAITING, ...ON_AIR].includes(live.status) && live.ingestAt !== null && now >= live.ingestAt;

/** 백엔드처럼 지금 시각으로 상태를 정리한다 */
function settle(live: StoredLive, now: number) {
  // on_publish 콜백: 처음 송출이 들어오면 점검 기록을 남긴다
  if (live.ingestCheckedAt === null && connectedNow(live, now))
    live.ingestCheckedAt = live.ingestAt;
  // LiveReadyScheduler: 예정 시각이 지난 대기 라이브 중 송출 점검 기록이 있는 것만 READY
  if (live.status === "CREATED" && live.ingestCheckedAt !== null && now >= live.scheduledStartAt)
    live.status = "READY";
  if (WAITING.includes(live.status) && now > autoCancelAt(live)) {
    live.status = "CANCELED";
    live.canceledAt = autoCancelAt(live);
  }
}

async function livesOf(shopUuid: string): Promise<StoredLive[]> {
  let list = store.get(shopUuid);
  if (!list) {
    const request = { shopUuid, accessToken: null };
    const [products, coupons] = await Promise.all([
      productManageMock.getProducts(request, { category: "ALL", keyword: "", page: 0, size: 100 }),
      couponManageMock.getCoupons(request, 0, 100),
    ]);
    list = mockSeedLives(Date.now(), products.data?.content ?? [], coupons.data?.content ?? []).map(
      (seed) => fromSeed(shopUuid, seed)
    );
    store.set(shopUuid, list);
  }
  const now = Date.now();
  list.forEach((live) => settle(live, now));
  return list;
}

function fromSeed(shopUuid: string, seed: SeedLive): StoredLive {
  return {
    ...seed,
    shopUuid,
    shopName: "모노 아카이브",
    streamKey: newStreamKey(),
    // 장비 테스트를 이미 통과한 라이브는 OBS 를 켜 둔 것으로 본다
    ingestAt: seed.tested || seed.status !== "CREATED" ? Date.now() : null,
    ingestCheckedAt: seed.tested || seed.status !== "CREATED" ? Date.now() : null,
  };
}

/** 백엔드처럼 sk_ + UUID(하이픈 없이) */
const newStreamKey = () => `sk_${randomBytes(16).toString("hex")}`;

async function findLive(shopUuid: string, liveId: string) {
  return (await livesOf(shopUuid)).find((live) => live.liveId === liveId) ?? null;
}

/** 사용자 라이브 상세(가짜)가 판매자가 만든 라이브도 열 수 있게 쇼핑몰 상관없이 찾는다 */
export async function findSellerMockLive(liveId: string): Promise<LiveDetail | null> {
  // 판매자가 아직 목록을 열지 않았어도 예시 방송은 볼 수 있게 채워 둔다
  await livesOf("mono-archive");
  for (const [shopUuid, list] of store) {
    const live = list.find((item) => item.liveId === liveId);
    if (live) {
      settle(live, Date.now());
      return toDetail(live, shopUuid);
    }
  }
  return null;
}

function toItem(live: StoredLive, productNames: Map<string, string>): SellerLiveItem {
  const first = live.productRefs[0];
  return {
    liveId: live.liveId,
    title: live.title,
    category: live.category,
    status: live.status,
    createdAt: new Date(live.createdAt).toISOString(),
    scheduledStartAt: new Date(live.scheduledStartAt).toISOString(),
    scheduledEndAt: new Date(live.scheduledEndAt).toISOString(),
    startedAt: iso(live.startedAt),
    endedAt: iso(live.endedAt),
    canceledAt: iso(live.canceledAt),
    autoCancelAt: new Date(autoCancelAt(live)).toISOString(),
    hostCount: live.hosts.length,
    productCount: live.productRefs.length,
    productPreviewName: first ? (productNames.get(first.productId) ?? null) : null,
    couponCount: live.couponIds.length,
    ingestChecked: live.ingestCheckedAt !== null,
  };
}

function viewerCountOf(live: StoredLive, now: number) {
  if (live.status !== "RUNNING" || live.startedAt === null)
    return live.status === "PAUSED" ? 0 : null;
  const minutes = Math.max(0, (now - live.startedAt) / MINUTE);
  return Math.round(120 + minutes * 38 + ((now / 7_000) % 25));
}

async function toDetail(live: StoredLive, shopUuid: string): Promise<LiveDetail> {
  // 백엔드처럼 취소된 라이브는 ID 와 상태만
  if (live.status === "CANCELED") return { liveId: live.liveId, status: "CANCELED" };
  const now = Date.now();
  const request = { shopUuid, accessToken: null };
  const [products, coupons] = await Promise.all([
    productManageMock.getProducts(request, { category: "ALL", keyword: "", page: 0, size: 100 }),
    couponManageMock.getCoupons(request, 0, 100),
  ]);
  const viewerCount = viewerCountOf(live, now);
  return {
    liveId: live.liveId,
    status: live.status,
    title: live.title,
    description: live.description,
    thumbnailUrl: live.thumbnailUrl,
    category: live.category,
    hashtags: live.hashtags,
    scheduledStartAt: new Date(live.scheduledStartAt).toISOString(),
    scheduledEndAt: new Date(live.scheduledEndAt).toISOString(),
    startedAt: iso(live.startedAt),
    endedAt: iso(live.endedAt),
    endReason: live.endReason,
    viewerCount,
    shop: { shopId: shopUuid, name: live.shopName, logoUrl: null },
    hosts: live.hosts,
    products: liveProducts(live.productRefs, products.data?.content ?? []),
    coupons: liveCoupons(live.couponIds, coupons.data?.content ?? [], viewerCount ?? 0),
    notice: live.notice
      ? { content: live.notice.content, updatedAt: new Date(live.notice.updatedAt).toISOString() }
      : null,
    playbackUrl: ON_AIR.includes(live.status) ? MOCK_PLAYBACK_URL : null,
    replay:
      live.status === "TERMINATED"
        ? { status: "READY", videoUrl: MOCK_PLAYBACK_URL, durationSec: 3600 }
        : null,
    isReserved: false,
  };
}

/** 상품 옵션 → 라이브 상품 줄 (이름·옵션·가격은 상품 서비스 값) */
export function liveProducts(
  refs: { productId: string; productOptionId: string }[],
  products: SellerProduct[]
): LiveProduct[] {
  return refs.flatMap((ref, index) => {
    const product = products.find((item) => item.productId === ref.productId);
    const option = product?.options.find((item) => item.optionId === ref.productOptionId);
    if (!product || !option) return [];
    const price = product.price + option.extraPrice;
    const salePrice = (product.salePrice ?? product.price) + option.extraPrice;
    return [
      {
        productId: product.productId,
        productOptionId: option.optionId,
        productName: product.productName,
        optionName: [option.color, option.size].filter(Boolean).join(" / ") || null,
        imageUrl: product.thumbnailUrl,
        price,
        discountRate: price > 0 ? Math.round(((price - salePrice) / price) * 100) : 0,
        salePrice,
        stockStatus: option.enabled && option.stock > 0 ? "IN_STOCK" : "SOLD_OUT",
        displayOrder: index,
      },
    ];
  });
}

function liveCoupons(ids: string[], coupons: ShopCoupon[], viewerCount: number): LiveCoupon[] {
  return ids.flatMap((couponId) => {
    const coupon = coupons.find((item) => item.shopCouponId === couponId);
    if (!coupon) return [];
    const unlockAt = coupon.unlockViewerCount ?? 0;
    return [
      {
        couponId,
        name: coupon.couponName,
        discountType: coupon.discountType === "PERCENT" ? "PERCENT" : "AMOUNT",
        discountValue:
          coupon.discountType === "PERCENT"
            ? (coupon.discountRate ?? 0)
            : (coupon.discountAmount ?? 0),
        maxDiscountAmount: coupon.maxDiscountAmount,
        minOrderAmount: coupon.minimumOrderAmount ?? 0,
        validUntil: coupon.usableUntil ? `${coupon.usableUntil}+09:00` : null,
        unlockViewerCount: unlockAt,
        unlocked: viewerCount >= unlockAt,
        unlockedAt: viewerCount >= unlockAt ? new Date().toISOString() : null,
      },
    ];
  });
}

/** KST 날짜 (YYYY-MM-DD) */
const kstDate = (time: number) => new Date(time + 9 * 60 * MINUTE).toISOString().slice(0, 10);

/** 백엔드 LiveCommandService.validateCreatable 와 같은 순서로 확인 (겹침 → 예정 개수 → 하루 개수) */
function checkSchedule(
  lives: StoredLive[],
  start: number,
  end: number,
  now: number,
  exceptLiveId: string | null
): string | null {
  if (start <= now) return "방송 시작 시각은 지금보다 뒤여야 해요.";
  if (end - start < SELLER_LIVE_RULES.minDurationMinutes * MINUTE)
    return `방송 시간은 최소 ${SELLER_LIVE_RULES.minDurationMinutes}분이어야 해요.`;
  const others = lives.filter((live) => live.liveId !== exceptLiveId && live.status !== "CANCELED");
  const active = others.filter((live) => [...WAITING, ...ON_AIR].includes(live.status));
  if (active.some((live) => start < live.scheduledEndAt && live.scheduledStartAt < end))
    return "같은 시간에 예정된 라이브가 있어요. 일정을 바꿔 주세요.";
  if (
    exceptLiveId === null &&
    others.filter((live) => WAITING.includes(live.status)).length >=
      SELLER_LIVE_RULES.maxScheduledLives
  )
    return `예정 라이브는 최대 ${SELLER_LIVE_RULES.maxScheduledLives}개까지 만들 수 있어요.`;
  const day = kstDate(start);
  if (
    others.filter((live) => kstDate(live.scheduledStartAt) === day).length >=
    SELLER_LIVE_RULES.maxDailyLives
  )
    return `같은 날짜에는 라이브를 최대 ${SELLER_LIVE_RULES.maxDailyLives}개까지 만들 수 있어요.`;
  return null;
}

/** 백엔드 LiveStreamServiceImpl.blockedReason 과 같은 순서 (쇼핑몰 정지 → 예정 시각 전 → 송출 없음) */
function blockedReason(live: StoredLive, now: number): PreflightBlockedReason | null {
  if (now < live.scheduledStartAt) return "BEFORE_SCHEDULED_START";
  if (!connectedNow(live, now)) return "INGEST_NOT_CONNECTED";
  return null;
}

/** 백엔드 요청 검증(@Valid + 도메인 규칙)과 같은 기준. 통과하면 null */
function checkBody(body: SellerLiveCreateBody | SellerLiveUpdateBody, creating: boolean) {
  const rules = SELLER_LIVE_RULES;
  const title = body.title.trim();
  if (!title || title.length > rules.titleMax) return "방송 제목은 1자 이상 20자 이하여야 합니다.";
  if ((body.description ?? "").length > rules.descriptionMax)
    return "방송 설명은 100자 이하여야 합니다.";
  if (creating && !("thumbnailMediaId" in body && body.thumbnailMediaId))
    return "방송 썸네일을 올려 주세요.";
  if (body.hosts.length < 1 || body.hosts.length > rules.hostMax)
    return "등록할 수 있는 개수를 초과했습니다.";
  if (
    body.hosts.some(
      (host) => !host.nickname.trim() || host.nickname.trim().length > rules.hostNameMax
    )
  )
    return "호스트 이름은 1자 이상 10자 이하여야 합니다.";
  if (body.hashtags.length > rules.hashtagMax) return "등록할 수 있는 개수를 초과했습니다.";
  if (body.hashtags.some((tag) => !tag || tag.length > rules.hashtagLengthMax))
    return "해시태그는 1자 이상 10자 이하여야 합니다.";
  if (new Set(body.hashtags).size !== body.hashtags.length) return "이미 등록된 항목입니다.";
  if (body.products.length < 1 || body.products.length > rules.productMax)
    return "판매할 상품을 1개 이상 5개 이하로 연결해 주세요.";
  if (new Set(body.products.map((item) => item.productOptionId)).size !== body.products.length)
    return "같은 상품 옵션을 두 번 연결할 수 없습니다.";
  if (
    body.couponIds.length > rules.couponMax ||
    new Set(body.couponIds).size !== body.couponIds.length
  )
    return "쿠폰은 겹치지 않게 5개까지 연결할 수 있습니다.";
  return null;
}

function applyBody(live: StoredLive, body: SellerLiveCreateBody | SellerLiveUpdateBody) {
  live.title = body.title.trim();
  live.description = body.description?.trim() || null;
  live.category = body.category;
  live.hashtags = body.hashtags;
  live.scheduledStartAt = Date.parse(body.scheduledStartAt);
  live.scheduledEndAt = Date.parse(body.scheduledEndAt);
  // 가짜 모드는 올린 사진 주소가 없다 (S3 로 안 보냄) → 새 사진은 비우고, 그대로 둔 호스트는 원래 사진을 쓴다
  const before = new Map(live.hosts.map((host) => [host.nickname, host.profileImageUrl]));
  live.hosts = body.hosts.map((host) => ({
    nickname: host.nickname.trim(),
    profileImageUrl: host.profileMediaId ? null : (before.get(host.nickname.trim()) ?? null),
  }));
  if (body.thumbnailMediaId) live.thumbnailUrl = live.thumbnailUrl ?? MOCK_NEW_THUMBNAIL;
  live.productRefs = body.products;
  live.couponIds = body.couponIds;
}

/** 가짜 판매자 라이브. 쇼핑몰마다 메모리에 들고 있다 (서버를 다시 켜면 처음으로) */
export const sellerLiveMock: SellerLivePort = {
  async getLives(request, query) {
    const lives = await livesOf(request.shopUuid);
    const products = await productManageMock.getProducts(
      { shopUuid: request.shopUuid, accessToken: null },
      { category: "ALL", keyword: "", page: 0, size: 100 }
    );
    const names = new Map(
      (products.data?.content ?? []).map((item) => [item.productId, item.productName])
    );
    const keyword = query.keyword.trim();
    const filtered = lives
      .filter((live) => query.status.length === 0 || query.status.includes(live.status))
      .filter((live) => !query.category || live.category === query.category)
      .filter((live) => !keyword || live.title.includes(keyword))
      .sort((a, b) =>
        query.sort === "SCHEDULED"
          ? a.scheduledStartAt - b.scheduledStartAt
          : b.createdAt - a.createdAt
      );
    const size = Math.min(Math.max(query.size, 1), 50);
    const totalPages = Math.max(1, Math.ceil(filtered.length / size));
    const page = Math.min(Math.max(query.page, 0), totalPages - 1);
    return mockOk({
      content: filtered.slice(page * size, page * size + size).map((live) => toItem(live, names)),
      page,
      size,
      totalElements: filtered.length,
      totalPages,
      hasNext: page < totalPages - 1,
    });
  },

  async getStatusCounts(request, filter) {
    const keyword = filter.keyword.trim();
    const lives = (await livesOf(request.shopUuid))
      .filter((live) => !filter.category || live.category === filter.category)
      .filter((live) => !keyword || live.title.includes(keyword));
    const count = (statuses: LiveStatus[]) =>
      lives.filter((live) => statuses.includes(live.status)).length;
    return mockOk({
      all: lives.length,
      live: count(ON_AIR),
      waiting: count(WAITING),
      ended: count(["TERMINATED"]),
      canceled: count(["CANCELED"]),
    });
  },

  async getLive(request, liveId) {
    const live = await findLive(request.shopUuid, liveId);
    if (!live) return fail(404, "라이브를 찾을 수 없어요.");
    return mockOk(await toDetail(live, request.shopUuid));
  },

  async createLive(request, body) {
    const lives = await livesOf(request.shopUuid);
    const now = Date.now();
    const start = Date.parse(body.scheduledStartAt);
    const end = Date.parse(body.scheduledEndAt);
    const invalid = checkBody(body, true);
    if (invalid) return fail(400, invalid);
    const problem = checkSchedule(lives, start, end, now, null);
    if (problem) return fail(409, problem);
    const live: StoredLive = {
      shopUuid: request.shopUuid,
      shopName: "모노 아카이브",
      liveId: randomUUID(),
      status: "CREATED",
      title: "",
      description: null,
      category: body.category,
      hashtags: [],
      thumbnailUrl: null,
      scheduledStartAt: start,
      scheduledEndAt: end,
      createdAt: now,
      startedAt: null,
      endedAt: null,
      canceledAt: null,
      endReason: null,
      hosts: [],
      productRefs: [],
      couponIds: [],
      chatEnabled: true,
      notice: null,
      streamKey: newStreamKey(),
      ingestAt: null,
      ingestCheckedAt: null,
    };
    applyBody(live, body);
    lives.unshift(live);
    return mockOk({
      liveId: live.liveId,
      status: live.status,
      scheduledStartAt: new Date(start).toISOString(),
      autoCancelAt: new Date(autoCancelAt(live)).toISOString(),
    });
  },

  async updateLive(request, liveId, body) {
    const lives = await livesOf(request.shopUuid);
    const live = lives.find((item) => item.liveId === liveId);
    if (!live) return fail(404, "라이브를 찾을 수 없어요.");
    if (!WAITING.includes(live.status)) return fail(409, "방송 전 라이브만 수정할 수 있어요.");
    const now = Date.now();
    if (live.scheduledStartAt - now < SELLER_LIVE_RULES.editLockMinutes * MINUTE)
      return fail(
        409,
        `방송 시작 ${SELLER_LIVE_RULES.editLockMinutes}분 전부터는 수정할 수 없어요.`
      );
    const invalid = checkBody(body, false);
    if (invalid) return fail(400, invalid);
    const problem = checkSchedule(
      lives,
      Date.parse(body.scheduledStartAt),
      Date.parse(body.scheduledEndAt),
      now,
      liveId
    );
    if (problem) return fail(409, problem);
    applyBody(live, body);
    return mockOk(null);
  },

  async cancelLive(request, liveId) {
    const live = await findLive(request.shopUuid, liveId);
    if (!live) return fail(404, "라이브를 찾을 수 없어요.");
    if (!WAITING.includes(live.status)) return fail(409, "방송 전 라이브만 취소할 수 있어요.");
    live.status = "CANCELED";
    live.canceledAt = Date.now();
    return mockOk(null);
  },

  async getPreflight(request, liveId) {
    const live = await findLive(request.shopUuid, liveId);
    if (!live) return fail(404, "라이브를 찾을 수 없어요.");
    if (![...WAITING, ...ON_AIR].includes(live.status))
      return fail(409, "방송 대기 중이거나 방송 중인 라이브만 송출할 수 있습니다.");
    // 가짜 OBS: 첫 점검 몇 초 뒤에 송출이 들어온 것처럼 보여 준다
    if (live.ingestAt === null) live.ingestAt = Date.now() + MOCK_INGEST_DELAY_MS;
    const now = Date.now();
    settle(live, now);
    const connected = connectedNow(live, now);
    const reason = blockedReason(live, now);
    return mockOk({
      liveId: live.liveId,
      status: live.status,
      scheduledStartAt: new Date(live.scheduledStartAt).toISOString(),
      streamKey: live.streamKey,
      ingestUrl: MOCK_INGEST_URL,
      ingestConnected: connected,
      canStart: WAITING.includes(live.status) && reason === null,
      blockedReason: reason,
      // 방송 전에는 OBS 를 켜기 전에도 미리보기 주소를 준다 (백엔드 previewPlaybackUrlFor)
      previewPlaybackUrl: WAITING.includes(live.status) || connected ? MOCK_PLAYBACK_URL : null,
      ingestChecked: live.ingestCheckedAt !== null,
    });
  },

  async startLive(request, liveId) {
    const live = await findLive(request.shopUuid, liveId);
    if (!live) return fail(404, "라이브를 찾을 수 없어요.");
    const now = Date.now();
    settle(live, now);
    if (!WAITING.includes(live.status) || blockedReason(live, now) !== null)
      return fail(409, "현재 방송 상태에서는 요청한 작업을 할 수 없습니다.");
    live.status = "RUNNING";
    live.startedAt = now;
    return mockOk(null);
  },

  async terminateLive(request, liveId) {
    const live = await findLive(request.shopUuid, liveId);
    if (!live) return fail(404, "라이브를 찾을 수 없어요.");
    if (!ON_AIR.includes(live.status)) return fail(409, "방송 중인 라이브만 종료할 수 있어요.");
    live.status = "TERMINATED";
    live.endedAt = Date.now();
    live.endReason = "SELLER_ENDED";
    return mockOk(null);
  },

  async updateChatSetting(request, liveId, chatEnabled) {
    const live = await findLive(request.shopUuid, liveId);
    if (!live) return fail(404, "라이브를 찾을 수 없어요.");
    live.chatEnabled = chatEnabled;
    return mockOk(null);
  },

  async updateNotice(request, liveId, content) {
    const live = await findLive(request.shopUuid, liveId);
    if (!live) return fail(404, "라이브를 찾을 수 없어요.");
    live.notice = { content: content.trim(), updatedAt: Date.now() };
    return mockOk(null);
  },

  async deleteNotice(request, liveId) {
    const live = await findLive(request.shopUuid, liveId);
    if (!live) return fail(404, "라이브를 찾을 수 없어요.");
    live.notice = null;
    return mockOk(null);
  },
};

/** 가짜 모드에서 수정 화면이 채팅 설정을 채우려고 읽는다 */
export async function mockChatEnabled(request: SellerLiveRequest, liveId: string) {
  return (await findLive(request.shopUuid, liveId))?.chatEnabled ?? true;
}
