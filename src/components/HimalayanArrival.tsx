import { useEffect, useRef, useState } from 'react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from 'framer-motion'
import './HimalayanArrival.css'

gsap.registerPlugin(ScrollTrigger)

type Point = 'kathmandu' | 'aurelia'

export default function HimalayanArrival() {
  const section = useRef<HTMLElement>(null)
  const [activePoint, setActivePoint] = useState<Point>('aurelia')
  const [showSteps, setShowSteps] = useState(false)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const scope = gsap.context(() => {
      if (reduceMotion) {
        gsap.set('.arrival-route', { strokeDashoffset: 0 })
        gsap.set('.arrival-intro, .arrival-stats, .arrival-place', { autoAlpha: 1, y: 0 })
        return
      }
      gsap.fromTo('.arrival-route', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.1, ease: 'power2.inOut', scrollTrigger: { trigger: section.current, start: 'top 60%', once: true } })
      gsap.fromTo('.arrival-range', { opacity: .25, y: 22 }, { opacity: 1, y: 0, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: section.current, start: 'top 68%', once: true } })
      gsap.fromTo('.arrival-intro, .arrival-stats', { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: .9, stagger: .13, ease: 'power3.out', scrollTrigger: { trigger: section.current, start: 'top 70%', once: true } })
      gsap.fromTo('.arrival-place', { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: .7, stagger: .2, delay: .5, ease: 'power2.out', scrollTrigger: { trigger: section.current, start: 'top 60%', once: true } })
      gsap.to('.arrival-pin-pulse', { scale: 2.7, opacity: 0, duration: 2.1, repeat: -1, ease: 'power1.out' })
    }, section)
    return () => scope.revert()
  }, [reduceMotion])

  const keyActivate = (point: Point) => (event: React.KeyboardEvent<SVGGElement>) => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setActivePoint(point) }
  }

  return <section className="arrival-section" ref={section} aria-labelledby="arrival-title">
    <div className="arrival-atmosphere" aria-hidden="true" />
    <div className="arrival-map-grid" aria-hidden="true" />
    <svg className="arrival-map" viewBox="0 0 1440 780" preserveAspectRatio="none" role="group" aria-label="An illustrated flight route from Kathmandu to AURELIA in the Himalayas">
      <defs>
        <linearGradient id="himalayaFill" x1="0" x2="1" y1="1" y2="0"><stop offset="0" stopColor="#a6b9bb" stopOpacity=".02"/><stop offset=".62" stopColor="#a6b9bb" stopOpacity=".15"/><stop offset="1" stopColor="#d8c7a5" stopOpacity=".19"/></linearGradient>
        <linearGradient id="arrivalPath" x1="0" x2="1"><stop offset="0" stopColor="#95b1b7"/><stop offset="1" stopColor="#d8c7a5"/></linearGradient>
        <filter id="routeGlow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5"/></filter>
      </defs>
      <g className="arrival-longitudes" aria-hidden="true"><path d="M170 0Q305 380 170 780M420 0Q505 380 420 780M680 0Q700 380 680 780M940 0Q895 380 940 780M1200 0Q1090 380 1200 780M0 170Q720 270 1440 170M0 390Q720 390 1440 390M0 610Q720 510 1440 610"/></g>
      <g className="arrival-range">
        <path className="arrival-mass" d="M555 780 618 665 676 628 718 565 753 597 797 506 831 540 880 430 924 480 977 355 1011 398 1056 299 1090 357 1138 263 1171 318 1225 220 1267 280 1317 196 1354 254 1418 161 1478 235 1510 780Z" fill="url(#himalayaFill)"/>
        <path d="M590 702 656 650 697 584 754 614 798 530 842 564 883 454 926 501 979 382 1017 424 1058 326 1094 384 1139 291 1175 348 1227 251 1268 311 1318 227 1354 286 1417 194 1475 265"/>
        <path d="M644 736 701 680 731 626 783 649 824 576 864 607 902 507 943 541 991 433 1031 464 1070 383 1105 432 1149 346 1185 396 1236 308 1278 359 1327 283 1367 333 1425 255 1470 305"/>
        <path d="M770 745 808 698 851 665 895 683 931 614 970 640 1015 544 1054 568 1091 484 1130 522 1170 438 1205 474 1252 392 1294 426 1346 345 1386 390 1441 318 1480 354"/>
        <path className="arrival-snow-line" d="m948 383 31-28 32 43 47-99 33 47 46-83 35 55 54-98 40 55 51-82 43 53 57-88"/>
        <path className="arrival-snow-line" d="m1041 456 30-27 32 37 41-66 36 43 41-60 34 41 48-61 40 36 47-54 41 35 49-56"/>
      </g>
      <path className="arrival-route-halo" d="M490 568C580 520 595 430 675 389S890 317 1091 224"/>
      <path className="arrival-route" pathLength="1" d="M490 568C580 520 595 430 675 389S890 317 1091 224"/>
      <g className={`arrival-pin arrival-pin-origin ${activePoint === 'kathmandu' ? 'is-active' : ''}`} role="button" tabIndex={0} aria-label="Starting point, Kathmandu" onClick={() => setActivePoint('kathmandu')} onKeyDown={keyActivate('kathmandu')} onMouseEnter={() => setActivePoint('kathmandu')}>
        <circle className="arrival-pin-pulse" cx="490" cy="568" r="9"/><circle className="arrival-pin-ring" cx="490" cy="568" r="17"/><circle className="arrival-pin-core" cx="490" cy="568" r="4.5"/>
      </g>
      <g className={`arrival-pin arrival-pin-destination ${activePoint === 'aurelia' ? 'is-active' : ''}`} role="button" tabIndex={0} aria-label="Arrival, AURELIA in Solukhumbu" onClick={() => setActivePoint('aurelia')} onKeyDown={keyActivate('aurelia')} onMouseEnter={() => setActivePoint('aurelia')}>
        <circle className="arrival-destination-ring" cx="1091" cy="224" r="17"/><circle className="arrival-destination-core" cx="1091" cy="224" r="5"/>
      </g>
      <g className={`arrival-place arrival-place-origin ${activePoint === 'kathmandu' ? 'is-active' : ''}`}><text x="445" y="616" className="arrival-place-kicker">STARTING POINT</text><text x="445" y="641" className="arrival-place-name">KATHMANDU, NEPAL</text><text x="445" y="661" className="arrival-place-coord">27°42′ N&nbsp; · &nbsp;85°19′ E</text></g>
      <g className={`arrival-place arrival-place-destination ${activePoint === 'aurelia' ? 'is-active' : ''}`}><text x="1121" y="205" className="arrival-place-kicker">YOUR DESTINATION</text><text x="1121" y="231" className="arrival-place-name">AURELIA</text><text x="1121" y="251" className="arrival-place-coord">SOLUKHUMBU&nbsp; · &nbsp;NEPAL</text></g>
      <text x="801" y="506" className="arrival-map-note">THE HIMALAYAS</text>
      <text x="673" y="299" className="arrival-map-coordinate">28° N</text><text x="1296" y="540" className="arrival-map-coordinate">86° E</text>
    </svg>
    <div className="arrival-topline"><span className="arrival-eyebrow">A PRIVATE JOURNEY INTO THE HIMALAYA</span><span className="arrival-index">27°49′ N&nbsp; / &nbsp;86°43′ E</span></div>
    <div className="arrival-intro"><h2 id="arrival-title">The way up<br />changes <em>everything.</em></h2><p>Leave the familiar behind. We’ll bring you the rest of the way, with the mountains as your first welcome.</p><button className="arrival-details-toggle" onClick={() => setShowSteps(!showSteps)} aria-expanded={showSteps}>{showSteps ? 'CLOSE YOUR ARRIVAL' : 'A CLOSER LOOK'} <ArrowDownRight size={15}/></button></div>
    <div className={`arrival-stats ${showSteps ? 'arrival-stats-expanded' : ''}`}>
      {showSteps ? <div className="arrival-steps"><div><span>01</span><p><b>Arrive in Kathmandu</b><small>Your AURELIA host welcomes you and helps you settle in.</small></p></div><div><span>02</span><p><b>Take to the mountains</b><small>Private helicopter transfers are arranged around weather and your itinerary.</small></p></div><div><span>03</span><p><b>Land somewhere extraordinary</b><small>Our team is there to greet you at the final approach.</small></p></div></div> : <><div className="arrival-stat-head"><span className="arrival-stat-kicker">{activePoint === 'aurelia' ? 'THE JOURNEY TO AURELIA' : 'YOUR JOURNEY BEGINS HERE'}</span><span className="arrival-live-dot"/></div><div className="arrival-stat-primary"><span>BY PRIVATE HELICOPTER</span><strong>≈ 45 <i>MIN</i></strong></div><div className="arrival-stat-bottom"><div><span>APPROX. DISTANCE</span><b>140 KM</b></div><div><span>YOUR ALTITUDE</span><b>2,860 M</b></div></div><span className="arrival-demo-note">TRANSFER ARRANGEMENTS ARE WEATHER DEPENDENT</span></>}
    </div>
    <span className="arrival-side-caption">AURELIA&nbsp; / &nbsp;SOLUKHUMBU, NEPAL</span>
    <a className="arrival-next" href="#experiences" aria-label="Continue to experiences"><span>CONTINUE THE JOURNEY</span><ArrowUpRight size={14}/></a>
  </section>
}

