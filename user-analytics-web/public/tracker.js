(function () {
  const script = document.currentScript;
  const apiBase = script?.getAttribute("data-api") || "http://localhost:4000";
  const sessionKey =
    script?.getAttribute("data-session-key") || "cf_session_id";
  const endpoint = `${apiBase.replace(/\/$/, "")}/events`;

  const storageAvailable = () => {
    try {
      const key = "__cf_test";
      localStorage.setItem(key, key);
      localStorage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  };

  const generateId = () => {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
      return crypto.randomUUID();
    }

    return `sess_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
  };

  const getSessionId = () => {
    if (!storageAvailable()) {
      return generateId();
    }

    const existing = localStorage.getItem(sessionKey);
    if (existing) {
      return existing;
    }

    const nextId = generateId();
    localStorage.setItem(sessionKey, nextId);
    return nextId;
  };

  const queue = [];
  let flushTimer = null;

  const sendPayload = (payload) => {
    const body = JSON.stringify(payload);

    if (navigator.sendBeacon) {
      const blob = new Blob([body], { type: "application/json" });
      navigator.sendBeacon(endpoint, blob);
      return;
    }

    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {});
  };

  const flushQueue = () => {
    if (queue.length === 0) return;
    let payload = queue.splice(0, queue.length);
    if (payload.length === 1) {
      payload = payload[0];
    }
    sendPayload(payload);
  };

  const scheduleFlush = () => {
    if (flushTimer) return;
    flushTimer = window.setTimeout(() => {
      flushTimer = null;
      flushQueue();
    }, 800);
  };

  const enqueueEvent = (payload) => {
    queue.push(payload);

    if (queue.length >= 10) {
      flushQueue();
      return;
    }

    scheduleFlush();
  };

  const sessionId = getSessionId();

  enqueueEvent({
    session_id: sessionId,
    event_type: "page_view",
    url: window.location.href,
    timestamp: Date.now(),
  });

  document.addEventListener(
    "click",
    (event) => {
      enqueueEvent({
        session_id: sessionId,
        event_type: "click",
        url: window.location.href,
        timestamp: Date.now(),
        x: event.pageX,
        y: event.pageY,
      });
    },
    { passive: true }
  );

  window.addEventListener("pagehide", () => {
    flushQueue();
  });
})();

