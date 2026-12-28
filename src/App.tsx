import { useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Menu, Radio, X } from 'lucide-react';
import { ARTIST_PROFILE, IMAGES } from './data/anthonyRotherData';
import { LiveBroadcastStudio } from './components/LiveBroadcastStudio';
import { YouTubeHub } from './components/YouTubeHub';
import { SoundCloudDeck } from './components/SoundCloudDeck';
import { DiscographyArchive } from './components/DiscographyArchive';
import { BookingContact } from './components/BookingContact';

const NAV_LINKS = [
  { href: '#live-studio', label: 'Live Studio' },
  { href: '#youtube', label: 'YouTube' },
  { href: '#soundcloud', label: 'SoundCloud' },
  { href: '#diskografie', label: 'Diskografie' },
  { href: '#kontakt', label: 'Kontakt' },
];

const MARQUEE_ITEMS = [
  'PSI49NET',
  'Datapunk',
  'Hybrid Electro',
  'Sex With The Machines',
  'Simulationszeitalter',
  'Little Computer People',
  'Hacker',
  'Popkiller',
  'AI Space',
  'Future Kids',
  'Exit Utopia',
  'DATAPUNK 20+ YRS',
];

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#050505] text-[#F4F4F5]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#050505]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-6 lg:px-10">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            className="font-display text-base font-extrabold tracking-tight text-white whitespace-nowrap shrink-0 sm:text-lg"
          >
            ANTHONY ROTHER
          </a>

          {/* Zone 2: 5 clean single-line text nav links */}
          <nav
            aria-label="Hauptnavigation"
            className="hidden items-center gap-7 text-sm font-medium text-zinc-400 md:flex"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="transition-colors hover:text-white hover:underline hover:underline-offset-8 whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#live-studio"
              className="hidden min-h-[40px] items-center gap-2 bg-[#E11D48] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#BE123C] whitespace-nowrap shrink-0 sm:inline-flex"
            >
              <Radio className="h-3.5 w-3.5" />
              Live gehen
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="flex h-10 w-10 items-center justify-center border border-white/15 text-zinc-200 md:hidden"
              aria-label={mobileMenuOpen ? 'Menü schließen' : 'Menü öffnen'}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Panel */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile Navigation"
            className="border-t border-white/10 bg-[#050505] px-6 py-4 md:hidden"
          >
            <div className="flex flex-col space-y-3">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-1.5 text-sm font-medium text-zinc-200 hover:text-white"
                >
                  {link.label}
                </a>
              ))}
              <a
                href="#live-studio"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-2 inline-flex min-h-[44px] items-center justify-center gap-2 bg-[#E11D48] px-4 py-2.5 text-sm font-semibold text-white"
              >
                <Radio className="h-4 w-4" />
                Live-Studio öffnen
              </a>
            </div>
          </nav>
        )}
      </header>

      <main id="top">
        {/* Split-Screen Editorial Hero */}
        <section className="mx-auto max-w-[1280px] px-6 pt-12 pb-16 lg:px-10 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
            {/* Left Column: Typographic Hierarchy & Single Focal CTA */}
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <p className="mb-5 text-xs font-medium text-zinc-400">
                  Frankfurt / Offenbach am Main · PSI49NET · Datapunk
                </p>

                <h1 className="text-[clamp(2.4rem,4.4vw,4.15rem)] font-extrabold leading-[1.04] tracking-tight text-white">
                  Electro aus der Maschine. Live im Studio und auf der Bühne.
                </h1>

                <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-zinc-400 sm:text-base">
                  Die zentrale Produktions-, Broadcast- und Medienplattform von{' '}
                  <strong className="font-semibold text-zinc-100">Anthony Rother</strong> — dem
                  Pionier des europäischen Electro. Direktes Live-Audio-Streaming vom Mischpult,
                  YouTube-Video-Hub mit eigenem Upload-Workflow, SoundCloud-Deck und vollständige
                  Diskografie seit 1997.
                </p>

                <div className="mt-9 flex flex-wrap items-center gap-4">
                  <a
                    href="#live-studio"
                    className="inline-flex min-h-[48px] items-center gap-2.5 bg-[#F4F4F5] px-6 py-3 text-sm font-semibold text-[#050505] transition-colors hover:bg-white whitespace-nowrap shrink-0"
                  >
                    Live-Broadcast-Studio starten
                    <ArrowDownRight className="h-4 w-4" />
                  </a>

                  <a
                    href="#youtube"
                    className="inline-flex min-h-[48px] items-center gap-2 border border-white/20 px-5 py-3 text-sm font-medium text-zinc-200 transition-colors hover:border-white hover:text-white whitespace-nowrap shrink-0"
                  >
                    YouTube &amp; SoundCloud
                  </a>
                </div>
              </div>

              {/* Clean External Artist Channels Row */}
              <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-6 text-xs text-zinc-400">
                <a
                  href={ARTIST_PROFILE.links.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-white"
                >
                  YouTube (@anthonyrothercom)
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={ARTIST_PROFILE.links.soundcloud}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-white"
                >
                  SoundCloud
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={ARTIST_PROFILE.links.bandcamp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-white"
                >
                  Bandcamp (PSI49NET)
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={ARTIST_PROFILE.links.residentAdvisor}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-white"
                >
                  Resident Advisor
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* Right Column: Full-Height Editorial Studio Photograph */}
            <div className="relative overflow-hidden border border-white/10 bg-[#0D0D10] lg:col-span-6">
              <img
                src={IMAGES.heroStudio}
                alt="Anthony Rother Hardware-Synthesizer-Studio mit Mischpult und Modular-Racks"
                referrerPolicy="no-referrer"
                className="h-full min-h-[320px] w-full object-cover lg:min-h-[480px]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
              <div className="absolute right-0 bottom-0 left-0 flex items-end justify-between gap-4 p-6">
                <div>
                  <p className="text-xs font-medium text-zinc-300">
                    Hardware-Studio · Offenbach am Main
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    AVID Venue SC-48 · Roland TR-808 · Vocoder · Modular-Matrix
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Full-Width 4-Column Proof / Career Strip Below Hero Split */}
          <div className="mt-12 grid grid-cols-2 gap-6 border-t border-white/10 pt-8 lg:grid-cols-4">
            <div>
              <p className="font-mono text-2xl font-medium text-white tabular-nums sm:text-3xl">
                1997
              </p>
              <p className="mt-1.5 text-xs text-zinc-400">
                Debüt „Sex With The Machines“ auf Kanzleramt
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-medium text-white tabular-nums sm:text-3xl">
                20+
              </p>
              <p className="mt-1.5 text-xs text-zinc-400">
                Studioalben bis „Exit Utopia“ &amp; „DATAPUNK 20+ YRS“
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-medium text-white tabular-nums sm:text-3xl">
                2 Labels
              </p>
              <p className="mt-1.5 text-xs text-zinc-400">
                Gründer von PSI49NET (1998) und Datapunk (2004)
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-medium text-white tabular-nums sm:text-3xl">
                100 % Live
              </p>
              <p className="mt-1.5 text-xs text-zinc-400">
                Hybrid-Electro-Sets mit Hardware-Vocoder &amp; Pult
              </p>
            </div>
          </div>
        </section>

        {/* Subtle Animated Marquee Section Divider */}
        <div
          aria-hidden="true"
          className="overflow-hidden border-y border-white/10 bg-[#09090B] py-3.5"
        >
          <div className="animate-marquee flex items-center gap-8 text-xs font-medium tracking-wider text-zinc-400">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
              <span key={`${item}-${idx}`} className="flex items-center gap-8 whitespace-nowrap">
                <span>{item}</span>
                <span className="text-zinc-700">·</span>
              </span>
            ))}
          </div>
        </div>

        {/* 01. Real Web Audio Live Broadcast & Recording Studio */}
        <LiveBroadcastStudio />

        {/* 02. YouTube Hub & Direct Video Uploader */}
        <YouTubeHub />

        {/* 03. SoundCloud Direct Deck */}
        <SoundCloudDeck />

        {/* 04. Complete Discography (1997–2026) & Hardware Rig */}
        <DiscographyArchive />

        {/* 05. Biography, Booking & Press */}
        <BookingContact />
      </main>

      {/* Quiet, Editorial Footer */}
      <footer className="border-t border-white/10 bg-[#050505] py-12">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center lg:px-10">
          <div>
            <p className="font-display text-sm font-bold tracking-tight text-white">
              ANTHONY ROTHER
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              PSI49NET · Datapunk · Offenbach am Main · {new Date().getFullYear()}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-zinc-400">
            <a
              href={ARTIST_PROFILE.links.official}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-white"
            >
              anthony-rother.com
            </a>
            <a
              href={ARTIST_PROFILE.links.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-white"
            >
              YouTube
            </a>
            <a
              href={ARTIST_PROFILE.links.soundcloud}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-white"
            >
              SoundCloud
            </a>
            <a
              href={ARTIST_PROFILE.links.bandcamp}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-white"
            >
              Bandcamp
            </a>
            <a
              href={ARTIST_PROFILE.links.residentAdvisor}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-white"
            >
              Resident Advisor
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
