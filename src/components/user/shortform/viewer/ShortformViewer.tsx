"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  addShortformCommentAction,
  increaseShortformViewAction,
  loadShortformFeedAction,
  removeShortformCommentAction,
  setShortformLikeAction,
} from "@/actions/shortform/shortformActions";
import { SubscribeThanksDialog } from "@/components/user/shop/common/SubscribeThanksDialog";
import { cn } from "@/lib/cn";
import type { ShortformDetail } from "@/service/shortform/viewer/shortformViewerPort";

import { useShortformPip, type ShortformPipItem } from "../pip/ShortformPipProvider";
import { ShortformIcon } from "../ShortformIcon";
import { loginHref, shortformViewerHref, type ShortformListState } from "../shortformUrl";
import type { LocalComments } from "./ShortformCommentTab";
import { LoginRequiredModal } from "./LoginRequiredModal";
import { ShareLinkModal } from "./ShareLinkModal";
import { ShortformSidePanel, type PanelTab } from "./ShortformSidePanel";
import { ShortformSlide } from "./ShortformSlide";

/** 끝에서 이만큼 남으면 다음 숏폼을 미리 불러온다 */
const PREFETCH_LEFT = 2;
const EMPTY_LOCAL: LocalComments = { added: [], removed: [] };
/** 휠: 이만큼 굴리면 넘기고, 넘긴 뒤 잠깐(스냅 애니메이션 동안) 추가 휠은 무시한다 */
const WHEEL_THRESHOLD = 40;
const WHEEL_LOCK_MS = 650;
const WHEEL_RESET_MS = 200;
/** 숏폼 높이(화면 높이 - 헤더 - 위아래 여백, 최대 820px)의 9:16 너비 + 오른쪽 버튼 열(76px) */
const FEED_WIDTH = "min(100%, calc(min(100dvh - var(--header-h) - 2rem, 820px) * 9 / 16 + 76px))";

/**
 * 숏폼 뷰어: 세로 스냅 피드(무한 스크롤) + 오른쪽 탭 패널(연관 상품 / 댓글).
 * - 스크롤·↑↓ 버튼·키보드로 넘긴다. 보이는 숏폼만 재생하고 주소(/shorts/{id})도 따라 바뀐다
 *   (replaceState 라서 뒤로 가기는 목록으로 돌아간다).
 * - 비회원이 회원 기능(좋아요·댓글 작성·장바구니·구매·구독)을 누르면 로그인 안내.
 * - 진짜 숏폼(숫자 ID)의 좋아요·댓글·조회수는 서버에 저장한다. 가짜 숏폼은 화면 상태로만 바뀐다.
 *   1인 1좋아요: 켜고 끄는 토글.
 */
