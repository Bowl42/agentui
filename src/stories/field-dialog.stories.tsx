import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test"

import { FieldDialog } from "@/components/field-dialog"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { windowOf } from "@/stories/phone"
import { touchFirst } from "@/stories/touch"

/** Renames a conversation: one field, Save while it has a name. */
function Demo({ onSave }: { onSave: (name: string) => void }) {
  const [open, setOpen] = React.useState(false)
  const [name, setName] = React.useState("Release notes")
  const [saved, setSaved] = React.useState("Release notes")
  return (
    <div className="flex items-center gap-3">
      <Button onClick={() => setOpen(true)}>Rename…</Button>
      <output aria-label="Name">{saved}</output>
      <FieldDialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          if (next) setName(saved)
        }}
        title="Rename conversation"
        canSave={name.trim() !== ""}
        onSave={() => {
          onSave(name)
          setSaved(name)
          setOpen(false)
        }}
      >
        <Field>
          <FieldLabel htmlFor="conversation-name">Name</FieldLabel>
          <Input
            id="conversation-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>
      </FieldDialog>
    </div>
  )
}

const meta = {
  title: "Components/Field Dialog",
  component: Demo,
  parameters: { layout: "centered" },
  args: { onSave: fn() },
} satisfies Meta<typeof Demo>

export default meta
type Story = StoryObj<typeof meta>

/**
 * With a mouse, a dialog: the field focused, Cancel and Save at its foot;
 * Enter saves, Save off while the name is empty.
 */
export const Default: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Rename…" }))
    const dialog = await screen.findByRole("dialog", {
      name: "Rename conversation",
    })
    const field = within(dialog).getByRole("textbox", { name: "Name" })
    await waitFor(() => expect(field).toHaveFocus())
    // As much room under its buttons as over its title.
    await Promise.all(dialog.getAnimations().map((each) => each.finished))
    const box = dialog.getBoundingClientRect()
    const title = within(dialog)
      .getByRole("heading", { name: "Rename conversation" })
      .getBoundingClientRect()
    const save = within(dialog)
      .getByRole("button", { name: "Save" })
      .getBoundingClientRect()
    await expect(Math.round(box.bottom - save.bottom)).toBe(
      Math.round(title.top - box.top)
    )
    await userEvent.clear(field)
    await expect(
      within(dialog).getByRole("button", { name: "Save" })
    ).toBeDisabled()
    await userEvent.type(field, "Launch plan{Enter}")
    await waitFor(() =>
      expect(
        screen.queryByRole("dialog", { name: "Rename conversation" })
      ).toBeNull()
    )
    await expect(args.onSave).toHaveBeenCalledWith("Launch plan")
    await expect(
      canvas.getByRole("status", { name: "Name" })
    ).toHaveTextContent("Launch plan")
  },
}

/**
 * A phone, touch-first: a page over the window, Cancel at its header's
 * start, Save at its end; the field not focused (no keyboard at once).
 */
export const TouchPhone: Story = {
  ...windowOf("Phone 390", 390, 844),
  tags: ["!autodocs"],
  beforeEach: () => touchFirst(),
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Rename…" }))
    const page = await screen.findByRole("dialog", {
      name: "Rename conversation",
    })
    await waitFor(() => {
      const box = page.getBoundingClientRect()
      expect([box.top, box.left, box.width, box.height]).toEqual([
        0,
        0,
        window.innerWidth,
        window.innerHeight,
      ])
    })
    const header = page.querySelector<HTMLElement>(
      "[data-slot=cover-page-header]"
    )!
    const cancel = within(header).getByRole("button", { name: "Cancel" })
    const save = within(header).getByRole("button", { name: "Save" })
    await expect(cancel.getBoundingClientRect().left).toBeLessThan(
      save.getBoundingClientRect().left
    )
    await waitFor(() =>
      expect(page).toContainElement(document.activeElement as HTMLElement)
    )
    await expect(document.activeElement!.matches("input")).toBe(false)
    await userEvent.type(
      within(page).getByRole("textbox", { name: "Name" }),
      " v2"
    )
    await userEvent.click(save)
    await expect(args.onSave).toHaveBeenCalledWith("Release notes v2")
  },
}

/**
 * A wider touch-first screen with the keyboard up: a dialog in the middle
 * of what the keyboard leaves in sight, not under it.
 */
export const TouchTabletKeyboard: Story = {
  ...windowOf("Tablet 820", 820, 1180),
  tags: ["!autodocs"],
  beforeEach: () => touchFirst({ keyboard: 400 }),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Rename…" }))
    const dialog = await screen.findByRole("dialog", {
      name: "Rename conversation",
    })
    await expect(dialog).toHaveAttribute("data-slot", "dialog-content")
    await expect(
      dialog.querySelector("[data-slot=cover-page-header]")
    ).toBeNull()
    await waitFor(() => {
      const box = dialog.getBoundingClientRect()
      const visible = window.innerHeight - 400
      expect(box.bottom).toBeLessThanOrEqual(visible)
      expect(
        Math.abs((box.top + box.bottom) / 2 - visible / 2)
      ).toBeLessThanOrEqual(1)
    })
  },
}
