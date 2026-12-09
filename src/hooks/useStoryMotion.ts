import { useCallback, useLayoutEffect, useRef } from 'react'
import type { RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { storyConfig } from '../content/story'

interface Options {
  root: RefObject<HTMLDivElement | null>
  started: boolean
  revealed: boolean
  reduced: boolean
  onChapter: (index: number) => void
}

type MotionKind =
  | 'sketch'
  | 'ink'
  | 'decor'
  | 'eyebrow'
  | 'fragments'
  | 'index'
  | 'lift'
  | 'line'
  | 'meta'
  | 'ornament'
  | 'parallax'
  | 'soft'
  | 'thread'
  | 'words'
type PendingTrigger = { target: HTMLElement; animation: gsap.core.Animation }
type DirectionalMotion = PendingTrigger & { playAt: number; reverseAt: number }
type DirectionalMotionController = { add: (motions: PendingTrigger[]) => void }

export function useBouquetMotion(root: RefObject<HTMLElement | null>, reduced: boolean) {
  const bloom = useRef<gsap.core.Timeline | null>(null)
  useLayoutEffect(() => {
    if (!root.current || reduced) return
    gsap.registerPlugin(ScrollTrigger)
    const context = gsap.context(() => {
      const timeline = gsap.timeline({ paused: true })
      bloom.current = timeline
      timeline
        .fromTo(
          '.bouquet-stem',
          { strokeDasharray: 1, strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: 2.8, stagger: 0.13, ease: 'power2.inOut' },
          0,
        )
        .fromTo(
          '.bouquet-leaf',
          { scale: 0, rotation: -30 },
          { scale: 1, rotation: 0, duration: 1.8, stagger: 0.09, ease: 'back.out(1.4)' },
          1.3,
        )
        .fromTo(
          '.bouquet-base',
          { opacity: 0, scale: 0.6 },
          { opacity: 1, scale: 1, duration: 1.5, ease: 'back.out(1.3)' },
          2,
        )
      const flowers = gsap.utils.toArray<SVGGElement>('.bouquet-flower', root.current)
      ;[2, 1, 3, 0, 4, 5, 6].forEach((flowerIndex, order) => {
        const flower = flowers[flowerIndex]
        if (!flower) return
        const start = 2.5 + order * 0.45
        timeline
          .fromTo(
            flower.querySelectorAll('.bouquet-petal-outer'),
            { scaleX: 0.12, scaleY: 0.04, rotation: -16 },
            { scaleX: 1, scaleY: 1, rotation: 0, duration: 2.8, stagger: 0.07, ease: 'power2.out' },
            start,
          )
          .fromTo(
            flower.querySelectorAll('.bouquet-petal-inner'),
            { scale: 0.05, rotation: 24 },
            { scale: 1, rotation: 0, duration: 2.3, stagger: 0.09, ease: 'back.out(1.15)' },
            start + 0.5,
          )
          .fromTo(
            flower.querySelector('.bouquet-center'),
            { scale: 0 },
            { scale: 1, duration: 1.2, ease: 'back.out(1.8)' },
            start + 1.2,
          )
        gsap.to(flower, {
          rotation: flowerIndex % 2 ? -2 : 2,
          y: -2,
          duration: 3.5 + order * 0.3,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          scrollTrigger: {
            trigger: root.current,
            start: 'top bottom',
            end: 'bottom top',
            toggleActions: 'play pause resume pause',
          },
        })
      })
      timeline.fromTo(
        '.bouquet-mote',
        { opacity: 0, scale: 0 },
        { opacity: 0.7, scale: 1, duration: 2, stagger: 0.08, ease: 'sine.out' },
        4,
      )
      ScrollTrigger.create({
        trigger: root.current?.querySelector('.bouquet-stage'),
        start: 'top 70%',
        once: true,
        onEnter: () => timeline.play(),
      })
      gsap.to('.bouquet-mote', {
        y: -32,
        x: i => (i % 2 ? 12 : -12),
        duration: 4,
        stagger: 0.21,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        scrollTrigger: {
          trigger: root.current,
          start: 'top bottom',
          end: 'bottom top',
          toggleActions: 'play pause resume pause',
        },
      })
    }, root)
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => {
      cancelAnimationFrame(frame)
      context.revert()
      bloom.current = null
    }
  }, [root, reduced])
  return useCallback(() => {
    bloom.current?.restart()
  }, [])
}

function createMotion(
  target: HTMLElement,
  kind: MotionKind,
  paused = true,
  measuredOpacity?: number,
) {
  const timeline = gsap.timeline({ paused })
  const endOpacity =
    measuredOpacity ?? (Number.parseFloat(window.getComputedStyle(target).opacity) || 1)
  const fromTo = (
    targets: gsap.TweenTarget,
    fromVars: gsap.TweenVars,
    toVars: gsap.TweenVars,
    position = 0,
  ) => timeline.fromTo(targets, fromVars, toVars, position)
  const addLine = (line: HTMLElement, position = 0, duration = 0.8) => {
    fromTo(
      line,
      { scaleX: 0, transformOrigin: 'left center' },
      {
        scaleX: 1,
        duration,
        ease: 'power1.out',
      },
      position,
    )
  }

  switch (kind) {
    case 'sketch': {
      const profile = target.dataset.sketch
      const bounds = target.getBoundingClientRect()
      const outside =
        bounds.left < window.innerWidth / 2
          ? -bounds.right - 32
          : window.innerWidth - bounds.left + 32
      const entries: Record<string, gsap.TweenVars> = {
        editorial: { scale: 2.2, rotation: -24, y: -65 },
        keepsakes: { rotation: -42, y: 100, scale: 0.65, transformOrigin: '50% 100%' },
        quotation: { x: outside, rotation: -15, y: 25 },
        realization: { scaleX: 0.05, rotation: -12, transformOrigin: 'left center' },
        horizon: { y: 95, rotation: 12 },
        letter: { rotationX: 75, y: -45, scale: 0.7, transformPerspective: 500 },
        quiet: { y: 65, scale: 0.55, rotation: 35 },
        confession: { scale: 0.15, rotation: -30, y: 40 },
        closing: { scaleY: 0.1, rotation: -18, transformOrigin: '20% 100%' },
        flight: { x: outside, y: -60, rotation: outside < 0 ? 28 : -28, scale: 0.7 },
      }
      fromTo(
        target,
        { ...entries[profile ?? 'quiet'], opacity: 0 },
        {
          x: 0,
          y: 0,
          scale: 1,
          scaleX: 1,
          scaleY: 1,
          rotation: 0,
          rotationX: 0,
          opacity: endOpacity,
          duration: profile === 'flight' ? 1.65 : profile === 'quiet' ? 1.7 : 1.35,
          ease:
            profile === 'editorial'
              ? 'bounce.out'
              : profile === 'confession'
                ? 'elastic.out(1, 0.5)'
                : profile === 'quiet'
                  ? 'sine.out'
                  : 'back.out(1.5)',
        },
      )
      break
    }
    case 'ink':
      fromTo(
        target.querySelectorAll('path'),
        { strokeDasharray: 1, strokeDashoffset: 1 },
        { strokeDashoffset: 0, duration: 1.8, stagger: 0.15, ease: 'power1.inOut' },
      )
      break
    case 'decor':
      if (target.closest('.hero-stage')) {
        fromTo(
          target,
          { opacity: 0, scale: 0.92, rotation: -5 },
          {
            opacity: 0.7,
            scale: 1,
            rotation: 0,
            duration: 1.2,
            delay: 0.18,
            ease: 'power1.out',
          },
        )
      } else {
        fromTo(
          target,
          { y: 18, scale: 0.92, rotation: -4, opacity: 0 },
          {
            y: 0,
            scale: 1,
            rotation: 0,
            opacity: endOpacity,
            duration: 1.1,
            ease: 'power1.out',
          },
        )
      }
      break
    case 'eyebrow': {
      fromTo(
        target,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: 'power1.out',
        },
      )
      const rule = target.querySelector<HTMLElement>('.eyebrow-rule')
      if (rule) addLine(rule, target.closest('.hero-stage') ? 0.1 : 0, 0.8)
      break
    }
    case 'fragments': {
      fromTo(
        target,
        { y: 22, scale: 0.97, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.9,
          ease: 'power1.out',
        },
      )
      const rows = target.querySelectorAll<HTMLElement>('.fragment-slot')
      if (rows.length)
        fromTo(
          rows,
          { y: 18, opacity: 0, rotation: index => (index % 2 ? 1.2 : -1.2) },
          {
            y: 0,
            opacity: 1,
            rotation: 0,
            duration: 0.92,
            stagger: 0.12,
            ease: 'power1.out',
          },
          0.04,
        )
      break
    }
    case 'index': {
      fromTo(
        target,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: 'power1.out',
        },
      )
      const divider = target.querySelector<HTMLElement>('.chapter-index-divider')
      if (divider) addLine(divider)
      const smallRule = target.querySelector<HTMLElement>('.chapter-index-count i')
      if (smallRule) addLine(smallRule, 0.08)
      break
    }
    case 'line':
      addLine(target)
      break
    case 'meta': {
      const isHero = Boolean(target.closest('.hero-stage'))
      fromTo(
        target,
        { y: 18, opacity: isHero ? Math.min(endOpacity, 0.55) : 0 },
        {
          y: 0,
          opacity: endOpacity,
          duration: 0.9,
          ease: 'power1.out',
        },
      )
      const divider = target.querySelector<HTMLElement>('.journey-meta-divider')
      if (divider) addLine(divider)
      break
    }
    case 'ornament':
      fromTo(
        target,
        { y: 18, scale: 0.92, rotation: -4, opacity: 0 },
        {
          y: 0,
          scale: 1,
          rotation: 0,
          opacity: endOpacity,
          duration: 1.1,
          ease: 'power1.out',
        },
      )
      break
    case 'soft': {
      const isHero = Boolean(target.closest('.hero-stage'))
      fromTo(
        target,
        { y: 18, opacity: isHero ? Math.min(endOpacity, 0.55) : 0 },
        {
          y: 0,
          opacity: endOpacity,
          duration: 0.9,
          ease: 'power1.out',
        },
      )
      if (target.classList.contains('scroll-cue')) {
        const cueLine = target.querySelector<HTMLElement>('.scroll-cue-line')
        if (cueLine)
          timeline.fromTo(
            cueLine,
            { scaleY: 0, transformOrigin: 'center top' },
            {
              scaleY: 1,
              duration: 0.8,
              ease: 'power1.out',
            },
            0.08,
          )
      }
      break
    }
    case 'thread':
      fromTo(
        target,
        { scaleY: 0, transformOrigin: 'top center', opacity: 0 },
        {
          scaleY: 1,
          opacity: endOpacity,
          duration: 1.15,
          ease: 'power1.out',
        },
      )
      break
    case 'words': {
      const words = target.querySelectorAll<HTMLElement>('.motion-word')
      const isHero = Boolean(target.closest('.hero-stage'))
      if (words.length && isHero)
        fromTo(
          words,
          { y: 54, opacity: 0, rotation: 2.5 },
          {
            y: 0,
            opacity: 1,
            rotation: 0,
            duration: 1.1,
            stagger: 0.05,
            ease: 'power1.out',
          },
        )
      else if (words.length)
        fromTo(
          words,
          {
            y: 42,
            opacity: 0,
            rotation: index => (index % 2 ? -1.2 : 1.2),
          },
          {
            y: 0,
            opacity: 1,
            rotation: 0,
            duration: 1.05,
            stagger: 0.045,
            ease: 'power1.out',
          },
          0.025,
        )
      else
        fromTo(
          target,
          { y: 34, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1.05,
            ease: 'power1.out',
          },
        )
      break
    }
    case 'lift':
      fromTo(
        target,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: endOpacity,
          duration: 0.9,
          ease: 'power1.out',
        },
      )
      break
  }

  return timeline
}

