import React, { useEffect, useState } from 'react';
import { Disc3, ExternalLink, Link2, Play, Plus, Trash2 } from 'lucide-react';
import {
  ARTIST_PROFILE,
  INITIAL_SOUNDCLOUD_ITEMS,
  SoundCloudItem,
} from '../data/anthonyRotherData';

const SC_STORAGE_KEY = 'anthony_rother_soundcloud_deck_v1';

function buildSoundCloudEmbedUrl(targetUrl: string): string {
  const encoded = encodeURIComponent(targetUrl);
  return `https://w.soundcloud.com/player/?url=${encoded}&color=%23E11D48&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=true&visual=false`;
}

export const SoundCloudDeck: React.FC = () => {
  const [items, setItems] = useState<SoundCloudItem[]>(() => {
    try {
      const saved = localStorage.getItem(SC_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as SoundCloudItem[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_SOUNDCLOUD_ITEMS;
  });

  const [activeItem, setActiveItem] = useState<SoundCloudItem>(items[0]);
  const [customUrl, setCustomUrl] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [urlError, setUrlError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(SC_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  const handleLoadCustomSoundCloud = (e: React.FormEvent) => {
    e.preventDefault();
    setUrlError(null);

    const trimmed = customUrl.trim();
    if (!trimmed.includes('soundcloud.com/')) {
      setUrlError(
        'Bitte eine gültige SoundCloud-URL eingeben (z. B. https://soundcloud.com/anthony-rother/...).'
      );
      return;
    }

    const normalized = trimmed.startsWith('http') ? trimmed : `https://${trimmed}`;
    const newItem: SoundCloudItem = {
      id: `sc-custom-${Date.now()}`,
      title: customTitle.trim() || 'Eigenes SoundCloud-Set / Track',
      subtitle: normalized.replace(/^https?:\/\//, ''),
      url: normalized,
      type: 'Hybrid Set',
      year: String(new Date().getFullYear()),
    };

    setItems((prev) => [newItem, ...prev]);
    setActiveItem(newItem);
    setCustomUrl('');
    setCustomTitle('');
  };

  const removeCustomItem = (id: string) => {
    setItems((prev) => {
      const next = prev.filter((i) => i.id !== id);
      if (activeItem.id === id && next.length > 0) {
        setActiveItem(next[0]);
      }
      return next;
    });
  };

  return (
    <section id="soundcloud" className="border-t border-white/10 py-20 lg:py-28">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        {/* Header */}
        <div className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="mb-3 text-xs font-medium tracking-wider text-zinc-400">
              03. SoundCloud Direktzugriff &amp; Audio-Deck
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Direkt auf SoundCloud streamen und private Promo-Links laden
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-zinc-400">
              Direkte Anbindung an{' '}
              <span className="text-zinc-200">soundcloud.com/anthony-rother</span>. Jede öffentliche
              Playlist, jeder Track oder geheime SoundCloud-Promo-Link lässt sich unmittelbar in das
              Deck laden und als dauerhafter Eintrag speichern.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={ARTIST_PROFILE.links.soundcloud}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[44px] items-center gap-2 bg-[#F4F4F5] px-5 py-2.5 text-sm font-semibold text-[#050505] transition-colors hover:bg-white whitespace-nowrap shrink-0"
            >
              SoundCloud öffnen
              <ExternalLink className="h-4 w-4" />
            </a>
            <a
              href={ARTIST_PROFILE.links.bandcamp}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[44px] items-center gap-2 border border-white/20 px-4 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:border-white hover:text-white whitespace-nowrap shrink-0"
            >
              <Disc3 className="h-4 w-4" />
              Bandcamp Katalog
            </a>
          </div>
        </div>

        {/* Deck Split Layout */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left 7 cols: Live Embedded SoundCloud Player */}
          <div className="flex flex-col border border-white/10 bg-[#0D0D10] lg:col-span-7">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">{activeItem.title}</p>
                <p className="mt-0.5 truncate text-xs text-zinc-400">
                  {activeItem.type} · {activeItem.year}
                  {activeItem.bpm ? ` · ${activeItem.bpm}` : ''}
                </p>
              </div>
              <a
                href={activeItem.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-zinc-300 hover:text-white whitespace-nowrap"
              >
                Original öffnen
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="bg-[#09090B] p-4">
              <iframe
                key={activeItem.url}
                title={activeItem.title}
                width="100%"
                height="430"
                scrolling="no"
                frameBorder="no"
                allow="autoplay"
                src={buildSoundCloudEmbedUrl(activeItem.url)}
                className="w-full bg-[#09090B]"
              />
            </div>
          </div>

          {/* Right 5 cols: Feed Switcher + Custom SoundCloud Track/Secret Link Loader */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-5">
            {/* Feed Selector */}
            <div className="border border-white/10 bg-[#0D0D10]">
              <div className="border-b border-white/10 px-5 py-4">
                <h3 className="text-sm font-semibold text-white">
                  Verbundene SoundCloud-Kanäle &amp; Sets
                </h3>
              </div>

              <div className="divide-y divide-white/10">
                {items.map((item) => {
                  const isSelected = activeItem.id === item.id;
                  const isCustom = !INITIAL_SOUNDCLOUD_ITEMS.some((init) => init.id === item.id);
                  return (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between gap-3 px-5 py-4 transition-colors ${
                        isSelected ? 'bg-white/[0.06]' : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveItem(item)}
                        className="flex min-w-0 flex-1 items-start gap-3 text-left"
                      >
                        <Play
                          className={`mt-1 h-3.5 w-3.5 shrink-0 ${
                            isSelected ? 'fill-[#E11D48] text-[#E11D48]' : 'text-zinc-500'
                          }`}
                        />
                        <div className="min-w-0">
                          <p
                            className={`truncate text-sm font-medium ${
                              isSelected ? 'text-white' : 'text-zinc-200'
                            }`}
                          >
                            {item.title}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-zinc-400">{item.subtitle}</p>
                        </div>
                      </button>

                      {isCustom && (
                        <button
                          type="button"
                          onClick={() => removeCustomItem(item.id)}
                          className="p-1.5 text-zinc-500 transition-colors hover:text-[#E11D48]"
                          aria-label="SoundCloud-Eintrag entfernen"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Load Custom SoundCloud Link */}
            <form
              onSubmit={handleLoadCustomSoundCloud}
              className="border border-white/10 bg-[#0D0D10] p-5"
            >
              <div className="mb-4 flex items-center gap-2">
                <Link2 className="h-4 w-4 text-zinc-400" />
                <h3 className="text-sm font-semibold text-white">
                  Track, Playlist oder Private-Link laden
                </h3>
              </div>

              {urlError && (
                <p className="mb-3 border border-[#E11D48]/50 bg-[#E11D48]/10 px-3 py-2 text-xs text-zinc-100">
                  {urlError}
                </p>
              )}

              <div className="space-y-3">
                <div>
                  <label htmlFor="sc-url-input" className="mb-1 block text-xs text-zinc-400">
                    SoundCloud-URL
                  </label>
                  <input
                    id="sc-url-input"
                    type="text"
                    required
                    value={customUrl}
                    onChange={(e) => setCustomUrl(e.target.value)}
                    placeholder="https://soundcloud.com/anthony-rother/..."
                    className="w-full border border-white/15 bg-[#050505] px-3.5 py-2.5 font-mono text-xs text-white placeholder-zinc-600 focus:border-[#E11D48]"
                  />
                </div>
                <div>
                  <label htmlFor="sc-title-input" className="mb-1 block text-xs text-zinc-400">
                    Bezeichnung im Deck (optional)
                  </label>
                  <input
                    id="sc-title-input"
                    type="text"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder="z. B. Unreleased Demo / Club Mix"
                    className="w-full border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-[#E11D48]"
                  />
                </div>
                <button
                  type="submit"
                  className="flex min-h-[42px] w-full items-center justify-center gap-2 bg-[#E11D48] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#BE123C]"
                >
                  <Plus className="h-4 w-4" />
                  Im SoundCloud-Deck laden
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
