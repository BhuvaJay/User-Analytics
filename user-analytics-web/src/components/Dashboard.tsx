"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

type SessionSummary = {
  session_id: string;
  event_count: number;
  first_event_at: string;
  last_event_at: string;
};

type SessionEvent = {
  event_type: "page_view" | "click";
  url: string;
  timestamp: string;
  x?: number;
  y?: number;
};

type HeatmapClick = {
  x?: number;
  y?: number;
  timestamp: string;
};

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export default function Dashboard() {
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(true);
  const [sessionsError, setSessionsError] = useState<string | null>(null);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [events, setEvents] = useState<SessionEvent[]>([]);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [eventsError, setEventsError] = useState<string | null>(null);
  const [view, setView] = useState<"journey" | "heatmap">("journey");
  const [heatmapUrl, setHeatmapUrl] = useState("");
  const [heatmapClicks, setHeatmapClicks] = useState<HeatmapClick[]>([]);
  const [heatmapLoading, setHeatmapLoading] = useState(false);
  const [heatmapError, setHeatmapError] = useState<string | null>(null);

  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }),
    []
  );

  const formatDate = useCallback(
    (value: string) => dateFormatter.format(new Date(value)),
    [dateFormatter]
  );

  useEffect(() => {
    let active = true;

    const loadSessions = async () => {
      setSessionsLoading(true);
      setSessionsError(null);

      try {
        const data = await fetchJson<{ sessions: SessionSummary[] }>(
          `${API_BASE}/sessions`
        );

        if (!active) return;
        setSessions(data.sessions ?? []);
      } catch (error) {
        if (!active) return;
        setSessionsError("Unable to load sessions.");
      } finally {
        if (active) {
          setSessionsLoading(false);
        }
      }
    };

    loadSessions();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedSessionId && sessions.length > 0) {
      setSelectedSessionId(sessions[0].session_id);
    }
  }, [sessions, selectedSessionId]);

  useEffect(() => {
    if (!selectedSessionId) return;

    let active = true;

    const loadEvents = async () => {
      setEventsLoading(true);
      setEventsError(null);

      try {
        const data = await fetchJson<{
          session_id: string;
          events: SessionEvent[];
        }>(`${API_BASE}/sessions/${selectedSessionId}/events`);

        if (!active) return;
        setEvents(data.events ?? []);
      } catch (error) {
        if (!active) return;
        setEventsError("Unable to load events for this session.");
      } finally {
        if (active) setEventsLoading(false);
      }
    };

    loadEvents();

    return () => {
      active = false;
    };
  }, [selectedSessionId]);

  const handleSelectSession = useCallback((sessionId: string) => {
    setSelectedSessionId(sessionId);
  }, []);

  const handleViewChange = useCallback((nextView: "journey" | "heatmap") => {
    setView(nextView);
  }, []);

  const heatmapScale = useMemo(() => {
    const maxX = Math.max(...heatmapClicks.map((click) => click.x ?? 0), 1);
    const maxY = Math.max(...heatmapClicks.map((click) => click.y ?? 0), 1);
    return { maxX, maxY };
  }, [heatmapClicks]);

  const handleHeatmapSubmit = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!heatmapUrl.trim()) return;

      setHeatmapLoading(true);
      setHeatmapError(null);

      try {
        const encodedUrl = encodeURIComponent(heatmapUrl.trim());
        const data = await fetchJson<{ clicks: HeatmapClick[] }>(
          `${API_BASE}/heatmap?url=${encodedUrl}`
        );
        setHeatmapClicks(data.clicks ?? []);
      } catch (error) {
        setHeatmapError("Unable to load heatmap data for that URL.");
      } finally {
        setHeatmapLoading(false);
      }
    },
    [heatmapUrl]
  );

  return (
    <main className="app-shell">
      <header className="header">
        <div>
          <div className="brand">CausalFunnel Analytics</div>
          <p className="subtext">
            Session-level tracking with journeys and click heatmaps for a
            lightweight demo.
          </p>
        </div>
        <nav className="nav-links">
          <a className="nav-pill" href="/">
            Dashboard
          </a>
          <a className="nav-pill" href="/demo">
            Demo page
          </a>
        </nav>
      </header>

      <section className="section-grid">
        <div className="card">
          <h2 className="card-title">Sessions</h2>
          <p className="card-note">Sessions sorted by last activity.</p>

          {sessionsLoading && <p className="empty-state">Loading sessions...</p>}
          {sessionsError && <p className="empty-state">{sessionsError}</p>}

          {!sessionsLoading && !sessionsError && sessions.length === 0 && (
            <p className="empty-state">
              No sessions yet. Visit the demo page to generate a few events.
            </p>
          )}

          {!sessionsLoading && !sessionsError && sessions.length > 0 && (
            <div className="list">
              {sessions.map((session) => (
                <button
                  key={session.session_id}
                  className={`session-row${
                    session.session_id === selectedSessionId ? " active" : ""
                  }`}
                  onClick={() => handleSelectSession(session.session_id)}
                  type="button"
                >
                  <span className="session-meta">
                    <span className="mono">{session.session_id}</span>
                    <span className="event-meta">
                      Last: {formatDate(session.last_event_at)}
                    </span>
                  </span>
                  <span className="badge">{session.event_count} events</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                {view === "journey" ? "Session Journey" : "Heatmap"}
              </h2>
              <p className="card-note">
                {view === "journey"
                  ? "Ordered event timeline for the selected session."
                  : "Click density for a specific page URL."}
              </p>
            </div>
            <div className="tab-group">
              <button
                type="button"
                className={`tab-button${view === "journey" ? " active" : ""}`}
                onClick={() => handleViewChange("journey")}
              >
                Journey
              </button>
              <button
                type="button"
                className={`tab-button${view === "heatmap" ? " active" : ""}`}
                onClick={() => handleViewChange("heatmap")}
              >
                Heatmap
              </button>
            </div>
          </div>

          {view === "journey" && (
            <div className="heatmap-wrap">
              {!selectedSessionId && (
                <p className="empty-state">Select a session to view events.</p>
              )}
              {eventsLoading && (
                <p className="empty-state">Loading session events...</p>
              )}
              {eventsError && <p className="empty-state">{eventsError}</p>}

              {!eventsLoading && !eventsError && events.length > 0 && (
                <div className="list">
                  {events.map((event, index) => (
                    <div
                      key={`${event.timestamp}-${index}`}
                      className="event-row"
                    >
                      <span className="badge">
                        {event.event_type.replace("_", " ")}
                      </span>
                      <span className="mono">{event.url}</span>
                      <div className="event-meta">
                        <span>{formatDate(event.timestamp)}</span>
                        {event.event_type === "click" && (
                          <span>
                            x: {Math.round(event.x ?? 0)}, y:{" "}
                            {Math.round(event.y ?? 0)}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {!eventsLoading &&
                !eventsError &&
                selectedSessionId &&
                events.length === 0 && (
                  <p className="empty-state">
                    No events recorded yet for this session.
                  </p>
                )}
            </div>
          )}

          {view === "heatmap" && (
            <div className="heatmap-wrap">
              <form className="heatmap-form" onSubmit={handleHeatmapSubmit}>
                <input
                  className="input"
                  type="text"
                  placeholder="Paste a page URL to load clicks"
                  value={heatmapUrl}
                  onChange={(event) => setHeatmapUrl(event.target.value)}
                />
                <button className="button" type="submit">
                  Load heatmap
                </button>
              </form>

              {heatmapLoading && (
                <p className="empty-state">Loading heatmap data...</p>
              )}
              {heatmapError && <p className="empty-state">{heatmapError}</p>}

              {!heatmapLoading && !heatmapError && heatmapClicks.length === 0 && (
                <p className="empty-state">
                  Enter a page URL to see click positions.
                </p>
              )}

              {!heatmapLoading && !heatmapError && heatmapClicks.length > 0 && (
                <div className="heatmap-canvas">
                  {heatmapClicks.map((click, index) => (
                    <span
                      key={`${click.timestamp}-${index}`}
                      className="heatmap-dot"
                      style={{
                        left: `${((click.x ?? 0) / heatmapScale.maxX) * 100}%`,
                        top: `${((click.y ?? 0) / heatmapScale.maxY) * 100}%`,
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