function getLayoutTop(target: HTMLElement) {
  let top = 0
  // SVG has no offsetTop/offsetParent. Its positioned HTML wrapper supplies
  // the layout anchor without reading the animated transform.
  let current: HTMLElement | null =
    target instanceof HTMLElement ? target : (target as Element).parentElement
  while (current && current !== document.body) {
    top += current.offsetTop
    current = current.offsetParent as HTMLElement | null
  }
  return top
}

function createDirectionalMotionController(
  scrollRoot: HTMLElement,
  pending: PendingTrigger[],
): DirectionalMotionController {
  const motions: DirectionalMotion[] = pending.map(motion => ({
    ...motion,
    playAt: 0,
    reverseAt: 0,
  }))
  let playOrder: DirectionalMotion[] = []
  let reverseOrder: DirectionalMotion[] = []
  let previousScroll = window.scrollY

  const synchronize = (scrollPosition: number) => {
    for (const motion of motions) {
      const progress = motion.animation.progress()
      if (scrollPosition >= motion.playAt && (progress < 1 || motion.animation.reversed()))
        motion.animation.play()
      else if (scrollPosition <= motion.reverseAt && progress > 0) motion.animation.reverse()
    }
  }

  const measure = (scrollPosition?: number) => {
    for (const motion of motions) {
      const top = getLayoutTop(motion.target)
      motion.playAt = top - window.innerHeight * 0.88
      motion.reverseAt = top - window.innerHeight * 0.96
    }
    playOrder = [...motions].sort((a, b) => a.playAt - b.playAt)
    reverseOrder = [...motions].sort((a, b) => a.reverseAt - b.reverseAt)
    if (scrollPosition !== undefined) synchronize(scrollPosition)
  }

  const firstAfter = (items: DirectionalMotion[], key: 'playAt' | 'reverseAt', value: number) => {
    let low = 0
    let high = items.length
    while (low < high) {
      const middle = (low + high) >>> 1
      if (items[middle][key] <= value) low = middle + 1
      else high = middle
    }
    return low
  }

  const firstAtOrAfter = (
    items: DirectionalMotion[],
    key: 'playAt' | 'reverseAt',
    value: number,
  ) => {
    let low = 0
    let high = items.length
    while (low < high) {
      const middle = (low + high) >>> 1
      if (items[middle][key] < value) low = middle + 1
      else high = middle
    }
    return low
  }

  const handleScroll = (currentScroll: number) => {
    if (currentScroll > previousScroll) {
      let index = firstAfter(playOrder, 'playAt', previousScroll)
      while (index < playOrder.length && playOrder[index].playAt <= currentScroll) {
        playOrder[index].animation.play()
        index += 1
      }
    } else if (currentScroll < previousScroll) {
      let index = firstAtOrAfter(reverseOrder, 'reverseAt', currentScroll)
      while (index < reverseOrder.length && reverseOrder[index].reverseAt < previousScroll) {
        reverseOrder[index].animation.reverse()
        index += 1
      }
    }
    previousScroll = currentScroll
  }

  ScrollTrigger.create({
    trigger: scrollRoot,
    start: 'top top',
    end: 'bottom bottom',
    onRefresh: self => {
      measure(self.scroll())
      previousScroll = self.scroll()
    },
    onUpdate: self => handleScroll(self.scroll()),
  })
  measure(window.scrollY)
  previousScroll = window.scrollY

  return {
    add: newMotions => {
      motions.push(...newMotions.map(motion => ({ ...motion, playAt: 0, reverseAt: 0 })))
      measure(window.scrollY)
      previousScroll = window.scrollY
    },
  }
}

