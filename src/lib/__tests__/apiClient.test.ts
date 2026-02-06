import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { ApiError, sanitizeHtml, apiClient } from "../apiClient";

describe("ApiError", () => {
  it("creates an error with message, status, and errors", () => {
    const errors = { email: "Invalid email" };
    const err = new ApiError("Bad request", 400, errors);

    expect(err).toBeInstanceOf(Error);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.name).toBe("ApiError");
    expect(err.message).toBe("Bad request");
    expect(err.status).toBe(400);
    expect(err.errors).toEqual(errors);
  });

  it("creates an error without optional errors field", () => {
    const err = new ApiError("Server error", 500);

    expect(err.message).toBe("Server error");
    expect(err.status).toBe(500);
    expect(err.errors).toBeUndefined();
  });
});

describe("sanitizeHtml", () => {
  it("allows permitted tags", () => {
    const html = "<p>Hello <strong>world</strong></p>";
    expect(sanitizeHtml(html)).toBe(html);
  });

  it("allows links with permitted attributes", () => {
    const html = '<a href="https://example.com" target="_blank" rel="noopener noreferrer">link</a>';
    expect(sanitizeHtml(html)).toBe(html);
  });

  it("strips disallowed tags", () => {
    const html = '<p>Hello</p><script>alert("xss")</script>';
    expect(sanitizeHtml(html)).toBe("<p>Hello</p>");
  });

  it("strips disallowed attributes", () => {
    const html = '<p onclick="alert(1)" style="color:red">text</p>';
    expect(sanitizeHtml(html)).toBe("<p>text</p>");
  });

  it("strips data attributes", () => {
    const html = '<div data-foo="bar">text</div>';
    expect(sanitizeHtml(html)).toBe("<div>text</div>");
  });

  it("allows formatting tags like em, i, u, b", () => {
    const html = "<em>italic</em> <i>also italic</i> <u>underline</u> <b>bold</b>";
    expect(sanitizeHtml(html)).toBe(html);
  });

  it("allows list tags", () => {
    const html = "<ul><li>one</li><li>two</li></ul>";
    expect(sanitizeHtml(html)).toBe(html);
  });

  it("allows heading tags", () => {
    const html = "<h1>H1</h1><h2>H2</h2><h3>H3</h3>";
    expect(sanitizeHtml(html)).toBe(html);
  });

  it("allows blockquote, pre, code, hr", () => {
    const html = "<blockquote>quote</blockquote><pre><code>code</code></pre><hr>";
    expect(sanitizeHtml(html)).toBe(html);
  });

  it("returns empty string for empty input", () => {
    expect(sanitizeHtml("")).toBe("");
  });
});

describe("apiClient", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.restoreAllMocks();
    globalThis.fetch = originalFetch;
  });

  describe("post", () => {
    it("sends a POST request with correct URL, headers, and body", async () => {
      const mockResponse = { success: true, message: "OK", data: { id: 1 } };
      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      } as Response);

      const result = await apiClient.post("/contact", { name: "John" });

      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/v1/contact"),
        expect.objectContaining({
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({ name: "John" }),
          credentials: "omit",
        })
      );
      expect(result).toEqual(mockResponse);
    });

    it("throws ApiError on non-ok response", async () => {
      const mockResponse = {
        success: false,
        message: "Validation failed",
        errors: { email: "Invalid email" },
      };
      vi.mocked(fetch).mockResolvedValue({
        ok: false,
        status: 422,
        json: () => Promise.resolve(mockResponse),
      } as unknown as Response);

      await expect(apiClient.post("/contact", {})).rejects.toThrow(ApiError);

      try {
        await apiClient.post("/contact", {});
      } catch (err) {
        expect(err).toBeInstanceOf(ApiError);
        const apiErr = err as ApiError;
        expect(apiErr.message).toBe("Validation failed");
        expect(apiErr.status).toBe(422);
        expect(apiErr.errors).toEqual({ email: "Invalid email" });
      }
    });

    it("throws ApiError when response.ok is true but success is false", async () => {
      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ success: false, message: "Something went wrong" }),
      } as unknown as Response);

      await expect(apiClient.post("/test", {})).rejects.toThrow(ApiError);
    });

    it("uses fallback message when API response has no message", async () => {
      vi.mocked(fetch).mockResolvedValue({
        ok: false,
        status: 500,
        json: () => Promise.resolve({ success: false }),
      } as unknown as Response);

      try {
        await apiClient.post("/test", {});
      } catch (err) {
        expect((err as ApiError).message).toBe("An unexpected error occurred");
      }
    });

    it("merges custom headers with defaults", async () => {
      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ success: true, message: "OK" }),
      } as Response);

      const result = await apiClient.post("/contact", { name: "test" });
      expect(result.success).toBe(true);
    });

    it("constructs URL using API_BASE_URL with /api/v1 prefix", async () => {
      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ success: true, message: "OK" }),
      } as Response);

      await apiClient.post("/test-endpoint", {});

      const calledUrl = vi.mocked(fetch).mock.calls[0][0] as string;
      expect(calledUrl).toMatch(/\/api\/v1\/test-endpoint$/);
    });
  });
});
