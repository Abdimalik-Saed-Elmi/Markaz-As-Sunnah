/**
 * Dynamic resources for the Markaz – books, articles, guides.
 * Replace with API fetch (e.g. getResources()) when backend is ready.
 */
export type ResourceCategory = "article" | "book" | "guide" | "video" | "other";

export interface ResourceItem {
  id: string;
  title: string;
  description: string;
  category: ResourceCategory;
  href: string;
  imageUrl?: string;
  updatedAt?: string;
}

export const RESOURCES: ResourceItem[] = [
  {
    id: "1",
    title: "Introduction to the Quran and Sunnah",
    description: "A short guide for students and parents on the foundations of Islamic education at the Markaz.",
    category: "guide",
    href: "#",
  },
  {
    id: "2",
    title: "Curriculum Overview",
    description: "What we teach: Islamic studies, Arabic, and academic subjects aligned with the Book and Sunnah.",
    category: "article",
    href: "#",
  },
  {
    id: "3",
    title: "Parent & Guardian Resources",
    description: "How to support your child’s learning and stay connected with the Markaz.",
    category: "guide",
    href: "#",
  },
  {
    id: "4",
    title: "Recommended Reading",
    description: "Curated books and texts for further study and family reading.",
    category: "book",
    href: "#",
  },
  {
    id: "5",
    title: "FAQ – Frequently Asked Questions",
    description: "Common questions about admissions, fees, and daily life at the Markaz.",
    category: "article",
    href: "#",
  },
  {
    id: "6",
    title: "Islamic Etiquette (Adab)",
    description: "A brief overview of adab we encourage in the classroom and at home.",
    category: "guide",
    href: "#",
  },
];

export function getResources(): ResourceItem[] {
  return RESOURCES;
}

export function getResourcesByCategory(category: ResourceCategory): ResourceItem[] {
  return RESOURCES.filter((r) => r.category === category);
}