function attachScrollMotion(
  target: HTMLElement,
  kind: MotionKind,
  pendingTriggers: PendingTrigger[],
  enterImmediately = false,
  measuredBounds?: DOMRect,
  measuredOpacity?: number,
) {
  if (kind === 'parallax') {
    const section = target.closest<HTMLElement>('[data-story-section]')
    if (!section) return
    gsap.fromTo(
      target,
      { y: 55 },
      {
        y: -65,
        ease: 'none',
        scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 0.8 },
      },
    )
    return
  }

  const bounds = measuredBounds ?? target.getBoundingClientRect()
  const inViewport = bounds.bottom > 0 && bounds.top < window.innerHeight
  const alreadyAboveViewport = bounds.bottom <= 0
  const animation = createMotion(target, kind, true, measuredOpacity)
  const shouldEnterNow = enterImmediately && inViewport
  if (alreadyAboveViewport || (inViewport && !shouldEnterNow)) animation.progress(1).pause()
  else animation.progress(0).pause()
  pendingTriggers.push({ target, animation })
  if (shouldEnterNow) animation.play(0)
}

function attachSectionMotion(
  section: HTMLElement,
  reduced: boolean,
  onChapter: (index: number) => void,
  pendingTriggers: PendingTrigger[],
  enterVisibleTargets = false,
  measuredBounds?: Map<HTMLElement, DOMRect>,
  measuredOpacities?: Map<HTMLElement, number>,
) {
  ScrollTrigger.create({
    trigger: section,
    start: 'top 55%',
    end: 'bottom 55%',
    onEnter: () => onChapter(Number(section.dataset.chapter)),
    onEnterBack: () => onChapter(Number(section.dataset.chapter)),
  })
  if (reduced) return

  const targets = section.querySelectorAll<HTMLElement>('[data-motion]')
  for (const target of targets) {
    // The confession line gets its own word-level reveal after Final Click.
    if (
      target.classList.contains('scene-heading') &&
      section.classList.contains('section-confession')
    )
      continue
    attachScrollMotion(
      target,
      target.dataset.motion as MotionKind,
      pendingTriggers,
      enterVisibleTargets,
      measuredBounds?.get(target),
      measuredOpacities?.get(target),
    )
  }
}

