import { useParams, Link } from "react-router-dom";
import { adventures } from "../data/adventures";

export default function AdventureDetail() {
  const { slug } = useParams();
  const adventure = adventures.find(a => a.slug === slug);

  if (!adventure) return <p>Adventure not found.</p>;

  return (
    <article className="adventure-detail container">
      <h1>{adventure.title}</h1>
      <img src={adventure.image} alt={adventure.title} />
      <p>{adventure.content}</p>
      <Link to="/adventures" className="btn">← Back to Adventures</Link>
    </article>
  );
}
