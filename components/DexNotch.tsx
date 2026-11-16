import Image from "next/image"
import Reveal from "./Reveal"
import DemoVideo from "./DemoVideo"
import MacControls from "./MacControls"
import "./dexnotch/iso.css"
import { MAC_SVG } from "./dexnotch/macbook-svg"

const REPO = "https://github.com/Dextron04/dex-notch"

const READS: [string, string, string][] = [
  ["01", "Ask", "Press ⌥ Space and the notch opens. Ask Claude, Codex or a model on your own server, then press esc and it folds away. No API keys: it rides the subscriptions you already pay for."],
  ["02", "Remember", "A small recorder turns every AI chat you have into a note in one searchable vault. Claude Code, Codex, Gemini, ChatGPT and Claude.ai can all read it, so none of them starts from zero."],
  ["03", "Tell you", "Important email, iPhone notifications and reminders you set from ChatGPT show up at the notch as a two-line card. Nothing else interrupts you."],
]

const SHOTS = [
  { src: "/dex-notch/shot-alert.png", alt: "A mail alert at the notch", cap: "important email, two lines" },
  { src: "/dex-notch/shot-phone.png", alt: "An iPhone notification at the notch", cap: "iPhone notifications" },
  { src: "/dex-notch/shot-activity.png", alt: "Recall view: ten-week activity heatmap per agent", cap: "recall: activity per agent" },
  { src: "/dex-notch/shot-chats.png", alt: "Recall view: last conversation with each agent", cap: "recall: last chats" },
]

const FACTS: [string, string][] = [
  ["models", "Claude and Codex through the official CLIs, plus a local Ollama model."],
  ["memory", "Python recorder, redacted markdown vault, MCP server and OAuth connector."],
  ["safety", "Ask mode is read-only; edit mode runs in an OS sandbox, one folder, no network. Secrets are redacted before they touch disk."],
  ["shipped", "v0.6.3 · 323 tests · universal DMG built and released by GitHub Actions · MIT"],
]

export default function DexNotch() {
  return (
    <Reveal className="overflow-hidden border border-line bg-surface/60">
      {/* the machine, running it */}
      <div className="iso relative border-b border-line bg-black">
        <div className="flex items-center justify-between px-5 pt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-faint">
          <span>fig 1 · dex notch, running on a macbook pro</span>
          <MacControls />
        </div>
        <div data-mac className="mx-auto max-w-4xl px-2 pb-4" dangerouslySetInnerHTML={{ __html: MAC_SVG }} />
      </div>

      {/* what it is */}
      <div className="grid lg:grid-cols-[1.15fr_1fr]">
        <div className="flex flex-col p-6 md:p-8 lg:border-r lg:border-line">
          <div className="flex items-center gap-4">
            <Image src="/dex-notch/dex-notch-icon-v3.png" alt="" width={56} height={56} unoptimized className="h-14 w-14 rounded-xl" />
            <p className="label">flagship · open source · 15 days, 65 commits</p>
          </div>
          <h3 className="mt-5 text-5xl font-medium tracking-tight md:text-6xl">
            Dex <span className="text-faint">Notch</span>
          </h3>
          <p className="mt-5 text-lg text-fg/90">
            A free Mac app that turns the MacBook notch into one place to talk to every AI you use, and gives them all a shared memory.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={REPO} target="_blank" rel="noopener noreferrer" className="btn btn-solid">github →</a>
            <a href={`${REPO}/releases/latest`} target="_blank" rel="noopener noreferrer" className="btn">download .dmg ↓</a>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {["Swift 6", "SwiftUI", "AppKit", "Python", "MCP", "OAuth 2.1 + PKCE", "Ollama", "launchd", "GitHub Actions"].map((t) => (
              <span key={t} className="chip">{t}</span>
            ))}
          </div>
        </div>
        <ol className="divide-y divide-line border-t border-line lg:border-t-0">
          {READS.map(([n, h, body]) => (
            <li key={n} className="grid grid-cols-[2.5rem_1fr] gap-3 p-6 md:px-8">
              <span className="font-mono text-[12px] text-accent">{n}</span>
              <div>
                <h4 className="text-lg font-medium tracking-tight">{h}</h4>
                <p className="mt-1 text-[15px] leading-relaxed text-dim">{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <dl className="divide-y divide-line border-t border-line font-mono text-[13px]">
        {FACTS.map(([k, v]) => (
          <div key={k} className="grid gap-1 px-6 py-3 sm:grid-cols-[7rem_1fr] sm:gap-4 md:px-8">
            <dt className="text-faint">{k}</dt>
            <dd className="text-fg/90">{v}</dd>
          </div>
        ))}
      </dl>

      {/* the real app */}
      <div className="grid border-t border-line md:grid-cols-[1.4fr_1fr]">
        <div className="relative aspect-[760/524] border-b border-line bg-black md:border-b-0 md:border-r">
          <DemoVideo
            src="/dex-notch/demo.mp4"
            poster="/dex-notch/poster.png"
            label="Screen recording of the real app: opening the notch, switching model with Tab, asking a question, then paging through recall"
          />
        </div>
        <div className="grid grid-cols-2 gap-px bg-line">
          {SHOTS.map((s) => (
            <figure key={s.src} className="bg-black p-3">
              <div className="relative aspect-[10/7]">
                <Image src={s.src} alt={s.alt} fill unoptimized sizes="(min-width:768px) 20vw, 50vw" className="object-contain" />
              </div>
              <figcaption className="label mt-2">{s.cap}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </Reveal>
  )
}
