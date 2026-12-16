"use client";

import { useMemo } from "react";
import {
  CheckCheck,
  Inbox,
  Mail,
  MailOpen,
  Search,
  Trash2,
} from "lucide-react";
import { AdminEmpty } from "./ui";
import { formatRelative, initials, truncate } from "./utils";

export default function AdminMessages({
  messages,
  query,
  onQuery,
  filter,
  onFilter,
  onOpen,
  onDelete,
  onToggleRead,
  onMarkAll,
}) {
  const unread = messages.filter((message) => !message.is_read).length;
  const read = messages.length - unread;

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return messages.filter((message) => {
      if (filter === "unread" && message.is_read) return false;
      if (filter === "read" && !message.is_read) return false;
      if (!term) return true;
      return [message.name, message.email, message.subject, message.message]
        .join(" ")
        .toLowerCase()
        .includes(term);
    });
  }, [messages, query, filter]);

  return (
    <section className="admin-panel admin-panel-flat">
      <header className="admin-toolbar admin-toolbar-wrap">
        <div className="admin-search">
          <Search size={16} />
          <input
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder="Search messages, names or emails..."
            aria-label="Search messages"
          />
        </div>
        <div className="admin-toolbar-actions">
          <div className="admin-filter-chips">
            <button
              type="button"
              className={filter === "all" ? "is-active" : ""}
              onClick={() => onFilter("all")}
            >
              All <span>{messages.length}</span>
            </button>
            <button
              type="button"
              className={filter === "unread" ? "is-active" : ""}
              onClick={() => onFilter("unread")}
            >
              Unread <span>{unread}</span>
            </button>
            <button
              type="button"
              className={filter === "read" ? "is-active" : ""}
              onClick={() => onFilter("read")}
            >
              Read <span>{read}</span>
            </button>
          </div>
          <button
            type="button"
            className="admin-btn admin-btn-ghost"
            onClick={onMarkAll}
            disabled={!unread}
          >
            <CheckCheck size={15} />
            Mark all read
          </button>
        </div>
      </header>

      {filtered.length ? (
        <div className="admin-message-list">
          {filtered.map((message) => (
            <article
              className={`admin-message-row ${message.is_read ? "" : "is-unread"}`}
              key={message.id}
            >
              <button
                type="button"
                className="admin-message-main"
                onClick={() => onOpen(message)}
              >
                <span className="admin-avatar">{initials(message.name)}</span>
                <span className="admin-message-copy">
                  <span className="admin-message-top">
                    <strong>{message.name}</strong>
                    <span className="admin-message-email">{message.email}</span>
                    {!message.is_read && <span className="admin-unread-pill">New</span>}
                  </span>
                  <span className="admin-message-subject-line">{message.subject}</span>
                  <span className="admin-message-snippet">
                    {truncate(message.message, 150)}
                  </span>
                </span>
                <span className="admin-message-time">
                  {formatRelative(message.created_at)}
                </span>
              </button>
              <div className="admin-message-actions">
                <button
                  type="button"
                  className="admin-icon-btn"
                  onClick={() => onToggleRead(message)}
                  title={message.is_read ? "Mark as unread" : "Mark as read"}
                >
                  {message.is_read ? <Mail size={15} /> : <MailOpen size={15} />}
                </button>
                <button
                  type="button"
                  className="admin-icon-btn is-danger"
                  onClick={() => onDelete(message)}
                  title="Delete message"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <AdminEmpty
          icon={<Inbox size={22} />}
          title={
            messages.length
              ? "No messages match your filters"
              : "Your inbox is empty"
          }
          text={
            messages.length
              ? "Try a different search, or switch the filter."
              : "Messages sent through the portfolio contact form will land here."
          }
        />
      )}
    </section>
  );
}
