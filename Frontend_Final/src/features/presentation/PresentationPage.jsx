import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Maximize2, StickyNote } from "lucide-react";
import { slides } from "./slides";

function Bullets({ items }) {
  return (
    <ul className="space-y-3 text-lg text-gray-700 md:text-xl">
      {items.map((t) => (
        <li key={t} className="flex gap-3">
          <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

function SlideBody({ slide }) {
  switch (slide.type) {
    case "title":
      return (
        <div className="flex h-full flex-col justify-between">
          <div className="flex items-start justify-between gap-6">
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 md:text-5xl">{slide.title}</h1>
            <img src="/presentation/logo.png" alt="Hospital logo" className="h-16 w-16 rounded-2xl md:h-24 md:w-24" />
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-primary">Team members</p>
            <ol className="space-y-1 text-lg text-gray-700 md:text-xl">
              {slide.members.map((m, i) => (
                <li key={m}>{i + 1}. {m}</li>
              ))}
            </ol>
          </div>
        </div>
      );
    case "bullets":
      return (
        <>
          <h2 className="mb-6 text-2xl font-bold text-gray-900 md:text-4xl">{slide.title}</h2>
          <Bullets items={slide.items} />
        </>
      );
    case "two-columns":
      return (
        <>
          <h2 className="mb-6 text-2xl font-bold text-gray-900 md:text-4xl">{slide.title}</h2>
          <div className="grid gap-8 md:grid-cols-2">
            {[slide.left, slide.right].map((col) => (
              <div key={col.heading}>
                <h3 className="mb-3 text-lg font-semibold text-primary md:text-xl">{col.heading}</h3>
                <Bullets items={col.items} />
              </div>
            ))}
          </div>
          {slide.footer && <p className="mt-8 rounded-xl bg-primary-soft px-4 py-3 text-base text-gray-700">{slide.footer}</p>}
        </>
      );
    case "screens":
      return (
        <>
          <h2 className="mb-6 text-2xl font-bold text-gray-900 md:text-4xl">{slide.title}</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {slide.images.map((img) => (
              <figure key={img.src}>
                <img src={img.src} alt={img.caption} className="w-full rounded-xl border border-gray-200 shadow-card" />
                <figcaption className="mt-2 text-center text-sm font-medium text-gray-600">{img.caption}</figcaption>
              </figure>
            ))}
          </div>
          {slide.footer && <p className="mt-4 text-sm text-gray-400">{slide.footer}</p>}
        </>
      );
    case "code":
      return (
        <>
          <h2 className="mb-4 text-2xl font-bold text-gray-900 md:text-4xl">{slide.title}</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {slide.blocks.map((b) => (
              <div key={b.heading} className="min-w-0">
                <h3 className="mb-2 text-base font-semibold text-gray-800">{b.heading}</h3>
                <pre className="overflow-x-auto rounded-xl border border-gray-200 bg-gray-50 p-3 text-[11px] leading-snug text-gray-800 md:text-xs">
                  <code>{b.code}</code>
                </pre>
              </div>
            ))}
          </div>
          {slide.footer && <p className="mt-3 text-sm text-gray-400">{slide.footer}</p>}
        </>
      );
    case "thanks":
      return (
        <div className="flex h-full items-center justify-center">
          <h2 className="text-5xl font-bold text-gray-900 md:text-7xl">{slide.title}</h2>
        </div>
      );
    default:
      return null;
  }
}

export default function PresentationPage() {
  const [index, setIndex] = useState(0);
  const [showNotes, setShowNotes] = useState(false);
  const last = slides.length - 1;
  const slide = slides[index];

  const go = useCallback((n) => setIndex((i) => Math.min(last, Math.max(0, i + n))), [last]);

  const fullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else document.documentElement.requestFullscreen?.();
  };

  useEffect(() => {
    document.title = "Hospital Information System | Presentation";
    const onKey = (e) => {
      if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") { e.preventDefault(); go(1); }
      else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); go(-1); }
      else if (e.key === "Home") setIndex(0);
      else if (e.key === "End") setIndex(last);
      else if (e.key === "n" || e.key === "N") setShowNotes((v) => !v);
      else if (e.key === "f" || e.key === "F") fullscreen();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, last]);

  return (
    <div className="flex min-h-screen flex-col bg-page">
      <header className="flex items-center justify-between px-4 py-3 md:px-8">
        <Link to="/" className="text-sm font-medium text-primary hover:underline">Open the app</Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowNotes((v) => !v)}
            aria-pressed={showNotes}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
              showNotes ? "border-primary bg-primary-soft text-primary" : "border-gray-200 bg-white text-gray-600"
            }`}
          >
            <StickyNote size={14} /> Notes
          </button>
          <button
            type="button"
            onClick={fullscreen}
            aria-label="Toggle full screen"
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600"
          >
            <Maximize2 size={14} /> Full screen
          </button>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 pb-4 md:px-8">
        <section
          aria-label={`Slide ${index + 1} of ${slides.length}`}
          className="flex min-h-[420px] w-full max-w-5xl flex-col rounded-card bg-white p-6 shadow-card md:min-h-[520px] md:p-12"
        >
          <SlideBody slide={slide} />
        </section>
      </main>

      {showNotes && (
        <aside className="mx-auto mb-3 w-full max-w-5xl rounded-xl bg-amber-50 px-5 py-3 text-sm text-amber-900">
          <strong>Speaker notes: </strong>{slide.notes}
        </aside>
      )}

      <footer className="flex items-center justify-center gap-4 pb-6">
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={index === 0}
          aria-label="Previous slide"
          className="rounded-full border border-gray-200 bg-white p-2.5 text-gray-700 disabled:opacity-40"
        >
          <ChevronLeft size={20} />
        </button>
        <span className="min-w-[72px] text-center text-sm font-medium text-gray-600">
          {index + 1} / {slides.length}
        </span>
        <button
          type="button"
          onClick={() => go(1)}
          disabled={index === last}
          aria-label="Next slide"
          className="rounded-full border border-gray-200 bg-white p-2.5 text-gray-700 disabled:opacity-40"
        >
          <ChevronRight size={20} />
        </button>
      </footer>
    </div>
  );
}
