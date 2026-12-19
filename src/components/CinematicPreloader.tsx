import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { useReducedMotion } from 'framer-motion'
import './CinematicPreloader.css'

type Props = { heroImage: string; onComplete: () => void }

const stages = [
  { at: 0, label: 'DISCOVERING THE HIMALAYAS' },
  { at: 48, label: 'PREPARING YOUR EXPERIENCE' },
  { at: 84, label: 'WELCOME TO AURELIA' },
]

export default function CinematicPreloader({ heroImage, onComplete }: Props) {
  const [progress, setProgress] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const stageLabel = useRef<HTMLSpanElement>(null)
  const counter = useRef({ value: 0 })
  const hasExited = useRef(false)
  const prefersReducedMotion = useReducedMotion()

  useLayoutEffect(() => {
    const node = root.current
    if (!node) return

    document.body.classList.add('preloader-active')
    const scope = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set('.preloader-letter, .preloader-tagline, .preloader-rule, .preloader-progress', { opacity: 1, y: 0, filter: 'blur(0px)' })
        gsap.set('.preloader-range path', { strokeDashoffset: 0, opacity: .55 })
        return
      }

      const reveal = gsap.timeline({ defaults: { ease: 'power3.out' } })
      reveal.fromTo('.preloader-letter', { yPercent: 115, opacity: 0, filter: 'blur(9px)' }, { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 1.15, stagger: .075 }, .28)
        .fromTo('.preloader-tagline', { opacity: 0, letterSpacing: '.48em', y: 8 }, { opacity: 1, letterSpacing: '.34em', y: 0, duration: 1.1 }, .78)
        .fromTo('.preloader-rule', { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 1.25, ease: 'power2.inOut' }, 1.1)
        .fromTo('.preloader-progress', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .85 }, .95)
        .fromTo('.preloader-coordinates', { opacity: 0 }, { opacity: 1, duration: 1 }, 1.25)

      gsap.fromTo('.preloader-range path', { strokeDashoffset: 1, opacity: 0 }, {
        strokeDashoffset: 0, opacity: (i) => i === 1 ? .29 : .58, duration: (i) => i === 1 ? 3.1 : 2.35,
        stagger: .22, delay: .15, ease: 'power2.inOut',
      })
      gsap.to('.preloader-haze-one', { xPercent: 9, duration: 13, repeat: -1, yoyo: true, ease: 'sine.inOut' })
      gsap.to('.preloader-haze-two', { xPercent: -11, yPercent: 4, duration: 17, repeat: -1, yoyo: true, ease: 'sine.inOut' })
      gsap.to('.preloader-atmosphere', { opacity: .78, duration: 3.4, repeat: -1, yoyo: true, ease: 'sine.inOut' })
    }, node)

    let disposed = false
    let domReady = document.readyState !== 'loading'
    let imageReady = false
    let fontsReady = !('fonts' in document)
    let pageReady = document.readyState === 'complete'
    let timeout = 0
    let completeDelay: gsap.core.Tween | undefined
    let progressTween: gsap.core.Tween | undefined
    let exitTimeline: gsap.core.Timeline | undefined
    const weights = [20, 45, 20, 15]

    const exit = () => {
      if (disposed || hasExited.current) return
      hasExited.current = true
      window.clearTimeout(timeout)
      sessionStorage.setItem('aurelia-intro-seen', '1')
      if (prefersReducedMotion) { onComplete(); return }
      exitTimeline = gsap.timeline({ onComplete }).to('.preloader-progress, .preloader-tagline, .preloader-rule, .preloader-coordinates', {
        opacity: 0, y: -10, filter: 'blur(5px)', duration: .42, stagger: .055, ease: 'power2.in',
      }).to('.preloader-letter', { opacity: 0, yPercent: -65, filter: 'blur(9px)', duration: .58, stagger: .035, ease: 'power2.in' }, '-=.16')
        .to('.preloader-range', { opacity: 0, scale: 1.025, duration: .72, ease: 'power2.inOut' }, '-=.33')
        .to(node, { clipPath: 'inset(0 0 100% 0)', duration: 1.28, ease: 'power4.inOut' }, '-=.05')
    }

    const updateProgress = () => {
      if (disposed) return
      const target = (domReady ? weights[0] : 0) + (imageReady ? weights[1] : 0) + (fontsReady ? weights[2] : 0) + (pageReady ? weights[3] : 0)
      progressTween?.kill()
      progressTween = gsap.to(counter.current, {
        value: target, duration: prefersReducedMotion ? 0 : .8, ease: 'power2.out',
        onUpdate: () => setProgress(Math.round(counter.current.value)),
        onComplete: () => {
          if (target === 100 && !hasExited.current) {
            if (prefersReducedMotion) exit()
            else completeDelay = gsap.delayedCall(.72, exit)
          }
        },
      })
    }
    const onDomReady = () => { domReady = true; updateProgress() }
    const onPageReady = () => { pageReady = true; updateProgress() }

    if (!domReady) document.addEventListener('DOMContentLoaded', onDomReady, { once: true })
    if (!pageReady) window.addEventListener('load', onPageReady, { once: true })
    const image = new Image()
    const onImageReady = () => { imageReady = true; updateProgress() }
    image.addEventListener('load', onImageReady, { once: true })
    image.addEventListener('error', onImageReady, { once: true })
    image.src = heroImage
    if (image.complete) onImageReady()
    if (document.fonts) document.fonts.ready.then(() => { fontsReady = true; updateProgress() }).catch(() => { fontsReady = true; updateProgress() })

    timeout = window.setTimeout(() => {
      domReady = imageReady = fontsReady = pageReady = true
      updateProgress()
    }, 9000)
    updateProgress()

    return () => {
      disposed = true
      window.clearTimeout(timeout)
      completeDelay?.kill()
      progressTween?.kill()
      exitTimeline?.kill()
      document.removeEventListener('DOMContentLoaded', onDomReady)
      window.removeEventListener('load', onPageReady)
      image.removeEventListener('load', onImageReady)
      image.removeEventListener('error', onImageReady)
      image.src = ''
      scope.revert()
      document.body.classList.remove('preloader-active')
    }
  }, [heroImage, onComplete, prefersReducedMotion])

  const stage = [...stages].reverse().find((item) => progress >= item.at)?.label ?? stages[0].label
  useLayoutEffect(() => {
    if (!stageLabel.current) return
    if (prefersReducedMotion) { gsap.set(stageLabel.current, { opacity: 1, y: 0 }); return }
    const transition = gsap.fromTo(stageLabel.current, { opacity: 0, y: 5, filter: 'blur(3px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: .5, ease: 'power2.out' })
    return () => { transition.kill() }
  }, [stage, prefersReducedMotion])

  return <div className="aurelia-preloader" ref={root} role="status" aria-live="polite" aria-label={`AURELIA loading, ${progress}%`}>
    <div className="preloader-grain" aria-hidden="true" />
    <div className="preloader-atmosphere" aria-hidden="true" />
    <div className="preloader-haze preloader-haze-one" aria-hidden="true" />
    <div className="preloader-haze preloader-haze-two" aria-hidden="true" />
    <svg className="preloader-range" viewBox="0 0 1600 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path pathLength="1" d="M-60 454 82 353l77 38 105-104 64 44 128-142 75 75 130-188 61 67 129-104 110 132 95-70 109 113 88-51 151 107 112-70 166 105" />
      <path pathLength="1" d="M-50 520 118 439l113 53 140-76 98 56 135-76 98 48 138-88 113 77 116-51 121 55 133-61 169 71" />
      <path pathLength="1" d="M-40 586q208-83 390-19t344-13q230-74 432 7t410-20q167-48 252 9" />
      <path pathLength="1" d="m394 330 52 22 45-20m57-91 48 39 44-34m79-105 41 48 45-36m74 33 50 55 45-28m107 68 42 38 43-21m113 52 55 44 46-25" />
    </svg>
    <div className="preloader-composition">
      <span className="preloader-monogram" aria-hidden="true">A<span>·</span></span>
      <div className="preloader-wordmark" aria-label="AURELIA">{'AURELIA'.split('').map((letter, i) => <span className="preloader-letter" aria-hidden="true" key={`${letter}-${i}`}>{letter}</span>)}</div>
      <div className="preloader-tagline">HIMALAYAN LUXURY RETREATS</div>
      <div className="preloader-rule" aria-hidden="true" />
      <span className="preloader-coordinates">SOLUKHUMBU&nbsp; · &nbsp;NEPAL&nbsp; · &nbsp;2,860 M</span>
    </div>
    <div className="preloader-progress">
      <div className="preloader-stage"><span className="preloader-stage-dot" /><span ref={stageLabel}>{stage}</span></div>
      <div className="preloader-progress-row"><span className="preloader-track"><span style={{ transform: `scaleX(${progress / 100})` }} /></span><span className="preloader-percent">{String(progress).padStart(2, '0')}<i>%</i></span></div>
      <div className="preloader-foot"><span>A PRIVATE WORLD ABOVE THE CLOUDS</span><span>27°49′ N&nbsp; · &nbsp;86°43′ E</span></div>
    </div>
    <span className="preloader-side-note" aria-hidden="true">AURELIA&nbsp;&nbsp; / &nbsp;&nbsp;HIMALAYAN RETREATS</span>
  </div>
}
