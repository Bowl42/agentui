import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, screen, userEvent, waitFor, within } from "storybook/test"

import {
  CoverPage,
  CoverPageAction,
  CoverPageBack,
  CoverPageBody,
  CoverPageContainer,
  CoverPageContent,
  CoverPageHeader,
  CoverPageSearch,
  CoverPageTitle,
  CoverPageTrigger,
} from "@/components/cover-page"
import { AgentApp } from "@/components/agent-app/agent-app"
import { AgentAppSidebar } from "@/components/agent-app/agent-app-sidebar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { windowOf } from "@/stories/phone"
import { touchFirst } from "@/stories/touch"

const people = Array.from({ length: 40 }, (_, index) => `Teammate ${index + 1}`)

/** A page of people to add: a search, a long list, Done. */
function People({ container }: { container?: HTMLElement | null }) {
  const [query, setQuery] = React.useState("")
  const shown = people.filter((name) =>
    name.toLowerCase().includes(query.trim().toLowerCase())
  )
  return (
    <CoverPage>
      <CoverPageTrigger render={<Button />}>Add people</CoverPageTrigger>
      <CoverPageContent
        {...(container !== undefined ? { container } : {})}
        initialFocus={false}
      >
        <CoverPageHeader>
          <CoverPageBack />
          <CoverPageTitle>Add people</CoverPageTitle>
          <CoverPageAction>
            <Button size="sm">Done</Button>
          </CoverPageAction>
        </CoverPageHeader>
        <CoverPageSearch>
          <Input
            type="search"
            aria-label="Search people"
            placeholder="Search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </CoverPageSearch>
        <CoverPageBody>
          <ul aria-label="People" className="flex flex-col p-2">
            {shown.map((name) => (
              <li key={name} className="flex h-11 items-center px-2">
                {name}
              </li>
            ))}
          </ul>
        </CoverPageBody>
      </CoverPageContent>
    </CoverPage>
  )
}

/** A pane beside a list: the page covers the pane alone. */
function Panes() {
  const [pane, setPane] = React.useState<HTMLElement | null>(null)
  return (
    <div className="flex h-dvh">
      <aside className="w-64 border-e p-4">Conversations</aside>
      <main ref={setPane} className="flex-1 p-4">
        <CoverPageContainer container={pane}>
          <People />
        </CoverPageContainer>
      </main>
    </div>
  )
}

const meta = {
  title: "Components/Cover Page",
  component: People,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof People>

export default meta
type Story = StoryObj<typeof meta>

/**
 * Over the window: back at the header's start, the title in its middle,
 * Done at its end, the search under it; back closes it.
 */
export const Default: Story = {
  ...windowOf("Phone 390", 390, 844),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Add people" }))
    const page = await screen.findByRole("dialog", { name: "Add people" })
    await waitFor(() => {
      const box = page.getBoundingClientRect()
      expect([box.top, box.left, box.width, box.height]).toEqual([
        0,
        0,
        window.innerWidth,
        window.innerHeight,
      ])
    })
    const header = page.querySelector("[data-slot=cover-page-header]")!
    const title = within(page).getByRole("heading", { name: "Add people" })
    // In the middle, whatever is either side.
    const middle = (box: DOMRect) => box.left + box.width / 2
    await expect(
      Math.abs(
        middle(title.getBoundingClientRect()) -
          middle(header.getBoundingClientRect())
      )
    ).toBeLessThanOrEqual(1)
    await userEvent.click(within(page).getByRole("button", { name: "Back" }))
    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "Add people" })).toBeNull()
    )
  },
}

/**
 * Over the window in a host's system row shared with the system's status
 * items: its header past the row's top offset (`--agent-app-titlebar-top`),
 * Done clear of the status icons at the end (`--agent-app-titlebar-end`).
 * Over a pane under the row (`InAPane`), neither.
 */
export const InASystemRow: Story = {
  ...windowOf("Phone 390", 390, 844),
  tags: ["!autodocs"],
  beforeEach: () => {
    const root = document.documentElement.style
    root.setProperty("--agent-app-titlebar-top", "24px")
    root.setProperty("--agent-app-titlebar-end", "96px")
    return () => {
      root.removeProperty("--agent-app-titlebar-top")
      root.removeProperty("--agent-app-titlebar-end")
    }
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Add people" }))
    const page = await screen.findByRole("dialog", { name: "Add people" })
    const header = page.querySelector<HTMLElement>(
      "[data-slot=cover-page-header]"
    )!
    await waitFor(() =>
      expect(header.getBoundingClientRect().top).toBeCloseTo(24, 0)
    )
    const done = within(page).getByRole("button", { name: "Done" })
    await expect(done.getBoundingClientRect().right).toBeLessThanOrEqual(
      window.innerWidth - 96
    )
  },
}

/**
 * The keyboard up (300px): the page ends at its top edge, its header and
 * search where they were, its last row scrolled to above the keyboard.
 */
export const Keyboard: Story = {
  ...windowOf("Phone 390", 390, 844),
  beforeEach: () => touchFirst({ keyboard: 300 }),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Add people" }))
    const page = await screen.findByRole("dialog", { name: "Add people" })
    await waitFor(() =>
      expect(page.getBoundingClientRect().bottom).toBe(window.innerHeight - 300)
    )
    await expect(page.getBoundingClientRect().top).toBe(0)
    const search = within(page).getByRole("searchbox", {
      name: "Search people",
    })
    const at = search.getBoundingClientRect().top
    const body = page.querySelector<HTMLElement>("[data-slot=cover-page-body]")!
    body.scrollTop = body.scrollHeight
    await expect(search.getBoundingClientRect().top).toBe(at)
    const last = within(page).getByText("Teammate 40")
    await expect(last.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      window.innerHeight - 300
    )
  },
}

/** In a `CoverPageContainer`'s pane: over the pane alone, the list beside. */
export const InAPane: Story = {
  ...windowOf("Tablet 1024", 1024, 768),
  render: () => <Panes />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Add people" }))
    const page = await screen.findByRole("dialog", { name: "Add people" })
    const pane = document.querySelector("main")!.getBoundingClientRect()
    await waitFor(() => {
      const box = page.getBoundingClientRect()
      expect([box.top, box.left, box.width, box.height]).toEqual([
        pane.top,
        pane.left,
        pane.width,
        pane.height,
      ])
    })
  },
}

/** In an `AgentApp`, its main pane is the container: the sidebar beside. */
export const InAgentApp: Story = {
  ...windowOf("Tablet 1024", 768, 1024),
  render: () => (
    <AgentApp sidebar={<AgentAppSidebar projects={[]} conversations={[]} />}>
      <div className="p-4">
        <People />
      </div>
    </AgentApp>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Add people" }))
    const page = await screen.findByRole("dialog", { name: "Add people" })
    const main = document.getElementById("agent-app-main")!
    await waitFor(() => {
      const box = page.getBoundingClientRect()
      const pane = main.getBoundingClientRect()
      expect([box.left, box.width]).toEqual([pane.left, pane.width])
    })
    await expect(page.getBoundingClientRect().left).toBeGreaterThan(0)
  },
}
