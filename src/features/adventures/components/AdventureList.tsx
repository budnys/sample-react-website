import { Adventure } from "../../../data/adventures";
import { AdventureCard } from "./AdventureCard";

interface AdventureListProps {
  adventures: Adventure[];
  loading: boolean;
}

export function AdventureList({ adventures, loading }: AdventureListProps) {
  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {adventures.map((adventure) => (
        <AdventureCard key={adventure.id} adventure={adventure} />
      ))}
    </div>
  );
}
