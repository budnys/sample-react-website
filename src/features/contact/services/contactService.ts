import { apiClient, sanitizeHtml, ApiError } from "../../../lib/apiClient";

export interface ContactFormValues {
  name: string;
  email: string;
  message: string;
}

export interface ContactSubmitResponse {
  success: boolean;
  message: string;
  errors?: Record<string, string>;
}

export const contactService = {
  /**
   * Submit contact form to the PHP API
   * OWASP A03: Sanitize HTML on client-side (defense-in-depth, server also sanitizes)
   */
  submitMessage: async (values: ContactFormValues, captchaToken: string): Promise<ContactSubmitResponse> => {
    // OWASP A03: Sanitize HTML message before sending
    const sanitizedMessage = sanitizeHtml(values.message);

    const response = await apiClient.post<void>("/contact", {
      name: values.name.trim(),
      email: values.email.trim().toLowerCase(),
      message: sanitizedMessage,
      captchaToken,
    });

    return {
      success: response.success,
      message: response.message,
    };
  },
};

export { ApiError };
