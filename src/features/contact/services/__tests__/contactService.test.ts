import { describe, it, expect, vi, beforeEach } from "vitest";
import { contactService } from "../contactService";
import { ApiError } from "../../../../lib/apiClient";

vi.mock("../../../../lib/apiClient", async () => {
  const actual = await vi.importActual<typeof import("../../../../lib/apiClient")>("../../../../lib/apiClient");
  return {
    ...actual,
    sanitizeHtml: vi.fn((html: string) => `sanitized:${html}`),
    apiClient: {
      post: vi.fn(),
    },
  };
});

import { apiClient, sanitizeHtml } from "../../../../lib/apiClient";

describe("contactService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("submitMessage", () => {
    const formValues = {
      name: "  John Doe  ",
      email: "  John@Example.COM  ",
      message: "<p>Hello</p>",
    };
    const captchaToken = "test-captcha-token";

    it("sanitizes message, trims name, lowercases email, and calls API", async () => {
      vi.mocked(apiClient.post).mockResolvedValue({
        success: true,
        message: "Message sent successfully",
      });

      const result = await contactService.submitMessage(formValues, captchaToken);

      expect(sanitizeHtml).toHaveBeenCalledWith("<p>Hello</p>");
      expect(apiClient.post).toHaveBeenCalledWith("/contact", {
        name: "John Doe",
        email: "john@example.com",
        message: "sanitized:<p>Hello</p>",
        captchaToken: "test-captcha-token",
      });
      expect(result).toEqual({
        success: true,
        message: "Message sent successfully",
      });
    });

    it("returns success and message from API response", async () => {
      vi.mocked(apiClient.post).mockResolvedValue({
        success: true,
        message: "Thank you!",
        data: { id: 123 },
      });

      const result = await contactService.submitMessage(formValues, captchaToken);

      expect(result.success).toBe(true);
      expect(result.message).toBe("Thank you!");
    });

    it("propagates ApiError from the API client", async () => {
      vi.mocked(apiClient.post).mockRejectedValue(
        new ApiError("Validation failed", 422, { email: "Invalid email" })
      );

      await expect(
        contactService.submitMessage(formValues, captchaToken)
      ).rejects.toThrow(ApiError);

      await expect(
        contactService.submitMessage(formValues, captchaToken)
      ).rejects.toThrow("Validation failed");
    });

    it("propagates network errors", async () => {
      vi.mocked(apiClient.post).mockRejectedValue(new TypeError("Failed to fetch"));

      await expect(
        contactService.submitMessage(formValues, captchaToken)
      ).rejects.toThrow("Failed to fetch");
    });
  });
});
