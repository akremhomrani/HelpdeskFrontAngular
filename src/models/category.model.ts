export interface Category {
  id: number; 
  name: string;
  description?: string;
}
export function formatCategory(category: Category): string {
  return category.name
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}