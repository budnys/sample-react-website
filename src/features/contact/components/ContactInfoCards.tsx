import { Card, CardContent } from "../../../components/ui/card";
import { Mail, MapPin, Phone } from "lucide-react";

export function ContactInfoCards() {
  const contactDetails = [
    { icon: Mail, title: "Email Us", content: "family@adventures.com" },
    { icon: MapPin, title: "Location", content: "Currently exploring the world" },
    { icon: Phone, title: "Follow Us", content: "@OurFamilyAdventures" }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 mb-12 md:mb-16">
      {contactDetails.map((item, index) => (
        <Card key={index} className="text-center card-hover-effect transition-all duration-300">
          <CardContent className="pt-6">
            <item.icon className="w-10 h-10 md:w-12 md:h-12 text-primary-600 dark:text-primary-400 mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">{item.content}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
