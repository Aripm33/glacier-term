import { useEffect, useRef, useState } from 'react';
import { images, gallery } from './assets.js';
import { navItems, about, music, video, contact } from './data.js';

const SECTION_IDS = navItems.map((item) => item.id);
const linkClass = 'underline decoration-1 underline-offset-[6px] transition-opacity hover:opacity-70';

export default function App() {
  const active = useActiveSection(SECTION_IDS);

  return (
    <>
      <Navbar active={active} />
      <main>
        <Home />

        {/* About memakai warna asli foto (sudah bernuansa biru) */}
        <PhotoSection
          id="about"
          title="About us"
          image={images.about}
          alt="Gitaris Glacier Term tampil di panggung dalam cahaya biru"
          tone="original"
          crop={{ top: 0.31, bottom: 0.18 }}
          overlay="bg-black/40 md:bg-black/20"
        >
          <Paragraphs items={about} />
        </PhotoSection>

        <PhotoSection
          id="music"
          title="Music Style"
          image={images.music}
          alt="Personel Glacier Term memainkan bass di panggung"
          crop={{ top: 0.27, bottom: 0.13 }}
          textWidth="md:w-[55%] lg:w-[44%]"
          overlay="bg-black/40 md:bg-black/20"
        >
          <Paragraphs items={music} />
        </PhotoSection>

        <PhotoSection
          id="contact"
          title="Media & Contact"
          image={images.contact}
          alt="Personel Glacier Term berpose di depan generator"
          crop={{ top: 0.34, bottom: 0.1 }}
          overlay="bg-black/50 md:bg-black/30"
        >
          <ContactInfo />
        </PhotoSection>

        <Gallery />
      </main>
    </>
  );
}

/* ---------- Navbar ---------- */

