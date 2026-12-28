export interface AlbumRelease {
  id: string;
  year: number;
  title: string;
  label: string;
  era: 'PSI49NET' | 'Datapunk' | 'Kanzleramt & Fax' | 'Ambient';
  format: string;
  keyTracks: string[];
  description: string;
  bandcampUrl: string;
}

export interface VideoEntry {
  id: string;
  title: string;
  category: 'Hybrid Live Set' | 'Studio Session' | 'Musikvideo' | 'Archiv';
  year: string;
  duration: string;
  sourceType: 'youtube' | 'local';
  youtubeId?: string;
  localUrl?: string;
  localFileName?: string;
  description: string;
  thumbnailUrl?: string;
}

export interface SoundCloudItem {
  id: string;
  title: string;
  subtitle: string;
  url: string;
  type: 'Profil' | 'Hybrid Set' | 'Album / Track';
  year: string;
  bpm?: string;
}

export interface HardwareItem {
  name: string;
  role: string;
  detail: string;
}

export const IMAGES = {
  heroStudio: '/src/assets/images/hero_anthony_studio_1797532676035.jpg',
  liveStage: '/src/assets/images/live_hybrid_stage_1797532676245.jpg',
  hardwareRig: '/src/assets/images/hardware_rig_closeup_1797532675970.jpg',
  vinylArchive: '/src/assets/images/vinyl_archive_editorial_1797532676345.jpg',
  vocoderMic: '/src/assets/images/studio_vocoder_mic_1797532677841.jpg',
} as const;

export const ARTIST_PROFILE = {
  name: 'Anthony Rother',
  born: '29. April 1972, Frankfurt am Main',
  base: 'Offenbach am Main, Deutschland',
  activeSince: '1989',
  genres: 'Electro · Moderntronic · Hybrid Electro · Techno · Ambient',
  labels: ['PSI49NET (1998)', 'Datapunk (2004)', 'Kanzleramt', 'Fax +49-69/450464'],
  bookingEmail: 'contact@datapunk.de',
  links: {
    official: 'https://anthony-rother.com/',
    youtube: 'https://www.youtube.com/@anthonyrothercom',
    youtubeStudioUpload: 'https://studio.youtube.com/',
    soundcloud: 'https://soundcloud.com/anthony-rother',
    bandcamp: 'https://anthonyrother.bandcamp.com/',
    residentAdvisor: 'https://ra.co/dj/anthonyrother',
  },
  shortBio:
    'Anthony Rother zählt seit den späten 1990er-Jahren zu den prägendsten Visionären des modernen europäischen Electro. Verwurzelt in der Frankfurter Elektronik-Tradition zwischen Kraftwerk, Detroit Techno und kompromissloser Hardware-Ästhetik erschafft er in seinem Studio in Offenbach am Main eine unverwechselbare Klangsprache aus Vocoder-Stimmen, analogen Drum-Machines und dystopisch-emotionalen Klangarchitekturen.',
  extendedBio:
    'Nach frühen Produktionen ab Ende der 1980er-Jahre und Veröffentlichungen auf Heiko Laux’ Label Kanzleramt gelang Anthony Rother mit den Meilensteinen „Sex With The Machines“ (1997) und „Simulationszeitalter“ (2000) der internationale Durchbruch. Für maximale künstlerische Autonomie gründete er 1998 das Imprint PSI49NET und 2004 das einflussreiche Label Datapunk, auf dem neben eigenen Werken auch Acts wie The Hacker, Boys Noize und Terence Fixmer erschienen. Heute verbindet er in seinen weltweiten Hybrid-Electro-Sets und Studio-Sessions reine Hardware-Performance an Mischpult, Synthesizern und Vocoder mit direkter digitaler Verbreitung über Bandcamp, YouTube und SoundCloud.',
};

