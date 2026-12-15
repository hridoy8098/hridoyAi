"use client";

import { useRef } from "react";
import {
  Mic,
  Paperclip,
  ArrowUp,
  AudioLines,
  X,
  Trash2,
  Copy,
  Download,
  RotateCcw,
  Sparkles,
  FileText,
} from "lucide-react";
import { QUICK_ACTIONS } from "@/lib/data";

export default function Composer({
  containerRef,
  input,
  onInputChange,
  onSend,
  listening,
  onStartListening,
  attachment,
  onAttachClick,
  onFileChange,
  onRemoveAttachment,
  onQuickAction,
  moreOpen,
  setMoreOpen,
  onMoreAction,
  inputRef,
}) {
  const fileRef = useRef(null);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSend();
  };

  const hasText = input.trim().length > 0;
  const RightIcon = listening ? AudioLines : hasText ? ArrowUp : Mic;

  return (
    <div className="composer-zone" ref={containerRef}>
      <form
        className={`composer ${listening ? "is-listening" : ""} ${hasText ? "has-text" : ""}`}
        onSubmit={handleSubmit}
      >
        <button
          type="button"
          className={`composer-mic ${listening ? "is-listening" : ""}`}
          aria-label={listening ? "Stop listening" : "Start voice input"}
          title={listening ? "Stop listening" : "Voice input"}
          onClick={onStartListening}
        >
          <Mic size={21} strokeWidth={2.1} />
          {listening && <span className="mic-ripple" />}
        </button>

        <div className="composer-field">
          {attachment && (
            <span className="attachment-chip">
              <FileText size={13} />
              <span className="attachment-name">{attachment.name}</span>
              <button type="button" aria-label="Remove attachment" onClick={onRemoveAttachment}>
                <X size={12} />
              </button>
            </span>
          )}
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(event) => onInputChange(event.target.value)}
            placeholder={
              listening
                ? "Listening... speak now"
                : attachment
                  ? "Add a message about this file..."
                  : "Type your question or ask for help..."
            }
            aria-label="Message Hridoy AI"
            autoComplete="off"
            spellCheck="false"
          />
        </div>

        <button
          type="button"
          className="composer-attach"
          aria-label="Attach a file"
          title="Attach a file"
          onClick={() => {
            fileRef.current?.click();
            onAttachClick?.();
          }}
        >
          <Paperclip size={21} strokeWidth={2} />
        </button>

        <input
          ref={fileRef}
          type="file"
          className="visually-hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) onFileChange(file);
            event.target.value = "";
          }}
        />

        <button
          type="button"
          className={`composer-action ${hasText ? "send-mode" : ""} ${listening ? "listen-mode" : ""}`}
          aria-label={listening ? "Stop listening" : hasText ? "Send message" : "Voice input"}
          title={listening ? "Stop listening" : hasText ? "Send message" : "Voice input"}
          onClick={hasText ? onSend : onStartListening}
        >
          <RightIcon size={20} strokeWidth={2.3} />
        </button>

        {listening && <span className="composer-listen-bar" aria-hidden="true" />}
      </form>

      <div className="quick-actions">
        {QUICK_ACTIONS.map((action) => (
          <button
            key={action.id}
            type="button"
            className={`quick-action ${action.id === "more" && moreOpen ? "is-open" : ""}`}
            onClick={() => onQuickAction(action.id)}
            aria-expanded={action.id === "more" ? moreOpen : undefined}
          >
            {action.label}
          </button>
        ))}
      </div>

      {moreOpen && (
        <div className="more-menu" role="menu">
          <div className="more-menu-title">
            <Sparkles size={14} />
            Quick options
          </div>
          <button type="button" role="menuitem" onClick={() => onMoreAction("copy")}>
            <Copy size={15} />
            Copy last response
          </button>
          <button type="button" role="menuitem" onClick={() => onMoreAction("resume")}>
            <Download size={15} />
            Download resume
          </button>
          <button type="button" role="menuitem" onClick={() => onMoreAction("reset-chat")}>
            <RotateCcw size={15} />
            Reset conversation
          </button>
          <button type="button" role="menuitem" onClick={() => onMoreAction("reset-goals")}>
            <RotateCcw size={15} />
            Reset today’s goals
          </button>
          <button
            type="button"
            role="menuitem"
            className="danger"
            onClick={() => onMoreAction("clear")}
          >
            <Trash2 size={15} />
            Clear chat
          </button>
        </div>
      )}
    </div>
  );
}
