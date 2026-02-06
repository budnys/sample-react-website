import { useState, useEffect } from "react";
import { Adventure } from "../../../data/adventures";
import { adventureService } from "../services/adventureService";

export function useAdventures() {
  const [data, setData] = useState<Adventure[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const result = await adventureService.getAll();
        setData(result);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  return { adventures: data, loading };
}
