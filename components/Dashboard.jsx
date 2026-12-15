"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Sidebar from "@/components/Sidebar";
import HeroCard from "@/components/HeroCard";
import ChatPanel from "@/components/ChatPanel";
import Composer from "@/components/Composer";
import RightRail from "@/components/RightRail";
import TopBar from "@/components/TopBar";
import BrandLogo from "@/components/BrandLogo";
import {
  Toast,
  SearchPalette,
  NotificationsPanel,
  ContactModal,
  SectionSheet,
} from "@/components/Overlays";
import {
  DEFAULT_GOALS,
  INITIAL_MESSAGES,
  buildReply,
  getFormattedTime,
  RESUME_TEXT,
  PROFILE,
  TECH_SKILLS,
  NOTIFICATIONS,
} from "@/lib/data";
import { Bell, Menu, Search } from "lucide-react";

const AUDIO_DURATION = 28;
const STAGE_WIDTH = 1536;
const STAGE_HEIGHT = 1024;

function messageToPlainText(message) {
  if (!message) return "";
  let text = message.text || "";
  if (message.widget === "portfolio") {
    text += `\n\n${PROFILE.name} — ${PROFILE.title}\nI build modern web applications, AI solutions and digital products.\nSkills: ${TECH_SKILLS.map((s) => s.name).join(", ")}`;
  }
  if (message.widget === "resume") {
    text += `\n\n${RESUME_TEXT}`;
  }
  if (message.widget === "contact") {
    text += `\n\nEmail: ${PROFILE.email}\nLocation: ${PROFILE.location}`;
  }
  return text;
}

async function copyTextToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand("copy");
      textarea.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

