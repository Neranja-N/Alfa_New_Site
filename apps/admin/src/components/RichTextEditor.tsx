import { useEffect, useRef, useState } from "react";
import {
  Bold,
  Italic,
  Underline,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link2,
  ImagePlus,
  Minus,
  Code2,
  Eye,
  RemoveFormatting,
  Pilcrow,
} from "lucide-react";
import { mediaUrl } from "../lib/api";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  onUploadInlineImage?: (file: File) => Promise<string>;
  placeholder?: string;
  minHeightClass?: string;
  /** Incrementing signal to insert an already-uploaded image URL at cursor */
  insertImageRequest?: { url: string; caption?: string; seq: number } | null;
}

function normalizeEmptyHtml(html: string): string {
  const trimmed = (html || "").trim();
  if (
    trimmed === "" ||
    trimmed === "<p></p>" ||
    trimmed === "<p><br></p>" ||
    trimmed === "<br>" ||
    trimmed === "<div><br></div>"
  ) {
    return "";
  }
  return html;
}

export function RichTextEditor({
  value,
  onChange,
  onUploadInlineImage,
  placeholder = "Start writing your article here...",
  minHeightClass = "min-h-[260px]",
  insertImageRequest,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const lastInsertedSeq = useRef<number>(0);
  const [sourceMode, setSourceMode] = useState(false);
  const [uploadingInline, setUploadingInline] = useState(false);

  // Sync external value changes (e.g. opening a different article) without resetting cursor during typing
  useEffect(() => {
    if (sourceMode) return;
    const el = editorRef.current;
    if (!el) return;
    const cleanVal = normalizeEmptyHtml(value);
    if (el.innerHTML !== cleanVal) {
      el.innerHTML = cleanVal;
    }
  }, [value, sourceMode]);

  // Handle imperative insert image request from Sub/Reference Images panel
  useEffect(() => {
    if (!insertImageRequest || insertImageRequest.seq === lastInsertedSeq.current) return;
    lastInsertedSeq.current = insertImageRequest.seq;
    insertImageHtml(insertImageRequest.url, insertImageRequest.caption);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [insertImageRequest]);

  const emitChange = () => {
    const el = editorRef.current;
    if (!el) return;
    onChange(normalizeEmptyHtml(el.innerHTML));
  };

  const exec = (cmd: string, arg?: string) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, arg);
    emitChange();
  };

  const insertImageHtml = (url: string, caption?: string) => {
    const resolvedSrc = mediaUrl(url);
    const safeCap = (caption || "").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const snippet = safeCap
      ? `<figure><img src="${resolvedSrc}" alt="${safeCap}" /><figcaption>${safeCap}</figcaption></figure><p><br></p>`
      : `<figure><img src="${resolvedSrc}" alt="Article visual" /></figure><p><br></p>`;

    if (sourceMode) {
      onChange(`${normalizeEmptyHtml(value)}\n${snippet}`);
      return;
    }

    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const ok = document.execCommand("insertHTML", false, snippet);
    if (!ok) {
      el.innerHTML = `${el.innerHTML}${snippet}`;
    }
    emitChange();
  };

  const handleLink = () => {
    const url = window.prompt("Enter link URL (https://... or /shop):", "https://");
    if (!url || url === "https://") return;
    exec("createLink", url);
  };

  const handleInlineFile = async (file: File) => {
    if (!onUploadInlineImage) return;
    setUploadingInline(true);
    try {
      const uploadedUrl = await onUploadInlineImage(file);
      const caption = window.prompt("Optional image caption (leave blank for none):", "") || undefined;
      insertImageHtml(uploadedUrl, caption);
    } finally {
      setUploadingInline(false);
    }
  };

  const plainText = (value || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const wordCount = plainText ? plainText.split(" ").length : 0;
  const readMins = Math.max(1, Math.ceil(wordCount / 200));

  const ToolBtn = ({
    onClick,
    title,
    children,
    active = false,
  }: {
    onClick: () => void;
    title: string;
    children: React.ReactNode;
    active?: boolean;
  }) => (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      title={title}
      className={`h-8 min-w-8 px-2 rounded-lg inline-flex items-center justify-center text-xs transition cursor-pointer ${
        active
          ? "bg-amber-400/20 text-amber-300 border border-amber-400/40"
          : "text-slate-300 hover:bg-white/10 hover:text-white border border-transparent"
      }`}
    >
      {children}
    </button>
  );

  return (
    <div className="rounded-2xl border border-white/12 bg-white/[0.03] overflow-hidden focus-within:border-amber-400/50 transition">
      {/* Formatting Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-white/10 bg-[#081024]/90 px-2.5 py-2">
        <div className="flex flex-wrap items-center gap-0.5">
          {!sourceMode && (
            <>
              <ToolBtn onClick={() => exec("formatBlock", "P")} title="Paragraph">
                <Pilcrow className="h-3.5 w-3.5" />
              </ToolBtn>
              <ToolBtn onClick={() => exec("formatBlock", "H2")} title="Heading 2">
                <Heading2 className="h-3.5 w-3.5" />
              </ToolBtn>
              <ToolBtn onClick={() => exec("formatBlock", "H3")} title="Heading 3">
                <Heading3 className="h-3.5 w-3.5" />
              </ToolBtn>
              <span className="mx-1 h-4 w-px bg-white/10" />
              <ToolBtn onClick={() => exec("bold")} title="Bold">
                <Bold className="h-3.5 w-3.5" />
              </ToolBtn>
              <ToolBtn onClick={() => exec("italic")} title="Italic">
                <Italic className="h-3.5 w-3.5" />
              </ToolBtn>
              <ToolBtn onClick={() => exec("underline")} title="Underline">
                <Underline className="h-3.5 w-3.5" />
              </ToolBtn>
              <span className="mx-1 h-4 w-px bg-white/10" />
              <ToolBtn onClick={() => exec("insertUnorderedList")} title="Bullet List">
                <List className="h-3.5 w-3.5" />
              </ToolBtn>
              <ToolBtn onClick={() => exec("insertOrderedList")} title="Numbered List">
                <ListOrdered className="h-3.5 w-3.5" />
              </ToolBtn>
              <ToolBtn onClick={() => exec("formatBlock", "BLOCKQUOTE")} title="Blockquote">
                <Quote className="h-3.5 w-3.5" />
              </ToolBtn>
              <ToolBtn onClick={() => exec("insertHorizontalRule")} title="Horizontal Divider">
                <Minus className="h-3.5 w-3.5" />
              </ToolBtn>
              <span className="mx-1 h-4 w-px bg-white/10" />
              <ToolBtn onClick={handleLink} title="Insert Link">
                <Link2 className="h-3.5 w-3.5" />
              </ToolBtn>
              {onUploadInlineImage && (
                <label
                  title="Upload & Insert Inline Image"
                  className="h-8 px-2.5 rounded-lg inline-flex items-center gap-1.5 text-[11px] font-medium text-cyan-300 hover:bg-cyan-400/15 border border-cyan-400/25 cursor-pointer transition"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>{uploadingInline ? "Uploading..." : "Insert Image"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleInlineFile(f);
                      e.target.value = "";
                    }}
                  />
                </label>
              )}
              <ToolBtn onClick={() => exec("removeFormat")} title="Clear Formatting">
                <RemoveFormatting className="h-3.5 w-3.5" />
              </ToolBtn>
            </>
          )}
          {sourceMode && (
            <span className="px-2 text-[11px] font-mono text-amber-300">HTML Source Mode</span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setSourceMode((v) => !v)}
          className="h-7 px-2.5 rounded-lg border border-white/12 bg-white/5 text-[11px] text-slate-300 hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
        >
          {sourceMode ? (
            <>
              <Eye className="h-3 w-3 text-emerald-400" /> Visual Editor
            </>
          ) : (
            <>
              <Code2 className="h-3 w-3 text-amber-400" /> HTML
            </>
          )}
        </button>
      </div>

      {/* Editable Surface */}
      {sourceMode ? (
        <textarea
          value={normalizeEmptyHtml(value)}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full ${minHeightClass} bg-slate-950/70 p-4 text-xs font-mono text-emerald-200 focus:outline-none resize-y`}
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={emitChange}
          onBlur={emitChange}
          data-placeholder={placeholder}
          className={`rich-editor-content ${minHeightClass} max-h-[420px] overflow-y-auto p-4 focus:outline-none`}
        />
      )}

      {/* Footer Status */}
      <div className="flex items-center justify-between border-t border-white/10 bg-[#060c1c] px-3.5 py-1.5 text-[10px] font-mono text-slate-400">
        <span>Visual WYSIWYG • Clean formatted output</span>
        <span>
          {wordCount} words • ~{readMins} min read
        </span>
      </div>
    </div>
  );
}
