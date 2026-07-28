"use client";

import { useEffect, useState } from "react";
import type { Banner } from "@/lib/banners";

export default function PromoBanner({ banners }: { banners: Banner[] }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) return;
    const id = setInterval(
      () => setActive((i) => (i + 1) % banners.length),
      4500
    );
    return () => clearInterval(id);
  }, [banners.length]);

  if (!banners.length) return null;

  return (
    <section className="pbanner">
      {banners.map((b, i) => {
        const inner = (
          <>
            <span
              className="pbanner__bg"
              style={{ backgroundImage: `url("${b.image}")` }}
              aria-hidden="true"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={b.image} alt="" loading={i === 0 ? "eager" : "lazy"} />
          </>
        );
        return (
          <div key={i} className={`pbanner__slide ${i === active ? "is-active" : ""}`}>
            {b.link ? (
              <a href={b.link} aria-label="Promotion">
                {inner}
              </a>
            ) : (
              inner
            )}
          </div>
        );
      })}

      {banners.length > 1 && (
        <div className="pbanner__dots">
          {banners.map((_, i) => (
            <button
              key={i}
              className={`pbanner__dot ${i === active ? "is-active" : ""}`}
              onClick={() => setActive(i)}
              aria-label={`Banner ${i + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
