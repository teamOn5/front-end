"use client";

import { useEffect, useRef, useState } from "react";

import { DashboardIcon, type DashboardIconName } from "@/components/seller/dashboard/DashboardIcon";
import { cn } from "@/lib/cn";
import { uploadMedia } from "@/lib/media/uploadMedia";
import type { MediaUploadOptions } from "@/lib/media/useMediaUpload";
import { cleanProductHtmlInBrowser } from "@/lib/product/productHtmlClient";
import { productHtmlClass } from "@/lib/product/productHtmlClass";

type ProductHtmlEditorProps = {
  id: string;
  /** 처음 HTML (서버에서 걸러낸 값) */
  initialHtml: string;
  onChange: (html: string) => void;
  /** 본문 이미지 업로드 (purpose PRODUCT_CONTENT) */
  media: MediaUploadOptions;
  invalid?: boolean;
  describedBy?: string;
};

type Tool =
  | {
      kind: "block";
      tag: "h2" | "h3" | "p" | "blockquote";
      label: string;
      text?: string;
      icon?: DashboardIconName;
    }
  | {
      kind: "command";
      command: string;
      label: string;
      text?: string;
      icon?: DashboardIconName;
      className?: string;
    };

const TOOLS: Tool[][] = [
  [
    { kind: "block", tag: "h2", label: "큰 제목", text: "H2" },
    { kind: "block", tag: "h3", label: "작은 제목", text: "H3" },
    { kind: "block", tag: "p", label: "본문", text: "P" },
  ],
  [
    { kind: "command", command: "bold", label: "굵게", text: "B", className: "font-bold" },
    { kind: "command", command: "italic", label: "기울임", text: "I", className: "italic" },
    { kind: "command", command: "underline", label: "밑줄", text: "U", className: "underline" },
    {
      kind: "command",
      command: "strikeThrough",
      label: "취소선",
      text: "S",
      className: "line-through",
    },
  ],
  [
    { kind: "command", command: "insertUnorderedList", label: "글머리 목록", icon: "list" },
    { kind: "command", command: "insertOrderedList", label: "번호 목록", icon: "listOrdered" },
    { kind: "block", tag: "blockquote", label: "인용", icon: "quote" },
    { kind: "command", command: "insertHorizontalRule", label: "구분선", icon: "divider" },
  ],
];

type EditorMode = "edit" | "code" | "preview";

const MODES: { value: EditorMode; label: string }[] = [
  { value: "edit", label: "편집" },
  { value: "code", label: "HTML 코드" },
  { value: "preview", label: "미리보기" },
];

const CODE_PLACEHOLDER = `<!-- 상세 이미지를 HTML 로 넣을 수 있어요 (https 이미지 주소) -->
<p><img src="https://..." alt="상세 이미지 1"></p>
<p><img src="https://..." alt="상세 이미지 2"></p>`;

const toolButtonClass =
  "grid h-8 min-w-8 place-items-center rounded-md px-1.5 text-xs text-neutral-700 transition-colors hover:bg-white hover:text-neutral disabled:opacity-40";

/**
 * 상세 설명 HTML 꾸미기 편집기 (상품 수정 화면).
 * - 버튼으로 제목·굵게·목록·인용·구분선·링크·이미지를 넣고, 결과를 HTML 글자로 넘긴다.
 * - 붙여넣기는 글자만 받는다 (다른 곳 HTML 의 위험한 속성이 들어오지 않게).
 * - 이미지는 공통 미디어 업로드(PRODUCT_CONTENT) → <img data-media-id="UUID">.
 * - 저장할 때 서버가 한 번 더 걸러낸다 (lib/product/productHtml.ts).
 */