export default function Dashboard() {
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const [attachment, setAttachment] = useState(null);
  const [listening, setListening] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [playingId, setPlayingId] = useState(null);
  const [audioElapsed, setAudioElapsed] = useState(0);

  const [goals, setGoals] = useState(DEFAULT_GOALS);
  const [goalTouched, setGoalTouched] = useState(false);

  const [sheetSection, setSheetSection] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadIds, setUnreadIds] = useState([1, 2]);
  const [contactOpen, setContactOpen] = useState(false);
  const [glowOn, setGlowOn] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [scale, setScale] = useState(1);
  const [toast, setToast] = useState(null);

  const timersRef = useRef([]);
  const toastTimerRef = useRef(null);
  const listenTimerRef = useRef(null);
  const regenAltRef = useRef(false);
  const idRef = useRef(0);
  const inputRef = useRef(null);
  const notifAreaRef = useRef(null);
  const notifPanelRef = useRef(null);
  const composerRef = useRef(null);

  const showToast = useCallback((message, tone = "success") => {
    setToast({ message, tone, id: Date.now() });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2800);
  }, []);

  const addTimer = useCallback((fn, ms) => {
    const id = setTimeout(() => {
      timersRef.current = timersRef.current.filter((timer) => timer !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  /* ---------- Responsive stage scaling (desktop) ---------- */
  useEffect(() => {
    const updateScale = () => {
      if (window.innerWidth <= 900) {
        setScale(1);
        return;
      }
      const next = Math.min(window.innerWidth / STAGE_WIDTH, window.innerHeight / STAGE_HEIGHT);
      setScale(Math.max(0.35, next));
    };
    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, []);

  /* ---------- Cleanup timers on unmount ---------- */
  useEffect(
    () => () => {
      timersRef.current.forEach((timer) => clearTimeout(timer));
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (listenTimerRef.current) clearTimeout(listenTimerRef.current);
    },
    []
  );

  /* ---------- Audio waveform simulation ---------- */
  useEffect(() => {
    if (!playingId) return undefined;
    const interval = setInterval(() => {
      setAudioElapsed((prev) => prev + 0.25);
    }, 250);
    return () => clearInterval(interval);
  }, [playingId]);

  useEffect(() => {
    if (playingId && audioElapsed >= AUDIO_DURATION) {
      setPlayingId(null);
      setAudioElapsed(0);
    }
  }, [audioElapsed, playingId]);

  const stopAudio = useCallback(() => {
    setPlayingId(null);
    setAudioElapsed(0);
  }, []);

  const handleToggleAudio = useCallback(
    (messageId) => {
      if (playingId === messageId) {
        stopAudio();
      } else {
        setAudioElapsed(0);
        setPlayingId(messageId);
      }
    },
    [playingId, stopAudio]
  );

  /* ---------- Global shortcuts ---------- */
  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setNotifOpen(false);
        setMoreOpen(false);
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  /* ---------- Click-away for notifications & more menu ---------- */
  useEffect(() => {
    const onMouseDown = (event) => {
      const target = event.target;
      if (
        notifOpen &&
        notifAreaRef.current &&
        !notifAreaRef.current.contains(target) &&
        !(notifPanelRef.current && notifPanelRef.current.contains(target))
      ) {
        setNotifOpen(false);
      }
      if (moreOpen && composerRef.current && !composerRef.current.contains(target)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, [notifOpen, moreOpen]);

  const scrollToChatOnMobile = useCallback(() => {
    if (typeof window !== "undefined" && window.innerWidth <= 900) {
      setTimeout(() => {
        document.querySelector(".chat-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    }
  }, []);

  /* ---------- Chat ---------- */
  const pushAIReply = useCallback((reply) => {
    idRef.current += 1;
    const aiMessage = {
      id: `msg-${Date.now()}-${idRef.current}`,
      role: "ai",
      text: reply.text,
      widget: reply.widget || null,
      topic: reply.topic || null,
      audio: Boolean(reply.audio),
      time: getFormattedTime(),
      feedback: null,
      suggestions: reply.widget
        ? []
        : ["Show me my portfolio", "Show me my skills", "What services do you offer?"],
    };
    setMessages((prev) => [...prev, aiMessage]);
    setTyping(false);
  }, []);

  const sendMessage = useCallback(
    (rawText) => {
      const typed = (typeof rawText === "string" ? rawText : input).trim();
      const currentAttachment = attachment;

      if (typing) {
        showToast("Hridoy AI is still replying — one moment...", "info");
        return;
      }
      if (!typed && !currentAttachment) return;

      let userText = typed;
      if (currentAttachment) {
        userText = `${typed ? `${typed} ` : ""}[Attached: ${currentAttachment.name}]`;
      }

      idRef.current += 1;
      const userMessage = {
        id: `msg-${Date.now()}-${idRef.current}`,
        role: "user",
        text: userText,
        time: getFormattedTime(),
      };

      setMessages((prev) => [...prev, userMessage]);
      setInput("");
      setAttachment(null);
      setMoreOpen(false);
      setNotifOpen(false);
      stopAudio();
      setTyping(true);

      const reply =
        currentAttachment && !typed
          ? {
              text: `Thanks! I've received “${currentAttachment.name}”. Files stay local in this interactive demo — meanwhile, ask me anything about Hridoy's portfolio, skills or experience!`,
              widget: null,
              audio: false,
            }
          : buildReply(typed);

      addTimer(() => pushAIReply(reply), 950);
      scrollToChatOnMobile();
    },
    [input, attachment, typing, showToast, stopAudio, addTimer, pushAIReply, scrollToChatOnMobile]
  );

  const regenerate = useCallback(
    (messageId) => {
      if (typing) {
        showToast("Hridoy AI is still typing...", "info");
        return;
      }
      const lastAiIndex = [...messages].reverse().findIndex((message) => message.role === "ai");
      const targetIndex = messages.findIndex((message) => message.id === messageId);
      const actualLastIndex = lastAiIndex === -1 ? -1 : messages.length - 1 - lastAiIndex;

      if (targetIndex === -1 || targetIndex !== actualLastIndex) {
        showToast("Regenerate is available for the latest reply", "info");
        return;
      }

      const previousUser = [...messages.slice(0, targetIndex)]
        .reverse()
        .find((message) => message.role === "user");
      const source = (previousUser?.text || "Show me my portfolio and latest projects")
        .replace(/\s*\[Attached:.*?\]\s*/g, "")
        .trim();

      stopAudio();
      setMoreOpen(false);
      setTyping(true);
      setMessages((prev) => prev.filter((message) => message.id !== messageId));

      let reply = buildReply(source || "Show me my portfolio and latest projects");
      if (reply.widget === "portfolio") {
        regenAltRef.current = !regenAltRef.current;
        reply = {
          ...reply,
          text: regenAltRef.current
            ? "Here's a fresh look at Hridoy's portfolio and latest work:"
            : "Here is your portfolio overview:",
        };
      }
      addTimer(() => pushAIReply(reply), 950);
    },
    [typing, messages, showToast, stopAudio, addTimer, pushAIReply]
  );

  const handleCopy = useCallback(
    async (message) => {
      const ok = await copyTextToClipboard(messageToPlainText(message));
      showToast(ok ? "Response copied to clipboard" : "Couldn't access the clipboard", ok ? "success" : "info");
    },
    [showToast]
  );

  const handleFeedback = useCallback(
    (messageId, kind) => {
      let removed = false;
      setMessages((prev) =>
        prev.map((message) => {
          if (message.id !== messageId) return message;
          removed = message.feedback === kind;
          return { ...message, feedback: removed ? null : kind };
        })
      );
      if (!removed) {
        showToast(
          kind === "up" ? "Thanks for the feedback! 🙌" : "Feedback recorded — I'll keep improving.",
          kind === "up" ? "success" : "info"
        );
      }
    },
    [showToast]
  );

  const handleMoreMessage = useCallback(() => {
    setMoreOpen(true);
    showToast("Quick options opened below", "info");
  }, [showToast]);

  /* ---------- Conversation resets ---------- */
  const resetConversation = useCallback(
    (silent = false) => {
      timersRef.current.forEach((timer) => clearTimeout(timer));
      timersRef.current = [];
      stopAudio();
      setTyping(false);
      setMessages(INITIAL_MESSAGES);
      setInput("");
      setAttachment(null);
      setMoreOpen(false);
      setListening(false);
      if (listenTimerRef.current) clearTimeout(listenTimerRef.current);
      regenAltRef.current = false;
      if (!silent) showToast("Conversation reset");
    },
    [stopAudio, showToast]
  );

  const clearChat = useCallback(() => {
    timersRef.current.forEach((timer) => clearTimeout(timer));
    timersRef.current = [];
    stopAudio();
    setTyping(false);
    setMessages([]);
    setMoreOpen(false);
    setInput("");
    showToast("Chat cleared — ask me anything to start again");
  }, [stopAudio, showToast]);

  /* ---------- Resume ---------- */
  const downloadResume = useCallback(() => {
    setMoreOpen(false);
    try {
      const blob = new Blob([RESUME_TEXT], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "Hridoy-Hussain-Resume.txt";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast("Resume download started");
    } catch {
      showToast("Unable to download the resume right now", "info");
    }
  }, [showToast]);

  /* ---------- Goals ---------- */
  const doneGoals = goals.filter((goal) => goal.done).length;
  const completionLabel = goalTouched ? `${doneGoals}/5 Completed` : "3/5 Completed";

  const toggleGoal = (goalId) => {
    const current = goals.find((goal) => goal.id === goalId);
    if (!current) return;
    const nextDone = doneGoals + (current.done ? -1 : 1);
    setGoals((prev) =>
      prev.map((goal) => (goal.id === goalId ? { ...goal, done: !goal.done } : goal))
    );
    setGoalTouched(true);
    if (nextDone === 5) showToast("All 5 goals completed — amazing work! 🎉");
  };

  const resetGoals = useCallback(
    (silent = false) => {
      setGoals(DEFAULT_GOALS);
      setGoalTouched(false);
      if (!silent) showToast("Today's goals reset");
    },
    [showToast]
  );

  /* ---------- Voice input simulation ---------- */
  const toggleListening = useCallback(() => {
    if (listening) {
      setListening(false);
      if (listenTimerRef.current) clearTimeout(listenTimerRef.current);
      return;
    }
    setListening(true);
    setMoreOpen(false);
    if (listenTimerRef.current) clearTimeout(listenTimerRef.current);
    listenTimerRef.current = setTimeout(() => {
      setListening(false);
      setInput((prev) =>
        prev.trim() ? prev : "Show me my portfolio and latest projects"
      );
      inputRef.current?.focus();
      showToast("Voice captured — press send when ready");
    }, 2200);
  }, [listening, showToast]);

  /* ---------- Attachments ---------- */
  const handleFileChange = (file) => {
    if (file.size > 10 * 1024 * 1024) {
      showToast("Please choose a file smaller than 10 MB", "info");
      return;
    }
    setAttachment({ name: file.name, size: file.size });
    showToast(`${file.name} attached`);
  };

  /* ---------- Composer quick actions & more menu ---------- */
  const handleQuickAction = (actionId) => {
    if (actionId === "projects") {
      setMoreOpen(false);
      sendMessage("Show me my portfolio and latest projects");
    } else if (actionId === "skills") {
      setMoreOpen(false);
      sendMessage("Show me my skills");
    } else if (actionId === "resume") {
      downloadResume();
    } else if (actionId === "contact") {
      setMoreOpen(false);
      setContactOpen(true);
    } else if (actionId === "more") {
      setMoreOpen((prev) => !prev);
      setNotifOpen(false);
    }
  };

  const handleMoreAction = async (action) => {
    if (action === "copy") {
      const lastAi = [...messages].reverse().find((message) => message.role === "ai");
      if (!lastAi) {
        showToast("Nothing to copy yet", "info");
        return;
      }
      const ok = await copyTextToClipboard(messageToPlainText(lastAi));
      showToast(ok ? "Last response copied" : "Couldn't access the clipboard", ok ? "success" : "info");
      setMoreOpen(false);
    } else if (action === "resume") {
      downloadResume();
    } else if (action === "reset-chat") {
      resetConversation();
    } else if (action === "reset-goals") {
      resetGoals();
      setMoreOpen(false);
    } else if (action === "clear") {
      clearChat();
    }
  };

  /* ---------- Navigation & overlays ---------- */
  const handleNavigate = (sectionId) => {
    setMobileNavOpen(false);
    setNotifOpen(false);
    setMoreOpen(false);
    setSheetSection(sectionId === "dashboard" ? null : sectionId);
  };

  const openSearchResult = (action) => {
    setSearchOpen(false);
    if (action.kind === "section") {
      if (action.value === "dashboard") setSheetSection(null);
      else setSheetSection(action.value);
    } else if (action.kind === "ask") {
      setSheetSection(null);
      sendMessage(action.value);
    }
  };

  const askFromSheet = (text) => {
    setSheetSection(null);
    sendMessage(text);
  };

  const openNotifications = () => {
    setNotifOpen((prev) => !prev);
    setMoreOpen(false);
    setSearchOpen(false);
  };

  const markAllRead = () => {
    setUnreadIds([]);
    showToast("All notifications marked as read");
  };

  const handleNotifClick = (item) => {
    setUnreadIds((prev) => prev.filter((id) => id !== item.id));
    setNotifOpen(false);
    if (item.id === 2) {
      sendMessage("How is my learning progress?");
    } else if (item.id === 3) {
      setSheetSection("projects");
    } else {
      inputRef.current?.focus();
    }
  };

  const toggleGlow = () => {
    setGlowOn((prev) => {
      showToast(prev ? "Ambient glow turned off" : "Ambient glow turned on", "info");
      return !prev;
    });
  };

  const handleContactSent = () => {
    showToast("Message sent — Hridoy will get back to you soon!");
  };

  const resetDashboard = () => {
    resetConversation(true);
    resetGoals(true);
    setGlowOn(true);
    setSheetSection(null);
    setContactOpen(false);
    setUnreadIds([1, 2]);
    showToast("Dashboard restored to defaults");
  };

  return (
    <div className="app-root">
      <div className="app-desktop" style={{ "--stage-scale": scale }}>
        <div className={`stage ${glowOn ? "" : "no-glow"}`}>
          {/* ambient background */}
          <div className="stage-bg" aria-hidden="true">
            <span className="bg-orb bg-orb-left" />
            <span className="bg-orb bg-orb-center" />
            <span className="bg-orb bg-orb-floor" />
            <span className="bg-orb bg-orb-right" />
            <span className="bg-grid" />
          </div>

          <div className="mobile-header">
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label="Open navigation"
              onClick={() => setMobileNavOpen(true)}
            >
              <Menu size={21} />
            </button>
            <div className="mobile-brand">
              <BrandLogo size={28} />
              <span>Hridoy AI</span>
            </div>
            <div className="mobile-header-actions">
              <button type="button" aria-label="Search" onClick={() => setSearchOpen(true)}>
                <Search size={19} />
              </button>
              <button type="button" aria-label="Notifications" onClick={openNotifications}>
                <Bell size={19} />
                {unreadIds.length > 0 && <span className="notif-badge">{unreadIds.length}</span>}
              </button>
            </div>
          </div>

          {mobileNavOpen && (
            <button
              type="button"
              className="sidebar-scrim"
              aria-label="Close navigation"
              onClick={() => setMobileNavOpen(false)}
            />
          )}

          <Sidebar
            activeSection={sheetSection || "dashboard"}
            onNavigate={handleNavigate}
            mobileOpen={mobileNavOpen}
            onCloseMobile={() => setMobileNavOpen(false)}
            onProfileClick={() => {
              setMobileNavOpen(false);
              setContactOpen(true);
            }}
          />

          <TopBar
            containerRef={notifAreaRef}
            onOpenSearch={() => {
              setSearchOpen(true);
              setNotifOpen(false);
              setMoreOpen(false);
            }}
            onToggleNotifications={openNotifications}
            notificationsOpen={notifOpen}
            unreadCount={unreadIds.length}
            glowOn={glowOn}
            onToggleGlow={toggleGlow}
          />

          {/* full-body portrait column with speech bubble */}
          <img
            className="hero-photo"
            src="/assets/hero.jpg"
            alt="Hridoy Hussain standing in a black hoodie and white sneakers"
            width="406"
            height="1024"
            draggable="false"
          />

          <HeroCard onTopicClick={(prompt) => sendMessage(prompt)} />

          <ChatPanel
            messages={messages}
            typing={typing}
            playingId={playingId}
            audioElapsed={audioElapsed}
            audioDuration={AUDIO_DURATION}
            onToggleAudio={handleToggleAudio}
            onCopy={handleCopy}
            onRegenerate={regenerate}
            onFeedback={handleFeedback}
            onMore={handleMoreMessage}
            onViewPortfolio={() => setSheetSection("portfolio")}
            onDownloadResume={downloadResume}
            onContact={() => setContactOpen(true)}
            onSuggestion={(suggestion) => sendMessage(suggestion)}
          />

          <RightRail goals={goals} completionLabel={completionLabel} onToggleGoal={toggleGoal} />

          <Composer
            containerRef={composerRef}
            input={input}
            onInputChange={setInput}
            onSend={() => sendMessage()}
            listening={listening}
            onStartListening={toggleListening}
            attachment={attachment}
            onAttachClick={() => setMoreOpen(false)}
            onFileChange={handleFileChange}
            onRemoveAttachment={() => setAttachment(null)}
            onQuickAction={handleQuickAction}
            moreOpen={moreOpen}
            setMoreOpen={setMoreOpen}
            onMoreAction={handleMoreAction}
            inputRef={inputRef}
          />

          <div className="footer-tagline" aria-hidden="true">
            <span className="tagline-line left" />
            <div className="tagline-text">
              <span>Code</span>
              <i>•</i>
              <span>Create</span>
              <i>•</i>
              <span>Innovate</span>
              <i>•</i>
              <span>Inspire</span>
            </div>
            <span className="tagline-line right" />
          </div>

          {notifOpen && (
            <div ref={notifPanelRef}>
              <NotificationsPanel
                unreadIds={unreadIds}
                onMarkAllRead={markAllRead}
                onClose={() => setNotifOpen(false)}
                onItemClick={handleNotifClick}
              />
            </div>
          )}

          <SearchPalette
            open={searchOpen}
            onClose={() => setSearchOpen(false)}
            onSelect={openSearchResult}
          />

          <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} onSent={handleContactSent} />

          <SectionSheet
            section={sheetSection}
            onClose={() => setSheetSection(null)}
            onAskAI={askFromSheet}
            onDownloadResume={downloadResume}
            onNavigateSection={(id) => setSheetSection(id)}
            onSentContact={handleContactSent}
            glowOn={glowOn}
            onToggleGlow={toggleGlow}
            onResetDashboard={resetDashboard}
          />

          <Toast toast={toast} />
        </div>
      </div>
    </div>
  );
}
