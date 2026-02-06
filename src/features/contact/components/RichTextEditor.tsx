import { useRef, useCallback } from "react";
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Link,
  Quote,
  Code,
  Heading2,
  RemoveFormatting,
} from "lucide-react";
import { Button } from "../../../components/ui/button";
import DOMPurify from "dompurify";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  hasError?: boolean;
}

interface ToolbarAction {
  icon: React.ComponentType<{ className?: string }>;
  command: string;
  arg?: string;
  title: string;
}

const TOOLBAR_ACTIONS: ToolbarAction[] = [
  { icon: Bold, command: "bold", title: "Bold" },
  { icon: Italic, command: "italic", title: "Italic" },
  { icon: Underline, command: "underline", title: "Underline" },
  { icon: Heading2, command: "formatBlock", arg: "h3", title: "Heading" },
  { icon: List, command: "insertUnorderedList", title: "Bullet List" },
  { icon: ListOrdered, command: "insertOrderedList", title: "Numbered List" },
  { icon: Quote, command: "formatBlock", arg: "blockquote", title: "Quote" },
  { icon: Code, command: "formatBlock", arg: "pre", title: "Code Block" },
  { icon: RemoveFormatting, command: "removeFormat", title: "Clear Formatting" },
];

/**
 * OWASP A03: Rich text editor with HTML sanitization
 * Uses contentEditable with DOMPurify sanitization on output
 */
export function RichTextEditor({ value, onChange, placeholder, hasError }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);

  const execCommand = useCallback((command: string, arg?: string) => {
    editorRef.current?.focus();
    if (command === "formatBlock" && arg) {
      document.execCommand(command, false, `<${arg}>`);
    } else {
      document.execCommand(command, false, arg);
    }
    syncContent();
  }, []);

  const handleInsertLink = useCallback(() => {
    const url = prompt("Enter URL:");
    if (url) {
      // OWASP A03: Validate URL scheme before inserting
      const sanitizedUrl = url.trim();
      if (/^https?:\/\//i.test(sanitizedUrl)) {
        document.execCommand("createLink", false, sanitizedUrl);
        // Add rel="noopener noreferrer" and target="_blank" to the new link
        const selection = window.getSelection();
        if (selection && selection.anchorNode) {
          const anchor = selection.anchorNode.parentElement;
          if (anchor?.tagName === "A") {
            anchor.setAttribute("target", "_blank");
            anchor.setAttribute("rel", "noopener noreferrer");
          }
        }
        syncContent();
      } else {
        alert("Please enter a valid URL starting with http:// or https://");
      }
    }
  }, []);

  const syncContent = useCallback(() => {
    if (editorRef.current) {
      // OWASP A03: Sanitize HTML content before passing to form state
      const rawHtml = editorRef.current.innerHTML;
      const clean = DOMPurify.sanitize(rawHtml, {
        ALLOWED_TAGS: [
          "p", "br", "strong", "b", "em", "i", "u",
          "h1", "h2", "h3", "h4", "h5", "h6",
          "ul", "ol", "li", "a", "blockquote", "pre", "code", "hr", "span", "div",
        ],
        ALLOWED_ATTR: ["href", "target", "rel"],
        ALLOW_DATA_ATTR: false,
      });
      onChange(clean);
    }
  }, [onChange]);

  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    e.preventDefault();
    // OWASP A03: Sanitize pasted content to prevent XSS
    const html = e.clipboardData.getData("text/html");
    const text = e.clipboardData.getData("text/plain");

    if (html) {
      const clean = DOMPurify.sanitize(html, {
        ALLOWED_TAGS: [
          "p", "br", "strong", "b", "em", "i", "u",
          "h1", "h2", "h3", "h4", "h5", "h6",
          "ul", "ol", "li", "a", "blockquote", "pre", "code", "hr",
        ],
        ALLOWED_ATTR: ["href", "target", "rel"],
        ALLOW_DATA_ATTR: false,
      });
      document.execCommand("insertHTML", false, clean);
    } else {
      document.execCommand("insertText", false, text);
    }
    syncContent();
  }, [syncContent]);

  return (
    <div className="space-y-1">
      {/* Toolbar */}
      <div className="flex flex-wrap gap-1 p-2 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-t-md">
        {TOOLBAR_ACTIONS.map((action) => (
          <Button
            key={action.command + (action.arg || "")}
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 hover:bg-gray-200 dark:hover:bg-gray-700"
            onClick={() => execCommand(action.command, action.arg)}
            title={action.title}
          >
            <action.icon className="h-4 w-4" />
          </Button>
        ))}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0 hover:bg-gray-200 dark:hover:bg-gray-700"
          onClick={handleInsertLink}
          title="Insert Link"
        >
          <Link className="h-4 w-4" />
        </Button>
      </div>

      {/* Editable area */}
      <div
        ref={editorRef}
        contentEditable
        role="textbox"
        aria-multiline="true"
        aria-label="Message"
        className={`min-h-[160px] max-h-[400px] overflow-y-auto w-full rounded-b-md border border-t-0 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-500 focus:ring-2 focus:ring-primary-500 focus:outline-none prose prose-sm dark:prose-invert max-w-none ${
          hasError ? "border-red-500" : ""
        }`}
        onInput={syncContent}
        onPaste={handlePaste}
        onBlur={syncContent}
        data-placeholder={placeholder || "Write your message..."}
        dangerouslySetInnerHTML={value ? { __html: DOMPurify.sanitize(value) } : undefined}
        suppressContentEditableWarning
      />

      <style>{`
        [contenteditable][data-placeholder]:empty::before {
          content: attr(data-placeholder);
          color: #9ca3af;
          pointer-events: none;
        }
        [contenteditable] blockquote {
          border-left: 3px solid #d1d5db;
          padding-left: 12px;
          margin: 8px 0;
          color: #6b7280;
        }
        [contenteditable] pre {
          background: #f3f4f6;
          padding: 8px 12px;
          border-radius: 4px;
          font-family: monospace;
        }
      `}</style>
    </div>
  );
}
