import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import HCaptcha from "@hcaptcha/react-hcaptcha";
import { useRef, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";

const schema = Yup.object().shape({
  name: Yup.string()
    .matches(/^[A-Za-zÀ-ÖØ-öø-ÿ\s]{2,50}$/, "Enter a valid name")
    .required("Name is required"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  message: Yup.string()
    .max(1000, "Too long")
    .required("Message is required"),
});

// For demo purposes - replace with your actual hCaptcha site key
const HCAPTCHA_SITEKEY = "10000000-ffff-ffff-ffff-000000000001"; // This is hCaptcha's test key

export default function Contact() {
  const captchaRef = useRef<HCaptcha>(null);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 py-16">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Contact Us</h1>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              We'd love to hear from you! Send us a message.
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Get in Touch</CardTitle>
              <CardDescription>
                Fill out the form below and we'll get back to you soon.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Formik
                initialValues={{ name: "", email: "", message: "" }}
                validationSchema={schema}
                onSubmit={(values, { resetForm }) => {
                  if (!captchaToken) {
                    alert("Please complete the captcha");
                    return;
                  }
                  console.log("Form submitted", values);
                  alert("Thank you for your message! We'll get back to you soon.");
                  resetForm();
                  setCaptchaToken(null);
                  captchaRef.current?.resetCaptcha();
                }}
              >
                {({ errors, touched }) => (
                  <Form className="space-y-6">
                    <div className="space-y-2">
                      <label htmlFor="name" className="block text-sm font-medium">
                        Name
                      </label>
                      <Field name="name">
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        {({ field }: any) => (
                          <Input
                            {...field}
                            id="name"
                            placeholder="Your name"
                            className={errors.name && touched.name ? "border-red-500" : ""}
                          />
                        )}
                      </Field>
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
                      <Field name="email">
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        {({ field }: any) => (
                          <Input
                            {...field}
                            id="email"
                            type="email"
                            placeholder="your@email.com"
                            className={errors.email && touched.email ? "border-red-500" : ""}
                          />
                        )}
                      </Field>
                      <ErrorMessage
                        name="email"
                        component="div"
                        className="text-sm text-red-500 mt-1"
                      />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="message" className="block text-sm font-medium">
                        Message
                      </label>
                      <Field name="message">
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        {({ field }: any) => (
                          <textarea
                            {...field}
                            id="message"
                            rows={5}
                            placeholder="Your message..."
                            className={`flex w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm ring-offset-white dark:ring-offset-gray-900 placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:cursor-not-allowed disabled:opacity-50 ${
                              errors.message && touched.message ? "border-red-500" : ""
                            }`}
                          />
                        )}
                      </Field>
                      <ErrorMessage
                        name="message"
                        component="div"
                        className="text-sm text-red-500 mt-1"
                      />
                    </div>

                    <div className="flex justify-center py-4">
                      <HCaptcha
                        sitekey={HCAPTCHA_SITEKEY}
                        onVerify={(token) => setCaptchaToken(token)}
                        onExpire={() => setCaptchaToken(null)}
                        ref={captchaRef}
                      />
                    </div>

                    <Button 
                      type="submit" 
                      className="w-full" 
                      size="lg"
                      disabled={!captchaToken}
                    >
                      Send Message
                    </Button>
                  </Form>
                )}
              </Formik>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
