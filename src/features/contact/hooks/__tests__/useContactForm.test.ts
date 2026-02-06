import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useContactForm } from "../useContactForm";
import { ApiError } from "../../../../lib/apiClient";

vi.mock("../../services/contactService", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../services/contactService")>();
  return {
    ...actual,
    contactService: {
      submitMessage: vi.fn(),
    },
  };
});

import { contactService } from "../../services/contactService";

describe("useContactForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("initializes with default state", () => {
    const { result } = renderHook(() => useContactForm());

    expect(result.current.captchaToken).toBeNull();
    expect(result.current.isSubmitting).toBe(false);
    expect(result.current.status).toEqual({ type: "idle", message: "" });
    expect(result.current.captchaRef.current).toBeNull();
  });

  describe("handleCaptchaVerify", () => {
    it("sets the captcha token", () => {
      const { result } = renderHook(() => useContactForm());

      act(() => {
        result.current.handleCaptchaVerify("test-token-123");
      });

      expect(result.current.captchaToken).toBe("test-token-123");
    });
  });

  describe("handleCaptchaError", () => {
    it("clears token and sets error status", () => {
      const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
      const { result } = renderHook(() => useContactForm());

      act(() => {
        result.current.handleCaptchaVerify("some-token");
      });
      expect(result.current.captchaToken).toBe("some-token");

      act(() => {
        result.current.handleCaptchaError("rate-limited");
      });

      expect(result.current.captchaToken).toBeNull();
      expect(result.current.status.type).toBe("error");
      expect(result.current.status.message).toBe("Captcha verification failed. Please try again.");
      expect(consoleSpy).toHaveBeenCalledWith("hCaptcha error:", "rate-limited");

      consoleSpy.mockRestore();
    });
  });

  describe("handleCaptchaExpire", () => {
    it("clears the captcha token silently", () => {
      const { result } = renderHook(() => useContactForm());

      act(() => {
        result.current.handleCaptchaVerify("token");
      });
      expect(result.current.captchaToken).toBe("token");

      act(() => {
        result.current.handleCaptchaExpire();
      });

      expect(result.current.captchaToken).toBeNull();
      expect(result.current.status.type).toBe("idle");
    });
  });

  describe("handleChallengeExpire", () => {
    it("clears token and sets error status", () => {
      const { result } = renderHook(() => useContactForm());

      act(() => {
        result.current.handleCaptchaVerify("token");
      });

      act(() => {
        result.current.handleChallengeExpire();
      });

      expect(result.current.captchaToken).toBeNull();
      expect(result.current.status.type).toBe("error");
      expect(result.current.status.message).toBe("Captcha challenge expired. Please try again.");
    });
  });

  describe("clearStatus", () => {
    it("resets status to idle", () => {
      const { result } = renderHook(() => useContactForm());

      act(() => {
        result.current.handleCaptchaError("err");
      });
      expect(result.current.status.type).toBe("error");

      act(() => {
        result.current.clearStatus();
      });

      expect(result.current.status).toEqual({ type: "idle", message: "" });
    });
  });

  describe("handleSubmit", () => {
    const formValues = { name: "John", email: "john@test.com", message: "Hello" };
    const resetForm = vi.fn();

    it("sets error if captcha token is missing", async () => {
      const { result } = renderHook(() => useContactForm());

      await act(async () => {
        await result.current.handleSubmit(formValues, { resetForm });
      });

      expect(result.current.status.type).toBe("error");
      expect(result.current.status.message).toBe("Please complete the captcha verification.");
      expect(contactService.submitMessage).not.toHaveBeenCalled();
      expect(resetForm).not.toHaveBeenCalled();
    });

    it("submits successfully and resets form", async () => {
      vi.mocked(contactService.submitMessage).mockResolvedValue({
        success: true,
        message: "Message sent!",
      });

      const { result } = renderHook(() => useContactForm());

      act(() => {
        result.current.handleCaptchaVerify("valid-token");
      });

      await act(async () => {
        await result.current.handleSubmit(formValues, { resetForm });
      });

      expect(contactService.submitMessage).toHaveBeenCalledWith(formValues, "valid-token");
      expect(result.current.status.type).toBe("success");
      expect(result.current.status.message).toBe("Message sent!");
      expect(resetForm).toHaveBeenCalled();
      expect(result.current.captchaToken).toBeNull();
      expect(result.current.isSubmitting).toBe(false);
    });

    it("uses default success message when API returns no message", async () => {
      vi.mocked(contactService.submitMessage).mockResolvedValue({
        success: true,
        message: "",
      });

      const { result } = renderHook(() => useContactForm());

      act(() => {
        result.current.handleCaptchaVerify("valid-token");
      });

      await act(async () => {
        await result.current.handleSubmit(formValues, { resetForm });
      });

      expect(result.current.status.message).toBe(
        "Thank you for your message! We'll get back to you soon."
      );
    });

    it("handles ApiError with field errors", async () => {
      const apiError = new ApiError("Validation failed", 422, { email: "Invalid" });
      vi.mocked(contactService.submitMessage).mockRejectedValue(apiError);

      const { result } = renderHook(() => useContactForm());

      act(() => {
        result.current.handleCaptchaVerify("valid-token");
      });

      await act(async () => {
        await result.current.handleSubmit(formValues, { resetForm });
      });

      expect(result.current.status.type).toBe("error");
      expect(result.current.status.message).toBe("Validation failed");
      expect(result.current.status.fieldErrors).toEqual({ email: "Invalid" });
      expect(result.current.isSubmitting).toBe(false);
    });

    it("handles unexpected errors with generic message", async () => {
      vi.mocked(contactService.submitMessage).mockRejectedValue(new Error("Network error"));

      const { result } = renderHook(() => useContactForm());

      act(() => {
        result.current.handleCaptchaVerify("valid-token");
      });

      await act(async () => {
        await result.current.handleSubmit(formValues, { resetForm });
      });

      expect(result.current.status.type).toBe("error");
      expect(result.current.status.message).toBe("An unexpected error occurred. Please try again later.");
      expect(result.current.isSubmitting).toBe(false);
    });

    it("sets isSubmitting during API call", async () => {
      let resolvePromise: (value: unknown) => void;
      const pendingPromise = new Promise((resolve) => {
        resolvePromise = resolve;
      });
      vi.mocked(contactService.submitMessage).mockReturnValue(pendingPromise as never);

      const { result } = renderHook(() => useContactForm());

      act(() => {
        result.current.handleCaptchaVerify("valid-token");
      });

      let submitPromise: Promise<void>;
      act(() => {
        submitPromise = result.current.handleSubmit(formValues, { resetForm });
      });

      expect(result.current.isSubmitting).toBe(true);
      expect(result.current.status).toEqual({ type: "idle", message: "" });

      await act(async () => {
        resolvePromise!({ success: true, message: "Done" });
        await submitPromise!;
      });

      expect(result.current.isSubmitting).toBe(false);
    });
  });
});
