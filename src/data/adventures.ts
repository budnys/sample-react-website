export interface Adventure {
  id: string;
  title: string;
  slug: string;
  image: string;
  description: string;
  content: string;
  date: string;
  location: string;
  excerpt: string;
  tags: string[];
}

export const adventures: Adventure[] = [
  {
    id: "1",
    title: "Mountain Escape",
    slug: "mountain-escape",
    image: "/images/mountain.jpg",
    description: "A weekend in the Alps with family.",
    content:
      "We enjoyed hiking, breathtaking views, and family dinners under the stars.",
    date: "2024-06-15",
    location: "Swiss Alps",
    excerpt: "A weekend in the Alps with family.",
    tags: ["Mountains", "Hiking", "Family"],
  },
  {
    id: "2",
    title: "Beach Getaway",
    slug: "beach-getaway",
    image: "/images/beach.jpg",
    description: "Sunny adventures by the ocean.",
    content:
      "Days of sunshine, sandcastles, and delicious seaside food made it unforgettable.",
    date: "2024-07-20",
    location: "Mediterranean Coast",
    excerpt: "Sunny adventures by the ocean.",
    tags: ["Beach", "Summer", "Ocean"],
  },
];
