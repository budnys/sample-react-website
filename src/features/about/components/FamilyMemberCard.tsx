import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../../../components/ui/card";

interface FamilyMemberProps {
  name: string;
  role: string;
  description: string;
  emoji: string;
  gradientFrom: string;
  gradientTo: string;
}

export function FamilyMemberCard({ name, role, description, emoji, gradientFrom, gradientTo }: FamilyMemberProps) {
  return (
    <Card className="hover:shadow-xl transition-shadow duration-300">
      <CardHeader>
        <div className={`w-full h-64 bg-linear-to-br ${gradientFrom} ${gradientTo} rounded-lg mb-4 flex items-center justify-center`}>
          <span className="text-6xl text-white">{emoji}</span>
        </div>
        <CardTitle>{name}</CardTitle>
        <CardDescription>{role}</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-gray-600 dark:text-gray-400">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}
