import * as React from "react"

// agentui: what of the window is in sight with an on-screen keyboard up,
// as the layout viewport (where `position: fixed` places things) sees
// it: `top`, the visual viewport's top edge below the window's (iOS pans
// it to a field); `bottom`, its bottom edge above the window's (the
// keyboard: iOS, and Android unless the page resizes for it); `height`,
// the window's. Insets 0 zoomed in, where the visual viewport is smaller
// for that.

export type VisualViewport = {
  top: number
  bottom: number
  height: number
}

const none: VisualViewport = { top: 0, bottom: 0, height: 0 }
let last = none

function subscribe(onChange: () => void) {
  const viewport = window.visualViewport
  viewport?.addEventListener("resize", onChange)
  viewport?.addEventListener("scroll", onChange)
  window.addEventListener("resize", onChange)
  return () => {
    viewport?.removeEventListener("resize", onChange)
    viewport?.removeEventListener("scroll", onChange)
    window.removeEventListener("resize", onChange)
  }
}

function read(): VisualViewport {
  const viewport = window.visualViewport
  const height = window.innerHeight
  const zoomed = !viewport || viewport.scale > 1
  const top = zoomed ? 0 : Math.max(0, Math.round(viewport.offsetTop))
  const bottom = zoomed
    ? 0
    : Math.max(
        0,
        Math.round(height - viewport.height - viewport.offsetTop)
      )
  // The same object while nothing changed, for useSyncExternalStore.
  if (top !== last.top || bottom !== last.bottom || height !== last.height)
    last = { top, bottom, height }
  return last
}

export function useVisualViewport() {
  return React.useSyncExternalStore(subscribe, read, () => none)
}

/** How much of the window's foot an on-screen keyboard covers, in px. */
export function useKeyboardInset() {
  return useVisualViewport().bottom
}

// The window's tallest height seen at each width: a page that resizes
// for the keyboard (a host's web view, Android's default) is that much
// shorter with one up.
const tallest = new Map<number, number>()
let watching = false
function note() {
  const width = window.innerWidth
  tallest.set(width, Math.max(tallest.get(width) ?? 0, window.innerHeight))
}

/**
 * Whether an on-screen keyboard is up, as far as the page can tell: the
 * visual viewport shortened by one, the window shortened by one (a page
 * that resizes for it), or the VirtualKeyboard API's. A field focused
 * with none (a host that hides it, a hardware keyboard) is not typing
 * on a touch screen. Its first call starts watching the window's height.
 */
export function keyboardUp() {
  if (typeof window === "undefined") return false
  if (!watching) {
    watching = true
    window.addEventListener("resize", note)
  }
  note()
  const virtual = (
    navigator as { virtualKeyboard?: { boundingRect?: DOMRect } }
  ).virtualKeyboard
  if ((virtual?.boundingRect?.height ?? 0) > 0) return true
  if (read().bottom > 0) return true
  return window.innerHeight < (tallest.get(window.innerWidth) ?? 0) - 150
}
