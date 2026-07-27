"use client";

import { useEffect, useState } from "react";

export default function AnnouncementsAdmin() {
  const [items, setItems] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/announcements");
        const data = await res.json();
        setItems(data.announcements || []);
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  function update(i: number, v: string) {
    setItems((arr) => arr.map((x, idx) => (idx === i ? v : x)));
  }
  function add() {
    setItems((arr) => [...arr, ""]);
  }
  function remove(i: number) {
    setItems((arr) => arr.filter((_, idx) => idx !== i));
  }

  async function save() {
    setSaving(true);
    setMsg(null);
    try {
      const cleaned = items.map((s) => s.trim()).filter(Boolean);
      const res = await fetch("/api/announcements", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ announcements: cleaned }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save");
      setItems(data.announcements || cleaned);
      setMsg({ type: "ok", text: "Campaign bar saved. Refresh the store to see it." });
    } catch (e) {
      setMsg({ type: "err", text: e instanceof Error ? e.message : "Failed to save." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="announce-admin">
      <div className="announce-admin__head">
        <div>
          <h2>Campaign bar</h2>
          <p>Scrolling text at the top of the store. Text only — one message per line.</p>
        </div>
        <button type="button" className="btn btn--light" onClick={add}>
          + Add message
        </button>
      </div>

      {loading ? (
        <p>Loading…</p>
      ) : items.length === 0 ? (
        <p className="announce-admin__empty">
          No messages. Add one — the bar hides itself when empty.
        </p>
      ) : (
        <ul className="announce-admin__list">
          {items.map((text, i) => (
            <li key={i}>
              <input
                value={text}
                onChange={(e) => update(i, e.target.value)}
                placeholder="e.g. 🚚 Free delivery over ₹2,000"
                maxLength={120}
              />
              <button type="button" onClick={() => remove(i)} aria-label="Remove">
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="announce-admin__foot">
        <button className="btn btn--dark" onClick={save} disabled={saving || loading}>
          {saving ? "Saving…" : "Save campaign bar"}
        </button>
        {msg && (
          <span className={`admin__msg admin__msg--${msg.type}`}>{msg.text}</span>
        )}
      </div>
    </section>
  );
}
