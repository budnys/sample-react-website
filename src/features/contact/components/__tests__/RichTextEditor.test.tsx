import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RichTextEditor } from "../RichTextEditor";

describe("RichTextEditor", () => {
  const defaultProps = {
    value: "",
    onChange: vi.fn(),
    placeholder: "Write something...",
    hasError: false,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    // Mock document.execCommand since jsdom doesn't implement it
    document.execCommand = vi.fn(() => true);
  });

  it("renders toolbar buttons and editable area", () => {
    render(<RichTextEditor {...defaultProps} />);

    expect(screen.getByTitle("Bold")).toBeInTheDocument();
    expect(screen.getByTitle("Italic")).toBeInTheDocument();
    expect(screen.getByTitle("Underline")).toBeInTheDocument();
    expect(screen.getByTitle("Heading")).toBeInTheDocument();
    expect(screen.getByTitle("Bullet List")).toBeInTheDocument();
    expect(screen.getByTitle("Numbered List")).toBeInTheDocument();
    expect(screen.getByTitle("Quote")).toBeInTheDocument();
    expect(screen.getByTitle("Code Block")).toBeInTheDocument();
    expect(screen.getByTitle("Clear Formatting")).toBeInTheDocument();
    expect(screen.getByTitle("Insert Link")).toBeInTheDocument();
    expect(screen.getByRole("textbox")).toBeInTheDocument();
  });

  it("renders with contentEditable attributes", () => {
    render(<RichTextEditor {...defaultProps} />);

    const editor = screen.getByRole("textbox");
    expect(editor).toHaveAttribute("contenteditable", "true");
    expect(editor).toHaveAttribute("aria-multiline", "true");
    expect(editor).toHaveAttribute("aria-label", "Message");
  });

  it("applies error class when hasError is true", () => {
    render(<RichTextEditor {...defaultProps} hasError={true} />);

    const editor = screen.getByRole("textbox");
    expect(editor.className).toContain("border-red-500");
  });

  it("does not apply error class when hasError is false", () => {
    render(<RichTextEditor {...defaultProps} hasError={false} />);

    const editor = screen.getByRole("textbox");
    expect(editor.className).not.toContain("border-red-500");
  });

  it("sets data-placeholder attribute", () => {
    render(<RichTextEditor {...defaultProps} placeholder="Custom placeholder" />);

    const editor = screen.getByRole("textbox");
    expect(editor).toHaveAttribute("data-placeholder", "Custom placeholder");
  });

  it("uses default placeholder when none provided", () => {
    render(<RichTextEditor value="" onChange={vi.fn()} />);

    const editor = screen.getByRole("textbox");
    expect(editor).toHaveAttribute("data-placeholder", "Write your message...");
  });

  it("calls execCommand for bold button", async () => {
    const user = userEvent.setup();
    render(<RichTextEditor {...defaultProps} />);

    await user.click(screen.getByTitle("Bold"));
    expect(document.execCommand).toHaveBeenCalledWith("bold", false, undefined);
  });

  it("calls execCommand for italic button", async () => {
    const user = userEvent.setup();
    render(<RichTextEditor {...defaultProps} />);

    await user.click(screen.getByTitle("Italic"));
    expect(document.execCommand).toHaveBeenCalledWith("italic", false, undefined);
  });

  it("calls execCommand for underline button", async () => {
    const user = userEvent.setup();
    render(<RichTextEditor {...defaultProps} />);

    await user.click(screen.getByTitle("Underline"));
    expect(document.execCommand).toHaveBeenCalledWith("underline", false, undefined);
  });

  it("calls execCommand with formatBlock for heading", async () => {
    const user = userEvent.setup();
    render(<RichTextEditor {...defaultProps} />);

    await user.click(screen.getByTitle("Heading"));
    expect(document.execCommand).toHaveBeenCalledWith("formatBlock", false, "<h3>");
  });

  it("calls execCommand with formatBlock for quote", async () => {
    const user = userEvent.setup();
    render(<RichTextEditor {...defaultProps} />);

    await user.click(screen.getByTitle("Quote"));
    expect(document.execCommand).toHaveBeenCalledWith("formatBlock", false, "<blockquote>");
  });

  it("calls execCommand with formatBlock for code block", async () => {
    const user = userEvent.setup();
    render(<RichTextEditor {...defaultProps} />);

    await user.click(screen.getByTitle("Code Block"));
    expect(document.execCommand).toHaveBeenCalledWith("formatBlock", false, "<pre>");
  });

  it("calls execCommand for bullet list", async () => {
    const user = userEvent.setup();
    render(<RichTextEditor {...defaultProps} />);

    await user.click(screen.getByTitle("Bullet List"));
    expect(document.execCommand).toHaveBeenCalledWith("insertUnorderedList", false, undefined);
  });

  it("calls execCommand for numbered list", async () => {
    const user = userEvent.setup();
    render(<RichTextEditor {...defaultProps} />);

    await user.click(screen.getByTitle("Numbered List"));
    expect(document.execCommand).toHaveBeenCalledWith("insertOrderedList", false, undefined);
  });

  it("calls execCommand for clear formatting", async () => {
    const user = userEvent.setup();
    render(<RichTextEditor {...defaultProps} />);

    await user.click(screen.getByTitle("Clear Formatting"));
    expect(document.execCommand).toHaveBeenCalledWith("removeFormat", false, undefined);
  });

  it("calls onChange with sanitized HTML on input", () => {
    const onChange = vi.fn();
    render(<RichTextEditor {...defaultProps} onChange={onChange} />);

    const editor = screen.getByRole("textbox");
    // Simulate typing by setting innerHTML and dispatching input event
    editor.innerHTML = "<p>Hello world</p>";
    fireEvent.input(editor);

    expect(onChange).toHaveBeenCalledWith("<p>Hello world</p>");
  });

  it("calls onChange on blur", () => {
    const onChange = vi.fn();
    render(<RichTextEditor {...defaultProps} onChange={onChange} />);

    const editor = screen.getByRole("textbox");
    editor.innerHTML = "<p>Blur text</p>";
    fireEvent.blur(editor);

    expect(onChange).toHaveBeenCalledWith("<p>Blur text</p>");
  });

  it("sanitizes pasted HTML content", () => {
    const onChange = vi.fn();
    render(<RichTextEditor {...defaultProps} onChange={onChange} />);

    const editor = screen.getByRole("textbox");
    const pasteEvent = new Event("paste", { bubbles: true, cancelable: true }) as unknown as ClipboardEvent;
    Object.defineProperty(pasteEvent, "clipboardData", {
      value: {
        getData: (type: string) => {
          if (type === "text/html") return '<p>Safe</p><script>alert("xss")</script>';
          if (type === "text/plain") return "Safe";
          return "";
        },
      },
    });

    fireEvent(editor, pasteEvent);

    expect(document.execCommand).toHaveBeenCalledWith(
      "insertHTML",
      false,
      "<p>Safe</p>"
    );
  });

  it("pastes plain text when no HTML is available", () => {
    const onChange = vi.fn();
    render(<RichTextEditor {...defaultProps} onChange={onChange} />);

    const editor = screen.getByRole("textbox");
    const pasteEvent = new Event("paste", { bubbles: true, cancelable: true }) as unknown as ClipboardEvent;
    Object.defineProperty(pasteEvent, "clipboardData", {
      value: {
        getData: (type: string) => {
          if (type === "text/html") return "";
          if (type === "text/plain") return "Plain text only";
          return "";
        },
      },
    });

    fireEvent(editor, pasteEvent);

    expect(document.execCommand).toHaveBeenCalledWith(
      "insertText",
      false,
      "Plain text only"
    );
  });

  describe("Insert Link", () => {
    it("inserts a valid link with proper attributes", async () => {
      const user = userEvent.setup();
      vi.spyOn(window, "prompt").mockReturnValue("https://example.com");

      const mockAnchor = document.createElement("a");
      const mockSelection = {
        anchorNode: { parentElement: mockAnchor },
      };
      vi.spyOn(window, "getSelection").mockReturnValue(mockSelection as unknown as Selection);

      render(<RichTextEditor {...defaultProps} />);
      await user.click(screen.getByTitle("Insert Link"));

      expect(document.execCommand).toHaveBeenCalledWith(
        "createLink",
        false,
        "https://example.com"
      );
      expect(mockAnchor.getAttribute("target")).toBe("_blank");
      expect(mockAnchor.getAttribute("rel")).toBe("noopener noreferrer");
    });

    it("rejects URLs without http/https protocol", async () => {
      const user = userEvent.setup();
      vi.spyOn(window, "prompt").mockReturnValue("javascript:alert(1)");
      vi.spyOn(window, "alert").mockImplementation(() => {});

      render(<RichTextEditor {...defaultProps} />);
      await user.click(screen.getByTitle("Insert Link"));

      expect(document.execCommand).not.toHaveBeenCalledWith(
        "createLink",
        false,
        expect.anything()
      );
      expect(window.alert).toHaveBeenCalledWith(
        "Please enter a valid URL starting with http:// or https://"
      );
    });

    it("does nothing when prompt is cancelled", async () => {
      const user = userEvent.setup();
      vi.spyOn(window, "prompt").mockReturnValue(null);

      render(<RichTextEditor {...defaultProps} />);
      await user.click(screen.getByTitle("Insert Link"));

      expect(document.execCommand).not.toHaveBeenCalledWith(
        "createLink",
        false,
        expect.anything()
      );
    });

    it("handles selection with non-anchor parent", async () => {
      const user = userEvent.setup();
      vi.spyOn(window, "prompt").mockReturnValue("https://example.com");

      const mockSpan = document.createElement("span");
      const mockSelection = {
        anchorNode: { parentElement: mockSpan },
      };
      vi.spyOn(window, "getSelection").mockReturnValue(mockSelection as unknown as Selection);

      render(<RichTextEditor {...defaultProps} />);
      await user.click(screen.getByTitle("Insert Link"));

      expect(document.execCommand).toHaveBeenCalledWith(
        "createLink",
        false,
        "https://example.com"
      );
      // Should not set attributes on non-anchor elements
      expect(mockSpan.hasAttribute("target")).toBe(false);
    });

    it("handles null selection", async () => {
      const user = userEvent.setup();
      vi.spyOn(window, "prompt").mockReturnValue("https://example.com");
      vi.spyOn(window, "getSelection").mockReturnValue(null);

      render(<RichTextEditor {...defaultProps} />);
      await user.click(screen.getByTitle("Insert Link"));

      expect(document.execCommand).toHaveBeenCalledWith(
        "createLink",
        false,
        "https://example.com"
      );
    });
  });

  it("renders initial value via dangerouslySetInnerHTML", () => {
    render(<RichTextEditor {...defaultProps} value="<p>Initial content</p>" />);

    const editor = screen.getByRole("textbox");
    expect(editor.innerHTML).toBe("<p>Initial content</p>");
  });

  it("renders style tag with CSS rules", () => {
    const { container } = render(<RichTextEditor {...defaultProps} />);
    const style = container.querySelector("style");
    expect(style).not.toBeNull();
    expect(style?.textContent).toContain("[contenteditable][data-placeholder]:empty::before");
    expect(style?.textContent).toContain("[contenteditable] blockquote");
    expect(style?.textContent).toContain("[contenteditable] pre");
  });
});
