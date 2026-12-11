import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { HugeiconsIcon } from "@hugeicons/react"
import { Shield01Icon } from "@hugeicons/core-free-icons"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import {
  AgentRequest,
  AgentRequestContent,
  AgentRequestDescription,
  AgentRequestFooter,
  AgentRequestReview,
  AgentRequestTitle,
  type AgentRequestDecision,
  type AgentRequestReviewItem,
} from "@/components/agent-request"
import { Button } from "@/components/ui/button"

const kinds = ["read", "write", "run"] as const

/** `count` tool calls to review, the third one fixed (`disabled`). */
const itemsOf = (count: number): AgentRequestReviewItem[] =>
  Array.from({ length: count }, (_, index) => ({
    id: `call-${index + 1}`,
    title:
      index === 1
        ? "Write ~/code/app/src/generated/__placeholder_value_that_has_no_breaks_at_all_and_goes_on_and_on__.ts"
        : `${["Read", "Edit", "Run"][index % 3]} step ${index + 1}`,
    meta: [
      { label: "Source", value: index % 2 ? "github" : "linux-box" },
      {
        label: "Location",
        value:
          index === 4
            ? "~/code/app/src/a/very/deep/folder/without/spaces/anywhere/in/it/at/all/file.ts"
            : `~/code/app/src/step-${index + 1}.ts`,
      },
      { value: kinds[index % 3] },
    ],
    ...(index === 2 ? { disabled: true } : {}),
  }))

function Review({
  count = 12,
  initial = ["call-1", "call-3"],
  choosing = true,
  decision,
  onSelectedChange,
  onDecide,
}: {
  count?: number
  initial?: string[]
  /** Whether the items can be chosen. */
  choosing?: boolean
  decision?: AgentRequestDecision
  onSelectedChange?: (selected: string[]) => void
  onDecide?: (choice: string, selected: string[]) => void
}) {
  const items = React.useMemo(() => itemsOf(count), [count])
  const [selected, setSelected] = React.useState(initial)
  return (
    <AgentRequest
      icon={<HugeiconsIcon icon={Shield01Icon} strokeWidth={2} />}
      decision={decision}
      {...(decision ? { defaultOpen: true } : {})}
    >
      <AgentRequestTitle>Allow {count} tool calls?</AgentRequestTitle>
      <AgentRequestDescription>
        Choose those to allow for this session.
      </AgentRequestDescription>
      <AgentRequestContent>
        <AgentRequestReview
          label="Tool calls"
          items={items}
          {...(choosing
            ? {
                selected,
                onSelectedChange: (next: string[]) => {
                  setSelected(next)
                  onSelectedChange?.(next)
                },
              }
            : {})}
        />
      </AgentRequestContent>
      <AgentRequestFooter>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onDecide?.("deny", selected)}
        >
          Deny
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onDecide?.("once", selected)}
        >
          Allow once
        </Button>
        <Button size="sm" onClick={() => onDecide?.("session", selected)}>
          Allow {selected.length} for this session
        </Button>
      </AgentRequestFooter>
    </AgentRequest>
  )
}

const meta = {
  title: "Blocks/Agent Request/Review",
  component: Review,
  parameters: { layout: "padded" },
  args: { onSelectedChange: fn(), onDecide: fn() },
  decorators: [
    (Story) => (
      <div className="w-xl max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Review>

export default meta
type Story = StoryObj<typeof meta>

const reviewOf = (root: HTMLElement) => {
  const list = root.querySelector<HTMLElement>(
    "[data-slot=agent-request-review-list]"
  )!
  const rows = Array.from(
    list.querySelectorAll<HTMLElement>("[data-slot=agent-request-review-item]")
  )
  return { list, rows }
}

/**
 * Twelve tool calls: the list as high as 320px at most, then it scrolls,
 * the footer in reach under it; a long path breaks, the card no wider.
 * Each item a checkbox named by its title, its facts its description.
 */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    const { list, rows } = reviewOf(canvasElement)
    await expect(rows).toHaveLength(12)
    await expect(list.getBoundingClientRect().height).toBeLessThanOrEqual(320)
    await expect(list.scrollHeight).toBeGreaterThan(list.clientHeight)
    const footer = canvasElement.querySelector<HTMLElement>(
      "[data-slot=agent-request-footer]"
    )!
    await expect(footer.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      innerHeight
    )
    // No wider than the card for a path without a break.
    const card = canvasElement.querySelector<HTMLElement>(
      "[data-slot=agent-request]"
    )!
    await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth)
    for (const row of rows)
      await expect(row.getBoundingClientRect().right).toBeLessThanOrEqual(
        list.getBoundingClientRect().right
      )
    const first = within(list).getByRole("checkbox", { name: "Read step 1" })
    await expect(first).toBeChecked()
    // Its facts a line each, said "label: value" (spaces where the
    // lines break are a screen reader's own).
    const described = document
      .getElementById(first.getAttribute("aria-describedby")!)!
      .textContent!.replace(/\s+/g, " ")
    await expect(described).toBe(
      "Source: linux-box, Location: ~/code/app/src/step-1.ts, read"
    )
    await expect(first).toHaveAccessibleDescription(/^Source ?: linux-box/)
    await expect(rows[1]).not.toBeChecked()
    await expect(
      canvas.getByRole("checkbox", { name: "Select all" })
    ).toHaveAttribute("aria-checked", "mixed")
    await expect(canvas.getByText("2 of 12 selected")).toBeVisible()
  },
}

