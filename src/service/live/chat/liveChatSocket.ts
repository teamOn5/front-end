import type { ChatSenderRole, LiveChatMessage } from "./liveChatPort";

/**
 * LIVE-31 실시간 채팅 (STOMP over WebSocket). 브라우저에서만 쓴다.
 * 게이트웨이 /ws 는 토큰을 Sec-WebSocket-Protocol 로 받는다. STOMP 는 쓰는 만큼만 직접 구현했다.
 */
export type LiveChatSocket = {
  send(content: string, pinned: boolean): boolean;
  close(): void;
};

/** /topic/lives/{liveId} 로 오는 채팅 (LiveChatMessageBroadcast) */
type ChatEvent = {
  type: string;
  payload: {
    messageId: string;
    sender: {
      userId: string | null;
      nickname: string | null;
      profileImageUrl: string | null;
      role: ChatSenderRole;
    };
    content: string;
    createdAt: string;
  };
};

/** 서버는 아직 닉네임을 주지 않는다 */
export function fallbackNickname(role: ChatSenderRole) {
  if (role === "VIEWER") return "시청자";
  return role === "ADMIN" ? "운영자" : "쇼핑몰";
}

function frame(command: string, headers: Record<string, string>, body = "") {
  const lines = Object.entries(headers).map(([key, value]) => `${key}:${value}`);
  return `${[command, ...lines].join("\n")}\n\n${body}\0`;
}

/** 로드밸런서가 조용한 연결을 끊지 않게 빈 줄을 보낸다 */
const KEEP_ALIVE_MS = 25_000;

export function openLiveChatSocket(options: {
  url: string;
  token: string;
  liveId: string;
  onMessage: (message: LiveChatMessage) => void;
  onClose: () => void;
}): LiveChatSocket {
  const { url, token, liveId, onMessage, onClose } = options;
  const socket = new WebSocket(url, ["v12.stomp", token]);
  let connected = false;
  let timer: ReturnType<typeof setInterval> | undefined;

  socket.onopen = () => {
    socket.send(
      frame("CONNECT", {
        "accept-version": "1.2",
        host: new URL(url).hostname,
        "heart-beat": "0,0",
      })
    );
  };
  socket.onmessage = ({ data }) => {
    if (typeof data !== "string") return;
    const text = data.replace(/\r/g, "").replace(/^\n+/, "");
    if (text.startsWith("CONNECTED")) {
      connected = true;
      socket.send(frame("SUBSCRIBE", { id: "chat", destination: `/topic/lives/${liveId}` }));
      timer = setInterval(() => socket.send("\n"), KEEP_ALIVE_MS);
      return;
    }
    const start = text.indexOf("\n\n");
    if (!text.startsWith("MESSAGE") || start < 0) return;
    let event: ChatEvent;
    try {
      event = JSON.parse(text.slice(start + 2, text.lastIndexOf("\0")));
    } catch {
      return;
    }
    // 같은 토픽에 시청자 수 같은 다른 알림도 온다
    if (event.type !== "CHAT_MESSAGE") return;
    const { messageId, sender, content, createdAt } = event.payload;
    onMessage({
      messageUuid: messageId,
      clientMessageId: null,
      liveUuid: liveId,
      type: "TEXT",
      sender: {
        userUuid: sender.userId,
        nickname: sender.nickname ?? fallbackNickname(sender.role),
        profileImageUrl: sender.profileImageUrl,
        role: sender.role,
      },
      content,
      createdAt,
    });
  };
  socket.onclose = () => {
    connected = false;
    clearInterval(timer);
    onClose();
  };

  return {
    send(content, pinned) {
      if (!connected || socket.readyState !== WebSocket.OPEN) return false;
      socket.send(
        frame(
          "SEND",
          { destination: `/app/lives/${liveId}/chat-messages`, "content-type": "application/json" },
          JSON.stringify({ content, pinned })
        )
      );
      return true;
    },
    close() {
      socket.onclose = null;
      clearInterval(timer);
      socket.close();
    },
  };
}