export const DISCOGRAPHY: AlbumRelease[] = [
  {
    id: 'datapunk-20-yrs',
    year: 2026,
    title: 'Anthony Rother presents DATAPUNK 20+ YRS',
    label: 'Datapunk / PSI49NET',
    era: 'Datapunk',
    format: 'Retrospektive / Digital & Vinyl',
    keyTracks: ['Father', 'Moderntronic Anthem', 'Redlight District'],
    description:
      'Umfassende Werkschau zum über zwanzigjährigen Bestehen von Datapunk — das musikalische Fundament für europäischen Electro und Moderntronic.',
    bandcampUrl: 'https://anthonyrother.bandcamp.com/',
  },
  {
    id: 'exit-utopia',
    year: 2025,
    title: 'Exit Utopia',
    label: 'PSI49NET',
    era: 'PSI49NET',
    format: 'Studioalbum',
    keyTracks: ['Layers Of Emotions', 'Exit Utopia', 'Post Human Pulse'],
    description:
      'Atmosphärisch dichte, filmische Electro-Kompositionen zwischen emotionaler Tiefe und präziser Maschinen-Rhythmik.',
    bandcampUrl: 'https://anthonyrother.bandcamp.com/',
  },
  {
    id: 'future-kids',
    year: 2024,
    title: 'Future Kids',
    label: 'PSI49NET',
    era: 'PSI49NET',
    format: 'Studioalbum',
    keyTracks: ['We Are Futurists', '3L3C7RONIC', 'Future Kids'],
    description:
      'Eskapismus im digitalen Zeitalter. Das Musikvideo zu „We Are Futurists“ (Regie: Timo Schlenstedt) erhielt eine Nominierung bei den Berlin Music Video Awards.',
    bandcampUrl: 'https://anthonyrother.bandcamp.com/',
  },
  {
    id: 'robo-pop',
    year: 2023,
    title: 'Robo Pop',
    label: 'PSI49NET',
    era: 'PSI49NET',
    format: 'Studioalbum',
    keyTracks: ['Robo Pop', 'Synthetische Liebe', 'Machine Melody'],
    description:
      'Konsequente Weiterentwicklung der künstlich-emotionalen Klangsprache nach „AI Space“ mit klaren Pop-Strukturen und markanter Vocoder-Ästhetik.',
    bandcampUrl: 'https://anthonyrother.bandcamp.com/',
  },
  {
    id: 'ai-space',
    year: 2022,
    title: 'AI Space',
    label: 'PSI49NET',
    era: 'PSI49NET',
    format: 'Doppelalbum',
    keyTracks: ['Digital Kingdom', 'AI Space', 'AR-Textur-Maschine'],
    description:
      'Ambitioniertes Doppelalbum über das digitale Bewusstsein: Album Eins bricht mit klassischen Drum-Mustern mithilfe der AR-Textur-Maschine; Album Zwei verbindet die Roland TR-808 mit verzerrter digitaler Signalverarbeitung.',
    bandcampUrl: 'https://anthonyrother.bandcamp.com/',
  },
  {
    id: 'dekatron',
    year: 2021,
    title: 'Dekatron',
    label: 'PSI49NET',
    era: 'PSI49NET',
    format: 'Studioalbum',
    keyTracks: ['Dekatron', 'Data Flow', 'Pulse Counter'],
    description:
      'Modulare Rhythmik, rohe Maschinen-Ästhetik und kybernetische Sequenzen — benannt nach der historischen Kaltkathoden-Zählröhre.',
    bandcampUrl: 'https://anthonyrother.bandcamp.com/',
  },
  {
    id: 'cyberspace-reality',
    year: 2020,
    title: 'Cyberspace Reality',
    label: 'PSI49NET',
    era: 'PSI49NET',
    format: '20-Track-Album',
    keyTracks: ['Our Reality', 'Kalkulator', 'Enforcer'],
    description:
      'Ein 20 Tracks umfassendes Konzeptwerk über digital konstruierte Realitäten, Simulation und Mensch-Maschine-Symbiose.',
    bandcampUrl: 'https://anthonyrother.bandcamp.com/',
  },
  {
    id: 'koridium',
    year: 2015,
    title: 'Koridium',
    label: 'PSI49NET',
    era: 'PSI49NET',
    format: 'Studioalbum',
    keyTracks: ['Koridium', 'Metallische Struktur', 'Signalraum'],
    description:
      'Kompromisslose Rückkehr zu tiefen, industriellen Electro- und Techno-Texturen aus dem Offenbacher Hardware-Studio.',
    bandcampUrl: 'https://anthonyrother.bandcamp.com/',
  },
  {
    id: 'netzwerk-der-zukunft',
    year: 2014,
    title: 'Netzwerk Der Zukunft',
    label: 'PSI49NET',
    era: 'PSI49NET',
    format: 'Studioalbum',
    keyTracks: ['Netzwerk Der Zukunft', 'Datenstrom', 'Synchron'],
    description:
      'Reflektion über globale Vernetzung, Algorithmik und die menschliche Position im technologischen Umbruch.',
    bandcampUrl: 'https://anthonyrother.bandcamp.com/',
  },
  {
    id: '62-minutes-on-mars',
    year: 2011,
    title: '62 Minutes On Mars',
    label: 'Fax +49-69/450464',
    era: 'Kanzleramt & Fax',
    format: 'Ambient / Konzeptalbum',
    keyTracks: ['Part 1 — Orbit Entry', 'Part 2 — Red Dust', 'Part 3 — Horizon'],
    description:
      'Veröffentlicht auf Pete Namlooks legendärem Frankfurter Kultlabel Fax Records — eine zusammenhängende 62-minütige Weltraum-Klangreise.',
    bandcampUrl: 'https://anthonyrother.bandcamp.com/',
  },
  {
    id: 'popkiller-ii',
    year: 2010,
    title: 'Popkiller II',
    label: 'Datapunk',
    era: 'Datapunk',
    format: 'Studioalbum',
    keyTracks: ['Popkiller II', 'Disco Light', 'Kalt'],
    description:
      'Direkte Fortführung der Datapunk-Klangphilosophie mit druckvollen Club-Arrangements und scharfer Vocal-Synthese.',
    bandcampUrl: 'https://anthonyrother.bandcamp.com/',
  },
  {
    id: 'beuys-von-telekraft',
    year: 2008,
    title: 'My Name Is Beuys Von Telekraft',
    label: 'Datapunk',
    era: 'Datapunk',
    format: 'Studioalbum',
    keyTracks: ['My Name Is Beuys Von Telekraft', 'Moderntronic', 'Don’t Panic'],
    description:
      'Konzeptueller Wendepunkt als sein erstes vollständig digital produziertes Album — eine Verbeugung vor Joseph Beuys und elektronischer Konzeptkunst.',
    bandcampUrl: 'https://anthonyrother.bandcamp.com/',
  },
  {
    id: 'super-space-model',
    year: 2006,
    title: 'Super Space Model',
    label: 'Datapunk',
    era: 'Datapunk',
    format: 'Studioalbum',
    keyTracks: ['Super Space Model', 'Youth', 'When The Sun Goes Down'],
    description:
      'Futuristischer Club-Sound zwischen High-Energy-Electro, Techno und prägnanten Vocoder-Hooks für weltweite Festival-Bühnen.',
    bandcampUrl: 'https://anthonyrother.bandcamp.com/',
  },
  {
    id: 'art-is-a-technology',
    year: 2005,
    title: 'Art Is A Technology',
    label: 'Datapunk',
    era: 'Ambient',
    format: 'Ambient-Album',
    keyTracks: ['Art Is A Technology', 'System', 'Stillstand'],
    description:
      'Kontemplatives Ambient-Manifest über Kunst als technologisches Werkzeug.',
    bandcampUrl: 'https://anthonyrother.bandcamp.com/',
  },
  {
    id: 'popkiller',
    year: 2004,
    title: 'Popkiller',
    label: 'Datapunk',
    era: 'Datapunk',
    format: 'Studioalbum',
    keyTracks: ['Father', 'Back Home', 'Punks'],
    description:
      'Das Gründungsstatement von Datapunk: songorientierter, direkter Moderntronic-Sound mit legendären Club-Klassikern wie „Father“.',
    bandcampUrl: 'https://anthonyrother.bandcamp.com/',
  },
  {
    id: 'elixir-of-life',
    year: 2003,
    title: 'Elixir of Life',
    label: 'PSI49NET',
    era: 'Ambient',
    format: 'Ambient-Album',
    keyTracks: ['Elixir of Life', 'Breath', 'Inner Space'],
    description:
      'Tiefgründige, beats-reduzierte Klangstudie aus analogen Flächen und meditativer Harmonik.',
    bandcampUrl: 'https://anthonyrother.bandcamp.com/',
  },
  {
    id: 'hacker',
    year: 2002,
    title: 'Hacker',
    label: 'PSI49NET',
    era: 'PSI49NET',
    format: 'Studioalbum',
    keyTracks: ['Hacker', 'Die Macht', 'Biomechanik'],
    description:
      'Eines der einflussreichsten Electro-Alben der 2000er — messerscharfe 808-Grooves, ikonische Vocoder-Manifeste und rohe Club-Energie.',
    bandcampUrl: 'https://anthonyrother.bandcamp.com/',
  },
  {
    id: 'little-computer-people',
    year: 2001,
    title: 'Little Computer People',
    label: 'PSI49NET',
    era: 'PSI49NET',
    format: 'Studioalbum (als Little Computer People)',
    keyTracks: ['Little Computer People', 'Eyes', 'Elektro Pop'],
    description:
      'Virtuelles Electro-Pop-Projekt, das zeitlose Melancholie mit präzisen Maschinenbeats verband und weltweiten Kultstatus erlangte.',
    bandcampUrl: 'https://anthonyrother.bandcamp.com/',
  },
  {
    id: 'simulationszeitalter',
    year: 2000,
    title: 'Simulationszeitalter',
    label: 'PSI49NET',
    era: 'PSI49NET',
    format: 'Studioalbum',
    keyTracks: ['Simulationszeitalter', 'Redlight District', 'Krieg'],
    description:
      'Der internationale Meilenstein des modernen Electro. Philosophisch, düster und stilprägend für eine gesamte Generation elektronischer Produzenten.',
    bandcampUrl: 'https://anthonyrother.bandcamp.com/',
  },
  {
    id: 'sex-with-the-machines',
    year: 1997,
    title: 'Sex With The Machines',
    label: 'Kanzleramt',
    era: 'Kanzleramt & Fax',
    format: 'Debütalbum',
    keyTracks: ['Sex With The Machines', 'Trans Europa Express Tribute', 'Humanity'],
    description:
      'Das wegweisende Debütalbum auf Kanzleramt: die Geburtsstunde von Anthony Rothers unverwechselbarer Mensch-Maschine-Signatur.',
    bandcampUrl: 'https://anthonyrother.bandcamp.com/',
  },
];

