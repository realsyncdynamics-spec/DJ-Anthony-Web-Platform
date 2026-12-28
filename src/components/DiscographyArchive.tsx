import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Disc3, Search, X } from 'lucide-react';
import {
  AlbumRelease,
  DISCOGRAPHY,
  HARDWARE_RIG,
  IMAGES,
} from '../data/anthonyRotherData';

const ERA_FILTERS = ['Alle', 'PSI49NET', 'Datapunk', 'Kanzleramt & Fax', 'Ambient'] as const;

export const DiscographyArchive: React.FC = () => {
  const [selectedEra, setSelectedEra] = useState<(typeof ERA_FILTERS)[number]>('Alle');
  const [query, setQuery] = useState('');
  const [selectedAlbum, setSelectedAlbum] = useState<AlbumRelease | null>(null);

  useEffect(() => {
    if (!selectedAlbum) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedAlbum(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedAlbum]);

  const filteredAlbums = DISCOGRAPHY.filter((album) => {
    const matchesEra = selectedEra === 'Alle' || album.era === selectedEra;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      album.title.toLowerCase().includes(q) ||
      album.label.toLowerCase().includes(q) ||
      String(album.year).includes(q) ||
      album.keyTracks.some((t) => t.toLowerCase().includes(q));
    return matchesEra && matchesQuery;
  });

  return (
    <section id="diskografie" className="border-t border-white/10 py-20 lg:py-28">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        {/* Section Header */}
        <div className="mb-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="mb-3 text-xs font-medium tracking-wider text-zinc-400">
              04. Werkverzeichnis &amp; Hardware-Studio
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Diskografie 1997–2026
            </h2>
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-zinc-400">
              Vom wegweisenden Debüt „Sex With The Machines“ auf Kanzleramt über die
              Electro-Meilensteine auf PSI49NET und Datapunk bis zu „Future Kids“, „Exit Utopia“ und
              „DATAPUNK 20+ YRS“.
            </p>
          </div>

          {/* Search Input */}
          <div className="lg:col-span-5">
            <div className="flex items-center border border-white/15 bg-[#0D0D10] px-3.5 focus-within:border-[#E11D48]">
              <Search className="h-4 w-4 shrink-0 text-zinc-500" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Album, Track, Label oder Jahr filtern..."
                aria-label="Diskografie durchsuchen"
                className="w-full bg-transparent px-3 py-3 text-sm text-white placeholder-zinc-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Era Filter Tabs */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex flex-wrap items-center gap-1">
            {ERA_FILTERS.map((era) => (
              <button
                key={era}
                type="button"
                onClick={() => setSelectedEra(era)}
                className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selectedEra === era
                    ? 'bg-[#F4F4F5] text-[#050505]'
                    : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                {era}
              </button>
            ))}
          </div>

          <p className="font-mono text-xs text-zinc-400 tabular-nums">
            {filteredAlbums.length} von {DISCOGRAPHY.length} Veröffentlichungen
          </p>
        </div>

        {/* Editorial Catalog Table */}
        <div className="overflow-x-auto border border-white/10 bg-[#0D0D10]">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/10 text-xs font-medium text-zinc-400">
                <th className="py-3.5 pl-5 pr-4 font-mono">Jahr</th>
                <th className="px-4 py-3.5">Album / Werk</th>
                <th className="px-4 py-3.5">Label</th>
                <th className="px-4 py-3.5">Schlüsseltracks</th>
                <th className="py-3.5 pl-4 pr-5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-sm">
              {filteredAlbums.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-zinc-400">
                    Keine passenden Veröffentlichungen für diese Auswahl gefunden.
                  </td>
                </tr>
              ) : (
                filteredAlbums.map((album) => (
                  <tr
                    key={album.id}
                    onClick={() => setSelectedAlbum(album)}
                    className="group cursor-pointer transition-colors hover:bg-white/[0.04]"
                  >
                    <td className="py-4 pl-5 pr-4 font-mono text-xs text-zinc-400 tabular-nums">
                      {album.year}
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-semibold text-white transition-colors group-hover:text-[#E11D48]">
                        {album.title}
                      </p>
                      <p className="mt-0.5 text-xs text-zinc-500">{album.format}</p>
                    </td>
                    <td className="px-4 py-4 text-xs text-zinc-300">{album.label}</td>
                    <td className="px-4 py-4 text-xs text-zinc-400">
                      {album.keyTracks.join(' · ')}
                    </td>
                    <td className="py-4 pl-4 pr-5 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedAlbum(album);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-medium text-zinc-300 group-hover:text-white whitespace-nowrap"
                      >
                        Ansehen
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Studio & Hardware Philosophy Editorial Feature */}
        <div className="mt-20 grid grid-cols-1 gap-10 border-t border-white/10 pt-16 lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <p className="mb-3 text-xs font-medium tracking-wider text-zinc-400">
                Offenbach am Main · Reine Hardware-Signalkette
              </p>
              <h3 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Das Mischpult als Instrument
              </h3>
              <p className="mt-4 text-[15px] leading-relaxed text-zinc-400">
                Anthony Rothers Studio zählt zu den konsequentesten Hardware-Arbeitsplätzen der
                elektronischen Musik. Statt Tracks blockweise im Rechner zu zeichnen, entstehen
                Arrangements als Echtzeit-Performance über analoge Drum-Machines, modulare
                Synthesizer, Vocoder und sein digitales Live-Mischpult.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 border-t border-white/10 pt-8 sm:grid-cols-2">
              {HARDWARE_RIG.map((item) => (
                <div key={item.name} className="space-y-2">
                  <p className="text-xs text-zinc-500">{item.role}</p>
                  <h4 className="text-base font-bold text-white">{item.name}</h4>
                  <p className="text-sm leading-relaxed text-zinc-400">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right 5 cols: Asymmetric Editorial Photography Stack */}
          <div className="grid grid-cols-2 gap-4 lg:col-span-5">
            <div className="col-span-2 overflow-hidden border border-white/10 bg-[#0D0D10]">
              <img
                src={IMAGES.hardwareRig}
                alt="Analoge Drum-Machine und modulares Patchbay im Studio von Anthony Rother"
                referrerPolicy="no-referrer"
                className="h-56 w-full object-cover sm:h-64"
              />
            </div>
            <div className="overflow-hidden border border-white/10 bg-[#0D0D10]">
              <img
                src={IMAGES.vocoderMic}
                alt="Studio-Vocoder-Mikrofon über analogem Synthesizer und Mischpult"
                referrerPolicy="no-referrer"
                className="h-52 w-full object-cover"
              />
            </div>
            <div className="overflow-hidden border border-white/10 bg-[#0D0D10]">
              <img
                src={IMAGES.vinylArchive}
                alt="12-Inch Electro-Vinyl-Archiv auf dunklem Sichtbeton"
                referrerPolicy="no-referrer"
                className="h-52 w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Album Detail Modal */}
      {selectedAlbum && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedAlbum.title}
          onClick={() => setSelectedAlbum(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl border border-white/15 bg-[#0D0D10] p-6 sm:p-8"
          >
            <div className="mb-6 flex items-start justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <p className="font-mono text-xs text-zinc-400 tabular-nums">
                  {selectedAlbum.year} · {selectedAlbum.label} · {selectedAlbum.format}
                </p>
                <h3 className="mt-2 text-2xl font-bold text-white">{selectedAlbum.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAlbum(null)}
                className="flex h-10 w-10 shrink-0 items-center justify-center border border-white/20 text-zinc-300 transition-colors hover:border-[#E11D48] hover:text-white"
                aria-label="Details schließen"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-[15px] leading-relaxed text-zinc-300">{selectedAlbum.description}</p>

            <div className="mt-6 border-t border-white/10 pt-5">
              <p className="mb-3 text-xs font-medium text-zinc-400">Ausgewählte Tracks</p>
              <ul className="space-y-2 text-sm text-zinc-200">
                {selectedAlbum.keyTracks.map((track, idx) => (
                  <li key={track} className="flex items-center gap-3">
                    <span className="font-mono text-xs text-zinc-500 tabular-nums">
                      0{idx + 1}
                    </span>
                    <span>{track}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
              <a
                href={selectedAlbum.bandcampUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[42px] items-center gap-2 bg-[#F4F4F5] px-5 py-2 text-sm font-semibold text-[#050505] transition-colors hover:bg-white"
              >
                <Disc3 className="h-4 w-4" />
                Auf Bandcamp anhören
              </a>
              <a
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                  `Anthony Rother ${selectedAlbum.title}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[42px] items-center gap-2 border border-white/20 px-4 py-2 text-sm font-medium text-zinc-200 transition-colors hover:border-white hover:text-white"
              >
                Auf YouTube suchen
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
