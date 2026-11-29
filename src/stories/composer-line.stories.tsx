import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { HugeiconsIcon } from "@hugeicons/react"
import { File01Icon, LaptopIcon } from "@hugeicons/core-free-icons"
import { expect, screen, userEvent, waitFor, within } from "storybook/test"

import {
  Composer,
  ComposerAttachments,
  ComposerEditor,
  ComposerShelf,
  ComposerShelfBar,
  ComposerSuggestions,
  type ComposerAttachment,
  type ComposerStatus,
  type ComposerSuggestion,
  type ComposerValue,
} from "@/components/composer"
import { FullToolbar } from "@/stories/composer-tools"
import { windowOf } from "@/stories/phone"
import { rendered } from "@/stories/wait"

// The composer on one line, as on a phone: add, the text and, at its
// end, the mic, send or stop; the toolbar's tools in the add button's
// sheet, a row each. One composition for both: the same toolbar as the
// wide composer's.

const files: ComposerSuggestion[] = [
  {
    id: "vite.config.ts",
    label: "vite.config.ts",
    detail: "./",
    icon: <HugeiconsIcon icon={File01Icon} strokeWidth={2} />,
  },
  {
    id: "theme.css",
    label: "theme.css",
    detail: "src/styles/",
    icon: <HugeiconsIcon icon={File01Icon} strokeWidth={2} />,
  },
]

const notes: ComposerAttachment = {
  type: "attachment",
  id: "notes",
  name: "release-notes.md",
  mediaType: "text/markdown",
}

function Demo({
  initial = [],
  status: initialStatus = "ready",
  options = true,
  row = false,
  shelf = false,
  editing = false,
  oneLine,
}: {
  initial?: ComposerValue
  status?: ComposerStatus
  /** The options sheet's rows stand for permissions and usage. */
  options?: boolean
  /** Files in a row over the text. */
  row?: boolean
  /** A shelf over it. */
  shelf?: boolean
  /** A sent message being edited. */
  editing?: boolean
  oneLine?: boolean
}) {
  const [value, setValue] = React.useState(initial)
  const [status, setStatus] = React.useState(initialStatus)
  const [sent, setSent] = React.useState<string[]>([])
  const [query, setQuery] = React.useState<string | null>(null)
  return (
    <div className="flex h-dvh w-full flex-col justify-end p-3">
      <ol aria-label="Sent" className="mb-3 flex flex-col gap-1 text-sm">
        {sent.map((text, index) => (
          <li key={index}>{text}</li>
        ))}
      </ol>
      {shelf ? (
        <ComposerShelf>
          <ComposerShelfBar
            icon={<HugeiconsIcon icon={LaptopIcon} aria-hidden />}
          >
            Working in a sandbox
          </ComposerShelfBar>
        </ComposerShelf>
      ) : null}
      <Composer
        value={value}
        onValueChange={setValue}
        status={status}
        onStop={() => setStatus("ready")}
        onAddFiles={() => []}
        editing={editing}
        onCancelEdit={() => {}}
        {...(oneLine !== undefined ? { oneLine } : {})}
        onSubmit={(message) => {
          setSent((current) => [
            ...current,
            message.filter((part) => typeof part === "string").join(""),
          ])
          setValue([])
        }}
      >
        <ComposerSuggestions
          trigger="@"
          label="Mentions"
          items={query === null ? [] : files}
          onQueryChange={setQuery}
        />
        {row ? <ComposerAttachments placement="row" /> : null}
        <ComposerEditor aria-label="Message" placeholder="Ask anything" />
        <FullToolbar options={options} />
      </Composer>
    </div>
  )
}

