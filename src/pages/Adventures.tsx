import { MapPin } from "lucide-react";
import { PageHero } from "../components/shared/PageHero";
import { AdventureList } from "../features/adventures/components/AdventureList";
import { useAdventures } from "../features/adventures/hooks/useAdventures";

export default function Adventures() {
  const { adventures, loading } = useAdventures();

  return (
    <div className="min-h-screen bg-linear-to-b from-gray-50 via-white to-gray-100 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      <PageHero
        title="Our Adventures"
        description="Discover the stories and memories from our family journeys around the world."
        icon={MapPin}
      />

      {/* Adventures Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <AdventureList adventures={adventures} loading={loading} />
      </div>
    </div>
  );
}