/**
 * The keys: Tab comes to the list once, ↑↓ Home End go through it, Space
 * chooses, ⌘A or Ctrl+A in it chooses all (of those that can be chosen),
 * again none; the page's own select-all is not taken elsewhere.
 */
export const Keys: Story = {
  args: { initial: [] },
  play: async ({ canvas, canvasElement, args }) => {
    const { list, rows } = reviewOf(canvasElement)
    const all = canvas.getByRole("checkbox", { name: "Select all" })
    all.focus()
    await userEvent.tab()
    await expect(rows[0]).toHaveFocus()
    await userEvent.keyboard("{ArrowDown}")
    await expect(rows[1]).toHaveFocus()
    await userEvent.keyboard(" ")
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith(["call-2"])
    await userEvent.keyboard("{End}")
    await expect(rows[11]).toHaveFocus()
    await waitFor(() =>
      expect(rows[11]!.getBoundingClientRect().bottom).toBeLessThanOrEqual(
        list.getBoundingClientRect().bottom + 1
      )
    )
    await userEvent.keyboard("{Home}")
    await expect(rows[0]).toHaveFocus()
    // The fixed one (third) is not chosen by Space nor by all.
    await userEvent.keyboard("{ArrowDown}{ArrowDown} ")
    await expect(args.onSelectedChange).toHaveBeenCalledTimes(1)
    await userEvent.keyboard("{Control>}a{/Control}")
    const everyOpen = Array.from(
      { length: 12 },
      (_, i) => `call-${i + 1}`
    ).filter((id) => id !== "call-3")
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith(everyOpen)
    await expect(all).toHaveAttribute("aria-checked", "true")
    await userEvent.keyboard("{Meta>}a{/Meta}")
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith([])
    await expect(all).toHaveAttribute("aria-checked", "false")
    // Tab leaves the list for the footer, in one step.
    await userEvent.tab()
    await expect(canvas.getByRole("button", { name: "Deny" })).toHaveFocus()
    // Elsewhere, Ctrl+A is the page's.
    const calls = callsOf(args.onSelectedChange)
    await userEvent.keyboard("{Control>}a{/Control}")
    await expect(callsOf(args.onSelectedChange)).toBe(calls)
  },
}

const callsOf = (mock: unknown) =>
  (mock as { mock: { calls: unknown[] } }).mock.calls.length

/** Select all: every item that can be, none again; the fixed one kept. */
export const SelectAll: Story = {
  args: { initial: ["call-3"] },
  play: async ({ canvas, args }) => {
    const all = canvas.getByRole("checkbox", { name: "Select all" })
    // The fixed one chosen alone is none of those that can be.
    await expect(all).toHaveAttribute("aria-checked", "false")
    await userEvent.click(all)
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith(
      Array.from({ length: 12 }, (_, i) => `call-${i + 1}`)
    )
    await expect(all).toHaveAttribute("aria-checked", "true")
    await userEvent.click(all)
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith(["call-3"])
    await expect(canvas.getByText("1 of 12 selected")).toBeVisible()
  },
}

