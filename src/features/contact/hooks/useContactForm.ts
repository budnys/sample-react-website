import { useState, useRef, useCallback } from "react";
import HCaptcha from "@hcaptcha/react-hcaptcha";
import { contactService, ContactFormValues, ApiError } from "../services/contactService";

export interface SubmitStatus {
  type: "success" | "error" | "idle";
  message: string;
  fieldErrors?: Record<string, string>;
}

export function useContactForm() {
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<SubmitStatus>({ type: "idle", message: "" });
  const captchaRef = useRef<HCaptcha>(null);

  const clearStatus = useCallback(() => {
    setStatus({ type: "idle", message: "" });
  }, []);

  const handleCaptchaVerify = useCallback((token: string) => {
    setCaptchaToken(token);
  }, []);

  const handleCaptchaError = useCallback((err: string) => {
    setCaptchaToken(null);
    setStatus({ type: "error", message: "Captcha verification failed. Please try again." });
    console.error("hCaptcha error:", err);
  }, []);

  const handleCaptchaExpire = useCallback(() => {
    setCaptchaToken(null);
  }, []);

  const handleChallengeExpire = useCallback(() => {
    setCaptchaToken(null);
    setStatus({ type: "error", message: "Captcha challenge expired. Please try again." });
  }, []);

  const handleSubmit = async (
    values: ContactFormValues,
    { resetForm }: { resetForm: () => void }
  ) => {
    if (!captchaToken) {
      setStatus({ type: "error", message: "Please complete the captcha verification." });
      return;
    }

    setIsSubmitting(true);
    setStatus({ type: "idle", message: "" });

    try {
      const result = await contactService.submitMessage(values, captchaToken);
      setStatus({
        type: "success",
        message: result.message || "Thank you for your message! We'll get back to you soon.",
      });
      resetForm();
      setCaptchaToken(null);
      captchaRef.current?.resetCaptcha();
    } catch (error) {
      // OWASP A05: Don't expose raw server errors to the user
      if (error instanceof ApiError) {
        setStatus({
          type: "error",
          message: error.message,
          fieldErrors: error.errors,
        });
      } else {
        setStatus({
          type: "error",
          message: "An unexpected error occurred. Please try again later.",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    captchaToken,
    captchaRef,
    isSubmitting,
    status,
    clearStatus,
    handleSubmit,
    handleCaptchaVerify,
    handleCaptchaError,
    handleCaptchaExpire,
    handleChallengeExpire,
  };
}
