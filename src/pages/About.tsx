import { Users } from "lucide-react";
import { PageHero } from "../components/shared/PageHero";
import { FamilyMemberCard } from "../features/about/components/FamilyMemberCard";

export default function About() {
  const familyMembers = [
    {
      name: "Alice",
      role: "Planner & Photographer",
      description: "The mastermind behind our adventures, capturing every precious moment.",
      emoji: "👩",
      gradientFrom: "from-primary-400",
      gradientTo: "to-primary-600"
    },
    {
      name: "Bob",
      role: "Driver & Cook",
      description: "Keeps us moving and well-fed throughout our journeys.",
      emoji: "👨",
      gradientFrom: "from-primary-500",
      gradientTo: "to-primary-700"
    }
  ];

  return (
    <div className="min-h-screen bg-linear-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      <PageHero
        title="About Our Family"
        description="We are a family who loves to travel, explore, and make memories together."
        icon={Users}
      />

      <div className="container mx-auto px-4 py-16">
        {/* Family Members */}
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {familyMembers.map((member, index) => (
            <FamilyMemberCard
              key={index}
              {...member}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