export const INITIAL_YOUTUBE_VIDEOS: VideoEntry[] = [
  {
    id: 'yt-we-are-futurists',
    title: 'Anthony Rother — We Are Futurists (Future Kids)',
    category: 'Musikvideo',
    year: '2024',
    duration: '04:18',
    sourceType: 'youtube',
    youtubeId: 'Il8jky1oDXM',
    description:
      'Offizielles Musikvideo aus dem Album „Future Kids“ (PSI49NET), Regie: Timo Schlenstedt. Nominiert bei den Berlin Music Video Awards.',
    thumbnailUrl: IMAGES.heroStudio,
  },
  {
    id: 'yt-hoer-2022',
    title: 'Anthony Rother — HÖR Berlin Hybrid Electro Set',
    category: 'Hybrid Live Set',
    year: '2022',
    duration: '58:42',
    sourceType: 'youtube',
    youtubeId: 'PEkZ2MCsDgM',
    description:
      'Kompromissloses Hybrid-Electro-Set direkt aus dem ikonischen Berliner HÖR-Studio — live gemixt mit eigenen Produktionen und Klassikern.',
    thumbnailUrl: IMAGES.liveStage,
  },
  {
    id: 'yt-hoer-warmup-2023',
    title: 'Anthony Rother — HÖR Berlin WarmUp_2023 Special',
    category: 'Hybrid Live Set',
    year: '2022',
    duration: '59:15',
    sourceType: 'youtube',
    youtubeId: 'gG8AkfCuv4w',
    description:
      'Silvester-Special aus Berlin: Treibender Electro, Vocoder-Hymnen und moderner Maschinen-Sound aus dem PSI49NET- und Datapunk-Kosmos.',
    thumbnailUrl: IMAGES.hardwareRig,
  },
];