function attachAmbientMotion(element: Element) {
  element.querySelectorAll<HTMLElement>('[data-ambient]').forEach((target, index) => {
    const section = target.closest('[data-story-section]')
    const kind = target.dataset.ambient
    const mobile = window.innerWidth < 700
    const travel = mobile ? 0.55 : 1
    const home = { x: 0, y: 0, rotation: 0, scale: 1, scaleX: 1, scaleY: 1, skewX: 0 }
    const profiles: Record<string, gsap.TweenVars[]> = {
      sway: [
        { rotation: -10, skewX: 3, duration: 2 },
        { rotation: 14, skewX: -4, duration: 2.8 },
        { rotation: -5, skewX: 2, duration: 1.8 },
        { ...home, duration: 2.2 },
      ],
      rock: [
        { rotation: -9, y: -6, duration: 1.8 },
        { rotation: 5, y: 2, duration: 1.4, ease: 'back.out(2)' },
        { rotation: -2, duration: 1 },
        { ...home, duration: 2 },
      ],
      pulse: [
        { scale: 1.16, rotation: -4, duration: 0.55, ease: 'power2.out' },
        { scale: 0.97, rotation: 2, duration: 0.5 },
        { scale: 1.09, rotation: -2, duration: 0.5 },
        { ...home, duration: 2.8 },
      ],
      hover: [
        { y: -18 * travel, rotation: -4, duration: 2.4 },
        { x: 10 * travel, y: -8, rotation: 3, duration: 2 },
        { x: -6, y: -12, rotation: -2, duration: 2 },
        { ...home, duration: 2.4 },
      ],
      flutter: [
        { rotation: 12, skewX: -8, scaleX: 0.88, y: -10, duration: 1.1 },
        { rotation: -7, skewX: 6, scaleX: 1.04, y: -18, duration: 1.4 },
        { rotation: 5, skewX: -3, scaleX: 0.96, y: -5, duration: 1 },
        { ...home, duration: 2.6 },
      ],
      flight: [
        { x: 22 * travel, y: -16 * travel, rotation: -18, duration: 1.8 },
        { x: 43 * travel, y: 5, rotation: 22, duration: 1.5 },
        { x: 12 * travel, y: 20 * travel, rotation: 155, scaleX: 0.8, duration: 1.6 },
        { x: -14 * travel, y: 3, rotation: 335, scaleX: 1, duration: 1.7 },
        { ...home, rotation: 360, duration: 1.5 },
      ],
      orbit: [
        { x: 17 * travel, y: -12, rotation: 10, duration: 2.2 },
        { x: 0, y: -28 * travel, rotation: 0, duration: 2.2 },
        { x: -17 * travel, y: -12, rotation: -10, duration: 2.2 },
        { ...home, duration: 2.2 },
      ],
      petal: [
        { x: 15 * travel, y: -14, rotation: 50, skewX: -12, duration: 2.6 },
        { x: -8, y: 10, rotation: -35, skewX: 9, duration: 3.2 },
        { x: 7, y: 18, rotation: 20, skewX: -4, duration: 2 },
        { ...home, duration: 2.8 },
      ],
      ribbon: [
        { scaleX: 1.05, scaleY: 0.78, skewX: -4, duration: 2.5 },
        { scaleX: 0.97, scaleY: 1.12, skewX: 4, duration: 2.7 },
        { ...home, duration: 3 },
      ],
      sparkle: [
        { rotation: 90, scale: 1.35, duration: 1.8, ease: 'power2.inOut' },
        { rotation: 160, scale: 0.75, duration: 1.5 },
        { rotation: 180, scale: 1, duration: 2.4 },
      ],
    }
    gsap.to(target, {
      repeat: -1,
      repeatDelay: kind === 'pulse' ? 1.3 : 0,
      transformOrigin: kind === 'sway' ? '50% 95%' : '50% 50%',
      ease: 'sine.inOut',
      keyframes: profiles[kind ?? 'hover'] ?? profiles.hover,
      delay: (index % 4) * 0.28,
      ...(section
        ? {
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              toggleActions: 'play pause resume pause',
            },
          }
        : {}),
    })
  })
  element.querySelectorAll<HTMLElement>('[data-decor-scroll]').forEach((target, index) => {
    const section = target.closest('[data-story-section]')
    if (!section) return
    const mini = target.dataset.decorScroll === 'mini'
    const distance = window.innerWidth < 700 ? 12 : mini ? 35 : 22
    gsap.fromTo(
      target,
      { y: distance, x: mini ? -12 : 0, rotation: mini ? -6 : 2 },
      {
        y: -distance,
        x: mini ? 12 : 0,
        rotation: mini ? 8 : -2,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.9 + (index % 3) * 0.2,
        },
      },
    )
  })
  element.querySelectorAll<SVGSVGElement>('[data-art]').forEach(art => {
    const section = art.closest('[data-story-section]')
    const paths = art.querySelectorAll('path')
    const part = art.dataset.art
    const target =
      paths[
        part === 'keepsakes' ||
        part === 'horizon' ||
        part === 'confession' ||
        part === 'realization' ||
        part === 'editorial'
          ? 1
          : 0
      ]
    if (!target || !section) return
    const frames: gsap.TweenVars[] =
      part === 'horizon'
        ? [
            { y: -13, scaleX: 1.12, opacity: 0.2, duration: 2.2 },
            { y: 3, scaleX: 0.9, opacity: 0.5, duration: 0.8 },
            { y: 0, scaleX: 1, opacity: 1, duration: 2 },
          ]
        : part === 'keepsakes'
          ? [
              { scale: 1.15, rotation: 7, duration: 2 },
              { scale: 0.95, rotation: -4, duration: 2.5 },
              { scale: 1, rotation: 0, duration: 2 },
            ]
          : part === 'confession'
            ? [
                { skewX: -7, scaleY: 0.9, duration: 2 },
                { skewX: 7, scaleY: 1.08, duration: 2.2 },
                { skewX: 0, scaleY: 1, duration: 2 },
              ]
            : [
                { rotation: part === 'letter' ? 12 : -5, y: -3, duration: 2.4 },
                { rotation: 3, y: 2, duration: 1.8 },
                { rotation: 0, y: 0, duration: 2.4 },
              ]
    gsap.to(target, {
      keyframes: frames,
      repeat: -1,
      ease: 'sine.inOut',
      transformOrigin: '50% 50%',
      transformBox: 'fill-box',
      scrollTrigger: {
        trigger: section,
        start: 'top bottom',
        end: 'bottom top',
        toggleActions: 'play pause resume pause',
      },
    })
  })
}

