import * as React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Dialog } from "../dialog";
import { dialogStack } from "@/lib/dialog";

beforeEach(() => {
  dialogStack.clear();
});

afterEach(() => {
  dialogStack.clear();
  document.body.style.overflow = "";
});

describe("Dialog Accessibility and Keyboard Navigation", () => {
  it("renders with correct ARIA attributes and title", () => {
    render(
      <Dialog open={true} onClose={() => {}} title="Test Dialog" description="Test Description">
        <button type="button">Action Button</button>
      </Dialog>
    );

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(screen.getByText("Test Dialog")).toBeInTheDocument();
    expect(screen.getByText("Test Description")).toBeInTheDocument();
  });

  it("closes on Escape key press when dismissible", () => {
    const onClose = vi.fn();
    render(
      <Dialog open={true} onClose={onClose} title="Dismissible Dialog">
        <button type="button">Inside</button>
      </Dialog>
    );

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalled();
  });

  it("does not close on Escape key press when not dismissible", () => {
    const onClose = vi.fn();
    render(
      <Dialog open={true} onClose={onClose} title="Non-Dismissible Dialog" dismissible={false}>
        <button type="button">Inside</button>
      </Dialog>
    );

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).not.toHaveBeenCalled();
  });

  it("closes on backdrop click when dismissible", () => {
    const onClose = vi.fn();
    render(
      <Dialog open={true} onClose={onClose} title="Backdrop Dialog">
        <button type="button">Inside</button>
      </Dialog>
    );

    const backdrop = screen.getByLabelText("Background");
    fireEvent.click(backdrop);
    expect(onClose).toHaveBeenCalled();
  });

  it("traps focus and supports Tab navigation inside the dialog", async () => {
    render(
      <Dialog open={true} onClose={() => {}} title="Tab Trap Dialog">
        <button type="button" data-testid="first-btn">First</button>
        <button type="button" data-testid="second-btn">Second</button>
      </Dialog>
    );

    const firstBtn = screen.getByTestId("first-btn");
    const secondBtn = screen.getByTestId("second-btn");
    const closeBtn = screen.getByRole("button", { name: /close tab trap dialog/i });

    await waitFor(() => {
      expect(firstBtn).toHaveFocus();
    });

    secondBtn.focus();
    expect(secondBtn).toHaveFocus();

    fireEvent.keyDown(secondBtn, { key: "Tab" });
    expect(closeBtn).toHaveFocus();

    fireEvent.keyDown(closeBtn, { key: "Tab", shiftKey: true });
    expect(secondBtn).toHaveFocus();
  });
});
