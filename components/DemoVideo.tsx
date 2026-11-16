"use client"

import { useEffect, useRef, useState } from "react"

// WCAG 2.2.2: looping motion > 5s needs a visible pause control; reduced-motion users start paused.
export default function DemoVideo({ src, poster, label }: { src: string; poster: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const v = ref.current
    if (!v || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    v.play().then(() => setPlaying(true)).catch(() => {})
  }, [])

  const toggle = () => {
    const v = ref.current
    if (!v) return
    if (v.paused) v.play().then(() => setPlaying(true)).catch(() => {})
    else { v.pause(); setPlaying(false) }
  }

  return (
    <>
      <video
        ref={ref}
        src={src}
        poster={poster}
        aria-label={label}
        width={760}
        height={524}
        muted
        loop
        playsInline
        preload="metadata"
        className="absolute inset-0 h-full w-full object-cover object-left-top"
      />
      <button type="button" onClick={toggle} className="btn absolute bottom-3 left-3 bg-bg/80 backdrop-blur-sm">
        {playing ? "pause" : "play"}
      </button>
    </>
  )
}
