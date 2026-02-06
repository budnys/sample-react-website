import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "../../../components/ui/card";
import { Adventure } from "../../../data/adventures";

interface AdventureCardProps {
  adventure: Adventure;
}

export function AdventureCard({ adventure }: AdventureCardProps) {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ type: "spring", stiffness: 300 }}
    >
      <Link to={`/adventures/${adventure.slug}`}>
        <Card className="h-full overflow-hidden group hover:shadow-xl transition-all duration-300 border border-gray-200 dark:border-gray-700">
          <div className="relative overflow-hidden aspect-video">
            <img
              src={adventure.image}
              alt={adventure.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
              <span className="text-white text-sm font-medium bg-primary-600 px-3 py-1 rounded-full">
                Read More
              </span>
            </div>
          </div>
          <CardHeader>
            <CardTitle className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
              {adventure.title}
            </CardTitle>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {adventure.date} • {adventure.location}
            </p>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 dark:text-gray-300 line-clamp-3">
              {adventure.excerpt}
            </p>
          </CardContent>
          <CardFooter>
            <div className="flex flex-wrap gap-2">
              {adventure.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800 dark:bg-primary-900/30 dark:text-primary-200"
                >
                  {tag}
                </span>
              ))}
            </div>
          </CardFooter>
        </Card>
      </Link>
    </motion.div>
  );
}