function Navbar({ active }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const desktop = window.matchMedia('(min-width: 48rem)');
    const onResize = (e) => e.matches && setOpen(false);
    document.addEventListener('keydown', onKey);
    desktop.addEventListener('change', onResize);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', onResize);
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-linear-to-b from-black/60 to-transparent">
      <nav
        aria-label="Navigasi utama"
        className="relative z-10 flex items-center justify-between px-6 py-5 md:px-[7vw] md:py-8"
      >
        <a href="#home" onClick={close} className="shrink-0">
          {images.logo ? (
            <img src={images.logo} alt="Glacier Term" className="h-7 w-auto md:h-9" />
          ) : (
            <span className="logo-text text-[1.6rem] leading-none md:text-[2.1rem]">Glacier Term</span>
          )}
        </a>

        <ul className="hidden items-center gap-8 text-[17px] md:flex lg:gap-9">
          {navItems.map((item) => (
            <li key={item.id}>
              <NavLink item={item} active={active === item.id} />
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Tutup menu' : 'Buka menu'}
          className="-mr-2 grid size-10 place-items-center md:hidden"
        >
          <span aria-hidden="true" className="relative block h-3 w-6">
            <span className={`absolute left-0 h-0.5 w-6 bg-white transition ${open ? 'top-1/2 -translate-y-1/2 rotate-45' : 'top-0'}`} />
            <span className={`absolute left-0 h-0.5 w-6 bg-white transition ${open ? 'top-1/2 -translate-y-1/2 -rotate-45' : 'bottom-0'}`} />
          </span>
        </button>
      </nav>

      {open && (
        <div id="mobile-menu" className="fixed inset-0 bg-black/95 px-6 pt-28 md:hidden">
          <ul className="space-y-6 text-3xl">
            {navItems.map((item) => (
              <li key={item.id}>
                <NavLink item={item} active={active === item.id} onClick={close} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}

function NavLink({ item, active, onClick }) {
  return (
    <a
      href={`#${item.id}`}
      onClick={onClick}
      aria-current={active ? 'true' : undefined}
      className={`border-b pb-0.5 transition-colors ${active ? 'border-white' : 'border-transparent hover:border-white/50'}`}
    >
      {item.label}
    </a>
  );
}

function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [ids]);

  return active;
}

/* ---------- Foto: selebar layar, bisa dipotong atas/bawah ---------- */

// crop = bagian yang dipotong, dalam persen tinggi foto (0.2 = 20%)
// crop = bagian yang dipotong, dalam persen tinggi foto (0.2 = 20%)
function SectionPhoto({ src, alt, tone = 'mono', crop = {}, priority = false }) {
  const [ratio, setRatio] = useState(1.5); // tinggi ÷ lebar foto; 1.5 = foto potret 2:3
  const top = crop.top ?? 0;
  const bottom = crop.bottom ?? 0;

  if (!src) return <div aria-hidden="true" className="h-svh bg-neutral-900" />;

  return (
    <div
      className="relative w-full overflow-hidden"
      style={{ aspectRatio: `1 / ${ratio * (1 - top - bottom)}` }}
    >
      <img
        src={src}
        alt={alt}
        decoding="async"
        fetchPriority={priority ? 'high' : 'low'}
        onLoad={(e) => setRatio(e.currentTarget.naturalHeight / e.currentTarget.naturalWidth)}
        style={{ transform: `translateY(-${top * 100}%)` }}
        className={`absolute inset-x-0 top-0 block h-auto w-full ${tone === 'mono' ? 'grayscale' : ''}`}
      />
    </div>
  );
}

/* ---------- Home ---------- */

function Home() {
  return (
    <section id="home" aria-labelledby="home-title" className="bg-black">
      <h1 id="home-title" className="sr-only">Glacier Term</h1>
      <div className="relative">
        <SectionPhoto
          src={images.home}
          alt="Foto bersama seluruh personel Glacier Term"
          crop={{ top: 0.2, bottom: 0.17 }}
          priority
        />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-black to-transparent" />
      </div>
      <YouTubeVideo url={video.youtube} title={video.title} />
    </section>
  );
}

function getYouTubeId(url) {
  if (!url) return null;
  const match = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/);
  return match ? match[1] : null;
}

// Video baru dimuat saat diklik: tidak diputar otomatis dan halaman tetap ringan
function YouTubeVideo({ url, title }) {
  const [playing, setPlaying] = useState(false);
  const id = getYouTubeId(url);
  if (!id) return null;

  return (
    <div className="px-6 py-16 md:px-[7vw] md:py-24">
      <h2 className="mb-6 text-sm uppercase tracking-[0.25em] text-white/60">{title}</h2>
      <div className="relative aspect-video w-full max-w-5xl overflow-hidden bg-neutral-900">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            className="absolute inset-0 size-full"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Putar video: ${title}`}
            className="group absolute inset-0"
          >
            <img
              src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
              alt=""
              loading="lazy"
              className="size-full object-cover opacity-80 grayscale transition group-hover:opacity-100"
            />
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/80 bg-black/40 transition group-hover:scale-110 md:size-20"
            >
              <svg viewBox="0 0 24 24" className="ml-1 size-6 fill-white md:size-8">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- Bagian teks di atas foto ---------- */

function PhotoSection({ id, title, image, alt, tone = 'mono', crop, overlay, textWidth = 'md:w-[70%] lg:w-[61%]', children }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="relative grid overflow-hidden bg-black">
      {/* Foto; teks ditumpuk di atasnya pada sel grid yang sama */}
      <div className="relative col-start-1 row-start-1 self-start">
        <SectionPhoto src={image} alt={alt} tone={tone} crop={crop} />
        <div aria-hidden="true" className={`absolute inset-0 ${overlay}`} />
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-2/3 bg-linear-to-b from-black/80 via-black/40 to-transparent" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-black to-transparent" />
      </div>

      {/* self-center = teks di tengah antara tepi atas dan bawah foto */}
      <div className={`text-on-photo relative col-start-1 row-start-1 w-full self-center px-6 pb-16 pt-24 text-base leading-[1.5] sm:text-lg md:py-24 md:pl-[7vw] md:pr-8 lg:text-[1.375rem] lg:leading-[1.45] ${textWidth}`}>
        <h2 id={`${id}-title`} className="sr-only">{title}</h2>
        {children}
      </div>
    </section>
  );
}

function Paragraphs({ items }) {
  return (
    <div className="space-y-[1.4em]">
      {items.map((text) => (
        <p key={text}>{text}</p>
      ))}
    </div>
  );
}

/* ---------- Media & Contact ---------- */

function ContactInfo() {
  const { mediaKit, livePerformance, instagram, pic, email } = contact;
  const whatsapp = `https://wa.me/${pic.phone.replace(/\D/g, '')}`;

  return (
    <dl className="space-y-8 tracking-[0.12em] [overflow-wrap:anywhere]">
      {mediaKit.url && (
        <div>
          <dt>Media Kit</dt>
          <dd><ExternalLink href={mediaKit.url}>{mediaKit.text}</ExternalLink></dd>
        </div>
      )}
      {livePerformance.url && (
        <div>
          <dt>Live Performance</dt>
          <dd><ExternalLink href={livePerformance.url}>{livePerformance.text}</ExternalLink></dd>
        </div>
      )}
      <div>
        <dt>Instagram</dt>
        <dd>
          <ExternalLink href={`https://www.instagram.com/${instagram}/`}>@{instagram}</ExternalLink>
        </dd>
      </div>
      <div>
        <dt>Contact:</dt>
        <dd>{pic.name} (PIC)</dd>
        <dd>
          <ExternalLink href={whatsapp}>
            {pic.phone}
            <span className="sr-only"> lewat WhatsApp</span>
          </ExternalLink>
        </dd>
        <dd>
          <a href={`mailto:${email}`} className={linkClass}>{email}</a>
        </dd>
      </div>
    </dl>
  );
}

function ExternalLink({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
      {children}
      <span className="sr-only"> (membuka tab baru)</span>
    </a>
  );
}

/* ---------- Gallery ---------- */

function Gallery() {
  const dialogRef = useRef(null);
  const [index, setIndex] = useState(0);
  const count = gallery.length;
  const current = gallery[index];

  const open = (i) => {
    setIndex(i);
    dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();
  const step = (delta) => setIndex((i) => (i + delta + count) % count);

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  };

  const iconButton =
    'absolute grid size-11 place-items-center rounded-full bg-white/10 text-2xl leading-none transition hover:bg-white/20';

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-title"
      className="min-h-svh bg-neutral-950 px-6 pb-20 pt-28 md:px-[7vw] md:pt-36"
    >
      <h2 id="gallery-title" className="mb-8 text-sm uppercase tracking-[0.25em] text-white/60">
        Gallery
      </h2>

      {count === 0 ? (
        <p className="text-white/60">Foto akan segera hadir.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3 lg:grid-cols-4">
          {gallery.map((photo, i) => (
            <li key={photo.src}>
              <button
                type="button"
                onClick={() => open(i)}
                aria-label={`Perbesar: ${photo.alt}`}
                className="group block aspect-square w-full overflow-hidden bg-neutral-900"
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover transition duration-500 group-hover:scale-105"
                />
              </button>
            </li>
          ))}
        </ul>
      )}

      <dialog ref={dialogRef} aria-label="Foto galeri" onKeyDown={onKeyDown} className="lightbox">
        {current && (
          <div
            className="relative flex size-full items-center justify-center p-4 md:p-14"
            onClick={(e) => e.target === e.currentTarget && close()}
          >
            <img src={current.src} alt={current.alt} className="max-h-full max-w-full object-contain" />

            <button type="button" onClick={close} aria-label="Tutup" className={`${iconButton} right-4 top-4`}>
              <span aria-hidden="true">✕</span>
            </button>

            {count > 1 && (
              <>
                <button type="button" onClick={() => step(-1)} aria-label="Foto sebelumnya" className={`${iconButton} left-3 top-1/2 -translate-y-1/2`}>
                  <span aria-hidden="true">‹</span>
                </button>
                <button type="button" onClick={() => step(1)} aria-label="Foto berikutnya" className={`${iconButton} right-3 top-1/2 -translate-y-1/2`}>
                  <span aria-hidden="true">›</span>
                </button>
                <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-sm tracking-widest text-white/60">
                  {index + 1} / {count}
                </p>
              </>
            )}
          </div>
        )}
      </dialog>
    </section>
  );
}