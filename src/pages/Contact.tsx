import { Mail } from "lucide-react";
import { PageHero } from "../components/shared/PageHero";
import { ContactInfoCards } from "../features/contact/components/ContactInfoCards";
import { ContactForm } from "../features/contact/components/ContactForm";

export default function Contact() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <PageHero 
        title="Get in Touch"
        description="Have questions about our adventures? Want to share your own family travel stories? We'd love to hear from you!"
        icon={Mail}
      />

      <section className="py-12 md:py-16 bg-linear-to-b from-white to-gray-50 dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <ContactInfoCards />
            <ContactForm />
          </div>
        </div>
      </section>
    </div>
  );
}
