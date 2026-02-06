import { LucideIcon } from "lucide-react";

interface PageHeroProps {
  title: string;
  description: string;
  icon?: LucideIcon;
  className?: string;
}

export function PageHero({ title, description, icon: Icon, className = "" }: PageHeroProps) {
  return (
    <section className={`relative py-12 md:py-20 bg-primary-600 dark:bg-primary-900 ${className}`}>
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center">
          {Icon && <Icon className="w-12 h-12 md:w-16 md:h-16 text-white/90 mx-auto mb-4 md:mb-6" />}
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 md:mb-6">
            {title}
          </h1>
          <p className="text-lg md:text-xl text-white/90 max-w-2xl mx-auto leading-relaxed">
            {description}
          </p>
        </div>
      </div>
    </section>
  );
}
