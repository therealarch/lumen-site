export interface Photo {
  id: string; alt: string; width: number; height: number; lqip?: string;
  /** 'sanity' → ref is a Sanity asset id. 'local' → ref is a /public path. */
  source: 'sanity' | 'local'; ref: string; isFeatured?: boolean;
}
export interface CategoryRef { title: string; slug: string }
export interface Category extends CategoryRef { description?: string; cover?: Photo; showOnHome: boolean }
export interface Post {
  id: string; title: string; slug: string; description: string; publishedAt: string;
  categories: CategoryRef[]; images: Photo[]; featuredImage?: Photo; videoUrl?: string;
}
export interface HomeContent { featured?: Post; recent: Post[]; categories: Category[] }
