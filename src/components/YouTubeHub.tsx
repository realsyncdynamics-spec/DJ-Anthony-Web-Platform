import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Film,
  Link2,
  Maximize2,
  Play,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  ARTIST_PROFILE,
  IMAGES,
  INITIAL_YOUTUBE_VIDEOS,
  VideoEntry,
} from '../data/anthonyRotherData';

const STORAGE_KEY = 'anthony_rother_youtube_hub_v1';

function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const url = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    if (url.hostname.includes('youtu.be')) {
      const id = url.pathname.replace('/', '').split('/')[0];
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    const vParam = url.searchParams.get('v');
    if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) return vParam;
    const parts = url.pathname.split('/').filter(Boolean);
    const markerIdx = parts.findIndex((p) => ['embed', 'live', 'shorts', 'v'].includes(p));
    if (markerIdx >= 0 && parts[markerIdx + 1]) {
      const candidate = parts[markerIdx + 1];
      return /^[a-zA-Z0-9_-]{11}$/.test(candidate) ? candidate : null;
    }
  } catch {
    return null;
  }
  return null;
}

export const YouTubeHub: React.FC = () => {
  const [videos, setVideos] = useState<VideoEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as VideoEntry[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Only restore YouTube entries from localStorage (blob URLs are session-scoped)
          const valid = parsed.filter((v) => v.sourceType === 'youtube');
          if (valid.length > 0) return valid;
        }
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_YOUTUBE_VIDEOS;
  });

  const [activeVideoId, setActiveVideoId] = useState<string>(videos[0]?.id ?? '');
  const [categoryFilter, setCategoryFilter] = useState<string>('Alle');
  const [showUploadPanel, setShowUploadPanel] = useState<boolean>(false);
  const [uploadTab, setUploadTab] = useState<'local' | 'youtube'>('local');
  const [theaterVideo, setTheaterVideo] = useState<VideoEntry | null>(null);

  // YouTube link form state
  const [ytUrlInput, setYtUrlInput] = useState('');
  const [ytTitle, setYtTitle] = useState('');
  const [ytCategory, setYtCategory] = useState<VideoEntry['category']>('Hybrid Live Set');
  const [ytDescription, setYtDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  // Local file upload form state
  const [localFile, setLocalFile] = useState<File | null>(null);
  const [localTitle, setLocalTitle] = useState('');
  const [localCategory, setLocalCategory] = useState<VideoEntry['category']>('Studio Session');
  const [localDescription, setLocalDescription] = useState(
    'Live-Mitschnitt aus dem Studio in Offenbach am Main. Hardware-Setup: AVID Venue SC-48, Roland TR-808, Hardware-Vocoder.\n\n#AnthonyRother #Electro #PSI49NET #Datapunk #HybridSet'
  );
  const [copiedMeta, setCopiedMeta] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Persist YouTube entries to localStorage
  useEffect(() => {
    try {
      const persistable = videos.filter((v) => v.sourceType === 'youtube');
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persistable));
    } catch {
      // ignore
    }
  }, [videos]);

  // Close lightbox on Escape
  useEffect(() => {
    if (!theaterVideo) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTheaterVideo(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [theaterVideo]);

  const filteredVideos =
    categoryFilter === 'Alle'
      ? videos
      : videos.filter((v) => v.category === categoryFilter);

  const activeVideo =
    videos.find((v) => v.id === activeVideoId) || filteredVideos[0] || videos[0];

  const handleAddYouTubeLink = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const parsedId = extractYouTubeId(ytUrlInput);
    if (!parsedId) {
      setFormError(
        'Ungültiger YouTube-Link. Bitte eine vollständige URL (z. B. https://www.youtube.com/watch?v=...) oder eine 11-stellige Video-ID eingeben.'
      );
      return;
    }

    const newEntry: VideoEntry = {
      id: `yt-custom-${Date.now()}`,
      title: ytTitle.trim() || 'Anthony Rother — Neues YouTube-Video',
      category: ytCategory,
      year: String(new Date().getFullYear()),
      duration: 'YouTube',
      sourceType: 'youtube',
      youtubeId: parsedId,
      description:
        ytDescription.trim() ||
        'Direkt in den Anthony Rother Video-Hub eingebundene YouTube-Veröffentlichung.',
      thumbnailUrl: IMAGES.liveStage,
    };

    setVideos((prev) => [newEntry, ...prev]);
    setActiveVideoId(newEntry.id);
    setCategoryFilter('Alle');
    setYtUrlInput('');
    setYtTitle('');
    setYtDescription('');
    setFormSuccess('Video wurde eingebunden und ist sofort abspielbar.');
  };

  const handleLocalFilePick = (file: File | null) => {
    if (!file) return;
    setFormError(null);
    if (!file.type.startsWith('video/')) {
      setFormError('Bitte eine gültige Video-Datei (.mp4, .mov, .webm) auswählen.');
      return;
    }
    setLocalFile(file);
    if (!localTitle.trim()) {
      setLocalTitle(file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '));
    }
  };

  const handlePublishLocalVideo = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (!localFile) {
      setFormError('Bitte zuerst eine Video-Datei auswählen oder hierher ziehen.');
      return;
    }

    const objectUrl = URL.createObjectURL(localFile);
    const newEntry: VideoEntry = {
      id: `local-${Date.now()}`,
      title: localTitle.trim() || localFile.name,
      category: localCategory,
      year: String(new Date().getFullYear()),
      duration: `${(localFile.size / (1024 * 1024)).toFixed(1)} MB`,
      sourceType: 'local',
      localUrl: objectUrl,
      localFileName: localFile.name,
      description: localDescription.trim() || 'Direkt hochgeladenes Studio-Video.',
      thumbnailUrl: IMAGES.heroStudio,
    };

    setVideos((prev) => [newEntry, ...prev]);
    setActiveVideoId(newEntry.id);
    setCategoryFilter('Alle');
    setLocalFile(null);
    setLocalTitle('');
    setFormSuccess(
      'Video-Master wurde lokal in den Player geladen. Über „YouTube Studio öffnen“ lässt sich die Datei direkt auf @anthonyrothercom veröffentlichen.'
    );
  };

  const handleCopyYouTubeMeta = () => {
    const text = `${localTitle || 'Anthony Rother — Studio Session'}\n\n${localDescription}`;
    navigator.clipboard.writeText(text).then(() => {
      setCopiedMeta(true);
      setTimeout(() => setCopiedMeta(false), 2000);
    });
  };

  const removeVideo = (id: string) => {
    setVideos((prev) => {
      const target = prev.find((v) => v.id === id);
      if (target?.localUrl) URL.revokeObjectURL(target.localUrl);
      const next = prev.filter((v) => v.id !== id);
      if (activeVideoId === id && next.length > 0) {
        setActiveVideoId(next[0].id);
      }
      return next;
    });
  };

  return (
    <section id="youtube" className="border-t border-white/10 py-20 lg:py-28">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        {/* Header */}
        <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="mb-3 text-xs font-medium tracking-wider text-zinc-400">
              02. YouTube Video-Hub &amp; Upload-Manager
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Hybrid-Sets, Studio-Sessions &amp; direkter Video-Upload
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-zinc-400">
              Alle offiziellen Performances von{' '}
              <span className="text-zinc-200">@anthonyrothercom</span> direkt abspielbar. Neue
              Studio-Aufnahmen lassen sich unmittelbar als lokale Video-Datei in den Player laden,
              mit Metadaten für YouTube Studio vorbereiten oder per YouTube-Link einbinden.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setShowUploadPanel((v) => !v);
                setFormError(null);
                setFormSuccess(null);
              }}
              className="flex min-h-[44px] items-center gap-2 bg-[#E11D48] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#BE123C] whitespace-nowrap shrink-0"
            >
              {showUploadPanel ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {showUploadPanel ? 'Uploader schließen' : 'Video hochladen / einbinden'}
            </button>

            <a
              href={ARTIST_PROFILE.links.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[44px] items-center gap-2 border border-white/20 px-4 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:border-white hover:text-white whitespace-nowrap shrink-0"
            >
              YouTube-Kanal
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Upload & Link Manager Drawer */}
        {showUploadPanel && (
          <div className="mb-10 border border-white/15 bg-[#0D0D10] p-6 lg:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div className="flex items-center gap-1 bg-[#16161A] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setUploadTab('local');
                    setFormError(null);
                    setFormSuccess(null);
                  }}
                  className={`flex items-center gap-2 px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    uploadTab === 'local'
                      ? 'bg-[#F4F4F5] text-[#050505]'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Upload className="h-3.5 w-3.5" />
                  Video-Datei hochladen (.mp4 / .mov)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUploadTab('youtube');
                    setFormError(null);
                    setFormSuccess(null);
                  }}
                  className={`flex items-center gap-2 px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    uploadTab === 'youtube'
                      ? 'bg-[#F4F4F5] text-[#050505]'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Link2 className="h-3.5 w-3.5" />
                  YouTube-Link einbinden
                </button>
              </div>

              <a
                href={ARTIST_PROFILE.links.youtubeStudioUpload}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs font-medium text-zinc-300 underline decoration-zinc-600 underline-offset-4 hover:text-white"
              >
                YouTube Studio Upload öffnen
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            {formError && (
              <div className="mb-5 border border-[#E11D48]/50 bg-[#E11D48]/10 px-4 py-3 text-sm text-zinc-100">
                {formError}
              </div>
            )}
            {formSuccess && (
              <div className="mb-5 border border-white/25 bg-white/5 px-4 py-3 text-sm text-zinc-100">
                {formSuccess}
              </div>
            )}

            {uploadTab === 'local' ? (
              <form onSubmit={handlePublishLocalVideo} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Dropzone */}
                <div className="lg:col-span-5">
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const dropped = e.dataTransfer.files?.[0] ?? null;
                      handleLocalFilePick(dropped);
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className="flex h-full min-h-[210px] cursor-pointer flex-col items-center justify-center border border-dashed border-white/25 bg-[#050505] p-6 text-center transition-colors hover:border-[#E11D48]"
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime,video/*"
                      onChange={(e) => handleLocalFilePick(e.target.files?.[0] ?? null)}
                      className="hidden"
                    />
                    <Film className="mb-3 h-8 w-8 text-zinc-400" />
                    {localFile ? (
                      <>
                        <p className="text-sm font-semibold text-white">{localFile.name}</p>
                        <p className="mt-1 font-mono text-xs text-zinc-400 tabular-nums">
                          {(localFile.size / (1024 * 1024)).toFixed(2)} MB · Bereit für Vorschau &amp;
                          Upload
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="text-sm font-medium text-white">
                          Video-Datei hier ablegen oder auswählen
                        </p>
                        <p className="mt-1.5 text-xs text-zinc-400">
                          MP4, MOV oder WebM — sofortige Wiedergabe im Studio-Player
                        </p>
                      </>
                    )}
                  </div>
                </div>

                {/* Metadata */}
                <div className="space-y-4 lg:col-span-7">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <label htmlFor="local-vid-title" className="mb-1.5 block text-xs text-zinc-400">
                        Video-Titel
                      </label>
                      <input
                        id="local-vid-title"
                        type="text"
                        value={localTitle}
                        onChange={(e) => setLocalTitle(e.target.value)}
                        placeholder="Anthony Rother — Studio Hybrid Jam 2026"
                        className="w-full border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-[#E11D48]"
                      />
                    </div>
                    <div>
                      <label htmlFor="local-vid-cat" className="mb-1.5 block text-xs text-zinc-400">
                        Kategorie
                      </label>
                      <select
                        id="local-vid-cat"
                        value={localCategory}
                        onChange={(e) =>
                          setLocalCategory(e.target.value as VideoEntry['category'])
                        }
                        className="w-full border border-white/15 bg-[#050505] px-3 py-2.5 text-sm text-white focus:border-[#E11D48]"
                      >
                        <option value="Studio Session">Studio Session</option>
                        <option value="Hybrid Live Set">Hybrid Live Set</option>
                        <option value="Musikvideo">Musikvideo</option>
                        <option value="Archiv">Archiv</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="local-vid-desc" className="mb-1.5 block text-xs text-zinc-400">
                      Beschreibung &amp; YouTube-Tags
                    </label>
                    <textarea
                      id="local-vid-desc"
                      rows={3}
                      value={localDescription}
                      onChange={(e) => setLocalDescription(e.target.value)}
                      className="w-full border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-zinc-200 focus:border-[#E11D48]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="submit"
                      className="min-h-[42px] bg-[#F4F4F5] px-5 py-2 text-sm font-semibold text-[#050505] transition-colors hover:bg-white whitespace-nowrap"
                    >
                      In Video-Hub veröffentlichen
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyYouTubeMeta}
                      className="flex min-h-[42px] items-center gap-2 border border-white/20 px-4 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-white hover:text-white whitespace-nowrap"
                    >
                      {copiedMeta ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#E11D48]" />
                          Metadaten kopiert
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Metadaten für YouTube kopieren
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <form onSubmit={handleAddYouTubeLink} className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <label htmlFor="yt-url" className="mb-1.5 block text-xs text-zinc-400">
                    YouTube-URL oder Video-ID
                  </label>
                  <input
                    id="yt-url"
                    type="text"
                    required
                    value={ytUrlInput}
                    onChange={(e) => setYtUrlInput(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full border border-white/15 bg-[#050505] px-3.5 py-2.5 font-mono text-xs text-white placeholder-zinc-600 focus:border-[#E11D48]"
                  />
                </div>

                <div className="lg:col-span-4">
                  <label htmlFor="yt-title" className="mb-1.5 block text-xs text-zinc-400">
                    Titel
                  </label>
                  <input
                    id="yt-title"
                    type="text"
                    required
                    value={ytTitle}
                    onChange={(e) => setYtTitle(e.target.value)}
                    placeholder="Anthony Rother — Live in Berlin"
                    className="w-full border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-[#E11D48]"
                  />
                </div>

                <div className="lg:col-span-3">
                  <label htmlFor="yt-cat" className="mb-1.5 block text-xs text-zinc-400">
                    Kategorie
                  </label>
                  <select
                    id="yt-cat"
                    value={ytCategory}
                    onChange={(e) => setYtCategory(e.target.value as VideoEntry['category'])}
                    className="w-full border border-white/15 bg-[#050505] px-3 py-2.5 text-sm text-white focus:border-[#E11D48]"
                  >
                    <option value="Hybrid Live Set">Hybrid Live Set</option>
                    <option value="Studio Session">Studio Session</option>
                    <option value="Musikvideo">Musikvideo</option>
                    <option value="Archiv">Archiv</option>
                  </select>
                </div>

                <div className="lg:col-span-9">
                  <label htmlFor="yt-desc" className="mb-1.5 block text-xs text-zinc-400">
                    Kurzbeschreibung (optional)
                  </label>
                  <input
                    id="yt-desc"
                    type="text"
                    value={ytDescription}
                    onChange={(e) => setYtDescription(e.target.value)}
                    placeholder="Aufnahmeort, Equipment oder Release-Kontext..."
                    className="w-full border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-[#E11D48]"
                  />
                </div>

                <div className="flex items-end lg:col-span-3">
                  <button
                    type="submit"
                    className="min-h-[42px] w-full bg-[#F4F4F5] px-5 py-2.5 text-sm font-semibold text-[#050505] transition-colors hover:bg-white whitespace-nowrap"
                  >
                    Video einbinden
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Filter Bar */}
        <div className="mb-6 flex flex-wrap items-center gap-1 border-b border-white/10 pb-4">
          {['Alle', 'Hybrid Live Set', 'Musikvideo', 'Studio Session', 'Archiv'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                categoryFilter === cat
                  ? 'bg-[#F4F4F5] text-[#050505]'
                  : 'text-zinc-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Main Bento Media Showcase: Active Stage Player + Playlist Column */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Featured 8-col Video Stage */}
          <div className="lg:col-span-8">
            {activeVideo && (
              <div className="border border-white/10 bg-[#0D0D10]">
                <div className="relative aspect-video w-full bg-black">
                  {activeVideo.sourceType === 'youtube' && activeVideo.youtubeId ? (
                    <iframe
                      key={activeVideo.id}
                      src={`https://www.youtube-nocookie.com/embed/${activeVideo.youtubeId}?rel=0&modestbranding=1`}
                      title={activeVideo.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  ) : activeVideo.localUrl ? (
                    <video
                      key={activeVideo.id}
                      src={activeVideo.localUrl}
                      controls
                      className="h-full w-full bg-black object-contain"
                    />
                  ) : null}
                </div>

                <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                      <span>{activeVideo.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{activeVideo.year}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{activeVideo.duration}</span>
                    </div>
                    <h3 className="text-xl font-bold text-white">{activeVideo.title}</h3>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
                      {activeVideo.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setTheaterVideo(activeVideo)}
                    className="flex min-h-[40px] shrink-0 items-center gap-2 border border-white/20 px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-white hover:text-white whitespace-nowrap"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    Vollbild-Ansicht
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 4-col Video Queue */}
          <div className="flex flex-col border border-white/10 bg-[#0D0D10] lg:col-span-4">
            <div className="border-b border-white/10 px-5 py-4">
              <h3 className="text-sm font-semibold text-white">
                Video-Archiv ({filteredVideos.length})
              </h3>
            </div>

            {filteredVideos.length === 0 ? (
              <div className="p-6 text-sm text-zinc-400">
                Keine Videos in dieser Kategorie. Über „Video hochladen / einbinden“ kannst du
                jederzeit neue Clips hinzufügen.
              </div>
            ) : (
              <div className="divide-y divide-white/10 overflow-y-auto">
                {filteredVideos.map((vid) => {
                  const isActive = activeVideo?.id === vid.id;
                  const isCustom = !INITIAL_YOUTUBE_VIDEOS.some((init) => init.id === vid.id);
                  return (
                    <div
                      key={vid.id}
                      className={`group flex items-start gap-3.5 p-4 transition-colors ${
                        isActive ? 'bg-white/[0.06]' : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveVideoId(vid.id)}
                        className="flex flex-1 items-start gap-3.5 text-left"
                      >
                        <div className="relative h-16 w-24 shrink-0 overflow-hidden bg-zinc-900">
                          <img
                            src={vid.thumbnailUrl || IMAGES.liveStage}
                            alt={vid.title}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover opacity-80 transition-opacity group-hover:opacity-100"
                          />
                          <div className="absolute inset-0 flex items-center justify-center bg-black/35">
                            <Play
                              className={`h-4 w-4 ${
                                isActive ? 'fill-[#E11D48] text-[#E11D48]' : 'fill-white text-white'
                              }`}
                            />
                          </div>
                        </div>

                        <div className="min-w-0 flex-1">
                          <p
                            className={`line-clamp-2 text-sm font-medium ${
                              isActive ? 'text-white' : 'text-zinc-200 group-hover:text-white'
                            }`}
                          >
                            {vid.title}
                          </p>
                          <p className="mt-1.5 text-xs text-zinc-400">
                            <span>{vid.category}</span>
                            <span aria-hidden="true"> · </span>
                            <span className="font-mono tabular-nums">{vid.duration}</span>
                          </p>
                        </div>
                      </button>

                      {isCustom && (
                        <button
                          type="button"
                          onClick={() => removeVideo(vid.id)}
                          className="p-1.5 text-zinc-500 transition-colors hover:text-[#E11D48]"
                          aria-label="Eigenes Video entfernen"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Fullscreen Theater Lightbox */}
      {theaterVideo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={theaterVideo.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 sm:p-8"
        >
          <div className="w-full max-w-5xl">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-zinc-400">
                  {theaterVideo.category} · {theaterVideo.year}
                </p>
                <h3 className="text-lg font-bold text-white">{theaterVideo.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setTheaterVideo(null)}
                className="flex h-11 w-11 items-center justify-center border border-white/25 text-white transition-colors hover:border-[#E11D48] hover:bg-[#E11D48]"
                aria-label="Vollbild schließen"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="aspect-video w-full border border-white/15 bg-black">
              {theaterVideo.sourceType === 'youtube' && theaterVideo.youtubeId ? (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${theaterVideo.youtubeId}?autoplay=1&rel=0`}
                  title={theaterVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              ) : theaterVideo.localUrl ? (
                <video
                  src={theaterVideo.localUrl}
                  controls
                  autoPlay
                  className="h-full w-full object-contain"
                />
              ) : null}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
