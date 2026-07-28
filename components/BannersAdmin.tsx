"use client";

import { useEffect, useRef, useState } from "react";
import { cloudinaryConfigured, uploadToCloudinary } from "@/lib/cloudinary";
import type { Banner } from "@/lib/banners";

export default function BannersAdmin() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/banners");
        const data = await res.json();
        setBanners(data.banners || []);
      } catch {
        setBanners([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  function setLink(i: number, link: string) {
    setBanners((b) => b.map((x, idx) => (idx === i ? { ...x, link } : x)));
  }
  function remove(i: number) {
    setBanners((b) => b.filter((_, idx) => idx !== i));
  }
  function move(i: number, dir: -1 | 1) {
    setBanners((b) => {
      const arr = [...b];
      const j = i + dir;
      if (j < 0 || j >= arr.length) return b;
      [arr[i], arr[j]] = [arr[j], arr[i]];
      return arr;
    });
  }

  async function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    setMsg(null);
    try {
      const added: Banner[] = [];
      for (const file of files) {
        const url = await uploadToCloudinary(file);
        added.push({ image: url, link: "" });
      }
      setBanners((b) => [...b, ...added]);
    } catch (err) {
      setMsg({ type: "err", text: err instanceof Error ? err.message : "Upload failed." });
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  async function save() {
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/banners", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ banners }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save");
      setBanners(data.banners || banners);
      setMsg({ type: "ok", text: "Banners saved. Refresh the home page to see them." });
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
          <h2>Homepage banner</h2>
          <p>
            Add more than one and they auto-rotate. Set a link to make a banner
            clickable.
          </p>
        </div>
      </div>

      <div className="banner-admin__tip">
        <strong>📐 Recommended size: 1680 × 600 px</strong> (wide, 2.8∶1 ratio) for
        a perfect edge-to-edge fit. Square or portrait images also work — they’re
        shown in full with a soft blurred background.
      </div>

      {loading ? (
        <p>Loading…</p>
      ) : (
        <>
          {banners.length > 0 && (
            <ul className="banner-admin__list">
              {banners.map((b, i) => (
                <li key={i} className="banner-admin__item">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={b.image} alt={`banner ${i + 1}`} />
                  <div className="banner-admin__fields">
                    <input
                      type="text"
                      placeholder="Link (optional) e.g. /store?category=clothes"
                      value={b.link}
                      onChange={(e) => setLink(i, e.target.value)}
                    />
                    <div className="banner-admin__ctrl">
                      <button type="button" onClick={() => move(i, -1)} disabled={i === 0}>
                        ↑
                      </button>
                      <button type="button" onClick={() => move(i, 1)} disabled={i === banners.length - 1}>
                        ↓
                      </button>
                      <button type="button" className="banner-admin__del" onClick={() => remove(i)}>
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="admin__upload" style={{ marginTop: 12 }}>
            <input
              ref={fileInput}
              id="banner-upload"
              type="file"
              accept="image/*"
              multiple
              onChange={onFiles}
              disabled={!cloudinaryConfigured || uploading}
              hidden
            />
            <label htmlFor="banner-upload" className={`btn btn--dark ${!cloudinaryConfigured ? "btn--disabled" : ""}`}>
              {uploading ? "Uploading…" : "⬆ Upload banner image"}
            </label>
            {!cloudinaryConfigured && (
              <span className="admin__upload-hint">Set Cloudinary env vars to upload banners.</span>
            )}
          </div>
        </>
      )}

      <div className="announce-admin__foot" style={{ marginTop: 16 }}>
        <button className="btn btn--dark" onClick={save} disabled={saving || loading || uploading}>
          {saving ? "Saving…" : "Save banners"}
        </button>
        {msg && <span className={`admin__msg admin__msg--${msg.type}`}>{msg.text}</span>}
      </div>
    </section>
  );
}
