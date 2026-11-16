"use client"

import { useEffect, useRef, useState } from "react"

// Drives the SMIL timeline of the inlined MacBook figure: pause button (WCAG 2.2.2),
// paused while offscreen, and a still frame (answer showing) under reduced motion.
export default function MacControls() {
  const svgRef = useRef<SVGSVGElement | null>(null)
  const userPaused = useRef(false)
  const [playing, setPlaying] = useState(true)

  useEffect(() => {
    const svg = document.querySelector<SVGSVGElement>("[data-mac] svg")
    if (!svg) return
    svgRef.current = svg
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      svg.setCurrentTime(7.6)
      svg.pauseAnimations()
      userPaused.current = true
      setPlaying(false)
      return
    }
    const io = new IntersectionObserver(([entry]) => {
      if (userPaused.current) return
      entry.isIntersecting ? svg.unpauseAnimations() : svg.pauseAnimations()
    })
    io.observe(svg)
    return () => io.disconnect()
  }, [])

  const toggle = () => {
    const svg = svgRef.current
    if (!svg) return
    if (playing) { svg.pauseAnimations(); userPaused.current = true }
    else { svg.unpauseAnimations(); userPaused.current = false }
    setPlaying(!playing)
  }

  return (
    <button type="button" onClick={toggle} className="btn" aria-label={playing ? "Pause the animation" : "Play the animation"}>
      {playing ? "pause" : "play"}
    </button>
  )
}
