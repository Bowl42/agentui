import * as React from "react"

// agentui: a touch-first screen, whatever its width (a phone, a tablet, an
// unfolded foldable): its pointer is a finger or it cannot hover. Its
// keyboard is on the screen, so nothing focuses a text field as it opens
// (the keyboard comes up as the reader taps one), and pickers open as
// sheets across the screen, not anchored popovers the keyboard would
// cover. A desktop with a mouse is not one, touch screen or not.

const query = "(pointer: coarse), (hover: none)"

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(query)
  mql.addEventListener("change", onChange)
  return () => mql.removeEventListener("change", onChange)
}

export function useTouchFirst() {
  return React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  )
}