/** Decided: the choice as it was, to read; read-only, the rest muted. */
export const Decided: Story = {
  args: {
    decision: { summary: "Allowed 2 tool calls for this session" },
  },
  play: async ({ canvas, canvasElement, args }) => {
    await waitFor(() =>
      expect(
        canvasElement.querySelector("[data-slot=agent-request-review-list]")
      ).toBeVisible()
    )
    const { rows } = reviewOf(canvasElement)
    await expect(rows[0]).toHaveAttribute("aria-readonly", "true")
    await expect(rows[0]).toBeChecked()
    await expect(rows[1]).not.toBeChecked()
    await expect(
      canvas.queryByRole("checkbox", { name: "Select all" })
    ).toBeNull()
    await expect(canvas.getByText("2 of 12 selected")).toBeVisible()
    await userEvent.click(rows[1]!)
    rows[0]!.focus()
    await userEvent.keyboard(" {Control>}a{/Control}")
    await expect(args.onSelectedChange).not.toHaveBeenCalled()
    await expect(
      canvasElement.querySelector("[data-slot=agent-request-footer]")
    ).toBeNull()
  },
}

/** Without `selected`: a list to read, scrolled by the keys once reached. */
export const ToRead: Story = {
  args: { choosing: false },
  play: async ({ canvasElement }) => {
    const { list, rows } = reviewOf(canvasElement)
    await expect(list).toHaveAttribute("role", "list")
    await expect(rows[0]).toHaveAttribute("role", "listitem")
    await waitFor(() => expect(list).toHaveAttribute("tabindex", "0"))
  },
}

/**
 * On a phone: the list up to 40% of the window, the card and its
 * buttons in it, each row a finger's height on a touch screen.
 */
export const Phone: Story = {
  parameters: {
    viewport: {
      options: {
        phone: {
          name: "Phone",
          styles: { width: "390px", height: "844px" },
          type: "mobile",
        },
      },
    },
  },
  globals: { viewport: { value: "phone", isRotated: false } },
  args: { count: 32 },
  play: async ({ canvasElement }) => {
    const { list } = reviewOf(canvasElement)
    await expect(list.getBoundingClientRect().height).toBeLessThanOrEqual(
      Math.min(320, Math.round(innerHeight * 0.4)) + 1
    )
    const card = canvasElement.querySelector<HTMLElement>(
      "[data-slot=agent-request]"
    )!
    await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth)
    const footer = canvasElement.querySelector<HTMLElement>(
      "[data-slot=agent-request-footer]"
    )!
    await expect(footer.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      innerHeight
    )
  },
}

/** The files a call deletes, listed in its row by a review to read. */
function NestedReview(props: {
  onSelectedChange?: (selected: string[]) => void
}) {
  const items = React.useMemo<AgentRequestReviewItem[]>(
    () => [
      { id: "call-1", title: "Read step 1" },
      {
        id: "call-2",
        title: "Delete 3 files",
        meta: [
          {
            value: (
              <AgentRequestReview
                label="Files"
                items={["a.ts", "b.ts", "c.ts"].map((name) => ({
                  id: name,
                  title: `~/code/app/src/${name}`,
                }))}
              />
            ),
          },
        ],
      },
      { id: "call-3", title: "Run step 3" },
      { id: "call-4", title: "Edit step 4" },
    ],
    []
  )
  const [selected, setSelected] = React.useState<string[]>([])
  return (
    <AgentRequestReview
      label="Tool calls"
      items={items}
      selected={selected}
      onSelectedChange={(next) => {
        setSelected(next)
        props.onSelectedChange?.(next)
      }}
    />
  )
}

/**
 * A row holding a review of its own (the files a call deletes): ↑↓ Home
 * End and Space still go through the list's own rows, not the rows of
 * the one inside.
 */
export const RowHoldingAReview: Story = {
  render: (args) => <NestedReview onSelectedChange={args.onSelectedChange} />,
  play: async ({ canvas, args }) => {
    const row = (name: string) => canvas.getByRole("checkbox", { name })
    row("Read step 1").focus()
    await userEvent.keyboard("{ArrowDown}")
    await expect(row("Delete 3 files")).toHaveFocus()
    await userEvent.keyboard("{ArrowDown}")
    await expect(row("Run step 3")).toHaveFocus()
    await userEvent.keyboard(" ")
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith(["call-3"])
    await userEvent.keyboard("{End}")
    await expect(row("Edit step 4")).toHaveFocus()
    await userEvent.keyboard("{Home}")
    await expect(row("Read step 1")).toHaveFocus()
  },
}