export function useStoryMotion({ root, started, revealed, reduced, onChapter }: Options) {
  const previousReveal = useRef(false)
  const previousStarted = useRef(false)
  const directionalController = useRef<DirectionalMotionController | null>(null)
  useLayoutEffect(() => {
    if (!root.current) return
    const viewJustStarted = started && !previousStarted.current
    previousStarted.current = started
    gsap.registerPlugin(ScrollTrigger)
    const element = root.current
    let detailsFrame = 0
    const refreshDetails = () => {
      cancelAnimationFrame(detailsFrame)
      detailsFrame = requestAnimationFrame(() => ScrollTrigger.refresh())
    }
    element.addEventListener('toggle', refreshDetails, true)
    const sections = started ? gsap.utils.toArray<HTMLElement>('[data-story-section]', element) : []
    const measuredBounds = new Map<HTMLElement, DOMRect>()
    const measuredOpacities = new Map<HTMLElement, number>()
    if (!reduced) {
      // Read geometry and computed styles before GSAP applies entrance transforms,
      // avoiding repeated read/write layout and style flushes during trigger setup.
      sections.forEach(section => {
        section.querySelectorAll<HTMLElement>('[data-motion]').forEach(target => {
          if (
            target.dataset.motion !== 'parallax' &&
            !(
              target.classList.contains('scene-heading') &&
              section.classList.contains('section-confession')
            )
          ) {
            measuredBounds.set(target, target.getBoundingClientRect())
            measuredOpacities.set(
              target,
              Number.parseFloat(window.getComputedStyle(target).opacity) || 1,
            )
          }
        })
      })
    }
    const context = gsap.context(() => {
      if (!reduced) attachAmbientMotion(element)
      const header = element.querySelector<HTMLElement>('.site-header')
      if (!started) {
        if (!reduced) {
          const intro = gsap.timeline()
          if (header)
            intro.fromTo(
              header,
              { y: -9, opacity: 0.58 },
              {
                y: 0,
                opacity: 1,
                duration: 0.62,
                ease: 'power1.out',
              },
              0,
            )
          const targets = gsap.utils.toArray<HTMLElement>('.hero-stage [data-motion]', element)
          targets.forEach((target, index) => {
            const kind = target.dataset.motion as MotionKind
            const position =
              kind === 'words'
                ? 0
                : kind === 'eyebrow'
                  ? 0
                  : kind === 'decor'
                    ? 0
                    : Math.max(0.12, index * 0.07)
            intro.add(createMotion(target, kind, false), position)
          })
        }
        gsap.set('.orbit', { xPercent: 22, yPercent: -3, rotation: -25, scale: 1 })
        return
      }

      if (!reduced && viewJustStarted) {
        if (header)
          gsap.fromTo(
            header,
            { y: -9, opacity: 0.58 },
            {
              y: 0,
              opacity: 1,
              duration: 0.62,
              ease: 'power1.out',
            },
          )
        gsap.fromTo(
          '.reading-position',
          { x: 10, opacity: 0.58 },
          {
            x: 0,
            opacity: 1,
            duration: 0.68,
            ease: 'power1.out',
          },
        )
        const thread = element.querySelector<HTMLElement>('.story-thread')
        if (thread) createMotion(thread, 'thread').play(0)
      }

      const pendingTriggers: PendingTrigger[] = []
      sections.forEach((section, index) =>
        attachSectionMotion(
          section,
          reduced,
          onChapter,
          pendingTriggers,
          viewJustStarted && index === 0,
          measuredBounds,
          measuredOpacities,
        ),
      )
      const scrollRoot = element.querySelector<HTMLElement>('.scroll-story')
      if (!reduced && scrollRoot && pendingTriggers.length) {
        directionalController.current = createDirectionalMotionController(
          scrollRoot,
          pendingTriggers,
        )
      }
      if (storyConfig.visuals.orbitalAccent && !reduced) {
        const orbit = gsap.timeline({
          scrollTrigger: {
            trigger: '.scroll-story',
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1.1,
          },
        })
        orbit
          .fromTo(
            '.orbit',
            { xPercent: 25, yPercent: -3, rotation: -20, scale: 1 },
            {
              xPercent: -22,
              yPercent: 5,
              rotation: 110,
              scale: 0.9,
              duration: 2,
              ease: 'none',
            },
          )
          .to('.orbit', {
            xPercent: 0,
            yPercent: 0,
            rotation: 290,
            scale: 1.06,
            duration: 3,
            ease: 'none',
          })
      } else {
        gsap.set('.orbit', { xPercent: 0, yPercent: 0, rotation: 20, scale: 0.95 })
      }
    }, element)
    return () => {
      cancelAnimationFrame(detailsFrame)
      element.removeEventListener('toggle', refreshDetails, true)
      directionalController.current = null
      context.revert()
    }
  }, [root, started, reduced, onChapter])

  useLayoutEffect(() => {
    const freshlyRevealed = revealed && !previousReveal.current
    previousReveal.current = revealed
    if (!started || !revealed || !root.current) return
    if (freshlyRevealed)
      root.current
        .querySelector<HTMLElement>('.section-confession .scene-heading')
        ?.focus({ preventScroll: true })
    const dynamicContext = gsap.context(() => {
      const sections = root.current?.querySelectorAll<HTMLElement>('[data-story-section]')
      const closingSection = sections?.[sections.length - 1]
      if (closingSection) {
        if (!reduced) attachAmbientMotion(closingSection)
        const pendingTriggers: PendingTrigger[] = []
        attachSectionMotion(closingSection, reduced, onChapter, pendingTriggers)
        directionalController.current?.add(pendingTriggers)
      }
    }, root)
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh())
    if (reduced)
      return () => {
        cancelAnimationFrame(frame)
        dynamicContext.revert()
      }
    const statement = root.current.querySelector<HTMLElement>('.confession-line')
    if (!statement)
      return () => {
        cancelAnimationFrame(frame)
        dynamicContext.revert()
      }
    const confessionContext = gsap.context(() => {
      const bloom = root.current?.querySelector<HTMLElement>('.confession-bloom')
      if (bloom) attachAmbientMotion(bloom)
      const animation = gsap.timeline({ paused: true })
      animation
        .fromTo(
          '.bloom-halo path',
          { strokeDasharray: 1, strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: 5, stagger: 0.3, ease: 'sine.inOut' },
          0,
        )
        .fromTo(
          '.confession-word',
          { opacity: 0, y: 70, rotation: 3, scale: 0.94 },
          {
            opacity: 1,
            y: 0,
            rotation: 0,
            scale: 1,
            stagger: 0.85,
            duration: 2.6,
            ease: 'power2.out',
          },
          1.1,
        )
        .fromTo(
          '.bloom-petal',
          { opacity: 0, y: 50, scale: 0.2 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 2.8,
            stagger: { each: 0.14, from: 'center' },
            ease: 'back.out(1.3)',
          },
          1.6,
        )
        .fromTo(
          '.bloom-heart path, .bloom-ribbon path',
          { strokeDasharray: 1, strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: 3.4, stagger: 0.16, ease: 'power1.inOut' },
          2.1,
        )
        .fromTo(
          '.bloom-star',
          { opacity: 0, scale: 0.2, rotation: -45 },
          {
            opacity: 0.7,
            scale: 1,
            rotation: 0,
            duration: 2,
            stagger: 0.25,
            ease: 'elastic.out(1, 0.7)',
          },
          3,
        )
        .fromTo(
          '.confession-supporting',
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 1.8, ease: 'sine.out' },
          5.3,
        )
        .fromTo(
          '.confession-actions .text-link',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 1.3, ease: 'sine.out' },
          6.4,
        )
      directionalController.current?.add([{ target: statement, animation }])
      if (freshlyRevealed) animation.play(0)
      else if (statement.getBoundingClientRect().top < window.innerHeight * 0.88)
        animation.progress(1).pause()
    }, root)
    return () => {
      cancelAnimationFrame(frame)
      dynamicContext.revert()
      confessionContext.revert()
    }
  }, [root, revealed, reduced, started, onChapter])
}
