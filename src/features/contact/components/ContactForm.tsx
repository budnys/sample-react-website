import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import HCaptcha from "@hcaptcha/react-hcaptcha";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../../components/ui/card";
import { Input } from "../../../components/ui/input";
import { Button } from "../../../components/ui/button";
import { Send, Loader2, CheckCircle, AlertCircle, X } from "lucide-react";
import { useContactForm } from "../hooks/useContactForm";
import { RichTextEditor } from "./RichTextEditor";

const schema = Yup.object().shape({
  name: Yup.string()
    .matches(/^[\p{L}\s'\-\.]{2,50}$/u, "Enter a valid name (2–50 characters)")
    .required("Name is required"),
  email: Yup.string()
    .email("Invalid email address")
    .max(255, "Email is too long")
    .required("Email is required"),
  message: Yup.string()
    .max(10000, "Message must not exceed 10,000 characters")
    .required("Message is required"),
});

const HCAPTCHA_SITEKEY = import.meta.env.VITE_HCAPTCHA_SITEKEY || "10000000-ffff-ffff-ffff-000000000001";

export function ContactForm() {
  const {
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
  } = useContactForm();

  return (
    <div className="max-w-2xl mx-auto">
      <Card className="shadow-xl">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl">Send us a Message</CardTitle>
          <CardDescription>
            Fill out the form below and we'll get back to you. You can use the toolbar to format your message.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Status notification */}
          {status.type !== "idle" && (
            <div
              className={`mb-6 p-4 rounded-lg flex items-start gap-3 ${
                status.type === "success"
                  ? "bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-300 border border-green-200 dark:border-green-800"
                  : "bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-800"
              }`}
              role="alert"
            >
              {status.type === "success" ? (
                <CheckCircle className="w-5 h-5 mt-0.5 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />
              )}
              <div className="flex-1">
                <p className="text-sm font-medium">{status.message}</p>
                {status.fieldErrors && (
                  <ul className="mt-2 text-sm list-disc list-inside">
                    {Object.entries(status.fieldErrors).map(([field, error]) => (
                      <li key={field}>{error}</li>
                    ))}
                  </ul>
                )}
              </div>
              <button
                type="button"
                onClick={clearStatus}
                className="shrink-0 p-1 rounded hover:bg-black/10 dark:hover:bg-white/10"
                aria-label="Dismiss"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <Formik
            initialValues={{ name: "", email: "", message: "" }}
            validationSchema={schema}
            onSubmit={handleSubmit}
          >
            {({ errors, touched, setFieldValue, values }) => (
              <Form className="space-y-6" noValidate>
                <div className="space-y-2">
                  <label htmlFor="name" className="block text-sm font-medium">
                    Name
                  </label>
                  <Field
                    name="name"
                    as={Input}
                    id="name"
                    placeholder="Your name"
                    maxLength={50}
                    autoComplete="name"
                    className={errors.name && touched.name ? "border-red-500" : ""}
                  />
                  <ErrorMessage
                    name="name"
                    component="div"
                    className="text-sm text-red-500 mt-1"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="email" className="block text-sm font-medium">
                    Email
                  </label>
                  <Field
                    name="email"
                    as={Input}
                    id="email"
                    type="email"
                    placeholder="your@email.com"
                    maxLength={255}
                    autoComplete="email"
                    className={errors.email && touched.email ? "border-red-500" : ""}
                  />
                  <ErrorMessage
                    name="email"
                    component="div"
                    className="text-sm text-red-500 mt-1"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium">
                    Message
                  </label>
                  <RichTextEditor
                    value={values.message}
                    onChange={(html) => setFieldValue("message", html)}
                    placeholder="Write your message... Use the toolbar above to format text."
                    hasError={!!(errors.message && touched.message)}
                  />
                  <ErrorMessage
                    name="message"
                    component="div"
                    className="text-sm text-red-500 mt-1"
                  />
                </div>

                <div className="flex justify-center py-4">
                  <div className="scale-90 sm:scale-100 origin-center">
                    <HCaptcha
                      sitekey={HCAPTCHA_SITEKEY}
                      onVerify={handleCaptchaVerify}
                      onError={handleCaptchaError}
                      onExpire={handleCaptchaExpire}
                      onChalExpired={handleChallengeExpire}
                      ref={captchaRef}
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full group text-base py-6"
                  size="lg"
                  disabled={!captchaToken || isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 w-5 h-5 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                      Send Message
                    </>
                  )}
                </Button>
              </Form>
            )}
          </Formik>
        </CardContent>
      </Card>
    </div>
  );
}
