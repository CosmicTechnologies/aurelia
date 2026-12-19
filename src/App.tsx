import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Camera, Check, Menu, Minus, Plus, Sparkles, X } from 'lucide-react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import CinematicPreloader from './components/CinematicPreloader'
import HimalayanArrival from './components/HimalayanArrival'
gsap.registerPlugin(ScrollTrigger)

const photo = (id: string, width = 1600) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`
const photos = {
  hero: photo('photo-1464822759023-fed622ff2c3b', 2200),
  lodge: photo('photo-1510798831971-661eb04b3739'),
  villa: photo('photo-1600607687939-ce8a6c25118c'),
  suite: photo('photo-1611892440504-42a792e24d32'),
  interior: photo('photo-1600210492486-724fe5c67fb0'),
  spa: photo('photo-1540555700478-4be289fbecef'),
  dining: photo('photo-1517248135467-4c7edcad34c4'),
  mountain: photo('photo-1506905925346-21bda4d32df4'),
  meadow: photo('photo-1472396961693-142e6e269027'),
  fire: photo('photo-1547577486-0b9f94891f7f'),
  pool: photo('photo-1576013551627-0cc20b96c2a7'),
}
const stays = [
  { name: 'Mountain View Suite', kind: 'A PRIVATE SANCTUARY', image: photos.suite, guests: '2 guests', bed: 'King bed', area: '68 m²', price: '48,000', detail: 'A light-filled retreat opening onto the majesty of the high Himalaya. Thoughtful local craftsmanship, a deep soaking tub, and mornings with nowhere else to be.' },
  { name: 'Private Mountain Villa', kind: 'A WORLD OF YOUR OWN', image: photos.villa, guests: '4 guests', bed: '1 king · 2 twin', area: '142 m²', price: '96,000', detail: 'Your own alpine residence, tucked into the hillside. Gather around the fire, share long lunches, and step onto a private terrace suspended between forest and sky.' },
  { name: 'The Presidential Retreat', kind: 'OUR MOST EXCLUSIVE ADDRESS', image: photos.interior, guests: '6 guests', bed: '2 king suites', area: '285 m²', price: '225,000', detail: 'A considered sanctuary of rare scale and quiet grandeur. A private infinity pool, dedicated host, and unobstructed views accompany every unforgettable stay.' },
]
const adventures = [
  { no: '01', title: 'Find your elevation', type: 'WALK THE WILD', img: photos.meadow, copy: 'Ancient cedar trails, hidden high meadows, and the hush of the mountains. Journeys shaped around your pace, with local guides who call these peaks home.' },
  { no: '02', title: 'Return to yourself', type: 'SPA & RESTORATION', img: photos.spa, copy: 'Heritage Himalayan healing meets gentle, intuitive care. Warm stone, mountain botanicals, and time held just for you.' },
  { no: '03', title: 'A table worth travelling for', type: 'THE HIMALAYAN TABLE', img: photos.dining, copy: 'Ingredients gathered from nearby farms and foraged along forest paths. Every plate is a small love letter to the land around us.' },
  { no: '04', title: 'Follow the light', type: 'PRIVATE EXCURSIONS', img: photos.mountain, copy: 'Leave the familiar trail behind. Private mountain days unfold in your own time, with a picnic packed for wherever the path takes you.' },
]
const gallery = [
  { img: photos.pool, alt: 'Reflective infinity pool looking out toward the mountains', cls: 'g-tall' },
  { img: photos.interior, alt: 'Warm and quiet mountain suite', cls: '' },
  { img: photos.meadow, alt: 'Open meadow on a Himalayan morning', cls: '' },
  { img: photos.dining, alt: 'An intimate dining room set for dinner', cls: 'g-wide' },
  { img: photos.fire, alt: 'Firelight on a quiet evening', cls: '' },
  { img: photos.lodge, alt: 'A private lodge nestled in the mountains', cls: '' },
]
function Eyebrow({ children }: { children: React.ReactNode }) { return <span className="eyebrow">{children}</span> }
function App() {
  const forceIntroPreview = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('intro') === '1'
  const hasSeenIntro = typeof window !== 'undefined' && !!sessionStorage.getItem('aurelia-intro-seen')
  const [showIntro, setShowIntro] = useState(() => forceIntroPreview || !hasSeenIntro)
  const [introStarted, setIntroStarted] = useState(() => hasSeenIntro && !forceIntroPreview)
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [selected, setSelected] = useState<number | null>(null)
  const [lightbox, setLightbox] = useState<number | null>(null)
  const [galleryDirection, setGalleryDirection] = useState<1 | -1>(1)
  const [booking, setBooking] = useState(false)
  const [booked, setBooked] = useState(false)
  const [available, setAvailable] = useState(false)
  const [bookingStay, setBookingStay] = useState(0)
  const [guests, setGuests] = useState(2)
  const [rooms, setRooms] = useState(1)
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [inquirySent, setInquirySent] = useState(false)
  const [newsletterSent, setNewsletterSent] = useState(false)
  const reduceMotion = useReducedMotion()
  const introRef = useRef<HTMLDivElement>(null)
  const lightboxTouchStart = useRef<number | null>(null)
  const completeIntro = useCallback(() => { setShowIntro(false); setIntroStarted(true) }, [])
  const stepGallery = useCallback((direction: 1 | -1) => {
    setGalleryDirection(direction)
    setLightbox((current) => current === null ? current : (current + direction + gallery.length) % gallery.length)
  }, [])

  useEffect(() => {
    if (!introStarted) return
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll, { passive: true })
    const lenis = reduceMotion ? null : new Lenis({ duration: 1.15, smoothWheel: true, syncTouch: false })
    const updateScrollTriggers = () => ScrollTrigger.update()
    lenis?.on('scroll', updateScrollTriggers)
    let raf = 0
    const tick = (time: number) => { lenis?.raf(time); raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    const media = gsap.matchMedia()
    const ctx = gsap.context(() => {
      if (!reduceMotion) {
        gsap.from('.nav', { y: -14, opacity: 0, duration: .8, ease: 'power3.out', delay: .2 })
        gsap.from('.hero-kicker, .hero-title .line, .hero-subtitle, .hero-actions', { y: 32, opacity: 0, duration: 1.05, stagger: 0.13, ease: 'power3.out', delay: 0.15 })
        gsap.fromTo('.scroll-progress span', { scaleX: 0 }, { scaleX: 1, transformOrigin: 'left center', ease: 'none', scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: .25 } })
        gsap.utils.toArray<HTMLElement>('.reveal').forEach((el) => gsap.fromTo(el, { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .85, ease: 'power3.out', clearProps: 'transform,opacity,visibility', scrollTrigger: { trigger: el, start: 'top 86%', once: true, invalidateOnRefresh: true } }))
        gsap.utils.toArray<HTMLElement>('.image-reveal').forEach((el) => gsap.fromTo(el, { clipPath: 'inset(8% 4% 8% 4%)', scale: .985 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.15, ease: 'power3.inOut', clearProps: 'clipPath,transform', scrollTrigger: { trigger: el, start: 'top 84%', once: true, invalidateOnRefresh: true } }))
        media.add('(min-width: 761px) and (prefers-reduced-motion: no-preference)', () => {
          gsap.utils.toArray<HTMLElement>('.parallax-img').forEach((el) => gsap.fromTo(el, { scale: 1.08, yPercent: -3 }, { scale: 1.02, yPercent: 3, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: 1.2, invalidateOnRefresh: true } }))
        })
      }
    })
    const refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); cancelAnimationFrame(refreshFrame); lenis?.off('scroll', updateScrollTriggers); lenis?.destroy(); media.revert(); ctx.revert() }
  }, [reduceMotion, introStarted])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') { setLightbox(null); setSelected(null); setBooking(false); setMenuOpen(false) } if (lightbox !== null && e.key === 'ArrowRight') stepGallery(1); if (lightbox !== null && e.key === 'ArrowLeft') stepGallery(-1) }
    window.addEventListener('keydown', handler); document.body.style.overflow = (lightbox !== null || selected !== null || booking || menuOpen) ? 'hidden' : ''
    return () => { window.removeEventListener('keydown', handler); document.body.style.overflow = '' }
  }, [lightbox, selected, booking, menuOpen, stepGallery])

  const goBooking = () => { setBooked(false); setAvailable(false); setBooking(true); setMenuOpen(false) }
  const navLinks = [['Our Story', '#story'], ['Stay', '#stay'], ['Experiences', '#experiences'], ['Gallery', '#gallery'], ['Contact', '#contact']]
  const today = new Date().toISOString().slice(0, 10)

  return <>
    {showIntro && <CinematicPreloader heroImage={photos.hero} onComplete={completeIntro} />}
    <div className="scroll-progress" aria-hidden="true"><span /></div>
    <header className={`nav ${scrolled ? 'nav-solid' : ''}`}>
      <a href="#home" className="brand" aria-label="Aurelia home"><span className="brand-mark">A<span>·</span></span><span className="brand-name">AURELIA<small>HIMALAYAN RETREATS</small></span></a>
      <nav className="desktop-nav" aria-label="Main navigation">{navLinks.map(([n, href]) => <a key={n} href={href}>{n}</a>)}</nav>
      <button className="nav-cta" onClick={goBooking}>Reserve your stay <ArrowUpRight size={14} /></button>
      <button className="menu-toggle" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
    </header>
    <AnimatePresence>{menuOpen && <motion.div className="mobile-menu" initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }} animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }} exit={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: .45, ease: [.22, .8, .2, 1] }}><span className="eyebrow">A LITTLE CLOSER TO THE SKY</span>{navLinks.map(([n, href], i) => <motion.a key={n} href={href} onClick={() => setMenuOpen(false)} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .07 }}><span>{n}</span><ArrowUpRight size={18} /></motion.a>)}<button className="button-light menu-book" onClick={goBooking}>Reserve your stay <ArrowUpRight size={15} /></button><span className="menu-footnote">SOLUKHUMBU · NEPAL · 27°49′ N</span></motion.div>}</AnimatePresence>

    <main>
      <section className="hero" id="home" ref={introRef}>
        <div className="hero-backdrop" style={{ backgroundImage: `url('${photos.hero}')` }} /><div className="hero-scrim" />
        <div className="hero-content"><span className="hero-kicker"><span className="kicker-line" /> 27°49′ N&nbsp; · &nbsp;86°43′ E</span><h1 className="hero-title"><span className="line">Escape to the</span><span className="line hero-title-italic">extraordinary.</span></h1><p className="hero-subtitle">Discover a sanctuary above the clouds.</p><div className="hero-actions"><button className="button-light" onClick={goBooking}>Discover your stay <ArrowUpRight size={15} /></button><a className="hero-text-link" href="#story">Explore AURELIA <ArrowDown size={14} /></a></div></div>
        <span className="hero-side-note">AN ELEVATED WAY TO BE ELSEWHERE</span><a className="scroll-hint" href="#story"><span>SCROLL TO EXPLORE</span><span className="scroll-rule" /></a><span className="hero-index">01 <span>— 06</span></span>
      </section>

      <section className="intro section-pad" id="story"><div className="intro-top reveal"><Eyebrow>A PLACE APART</Eyebrow><span className="section-index">I&nbsp; / &nbsp;OUR WORLD</span></div><div className="intro-layout"><div className="intro-main reveal"><h2>Somewhere the<br />world <em>falls quiet.</em></h2><p className="lead">Between the first light on the peaks and the last glow of the fire, there is a place that brings you back to what matters.</p><a className="text-link" href="#experiences">THE AURELIA STORY <ArrowUpRight size={14} /></a></div><div className="intro-side"><div className="image-frame intro-image image-reveal"><img className="parallax-img" src={photos.lodge} alt="A quiet mountain lodge framed by Himalayan forest" loading="lazy" /></div><p className="image-caption"><span>SOLUKHUMBU, NEPAL</span><span>2,860 M ABOVE THE ORDINARY</span></p></div></div><div className="intro-bottom"><div className="quiet-copy reveal"><Sparkles size={15} strokeWidth={1} /><p>A private retreat in the heart of the Himalaya. Thoughtfully grounded in place, made for moments that stay with you.</p></div><div className="intro-quote reveal"><span>“</span><p>THE MOUNTAINS DON’T CALL<br />US AWAY. THEY BRING US HOME.</p></div></div></section>

      <section className="stay-section" id="stay"><div className="stay-header section-pad"><div className="reveal"><Eyebrow>REST, BEAUTIFULLY</Eyebrow><h2>Room to <em>be.</em></h2></div><p className="stay-header-note reveal">Every room has a view.<br />Every stay has its own rhythm.</p><span className="section-index reveal">II&nbsp; / &nbsp;YOUR SANCTUARY</span></div><div className="stay-grid">{stays.map((s, i) => <article className={`stay-card stay-card-${i + 1}`} key={s.name}><button className="stay-image image-reveal" aria-label={`View details for ${s.name}`} onClick={() => setSelected(i)}><img src={s.image} alt={s.name} loading="lazy" /><span className="stay-image-overlay" /><span className="stay-image-index">0{i + 1} &nbsp;—&nbsp; 03</span><span className="stay-discover-label">DISCOVER THIS STAY <ArrowUpRight size={12} /></span><span className="stay-image-arrow"><ArrowUpRight size={19} /></span></button><div className="stay-info reveal"><span className="eyebrow">{s.kind}</span><h3>{s.name}</h3><div className="stay-meta"><span>{s.guests}</span><span>·</span><span>{s.area}</span><span className="stay-price">FROM NPR {s.price.toLocaleString()} <small>/ NIGHT</small></span></div><button className="text-link" onClick={() => setSelected(i)}>DISCOVER THIS STAY <ArrowUpRight size={13} /></button></div></article>)}</div><div className="stay-bottom section-pad"><span>THREE WAYS TO MAKE YOURSELF AT HOME</span><button className="text-link" onClick={goBooking}>FIND YOUR STAY <ArrowUpRight size={14} /></button></div></section>

      <section className="interlude"><div className="interlude-photo"><img className="parallax-img" src={photos.mountain} alt="Late afternoon light on a Himalayan mountain range" loading="lazy" /></div><div className="interlude-shade" /><div className="interlude-copy reveal"><Eyebrow>OUT HERE, TIME OPENS UP</Eyebrow><h2>Closer to the<br /><em>world beyond.</em></h2><p>THE ADVENTURE IS FINDING YOUR OWN PACE.</p><a href="#experiences" className="round-link" aria-label="Explore experiences"><ArrowDown size={18} /></a></div><span className="interlude-caption">AURELIA · 27°49′ N</span></section>

      <HimalayanArrival />

      <section className="experiences section-pad" id="experiences"><div className="exp-header"><div className="reveal"><Eyebrow>FOLLOW WHAT MOVES YOU</Eyebrow><h2>A day, <em>well spent.</em></h2></div><p className="reveal">Some days are for going further.<br />Others are for staying exactly where you are.</p><span className="section-index reveal">III&nbsp; / &nbsp;THE ART OF BEING HERE</span></div><div className="exp-list">{adventures.map((a, i) => <article className="exp-row reveal" key={a.no}><div className="exp-no">{a.no} <span>/</span></div><button className="exp-thumb" onClick={() => document.getElementById(`exp-copy-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })}><img src={a.img} alt="" loading="lazy" /><span><ArrowUpRight size={15} /></span></button><div className="exp-copy" id={`exp-copy-${i}`}><span className="eyebrow">{a.type}</span><h3>{a.title}</h3><p>{a.copy}</p></div><a className="exp-link" href="#contact" aria-label={`Enquire about ${a.title}`}><ArrowUpRight size={17} /></a></article>)}</div><div className="exp-foot"><span>MADE FOR THE MOMENT YOU’RE IN</span><a className="text-link" href="#contact">ASK OUR HOSTS <ArrowUpRight size={14} /></a></div></section>

      <section className="gallery-section section-pad" id="gallery"><div className="gallery-heading"><div className="reveal"><Eyebrow>A FEELING, IN FRAGMENTS</Eyebrow><h2>Take a <em>look around.</em></h2></div><p className="reveal">A glimpse of the somewhere<br />you’ve been looking for.</p><span className="section-index reveal">IV&nbsp; / &nbsp;AURELIA, AS IT IS</span></div><div className="gallery-grid">{gallery.map((item, i) => <button className={`gallery-item ${item.cls} image-reveal`} key={item.alt} onClick={() => { setGalleryDirection(1); setLightbox(i) }} aria-label={`Open image: ${item.alt}`}><img src={item.img} alt={item.alt} loading="lazy" /><span className="gallery-hover"><span>VIEW IMAGE</span><ArrowUpRight size={18} /></span><span className="gallery-number">0{i + 1}</span></button>)}</div><div className="gallery-bottom"><span>A FEW OF OUR FAVOURITE THINGS</span><span>CLICK TO TAKE A CLOSER LOOK ↗</span></div></section>

      <section className="booking-banner"><div className="banner-photo"><img src={photos.meadow} alt="A moment of stillness among mountain grasses" loading="lazy" /></div><div className="banner-overlay" /><div className="banner-content reveal"><Eyebrow>YOUR MOUNTAIN STORY STARTS HERE</Eyebrow><h2>We saved you<br />a little <em>space.</em></h2><button className="button-light" onClick={goBooking}>Explore your dates <ArrowUpRight size={15} /></button></div><span className="banner-note">WE’LL TAKE IT FROM HERE.</span></section>

      <section className="contact-section section-pad" id="contact"><div className="contact-left reveal"><Eyebrow>THE BEGINNING OF SOMETHING</Eyebrow><h2>Tell us what<br />you’re <em>dreaming of.</em></h2><p>Planning a special stay, or simply have a question? Our hosts would love to hear from you.</p><a className="contact-email" href="mailto:stay@aureliahimalaya.example">stay@aureliahimalaya.example <ArrowUpRight size={15} /></a><span className="contact-address">SOLUKHUMBU, NEPAL<br />+977 1 452 6789</span></div><div className="contact-right reveal">{inquirySent ? <div className="success-state"><span className="success-icon"><Check size={22} /></span><h3>A note, received.</h3><p>One of our hosts will be in touch soon. We look forward to dreaming this up with you.</p><button className="text-link" onClick={() => setInquirySent(false)}>SEND ANOTHER NOTE <ArrowRight size={14} /></button></div> : <form className="inquiry-form" onSubmit={(e) => { e.preventDefault(); setInquirySent(true) }}><div className="form-heading"><span className="eyebrow">WRITE TO OUR HOSTS</span><span>WE’LL BE IN TOUCH SHORTLY</span></div><label>Your name<input required name="name" autoComplete="name" placeholder="How shall we address you?" /></label><label>Email address<input required type="email" name="email" autoComplete="email" placeholder="A way to reach you" /></label><label>What’s on your mind?<textarea required name="message" rows={3} placeholder="Tell us a little about what you have in mind…" /></label><button className="form-submit" type="submit">SEND YOUR NOTE <ArrowUpRight size={15} /></button></form>}</div></section>
    </main>

    <footer className="footer"><div className="footer-top"><a href="#home" className="footer-brand"><span className="brand-mark">A<span>·</span></span><span className="brand-name">AURELIA<small>HIMALAYAN RETREATS</small></span></a><p>FIND YOUR WAY HERE<br />SOLUKHUMBU, NEPAL · 27°49′ N</p><a className="back-top" href="#home">BACK TO THE BEGINNING <ArrowUpRight size={14} /></a></div><div className="footer-main"><div className="footer-tagline">THE MOUNTAINS<br />MAKE <em>ROOM.</em></div><div className="footer-links"><div><span className="eyebrow">EXPLORE</span><a href="#story">Our story</a><a href="#stay">Your stay</a><a href="#experiences">Experiences</a><a href="#gallery">Aurelia, as it is</a></div><div><span className="eyebrow">GET IN TOUCH</span><a href="mailto:stay@aureliahimalaya.example">Write to our hosts</a><a href="#contact">Getting here</a><a href="#contact">Thoughtful travel</a><a href="#contact">Careers</a></div><div><span className="eyebrow">A LITTLE SOMETHING</span>{newsletterSent ? <span className="newsletter-done"><Check size={14} /> YOU’RE ON THE LIST</span> : <form className="newsletter" onSubmit={(e) => { e.preventDefault(); setNewsletterSent(true) }}><label className="sr-only" htmlFor="newsletter-email">Email address for occasional notes</label><input id="newsletter-email" type="email" required placeholder="Your email address" /><button type="submit" aria-label="Subscribe to occasional notes"><ArrowRight size={15} /></button></form>}<span className="newsletter-note">An occasional note from the mountains.</span><a className="social-link" href="https://instagram.com" target="_blank" rel="noreferrer"><Camera size={15} /> AURELIAHIMALAYA <ArrowUpRight size={12} /></a></div></div></div><div className="footer-bottom"><span>© 2025 AURELIA HIMALAYAN RETREATS</span><span>CONSIDERED WITH CARE · NEPAL</span><span>TERMS&nbsp;&nbsp; · &nbsp;&nbsp;PRIVACY</span></div></footer>

    <AnimatePresence>{selected !== null && <motion.div className="modal-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelected(null)}><motion.div className="stay-modal" role="dialog" aria-modal="true" aria-labelledby="stay-modal-title" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} onClick={(e) => e.stopPropagation()}><button className="modal-close" onClick={() => setSelected(null)} aria-label="Close"><X size={20} /></button><div className="modal-image"><img src={stays[selected].image} alt={stays[selected].name} /><span className="modal-image-label">{stays[selected].kind}</span></div><div className="modal-details"><Eyebrow>AURELIA · YOUR STAY</Eyebrow><h2 id="stay-modal-title">{stays[selected].name}</h2><div className="stay-modal-meta">{stays[selected].guests}&nbsp;&nbsp;·&nbsp;&nbsp;{stays[selected].bed}&nbsp;&nbsp;·&nbsp;&nbsp;{stays[selected].area}</div><p>{stays[selected].detail}</p><div className="modal-price">FROM NPR {stays[selected].price.toLocaleString()} <small>PER NIGHT</small></div><button className="button-dark" onClick={() => { setSelected(null); goBooking() }}>ASK ABOUT THIS STAY <ArrowUpRight size={15} /></button></div></motion.div></motion.div>}</AnimatePresence>

    <AnimatePresence>{booking && <motion.div className="modal-scrim book-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setBooking(false)}><motion.div className="booking-modal" role="dialog" aria-modal="true" aria-labelledby="booking-title" initial={{ y: 25, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 18, opacity: 0 }} onClick={(e) => e.stopPropagation()}><button className="modal-close" onClick={() => setBooking(false)} aria-label="Close"><X size={19} /></button>{booked ? <div className="booking-success"><span className="success-icon"><Check size={22} /></span><Eyebrow>THE GOOD PART STARTS NOW</Eyebrow><h2 id="booking-title">We’ll find your<br /><em>mountain moment.</em></h2><p>Your availability request is on its way to our hosts. We’ll be in touch to make it yours.</p><button className="button-dark" onClick={() => setBooking(false)}>BACK TO AURELIA <ArrowRight size={14} /></button><small>DEMO BOOKING · NO PAYMENT TAKEN</small></div> : <><div className="booking-modal-heading"><Eyebrow>AURELIA · RESERVATIONS</Eyebrow><h2 id="booking-title">Your place in<br /><em>the mountains.</em></h2><p>Tell us a little about when you’d like to come. Our hosts will look after the rest.</p></div><form className="booking-form" onSubmit={(e) => { e.preventDefault(); if (!available) setAvailable(true); else setBooked(true) }}><div className="booking-dates"><label>ARRIVAL<input type="date" required min={today} value={from} onChange={(e) => { setFrom(e.target.value); if (to && e.target.value >= to) setTo('') }} /></label><span className="date-dash">—</span><label>DEPARTURE<input type="date" required min={from ? new Date(new Date(from).getTime() + 86400000).toISOString().slice(0, 10) : today} value={to} onChange={(e) => setTo(e.target.value)} /></label></div><div className="booking-counter"><div><span className="eyebrow">GUESTS</span><span className="counter-label">The people joining you</span></div><div className="counter-controls"><button type="button" aria-label="Remove a guest" disabled={guests <= 1} onClick={() => setGuests(guests - 1)}><Minus size={13} /></button><span>{guests}</span><button type="button" aria-label="Add a guest" disabled={guests >= 10} onClick={() => setGuests(guests + 1)}><Plus size={13} /></button></div></div><div className="booking-counter"><div><span className="eyebrow">ROOMS</span><span className="counter-label">Your own little corner</span></div><div className="counter-controls"><button type="button" aria-label="Remove a room" disabled={rooms <= 1} onClick={() => setRooms(rooms - 1)}><Minus size={13} /></button><span>{rooms}</span><button type="button" aria-label="Add a room" disabled={rooms >= 5} onClick={() => setRooms(rooms + 1)}><Plus size={13} /></button></div></div>{available && <><div className="available-heading"><Eyebrow>AVAILABLE FOR YOUR DATES</Eyebrow><span>DEMO ROOM INVENTORY</span></div><div className="available-list">{stays.map((stay,i)=><button type="button" key={stay.name} className={`available-room ${bookingStay===i?"selected":""}`} onClick={()=>setBookingStay(i)}><img src={stay.image} alt="" /><span className="available-room-name">{stay.name}<small>{stay.guests} · {stay.area}</small></span><span className="available-room-price">NPR {stay.price}<small>/ NIGHT</small></span><span className="room-radio">{bookingStay===i && <Check size={12}/>}</span></button>)}</div><label className="booking-email">YOUR EMAIL<input required type="email" autoComplete="email" placeholder="So our hosts can reach you" /></label></>}<button className="button-dark booking-submit" type="submit">{available ? "REQUEST THIS STAY" : "SHOW AVAILABLE STAYS"} <ArrowUpRight size={15} /></button><span className="booking-demo-note">DEMO AVAILABILITY · NO PAYMENT TAKEN</span></form><div className="booking-modal-image"><img src={photos.hero} alt="Clouds settling into a Himalayan valley" /></div></>}</motion.div></motion.div>}</AnimatePresence>

    <AnimatePresence>{lightbox !== null && <motion.div className="lightbox" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setLightbox(null)}><button className="lightbox-close" onClick={() => setLightbox(null)} aria-label="Close full image"><X size={22} /></button><button className="lightbox-arrow lightbox-prev" onClick={(e) => { e.stopPropagation(); stepGallery(-1) }} aria-label="Previous image"><ArrowLeft size={20} /></button><AnimatePresence mode="wait" initial={false}><motion.img key={lightbox} src={gallery[lightbox].img} alt={gallery[lightbox].alt} initial={{ opacity: 0, scale: .985, x: galleryDirection * 24 }} animate={{ opacity: 1, scale: 1, x: 0 }} exit={{ opacity: 0, scale: 1.01, x: galleryDirection * -24 }} transition={{ duration: .38, ease: [.22, .8, .2, 1] }} onTouchStart={(e) => { lightboxTouchStart.current = e.touches[0].clientX }} onTouchEnd={(e) => { const start = lightboxTouchStart.current; const delta = start === null ? 0 : e.changedTouches[0].clientX - start; if (Math.abs(delta) > 48) stepGallery(delta < 0 ? 1 : -1); lightboxTouchStart.current = null }} onClick={(e) => e.stopPropagation()} /></AnimatePresence><div className="lightbox-caption"><span>0{lightbox + 1} / 0{gallery.length}&nbsp; · &nbsp;{gallery[lightbox].alt}</span><span>USE ← → TO BROWSE</span></div><button className="lightbox-arrow lightbox-next" onClick={(e) => { e.stopPropagation(); stepGallery(1) }} aria-label="Next image"><ArrowRight size={20} /></button></motion.div>}</AnimatePresence>
  </>
}
export default App




