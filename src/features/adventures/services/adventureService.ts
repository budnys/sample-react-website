import { adventures, Adventure } from "../../../data/adventures";

export const adventureService = {
  getAll: async (): Promise<Adventure[]> => {
    // Simulate API call
    return new Promise((resolve) => {
      setTimeout(() => { resolve(adventures); }, 500);
    });
  },
  getBySlug: async (slug: string): Promise<Adventure | undefined> => {
    return new Promise((resolve) => {
      setTimeout(() => { resolve(adventures.find(a => a.slug === slug)); }, 300);
    });
  }
};
