export type Block = { heading?: string; paragraphs: string[]; bullets?: string[] };
export type Page = {
  route: string; title: string; description: string; cta?: string;
  related: string[]; kind: string; practice?: string;
  h1: string; intro: string[]; blocks: Block[];
  seoTitle?: string; seoDescription?: string;
  scene?: { input?: string; transformation?: string; review?: string; output?: string; exception?: string } | null;
};
