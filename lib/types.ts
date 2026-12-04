export type Tag = {
  name: string;
  slug: string;
};

export type Category = {
  name: string;
  slug: string;
};

export type PostMeta = {
  slug: string;
  title: string;
  description: string;
  cover: string;
  coverAlt: string;
  date: string;
  updatedAt?: string;
  author: string;
  category: Category;
  tags: Tag[];
  featured: boolean;
  draft: boolean;
  seoTitle: string;
  seoDescription: string;
  readingTime: number;
  words: number;
  file: string;
};

export type PostDetail = PostMeta & {
  content: string;
  excerpt: string;
  headings: Heading[];
};

export type SearchPost = PostMeta & {
  excerpt: string;
};

export type CategorySummary = Category & {
  count: number;
  latestDate: string;
};

export type TagSummary = Tag & {
  count: number;
  latestDate: string;
};

export type Heading = {
  level: 2 | 3;
  text: string;
  id: string;
};
