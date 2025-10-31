import { Link } from "react-router-dom";
import "../styles/adventureCard.scss";

interface Props {
  title: string;
  image: string;
  slug: string;
  description: string;
}

export default function AdventureCard({ title, image, slug, description }: Props) {
  return (
    <div className="adventure-card">
      <img src={image} alt={title} />
      <h3>{title}</h3>
      <p>{description}</p>
      <Link to={`/adventures/${slug}`}>Read more</Link>
    </div>
  );
}
