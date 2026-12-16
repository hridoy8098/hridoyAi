"use client";

import { createContext, useContext, useState, useCallback, useRef, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  DEFAULT_GOALS,
  INITIAL_MESSAGES,
  buildReply,
  getFormattedTime,
  RESUME_TEXT,
  TECH_SKILLS,
  NOTIFICATIONS,
} from "@/lib/data";
import { useContent } from "@/components/ContentContext";

const AUDIO_DURATION = 28;

function messageToPlainText(message, profile) {
  if (!message) return "";
  let text = message.text || "";
  if (message.widget === "portfolio") {
    text += `\n\n${profile.name} — ${profile.title}\nI build modern web applications, AI solutions and digital products.\nSkills: ${TECH_SKILLS.map((s) => s.name).join(", ")}`;
  }
  if (message.widget === "resume") {
    text += `\n\n${RESUME_TEXT}`;
  }
  if (message.widget === "contact") {
    text += `\n\nEmail: ${profile.email}\nLocation: ${profile.location}`;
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

const DashboardContext = createContext(null);

export function DashboardProvider({ children }) {
  const router = useRouter();
  const { profile } = useContent();
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const [attachment, setAttachment] = useState(null);
  const [listening, setListening] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [playingId, setPlayingId] = useState(null);
  const [audioElapsed, setAudioElapsed] = useState(0);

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

  const [goals, setGoals] = useState(DEFAULT_GOALS);
  const [goalTouched, setGoalTouched] = useState(false);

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

  const stopAudio = useCallback(() => {
    setPlayingId(null);
    setAudioElapsed(0);
  }, []);

  const handleToggleAudio = useCallback(
    (messageId) => {
      if (playingId === messageId) {
        setPlayingId(null);
      } else {
        setPlayingId(messageId);
      }
    },
    [playingId]
  );

  const scrollToChatOnMobile = useCallback(() => {
    if (typeof window !== "undefined" && window.innerWidth <= 900) {
      setTimeout(() => {
        document.querySelector(".chat-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    }
  }, []);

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
              text: `Thanks! I've received "${currentAttachment.name}". Files stay local in this interactive demo — meanwhile, ask me anything about Hridoy's portfolio, skills or experience!`,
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
      const ok = await copyTextToClipboard(messageToPlainText(message, profile));
      showToast(ok ? "Response copied to clipboard" : "Couldn't access the clipboard", ok ? "success" : "info");
    },
    [showToast, profile]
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

  const downloadResume = useCallback(() => {
    setMoreOpen(false);
    try {
      const link = document.createElement("a");
      link.href = "/assets/hridoy-hussain-cv.pdf";
      link.download = "Hridoy-Hussain-CV.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();
      showToast("CV download started");
    } catch {
      showToast("Unable to download the CV right now", "info");
    }
  }, [showToast]);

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

  const handleFileChange = (file) => {
    if (file.size > 10 * 1024 * 1024) {
      showToast("Please choose a file smaller than 10 MB", "info");
      return;
    }
    setAttachment({ name: file.name, size: file.size });
    showToast(`${file.name} attached`);
  };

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
      const ok = await copyTextToClipboard(messageToPlainText(lastAi, profile));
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

  const openSearchResult = (action) => {
    setSearchOpen(false);
    if (action.kind === "section") {
      router.push(action.value === "dashboard" ? "/" : `/${action.value}`);
      router.refresh();
    } else if (action.kind === "ask") {
      sendMessage(action.value);
    }
  };

  const askFromSheet = (text) => {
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
      router.push("/projects");
      router.refresh();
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
    setContactOpen(false);
    setUnreadIds([1, 2]);
    showToast("Dashboard restored to defaults");
  };

  const value = useMemo(
    () => ({
      // State
      messages,
      typing,
      input,
      setInput,
      attachment,
      setAttachment,
      listening,
      moreOpen,
      setMoreOpen,
      playingId,
      setPlayingId,
      audioElapsed,
      setAudioElapsed,
      audioDuration: AUDIO_DURATION,
      goals,
      goalTouched,
      completionLabel,
      searchOpen,
      setSearchOpen,
      notifOpen,
      setNotifOpen,
      unreadIds,
      setUnreadIds,
      contactOpen,
      setContactOpen,
      glowOn,
      setGlowOn,
      mobileNavOpen,
      setMobileNavOpen,
      scale,
      setScale,
      toast,
      setToast,
      inputRef,
      notifAreaRef,
      notifPanelRef,
      composerRef,
      // Functions
      showToast,
      sendMessage,
      handleToggleAudio,
      regenerate,
      handleCopy,
      handleFeedback,
      handleMoreMessage,
      resetConversation,
      clearChat,
      downloadResume,
      toggleGoal,
      resetGoals,
      toggleListening,
      handleFileChange,
      handleQuickAction,
      handleMoreAction,
      openSearchResult,
      askFromSheet,
      openNotifications,
      markAllRead,
      handleNotifClick,
      toggleGlow,
      handleContactSent,
      resetDashboard,
      onViewPortfolio: () => {}, // Will be set by page if needed
      onDownloadResume: downloadResume,
      onContact: () => setContactOpen(true),
      onSuggestion: sendMessage,
      onNavigateSection: (sectionId) => {
        router.push(sectionId === "dashboard" ? "/" : `/${sectionId}`);
        router.refresh();
      },
      onAskAI: sendMessage,
    }),
    [
      messages,
      typing,
      input,
      attachment,
      listening,
      moreOpen,
      playingId,
      audioElapsed,
      goals,
      goalTouched,
      completionLabel,
      searchOpen,
      notifOpen,
      unreadIds,
      contactOpen,
      glowOn,
      mobileNavOpen,
      scale,
      toast,
    ]
  );

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
}

export function useDashboard() {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error("useDashboard must be used within a DashboardProvider");
  }
  return context;
}