export function ShortformViewer({
  initialItems,
  initialCursor,
  state,
  isMember,
}: {
  initialItems: ShortformDetail[];
  initialCursor: string | null;
  state: ShortformListState;
  isMember: boolean;
}) {
  const [items, setItems] = useState(initialItems);
  const [cursor, setCursor] = useState(initialCursor);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const [likes, setLikes] = useState<Record<string, boolean>>({});
  const [likeCounts, setLikeCounts] = useState<Record<string, number>>({});
  const [localComments, setLocalComments] = useState<Record<string, LocalComments>>({});
  const [panel, setPanel] = useState<PanelTab | null>("product");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  /** 구독 감사 창에 보여 줄 쇼핑몰 이름 (null 이면 닫힘) */
  const [thanksShop, setThanksShop] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);

  // PIP: 같은 숏폼을 PIP 로 보던 중이면 그 위치부터 이어 보고, 뷰어를 떠나면 PIP 로 넘긴다
  const pip = useShortformPip();
  const [resumeAt] = useState(() =>
    pip.current?.shortformId === initialItems[0]?.shortformId ? pip.current.time : 0
  );
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const onActiveVideo = useCallback((video: HTMLVideoElement | null) => {
    videoRef.current = video;
  }, []);
  const leaveRef = useRef<ShortformPipItem | null>(null);
  const { minimize, close: closePip } = pip;
  useEffect(() => {
    closePip();
    return () => {
      const item = leaveRef.current;
      if (item) minimize({ ...item, time: videoRef.current?.currentTime ?? 0 });
    };
  }, [minimize, closePip]);

  /** 화면 상태(좋아요·임시 댓글)를 얹은 숏폼 */
  const view = (short: ShortformDetail): ShortformDetail => {
    const like = likes[short.shortformId];
    const local = localComments[short.shortformId] ?? EMPTY_LOCAL;
    const likeDelta = like === undefined ? 0 : Number(like) - Number(short.liked);
    return {
      ...short,
      liked: like ?? short.liked,
      likeCount: likeCounts[short.shortformId] ?? Math.max(0, short.likeCount + likeDelta),
      commentCount: Math.max(0, short.commentCount + local.added.length - local.removed.length),
    };
  };

  const current = items[active] ? view(items[active]) : null;

  // 보이는 숏폼 찾기 (60% 이상 보이면 그 숏폼)
  useEffect(() => {
    const root = scroller.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = Number((entry.target as HTMLElement).dataset.index);
          if (Number.isFinite(index)) setActive(index);
        }
      },
      { root, threshold: 0.6 }
    );
    root.querySelectorAll<HTMLElement>("[data-index]").forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [items.length]);

  // 주소 맞추기 + 끝에 가까우면 다음 숏폼 불러오기
  const activeItem = items[active];
  useEffect(() => {
    if (!activeItem) return;
    const href = shortformViewerHref(activeItem.shortformId, state);
    if (`${window.location.pathname}${window.location.search}` !== href) {
      window.history.replaceState(null, "", href);
    }
    leaveRef.current = {
      shortformId: activeItem.shortformId,
      title: activeItem.title,
      videoUrl: activeItem.videoUrl,
      thumbnailUrl: activeItem.thumbnailUrl,
      time: 0,
      href,
    };
  }, [activeItem, state]);

  useEffect(() => {
    if (!cursor || feedError || loadingRef.current || active < items.length - 1 - PREFETCH_LEFT) {
      return;
    }
    loadingRef.current = true;
    void loadShortformFeedAction(
      { category: state.category, sort: state.sort, cursor },
      state.preview
    ).then((result) => {
      loadingRef.current = false;
      if (!result.ok) {
        setFeedError(result.message);
        return;
      }
      setItems((list) => [...list, ...result.data.items]);
      setCursor(result.data.nextCursor);
    });
  }, [active, items.length, cursor, feedError, state]);

  // 보게 된 숏폼의 조회수 (회원만, 한 화면에서 한 번씩)
  const viewedRef = useRef(new Set<string>());
  const activeId = activeItem?.shortformId;
  useEffect(() => {
    if (!isMember || !activeId || viewedRef.current.has(activeId)) return;
    viewedRef.current.add(activeId);
    void increaseShortformViewAction(activeId);
  }, [activeId, isMember]);

  const toggleLike = (short: ShortformDetail) => {
    const id = short.shortformId;
    const before = likes[id] ?? short.liked;
    setLikes((all) => ({ ...all, [id]: !before }));
    void setShortformLikeAction(id, !before).then((result) => {
      if (!result.ok) {
        setLikes((all) => ({ ...all, [id]: before }));
        setToast(result.message);
        return;
      }
      const saved = result.data;
      if (saved) setLikeCounts((all) => ({ ...all, [id]: saved.likeCount }));
    });
  };

  const scrollToIndex = (index: number) => {
    const root = scroller.current;
    const target = root?.querySelector<HTMLElement>(`[data-index="${index}"]`);
    if (root && target) root.scrollTo({ top: target.offsetTop, behavior: "smooth" });
  };
  const scrollRef = useRef(scrollToIndex);
  const activeRef = useRef(active);
  useEffect(() => {
    scrollRef.current = scrollToIndex;
    activeRef.current = active;
  });

  // 키보드 ↑ ↓ (입력 중이면 무시)
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, dialog[open]")) return;
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      event.preventDefault();
      const index = activeRef.current;
      scrollRef.current(event.key === "ArrowDown" ? index + 1 : Math.max(0, index - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // 마우스 휠·트랙패드: 한 번 굴리면 한 개씩 넘긴다.
  // 페이지 아래에 공통 푸터가 있어 그냥 두면 휠이 페이지 전체를 내려 버린다 → 뷰어 위의 휠은 여기서 처리.
  // 오른쪽 패널(상품·댓글) 위의 휠은 패널 자체 스크롤에 맡긴다.
  const viewerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = viewerRef.current;
    if (!root) return;
    let sum = 0;
    let lockedUntil = 0;
    let resetTimer: ReturnType<typeof setTimeout> | undefined;
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      if ((event.target as HTMLElement | null)?.closest("[data-shortform-panel]")) return;
      event.preventDefault();
      const now = Date.now();
      if (now < lockedUntil) return;
      sum += event.deltaY;
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => (sum = 0), WHEEL_RESET_MS);
      if (Math.abs(sum) < WHEEL_THRESHOLD) return;
      const index = activeRef.current;
      scrollRef.current(sum > 0 ? index + 1 : Math.max(0, index - 1));
      sum = 0;
      lockedUntil = now + WHEEL_LOCK_MS;
    };
    root.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      clearTimeout(resetTimer);
      root.removeEventListener("wheel", onWheel);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(timer);
  }, [toast]);

  const requireMember = (run: () => void) => {
    if (isMember) run();
    else setLoginOpen(true);
  };
  const openPanel = (tab: PanelTab) => {
    setPanel(tab);
    setSheetOpen(true);
  };
  const closePanel = () => {
    setPanel(null);
    setSheetOpen(false);
  };
  /** 상품·댓글 버튼: 그 탭이 이미 열려 있으면 닫고, 아니면 그 탭으로 연다 */
  const togglePanel = (tab: PanelTab) => {
    // 큰 화면은 오른쪽 패널, 작은 화면은 아래에서 올라오는 패널이 보인다
    const shown = window.matchMedia("(min-width: 1024px)").matches ? panel : sheetOpen && panel;
    if (shown === tab) closePanel();
    else openPanel(tab);
  };
  const updateLocal = (shortformId: string, patch: (local: LocalComments) => LocalComments) =>
    setLocalComments((all) => ({ ...all, [shortformId]: patch(all[shortformId] ?? EMPTY_LOCAL) }));

  const handlersFor = (short: ShortformDetail) => ({
    onLike: () => requireMember(() => toggleLike(short)),
    onOpenComments: () => togglePanel("comment"),
    onOpenProducts: () => togglePanel("product"),
    onShare: () =>
      setShareUrl(`${window.location.origin}/shorts/${encodeURIComponent(short.shortformId)}`),
    // (임시) 숏폼 백엔드가 아직 없어 구독은 저장하지 않고 감사 창만 띄운다
    onSubscribe: () => requireMember(() => setThanksShop(short.shop.name || "쇼핑몰")),
  });

  const panelProps = current
    ? {
        short: current,
        onTab: (tab: PanelTab) => setPanel(tab),
        onClose: closePanel,
        isMember,
        preview: state.preview,
        local: localComments[current.shortformId] ?? EMPTY_LOCAL,
        onAddComment: (body: string) => {
          const id = current.shortformId;
          void addShortformCommentAction(id, body).then((result) => {
            if (!result.ok) {
              setToast(result.message);
              return;
            }
            updateLocal(id, (local) => ({
              ...local,
              added: [
                result.data ?? {
                  commentId: `local-${id}-${local.added.length + 1}-${body.length}`,
                  nickname: "나",
                  body,
                  createdAt: new Date().toISOString(),
                  mine: true,
                },
                ...local.added,
              ],
            }));
          });
        },
        onRemoveComment: (commentId: string) => {
          const id = current.shortformId;
          void removeShortformCommentAction(id, commentId).then((result) => {
            if (!result.ok) {
              setToast(result.message);
              return;
            }
            updateLocal(id, (local) =>
              local.added.some((comment) => comment.commentId === commentId)
                ? {
                    ...local,
                    added: local.added.filter((comment) => comment.commentId !== commentId),
                  }
                : { ...local, removed: [...local.removed, commentId] }
            );
          });
        },
        onRequireLogin: () => setLoginOpen(true),
      }
    : null;

  return (
    <div
      ref={viewerRef}
      className="relative flex h-[calc(100dvh-var(--header-h))] justify-center gap-6 bg-page px-2 sm:px-6 lg:px-8"
    >
      {/* 숏폼(9:16) + 오른쪽 버튼 열 너비만큼만 차지해서 오른쪽 패널과 붙어 보이게 한다 */}
      <div className="relative h-full min-w-0 shrink" style={{ width: FEED_WIDTH }}>
        <div
          ref={scroller}
          className="h-full snap-y snap-mandatory overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((short, index) => (
            <div
              key={`${short.shortformId}-${index}`}
              data-index={index}
              className="flex h-full snap-start snap-always items-center justify-center py-4"
            >
              <ShortformSlide
                short={view(short)}
                active={index === active}
                startAt={index === 0 ? resumeAt : undefined}
                onActiveVideo={onActiveVideo}
                handlers={handlersFor(short)}
              />
            </div>
          ))}
          <div className="flex h-24 snap-end items-center justify-center text-xs text-neutral-500">
            {feedError ? (
              <button
                type="button"
                onClick={() => setFeedError(null)}
                className="rounded-full bg-white px-4 py-2 text-neutral-700 shadow-sm"
              >
                {feedError} 다시 시도
              </button>
            ) : cursor ? (
              "다음 숏폼을 불러오는 중…"
            ) : (
              "마지막 숏폼이에요."
            )}
          </div>
        </div>

        {/* ↑↓: 오른쪽 버튼 열 위쪽에 둔다. 화면 높이가 낮으면 좋아요 버튼과 겹쳐서 숨긴다 (스크롤·키보드로 넘긴다) */}
        <div className="absolute top-6 right-[8px] hidden flex-col gap-3 md:flex [@media(max-height:720px)]:hidden">
          <ArrowButton
            label="이전 숏폼"
            icon="up"
            disabled={active === 0}
            onClick={() => scrollToIndex(active - 1)}
          />
          <ArrowButton
            label="다음 숏폼"
            icon="down"
            disabled={active >= items.length - 1}
            onClick={() => scrollToIndex(active + 1)}
          />
        </div>
      </div>

      {panelProps && panel ? (
        <ShortformSidePanel
          {...panelProps}
          tab={panel}
          className="my-4 hidden max-h-[820px] w-[380px] shrink-0 self-center lg:flex lg:h-[calc(100%-2rem)] xl:w-[420px]"
        />
      ) : null}

      {/* 작은 화면: 아래에서 올라오는 패널 */}
      {panelProps && sheetOpen ? (
        <div
          className="fixed inset-0 z-40 flex items-end bg-black/40 lg:hidden"
          onClick={closePanel}
        >
          <div className="w-full" onClick={(event) => event.stopPropagation()}>
            <ShortformSidePanel
              {...panelProps}
              tab={panel ?? "product"}
              className="h-[75dvh] rounded-b-none"
            />
          </div>
        </div>
      ) : null}

      <LoginRequiredModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        loginHref={loginHref(current ? `/shorts/${current.shortformId}` : "/shorts")}
      />
      <ShareLinkModal url={shareUrl} onClose={() => setShareUrl(null)} />
      <SubscribeThanksDialog
        open={thanksShop !== null}
        shopName={thanksShop ?? ""}
        onClose={() => setThanksShop(null)}
      />

      <p
        role="status"
        aria-live="polite"
        className={cn(
          "pointer-events-none fixed bottom-8 left-1/2 z-50 -translate-x-1/2 rounded-full bg-neutral/90 px-4 py-2 text-sm text-white shadow-lg transition-opacity",
          toast ? "opacity-100" : "opacity-0"
        )}
      >
        {toast}
      </p>
    </div>
  );
}

function ArrowButton({
  label,
  icon,
  disabled,
  onClick,
}: {
  label: string;
  icon: "up" | "down";
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="grid size-11 place-items-center rounded-full border border-line-soft bg-white text-neutral-700 shadow-sm hover:bg-page disabled:opacity-40"
    >
      <ShortformIcon name={icon} size={20} />
    </button>
  );
}