const meta = {
  title: "Components/Composer One Line",
  component: Demo,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Demo>

export default meta
type Story = StoryObj<typeof meta>

const group = (canvasElement: HTMLElement) =>
  canvasElement.querySelector<HTMLElement>("[data-slot=input-group]")!
const height = (element: Element) =>
  Math.round(element.getBoundingClientRect().height)

/** Empty, one row: add, the text, the mic; the toolbar out of sight. */
async function oneRow({
  canvas,
  canvasElement,
}: {
  canvas: ReturnType<typeof within>
  canvasElement: HTMLElement
}) {
  const box = group(canvasElement)
  // A toolbar's row: 48px on a phone.
  await expect(height(box)).toBe(48)
  const add = canvas.getByRole("button", { name: "Add and settings" })
  const mic = canvas.getByRole("button", { name: "Voice input" })
  const editor = canvas.getByRole("textbox", { name: "Message" })
  await expect(add).toBeVisible()
  await expect(mic).toBeVisible()
  await expect(canvas.queryByRole("button", { name: "Send" })).toBeNull()
  await expect(canvas.queryByRole("button", { name: /^Model/ })).toBeNull()
  // In a row: add, the text, the mic, their middles on one line.
  const middle = (element: Element) => {
    const rect = element.getBoundingClientRect()
    return Math.round(rect.top + rect.height / 2)
  }
  await expect(middle(add)).toBe(middle(box))
  await expect(middle(mic)).toBe(middle(box))
  await expect(add.getBoundingClientRect().right).toBeLessThanOrEqual(
    editor.getBoundingClientRect().left
  )
  await expect(editor.getBoundingClientRect().right).toBeLessThanOrEqual(
    mic.getBoundingClientRect().left
  )
}

export const Phone320: Story = {
  ...windowOf("Phone 320", 320, 640),
  play: oneRow,
}

export const Phone375: Story = {
  ...windowOf("Phone 375", 375, 667),
  play: oneRow,
}

export const Phone390: Story = {
  ...windowOf("Phone 390", 390, 844),
  play: oneRow,
}

export const Phone430: Story = {
  ...windowOf("Phone 430", 430, 932),
  play: oneRow,
}

/** Typed, send takes the mic's place; sent, the mic is back. */
export const Sends: Story = {
  ...windowOf("Phone 390", 390, 844),
  play: async ({ canvas }) => {
    const editor = canvas.getByRole("textbox", { name: "Message" })
    await userEvent.click(editor)
    await userEvent.keyboard("Tag it")
    const send = await canvas.findByRole("button", { name: "Send" })
    await expect(send).toBeVisible()
    await expect(
      canvas.queryByRole("button", { name: "Voice input" })
    ).toBeNull()
    await userEvent.click(send)
    await expect(
      within(canvas.getByRole("list", { name: "Sent" })).getByText("Tag it")
    ).toBeVisible()
    await expect(
      await canvas.findByRole("button", { name: "Voice input" })
    ).toBeVisible()
  },
}

/** While a turn runs: stop at its end, not the mic. */
export const Running: Story = {
  ...windowOf("Phone 390", 390, 844),
  args: { status: "running" },
  play: async ({ canvas }) => {
    const stop = canvas.getByRole("button", { name: "Stop" })
    await expect(stop).toBeVisible()
    await expect(
      canvas.queryByRole("button", { name: "Voice input" })
    ).toBeNull()
    await userEvent.click(stop)
    await expect(
      await canvas.findByRole("button", { name: "Voice input" })
    ).toBeVisible()
  },
}

/**
 * Lines added, the text grows up from one line, add and send at its
 * foot; up to eight, then it scrolls. Cleared, one line again.
 */
export const Grows: Story = {
  ...windowOf("Phone 390", 390, 844),
  play: async ({ canvas, canvasElement }) => {
    const box = group(canvasElement)
    const editor = canvas.getByRole("textbox", { name: "Message" })
    await userEvent.click(editor)
    await userEvent.keyboard(
      "one{Shift>}{Enter}{/Shift}two{Shift>}{Enter}{/Shift}three"
    )
    await rendered()
    // Three lines of 24px.
    await expect(height(box)).toBe(48 + 48)
    const add = canvas.getByRole("button", { name: "Add and settings" })
    const send = canvas.getByRole("button", { name: "Send" })
    const foot = box.getBoundingClientRect().bottom
    await expect(Math.round(foot - add.getBoundingClientRect().bottom)).toBe(4)
    await expect(Math.round(foot - send.getBoundingClientRect().bottom)).toBe(6)
    for (let line = 0; line < 9; line++)
      await userEvent.keyboard("{Shift>}{Enter}{/Shift}more")
    await rendered()
    // Eight lines, then it scrolls.
    await expect(height(box)).toBe(8 * 24 + 24)
    await expect(editor.scrollHeight).toBeGreaterThan(editor.clientHeight)
    await userEvent.keyboard("{Control>}a{/Control}{Backspace}")
    await userEvent.keyboard("{Meta>}a{/Meta}{Backspace}")
    await rendered()
    await waitFor(() => expect(height(box)).toBe(48))
  },
}

/**
 * The add button's sheet: adding files, then each setting a row, its
 * value; a row opens its picker.
 */
export const Sheet: Story = {
  ...windowOf("Phone 390", 390, 844),
  play: async ({ canvas, step }) => {
    await step("opens the sheet of rows", async () => {
      await userEvent.click(
        canvas.getByRole("button", { name: "Add and settings" })
      )
      const sheet = await screen.findByRole("dialog", {
        name: "Add and settings",
      })
      await waitFor(() => expect(sheet).toBeVisible())
      const rows = within(sheet).getAllByRole("button")
      await expect(rows.map((row) => row.textContent)).toEqual([
        "Upload files",
        "Add photos",
        "Take a screenshot",
        "From the workspace",
        "Mention",
        "Insert a snippet",
        "Use a secret",
        "Run a command",
        expect.stringMatching(/^ModelOpus 5\.5/),
        "PermissionsAsk first",
        "ThinkingHigh",
        "Context76k of 200k",
      ])
      // Every row's words start past an icon, the model's too.
      const model = within(sheet).getByRole("button", { name: /^Model/ })
      await expect(
        model.querySelector(":scope > :first-child svg")
      ).not.toBeNull()
    })
    await step("a row opens its picker", async () => {
      const sheet = screen.getByRole("dialog", { name: "Add and settings" })
      await userEvent.click(
        within(sheet).getByRole("button", { name: /^Permissions/ })
      )
      const list = await screen.findByRole("listbox", { name: "Permissions" })
      await waitFor(() => expect(list).toBeVisible())
      await waitFor(() =>
        expect(
          screen.queryByRole("dialog", { name: "Add and settings" })
        ).toBeNull()
      )
      await userEvent.click(
        within(list).getByRole("option", { name: /Full access/ })
      )
    })
    await step("its value, chosen", async () => {
      await userEvent.click(
        canvas.getByRole("button", { name: "Add and settings" })
      )
      const sheet = await screen.findByRole("dialog", {
        name: "Add and settings",
      })
      await expect(
        within(sheet).getByRole("button", { name: /^Permissions/ })
      ).toHaveTextContent("PermissionsFull access")
    })
  },
}

/** Without an options sheet, the pickers themselves are its rows. */
export const SheetPickers: Story = {
  ...windowOf("Phone 390", 390, 844),
  args: { options: false },
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Add and settings" })
    )
    const sheet = await screen.findByRole("dialog", {
      name: "Add and settings",
    })
    await waitFor(() => expect(sheet).toBeVisible())
    const rows = within(sheet).getAllByRole("button")
    await expect(rows.at(-2)!.textContent).toBe("PermissionsAsk first")
    await userEvent.click(within(sheet).getByRole("button", { name: /^Model/ }))
    await waitFor(() =>
      expect(screen.getByRole("dialog", { name: /Model/ })).toBeVisible()
    )
  },
}

