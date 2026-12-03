export type RichText = {
  text: string;
  bold?: boolean;
  italic?: boolean;
  strike?: boolean;
  underline?: boolean;
  code?: boolean;
  /** Any colored text from Notion is shown as the acid-green accent. */
  mark?: boolean;
  href?: string | null;
};

/** `children` is whatever sits one level inside: sub-lists, indented text, images… */
export type ListItem = { text: RichText[]; children: Block[] };

export type Block =
  | { type: "paragraph"; text: RichText[] }
  | { type: "indent"; children: Block[] }
  | { type: "heading"; level: 2 | 3 | 4; text: RichText[] }
  | { type: "bulleted"; items: ListItem[] }
  | { type: "numbered"; items: ListItem[] }
  /** `level` is set when a heading was made collapsible. */
  | { type: "toggle"; level?: 2 | 3 | 4; text: RichText[]; children: Block[] }
  | { type: "quote"; text: RichText[]; children: Block[] }
  | { type: "callout"; text: RichText[]; children: Block[] }
  | { type: "table"; rows: RichText[][][]; headerRow: boolean; headerColumn: boolean }
  /** `widths` are relative: [1, 2] means the second column is twice as wide. */
  | { type: "columns"; columns: Block[][]; widths: number[] }
  | { type: "code"; code: string; language: string }
  | { type: "image"; src: string; caption: RichText[] }
  | { type: "divider" };

export type PostMeta = {
  id: string;
  slug: string;
  title: string;
  /** ISO date, YYYY-MM-DD */
  date: string;
  tags: string[];
};

export type Post = PostMeta & { blocks: Block[] };

export type Work = {
  id: string;
  /** Also the tag that links posts to this work: they're listed as its dev log. */
  slug: string;
  no: string;
  title: string;
  summary: string;
  year: string;
  type: string;
  stack: string;
  link: string | null;
  cover: string | null;
};
