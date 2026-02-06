import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ContactForm } from "../ContactForm";

vi.mock("@hcaptcha/react-hcaptcha", () => {
  const MockHCaptcha = vi.fn((props: {
    sitekey: string;
    onVerify: (token: string) => void;
    onError: (err: string) => void;
    onExpire: () => void;
    onChalExpired: () => void;
  }) => (
    <div data-testid="hcaptcha">
      <button data-testid="hcaptcha-verify" onClick={() => props.onVerify("mock-token")}>
        Verify
      </button>
      <button data-testid="hcaptcha-error" onClick={() => props.onError("challenge-error")}>
        Error
      </button>
      <button data-testid="hcaptcha-expire" onClick={() => props.onExpire()}>
        Expire
      </button>
      <button data-testid="hcaptcha-chal-expire" onClick={() => props.onChalExpired()}>
        ChalExpire
      </button>
    </div>
  ));
  MockHCaptcha.prototype.resetCaptcha = vi.fn();
  return { default: MockHCaptcha };
});

vi.mock("../RichTextEditor", () => ({
  RichTextEditor: (props: {
    value: string;
    onChange: (html: string) => void;
    placeholder?: string;
    hasError?: boolean;
  }) => (
    <div data-testid="rich-text-editor">
      <textarea
        data-testid="rich-text-textarea"
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        aria-invalid={props.hasError}
      />
    </div>
  ),
}));

vi.mock("../../services/contactService", () => ({
  contactService: {
    submitMessage: vi.fn(),
  },
  ApiError: class ApiError extends Error {
    status: number;
    errors?: Record<string, string>;
    constructor(message: string, status: number, errors?: Record<string, string>) {
      super(message);
      this.name = "ApiError";
      this.status = status;
      this.errors = errors;
    }
  },
}));

import { contactService } from "../../services/contactService";

describe("ContactForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders all form fields", () => {
    render(<ContactForm />);

    expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByTestId("rich-text-editor")).toBeInTheDocument();
    expect(screen.getByTestId("hcaptcha")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /send message/i })).toBeInTheDocument();
  });

  it("renders card header with title and description", () => {
    render(<ContactForm />);

    expect(screen.getByText("Send us a Message")).toBeInTheDocument();
    expect(screen.getByText(/Fill out the form below/)).toBeInTheDocument();
  });

  it("disables submit button when captcha is not verified", () => {
    render(<ContactForm />);

    const submitBtn = screen.getByRole("button", { name: /send message/i });
    expect(submitBtn).toBeDisabled();
  });

  it("enables submit button after captcha verification", async () => {
    const user = userEvent.setup();
    render(<ContactForm />);

    await user.click(screen.getByTestId("hcaptcha-verify"));

    const submitBtn = screen.getByRole("button", { name: /send message/i });
    expect(submitBtn).toBeEnabled();
  });

  it("disables submit button after captcha expires", async () => {
    const user = userEvent.setup();
    render(<ContactForm />);

    await user.click(screen.getByTestId("hcaptcha-verify"));
    expect(screen.getByRole("button", { name: /send message/i })).toBeEnabled();

    await user.click(screen.getByTestId("hcaptcha-expire"));
    expect(screen.getByRole("button", { name: /send message/i })).toBeDisabled();
  });

  it("shows error when captcha challenge expires", async () => {
    const user = userEvent.setup();
    render(<ContactForm />);

    await user.click(screen.getByTestId("hcaptcha-verify"));
    await user.click(screen.getByTestId("hcaptcha-chal-expire"));

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText(/captcha challenge expired/i)).toBeInTheDocument();
  });

  it("shows error when captcha encounters an error", async () => {
    const user = userEvent.setup();
    render(<ContactForm />);

    vi.spyOn(console, "error").mockImplementation(() => {});
    await user.click(screen.getByTestId("hcaptcha-error"));

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText(/captcha verification failed/i)).toBeInTheDocument();
  });

  it("shows validation errors for empty required fields on submit attempt", async () => {
    const user = userEvent.setup();
    render(<ContactForm />);

    await user.click(screen.getByTestId("hcaptcha-verify"));
    await user.click(screen.getByRole("button", { name: /send message/i }));

    await waitFor(() => {
      expect(screen.getByText(/name is required/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/email is required/i)).toBeInTheDocument();
    expect(screen.getByText(/message is required/i)).toBeInTheDocument();
  });

  it("shows validation error for invalid email", async () => {
    const user = userEvent.setup();
    render(<ContactForm />);

    await user.click(screen.getByTestId("hcaptcha-verify"));
    await user.type(screen.getByLabelText(/email/i), "not-an-email");
    await user.click(screen.getByRole("button", { name: /send message/i }));

    await waitFor(() => {
      expect(screen.getByText(/invalid email/i)).toBeInTheDocument();
    });
  });

  it("submits form successfully and shows success message", async () => {
    vi.mocked(contactService.submitMessage).mockResolvedValue({
      success: true,
      message: "Message sent!",
    });
    const user = userEvent.setup();
    render(<ContactForm />);

    await user.click(screen.getByTestId("hcaptcha-verify"));
    await user.type(screen.getByLabelText(/name/i), "John Doe");
    await user.type(screen.getByLabelText(/email/i), "john@example.com");

    const textarea = screen.getByTestId("rich-text-textarea");
    await user.clear(textarea);
    await user.type(textarea, "Hello there!");

    await user.click(screen.getByRole("button", { name: /send message/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toBeInTheDocument();
      expect(screen.getByText("Message sent!")).toBeInTheDocument();
    });
  });

  it("dismisses status notification when X is clicked", async () => {
    const user = userEvent.setup();
    render(<ContactForm />);

    vi.spyOn(console, "error").mockImplementation(() => {});
    await user.click(screen.getByTestId("hcaptcha-error"));
    expect(screen.getByRole("alert")).toBeInTheDocument();

    await user.click(screen.getByLabelText(/dismiss/i));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("does not show status area when status is idle", () => {
    render(<ContactForm />);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("shows field errors from API response in the error alert", async () => {
    const { ApiError } = await import("../../services/contactService");
    vi.mocked(contactService.submitMessage).mockRejectedValue(
      new ApiError("Validation failed", 422, { email: "Invalid email", name: "Too short" })
    );
    const user = userEvent.setup();
    render(<ContactForm />);

    await user.click(screen.getByTestId("hcaptcha-verify"));
    await user.type(screen.getByLabelText(/name/i), "John Doe");
    await user.type(screen.getByLabelText(/email/i), "john@example.com");
    const textarea = screen.getByTestId("rich-text-textarea");
    await user.clear(textarea);
    await user.type(textarea, "Hello there!");
    await user.click(screen.getByRole("button", { name: /send message/i }));

    await waitFor(() => {
      expect(screen.getByText("Validation failed")).toBeInTheDocument();
      expect(screen.getByText("Invalid email")).toBeInTheDocument();
      expect(screen.getByText("Too short")).toBeInTheDocument();
    });
  });
});