/** "@" suggests from the one line, over it. */
export const Suggestions: Story = {
  ...windowOf("Phone 390", 390, 844),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("textbox", { name: "Message" }))
    await userEvent.keyboard("@th")
    const list = await screen.findByRole("listbox", { name: "Mentions" })
    await waitFor(() => expect(list).toBeVisible())
    await userEvent.keyboard("{Enter}")
    await expect(
      canvas.getByRole("textbox", { name: "Message" })
    ).toHaveTextContent("vite.config.ts")
  },
}

/** Files in a row over the line; the line as it is under them. */
export const Attachments: Story = {
  ...windowOf("Phone 390", 390, 844),
  args: { row: true, initial: [notes] },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("release-notes.md")).toBeVisible()
    const editor = canvas.getByRole("textbox", { name: "Message" })
    const row = canvasElement.querySelector("[data-slot=composer-attachments]")!
    await expect(row.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      editor.getBoundingClientRect().top
    )
    // Something to send: the file.
    await expect(canvas.getByRole("button", { name: "Send" })).toBeVisible()
  },
}

/** `oneLine={false}` on a phone: the toolbar's row, as before. */
export const Off: Story = {
  ...windowOf("Phone 390", 390, 844),
  args: { oneLine: false },
  play: async ({ canvas }) => {
    await expect(
      canvas.queryByRole("button", { name: "Add and settings" })
    ).toBeNull()
    await expect(canvas.getByRole("toolbar")).toBeVisible()
    await expect(canvas.getByRole("button", { name: "Send" })).toBeVisible()
  },
}

/** At 768px and wider, the toolbar as ever. */
export const Wide: Story = {
  ...windowOf("Tablet 768", 768, 1024),
  play: async ({ canvas }) => {
    await expect(
      canvas.queryByRole("button", { name: "Add and settings" })
    ).toBeNull()
    await expect(
      canvas.getByRole("button", { name: "Permissions: Ask first" })
    ).toBeVisible()
    await expect(canvas.getByRole("button", { name: "Send" })).toBeVisible()
  },
}

/** `oneLine` in a wide window: one line all the same, desktop sizes. */
export const On: Story = {
  ...windowOf("Desktop", 1024, 768),
  args: { oneLine: true },
  play: async ({ canvasElement, canvas }) => {
    await expect(height(group(canvasElement))).toBe(44)
    await expect(
      canvas.getByRole("button", { name: "Add and settings" })
    ).toBeVisible()
  },
}

/** A shelf over the line, tucked under its top as over the toolbar's. */
export const Shelf: Story = {
  ...windowOf("Phone 390", 390, 844),
  args: { shelf: true },
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() =>
      expect(canvas.getByText("Working in a sandbox")).toBeVisible()
    )
    await expect(height(group(canvasElement))).toBe(48)
  },
}

/** Editing a sent message: its bar over the line, ✓ at its end. */
export const Editing: Story = {
  ...windowOf("Phone 390", 390, 844),
  args: { editing: true, initial: ["Tag it once CI is green"] },
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(canvas.getByText("Editing your message")).toBeVisible()
    )
    await expect(canvas.getByRole("button", { name: "Save" })).toBeVisible()
    await expect(
      canvas.queryByRole("button", { name: "Voice input" })
    ).toBeNull()
  },
}