export function ProductHtmlEditor({
  id,
  initialHtml,
  onChange,
  media,
  invalid,
  describedBy,
}: ProductHtmlEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const rangeRef = useRef<Range | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const blobUrls = useRef<string[]>([]);
  const [mode, setMode] = useState<EditorMode>("edit");
  const [html, setHtml] = useState(initialHtml);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("https://");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 처음 한 번만 HTML 을 넣는다 (그 뒤로는 편집기가 스스로 바꾼다)
  useEffect(() => {
    if (editorRef.current) editorRef.current.innerHTML = initialHtml;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 처음 값만 쓴다
  }, []);

  useEffect(() => {
    const urls = blobUrls.current;
    return () => {
      for (const url of urls) URL.revokeObjectURL(url);
    };
  }, []);

  const emit = () => {
    const next = editorRef.current?.innerHTML ?? "";
    setHtml(next);
    onChange(next);
  };

  /**
   * 보기 바꾸기.
   * HTML 코드 칸에서 고친 내용은 편집 · 미리보기로 넘어갈 때 브라우저에서 한 번 걸러 편집기에 다시 넣는다.
   */
  const switchMode = (next: EditorMode) => {
    if (next === mode) return;
    if (mode === "code" && editorRef.current) {
      const cleaned = cleanProductHtmlInBrowser(html);
      editorRef.current.innerHTML = cleaned;
      setHtml(cleaned);
      onChange(cleaned);
      rangeRef.current = null;
    }
    setMode(next);
  };

  const editCode = (next: string) => {
    setHtml(next);
    onChange(next);
  };

  const remember = () => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;
    const range = selection.getRangeAt(0);
    if (editorRef.current?.contains(range.commonAncestorContainer)) rangeRef.current = range;
  };

  const restore = () => {
    const editor = editorRef.current;
    if (!editor) return;
    editor.focus();
    const selection = window.getSelection();
    if (!selection) return;
    selection.removeAllRanges();
    if (rangeRef.current) {
      selection.addRange(rangeRef.current);
    } else {
      const range = document.createRange();
      range.selectNodeContents(editor);
      range.collapse(false);
      selection.addRange(range);
    }
  };

  /** execCommand 는 오래된 API 지만 모든 브라우저에서 동작하고 의존성이 없다 */
  const run = (command: string, value?: string) => {
    restore();
    document.execCommand(command, false, value);
    remember();
    emit();
  };

  const applyTool = (tool: Tool) => {
    if (tool.kind === "block") run("formatBlock", tool.tag);
    else run(tool.command);
  };

  const insertLink = () => {
    const url = linkUrl.trim();
    if (!/^(https:\/\/|mailto:)/.test(url)) {
      setError("링크는 https:// 또는 mailto: 로 시작해야 해요.");
      return;
    }
    setError(null);
    const selection = rangeRef.current?.toString();
    if (selection) run("createLink", url);
    else run("insertHTML", `<a href="${encodeURI(url)}">${escapeText(url)}</a>`);
    setLinkOpen(false);
    setLinkUrl("https://");
  };

  const insertImage = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setError(null);
    const result = await uploadMedia(file, media);
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
    if (!result.ok) {
      setError(result.message);
      return;
    }
    // 가짜 업로드는 파일 주소가 없다 → 이 화면에서만 내 컴퓨터 미리보기로 보여 준다 (저장할 때 주소는 빠지고 mediaId 만 남는다)
    let src = result.data.fileUrl;
    if (!src) {
      src = URL.createObjectURL(file);
      blobUrls.current.push(src);
    }
    run(
      "insertHTML",
      `<p><img src="${escapeText(src)}" data-media-id="${escapeText(result.data.mediaId)}" alt="${escapeText(file.name.replace(/\.[^.]+$/, ""))}"></p><p><br></p>`
    );
  };

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border bg-white",
        invalid ? "border-danger/60" : "border-line-soft"
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-soft bg-page/70 px-2 py-1.5">
        <div
          role="toolbar"
          aria-label="상세 설명 꾸미기"
          aria-controls={id}
          className="flex flex-wrap items-center gap-1"
        >
          {TOOLS.map((group, index) => (
            <div
              key={index}
              className="flex items-center gap-0.5 border-r border-line-soft pr-1 last:border-r-0"
            >
              {group.map((tool) => (
                <button
                  key={tool.label}
                  type="button"
                  title={tool.label}
                  aria-label={tool.label}
                  disabled={mode !== "edit"}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => applyTool(tool)}
                  className={cn(toolButtonClass, tool.kind === "command" && tool.className)}
                >
                  {tool.icon ? <DashboardIcon name={tool.icon} size={15} /> : tool.text}
                </button>
              ))}
            </div>
          ))}
          <button
            type="button"
            title="링크"
            aria-label="링크 넣기"
            aria-expanded={linkOpen}
            disabled={mode !== "edit"}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              remember();
              setLinkOpen((open) => !open);
            }}
            className={toolButtonClass}
          >
            <DashboardIcon name="link" size={15} />
          </button>
          <button
            type="button"
            title="이미지"
            aria-label="본문 이미지 넣기"
            disabled={mode !== "edit" || uploading}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              remember();
              fileRef.current?.click();
            }}
            className={toolButtonClass}
          >
            <DashboardIcon name="imagePlus" size={15} />
          </button>
          <button
            type="button"
            title="서식 지우기"
            aria-label="서식 지우기"
            disabled={mode !== "edit"}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => run("removeFormat")}
            className={toolButtonClass}
          >
            <DashboardIcon name="x" size={14} />
          </button>
          <input
            ref={fileRef}
            type="file"
            accept={media.rule.accept.join(",")}
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(event) => void insertImage(event.target.files?.[0])}
          />
        </div>
        <div
          role="tablist"
          aria-label="편집 보기"
          className="flex rounded-md bg-surface p-0.5 text-[11px]"
        >
          {MODES.map((item) => (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={mode === item.value}
              onClick={() => switchMode(item.value)}
              className={cn(
                "rounded px-2.5 py-1 font-medium whitespace-nowrap",
                mode === item.value ? "bg-white text-neutral shadow-sm" : "text-neutral-500"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {linkOpen ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            insertLink();
          }}
          className="flex items-center gap-2 border-b border-line-soft px-3 py-2"
        >
          <label htmlFor={`${id}-link`} className="shrink-0 text-[11px] text-neutral-500">
            링크 주소
          </label>
          <input
            id={`${id}-link`}
            value={linkUrl}
            onChange={(event) => setLinkUrl(event.target.value)}
            className="h-8 min-w-0 flex-1 rounded-md border border-line-soft px-2 text-xs"
          />
          <button
            type="submit"
            className="h-8 rounded-md bg-primary px-3 text-[11px] font-semibold text-white"
          >
            넣기
          </button>
        </form>
      ) : null}

      <div
        ref={editorRef}
        id={id}
        role="textbox"
        aria-multiline="true"
        aria-label="상세 설명 본문"
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        contentEditable
        suppressContentEditableWarning
        hidden={mode !== "edit"}
        onInput={emit}
        onKeyUp={remember}
        onMouseUp={remember}
        onBlur={remember}
        onPaste={(event) => {
          event.preventDefault();
          const text = event.clipboardData.getData("text/plain");
          document.execCommand("insertText", false, text);
          emit();
        }}
        className={cn(
          productHtmlClass,
          "min-h-72 px-5 py-4 outline-none focus:bg-page/30",
          "[&_img:not([src])]:min-h-24 [&_img:not([src])]:border [&_img:not([src])]:border-dashed [&_img:not([src])]:border-line [&_img:not([src])]:bg-surface"
        )}
      />
      {mode === "code" ? (
        <textarea
          id={`${id}-code`}
          aria-label="상세 설명 HTML 코드"
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          value={html}
          onChange={(event) => editCode(event.target.value)}
          spellCheck={false}
          placeholder={CODE_PLACEHOLDER}
          className="block min-h-72 w-full resize-y bg-neutral px-4 py-3 font-mono text-xs leading-relaxed text-white outline-none placeholder:text-white/40"
        />
      ) : null}
      {mode === "preview" ? (
        <div
          className={cn(productHtmlClass, "min-h-72 bg-surface/40 px-5 py-4")}
          // HTML 코드 칸은 판매자가 직접 치므로 브라우저에서 먼저 걸러서 보여 준다. 저장·공개는 서버에서 다시 걸러낸다
          dangerouslySetInnerHTML={{ __html: cleanProductHtmlInBrowser(html) }}
        />
      ) : null}

      <div className="flex items-center justify-between gap-2 border-t border-line-soft px-3 py-2 text-[11px] text-neutral-400">
        <span role={error ? "alert" : undefined} className={cn(error && "text-danger")}>
          {uploading
            ? "이미지 올리는 중…"
            : (error ?? "HTML 로 저장돼요 · 스크립트·스타일 코드는 자동으로 빠져요")}
        </span>
        <span>{html.length.toLocaleString("ko-KR")} / 50,000자</span>
      </div>
    </div>
  );
}

function escapeText(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