export const INITIAL_SOUNDCLOUD_ITEMS: SoundCloudItem[] = [
  {
    id: 'sc-official-stream',
    title: 'Anthony Rother — Offizieller SoundCloud-Kanal',
    subtitle: 'Alle aktuellen Tracks, Hybrid-Electro-Sets, Previews und PSI49NET-Releases',
    url: 'https://soundcloud.com/anthony-rother',
    type: 'Profil',
    year: 'Aktiv',
    bpm: '126–134 BPM',
  },
  {
    id: 'sc-tracks-feed',
    title: 'Aktuelle Releases & Studio-Previews',
    subtitle: 'Direktzugriff auf die neuesten Uploads aus dem Offenbacher Studio',
    url: 'https://soundcloud.com/anthony-rother/tracks',
    type: 'Album / Track',
    year: '2020–2026',
    bpm: '128 BPM',
  },
  {
    id: 'sc-sets-feed',
    title: 'Hybrid Sets & Playlists',
    subtitle: 'Kuratierte Sets, Live-Mitschnitte und Moderntronic-Mixes',
    url: 'https://soundcloud.com/anthony-rother/sets',
    type: 'Hybrid Set',
    year: 'Archiv',
    bpm: '130 BPM',
  },
];

export const HARDWARE_RIG: HardwareItem[] = [
  {
    name: 'AVID Venue SC-48',
    role: 'Mischpult als Hauptinstrument',
    detail:
      'Zentrales digitales Live- und Studio-Mischpult mit Echtzeit-TDM-Effekten (Eventide, TC Electronic, Waves). Arrangements entstehen live als Jam direkt am Pult statt durch Maus-Klicks in einer DAW.',
  },
  {
    name: 'Roland TR-808 & Analog-Drums',
    role: 'Rhythmisches Fundament',
    detail:
      'Präzise Sub-Kicks, metallische Hi-Hats und treibende Electro-Grooves — unverzichtbar von „Sex With The Machines“ bis zu den verzerrten Klangräumen auf „AI Space“.',
  },
  {
    name: 'Hardware-Vocoder-Kette',
    role: 'Stimme der Maschine',
    detail:
      'Nativ im Hardware-Routing eingebundene Vocoder- und Stimmverarbeitung. Menschliche Emotion wird live durch Maschinen-Synthese in ikonische Electro-Manifeste transformiert.',
  },
  {
    name: 'AR-Textur-Maschine & Modular-Matrix',
    role: 'Klangforschung & Sequenzierung',
    detail:
      'Individuelle analoge und modulare Synthesizer-Racks für organische Texturen, kybernetische Arpeggios und kompromisslose Live-Dynamik auf internationalen Club- und Festivalbühnen.',
  },
];
