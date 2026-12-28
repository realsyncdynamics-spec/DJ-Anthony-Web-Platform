import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy, Mail, Send } from 'lucide-react';
import { ARTIST_PROFILE } from '../data/anthonyRotherData';

export const BookingContact: React.FC = () => {
  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [inquiryType, setInquiryType] = useState<'Hybrid Live Set' | 'Festival Booking' | 'Presse & Interview' | 'Label / Remix'>('Hybrid Live Set');
  const [eventDate, setEventDate] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copiedPress, setCopiedPress] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  const handleCopyPressKit = () => {
    const summary = `ANTHONY ROTHER — PRESSETEXT & TECHNICAL RIDER KURZFASSUNG\n\nGeboren: ${ARTIST_PROFILE.born}\nStandort: ${ARTIST_PROFILE.base}\nLabels: ${ARTIST_PROFILE.labels.join(', ')}\nStil: ${ARTIST_PROFILE.genres}\n\n${ARTIST_PROFILE.shortBio}\n\n${ARTIST_PROFILE.extendedBio}\n\nBooking & Management: ${ARTIST_PROFILE.bookingEmail}\nWeb: ${ARTIST_PROFILE.links.official}\nYouTube: ${ARTIST_PROFILE.links.youtube}\nSoundCloud: ${ARTIST_PROFILE.links.soundcloud}\nBandcamp: ${ARTIST_PROFILE.links.bandcamp}`;
    navigator.clipboard.writeText(summary).then(() => {
      setCopiedPress(true);
      setTimeout(() => setCopiedPress(false), 2200);
    });
  };

  return (
    <section id="kontakt" className="border-t border-white/10 py-20 lg:py-28">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left 5 cols: Artist Monograph & Official Channels */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="mb-3 text-xs font-medium tracking-wider text-zinc-400">
                05. Biografie, Management &amp; Booking
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Booking, Presse &amp; direkter Kontakt
              </h2>
              <p className="mt-5 text-[15px] leading-relaxed text-zinc-300">
                {ARTIST_PROFILE.shortBio}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-zinc-400">
                {ARTIST_PROFILE.extendedBio}
              </p>

              {/* Structured Facts (clean unboxed metadata) */}
              <dl className="mt-8 space-y-3 border-t border-white/10 pt-6 text-sm">
                <div className="flex flex-wrap justify-between gap-2">
                  <dt className="text-zinc-500">Herkunft</dt>
                  <dd className="text-zinc-200">{ARTIST_PROFILE.born}</dd>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <dt className="text-zinc-500">Studio &amp; Basis</dt>
                  <dd className="text-zinc-200">{ARTIST_PROFILE.base}</dd>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <dt className="text-zinc-500">Labels</dt>
                  <dd className="text-zinc-200">PSI49NET · Datapunk · Kanzleramt · Fax</dd>
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <dt className="text-zinc-500">Direktkontakt</dt>
                  <dd>
                    <a
                      href={`mailto:${ARTIST_PROFILE.bookingEmail}`}
                      className="inline-flex items-center gap-1.5 font-mono text-zinc-100 underline decoration-zinc-600 underline-offset-4 hover:text-[#E11D48]"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      {ARTIST_PROFILE.bookingEmail}
                    </a>
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-white/10 pt-6">
              <button
                type="button"
                onClick={handleCopyPressKit}
                className="flex min-h-[42px] items-center gap-2 border border-white/20 px-4 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-white hover:text-white whitespace-nowrap"
              >
                {copiedPress ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#E11D48]" />
                    Pressetext kopiert
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Pressetext &amp; Bio kopieren
                  </>
                )}
              </button>

              <a
                href={ARTIST_PROFILE.links.residentAdvisor}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[42px] items-center gap-1.5 border border-white/20 px-4 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-white hover:text-white whitespace-nowrap"
              >
                Resident Advisor
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Right 7 cols: Booking & Hybrid Live Inquiry Desk */}
          <div className="border border-white/10 bg-[#0D0D10] p-6 sm:p-8 lg:col-span-7">
            <h3 className="text-lg font-bold text-white">Booking- &amp; Produktionsanfrage</h3>
            <p className="mt-1.5 text-sm text-zinc-400">
              Für internationale Hybrid-Electro-Sets, Club- und Festival-Bookings, Remixe oder
              Presseanfragen an Datapunk Offenbach.
            </p>

            {submitted ? (
              <div className="mt-8 border border-white/15 bg-[#050505] p-6">
                <p className="text-base font-semibold text-white">
                  Anfrage für {inquiryType} vorbereitet
                </p>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  Vielen Dank, {name}. Deine Anfrage ({organization || 'Direktanfrage'}
                  {eventDate ? `, Termin: ${eventDate}` : ''}) wurde lokal erfasst. Für die direkte
                  Zustellung an das Management öffne den vorbereiteten E-Mail-Entwurf an{' '}
                  <span className="font-mono text-zinc-200">{ARTIST_PROFILE.bookingEmail}</span>.
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <a
                    href={`mailto:${ARTIST_PROFILE.bookingEmail}?subject=${encodeURIComponent(
                      `[${inquiryType}] Anfrage von ${name}${organization ? ` (${organization})` : ''}`
                    )}&body=${encodeURIComponent(
                      `Name: ${name}\nOrganisation / Club / Festival: ${organization || '-'}\nAntwort-E-Mail: ${email}\nWunschtermin: ${eventDate || '-'}\nFormat: ${inquiryType}\n\nNachricht:\n${message}`
                    )}`}
                    className="flex min-h-[42px] items-center gap-2 bg-[#E11D48] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#BE123C]"
                  >
                    <Mail className="h-4 w-4" />
                    Per E-Mail senden
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setName('');
                      setOrganization('');
                      setEmail('');
                      setEventDate('');
                      setMessage('');
                    }}
                    className="min-h-[42px] border border-white/20 px-4 py-2 text-xs font-medium text-zinc-300 hover:border-white hover:text-white"
                  >
                    Neue Anfrage erstellen
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="bk-name" className="mb-1.5 block text-xs text-zinc-400">
                      Name *
                    </label>
                    <input
                      id="bk-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Vor- und Nachname"
                      className="w-full border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-[#E11D48]"
                    />
                  </div>
                  <div>
                    <label htmlFor="bk-org" className="mb-1.5 block text-xs text-zinc-400">
                      Club / Festival / Agentur
                    </label>
                    <input
                      id="bk-org"
                      type="text"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="z. B. Robert Johnson / Tresor / Presse"
                      className="w-full border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-[#E11D48]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label htmlFor="bk-email" className="mb-1.5 block text-xs text-zinc-400">
                      E-Mail *
                    </label>
                    <input
                      id="bk-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@domain.de"
                      className="w-full border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-[#E11D48]"
                    />
                  </div>

                  <div>
                    <label htmlFor="bk-type" className="mb-1.5 block text-xs text-zinc-400">
                      Anfrage-Typ
                    </label>
                    <select
                      id="bk-type"
                      value={inquiryType}
                      onChange={(e) =>
                        setInquiryType(
                          e.target.value as
                            | 'Hybrid Live Set'
                            | 'Festival Booking'
                            | 'Presse & Interview'
                            | 'Label / Remix'
                        )
                      }
                      className="w-full border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white focus:border-[#E11D48]"
                    >
                      <option value="Hybrid Live Set">Hybrid Live Set</option>
                      <option value="Festival Booking">Festival Booking</option>
                      <option value="Presse & Interview">Presse &amp; Interview</option>
                      <option value="Label / Remix">Label / Remix</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="bk-date" className="mb-1.5 block text-xs text-zinc-400">
                      Wunschtermin
                    </label>
                    <input
                      id="bk-date"
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full border border-white/15 bg-[#050505] px-3.5 py-2.5 font-mono text-xs text-white focus:border-[#E11D48]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="bk-msg" className="mb-1.5 block text-xs text-zinc-400">
                    Details (Stadt, Venue, Kapazität, Technik) *
                  </label>
                  <textarea
                    id="bk-msg"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Kurze Beschreibung des Events, Bühnen-Setups oder Projekts..."
                    className="w-full border border-white/15 bg-[#050505] px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-[#E11D48]"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <p className="text-xs text-zinc-500">
                    Direktleitung Management: {ARTIST_PROFILE.bookingEmail}
                  </p>
                  <button
                    type="submit"
                    className="flex min-h-[44px] items-center gap-2 bg-[#F4F4F5] px-6 py-2.5 text-sm font-semibold text-[#050505] transition-colors hover:bg-white whitespace-nowrap"
                  >
                    <Send className="h-4 w-4" />
                    Anfrage absenden
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
