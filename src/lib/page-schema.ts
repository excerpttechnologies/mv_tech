/**
 * Field layout of the editable sections on the About Us, Career and Social
 * Responsibility pages, and the Certifications part of the home page.
 * Shared by the admin editor (to draw the form) and the server action (to
 * validate what is saved), so the two can never disagree.
 */

export type FieldKind =
  | "text" // single line
  | "textarea" // multi-line, saved as one string
  | "paragraphs" // blank line between paragraphs, saved as string[]
  | "lines" // one item per line, saved as string[]
  | "image"
  | "iconList" // [{ icon, text }]
  | "datedList" // [{ text, when }]
  | "groupList"; // [{ title, items: string[] }]

export type Field = {
  key: string;
  label: string;
  kind: FieldKind;
  /** Max characters (per item for lists). */
  max: number;
  /** Max items for list kinds. */
  maxItems?: number;
  required?: boolean;
  hint?: string;
  /** List kinds: what one row is called ("card", "certificate"…). */
  noun?: string;
  /** iconList: label of the text box (default "Text"). */
  textLabel?: string;
};

export type SectionSchema = { title: string; text: string; fields: Field[] };

const eyebrow: Field = { key: "eyebrow", label: "Small label", kind: "text", max: 40 };

const banner = (text: string): SectionSchema => ({
  title: "Top banner",
  text,
  fields: [
    eyebrow,
    { key: "title", label: "Title", kind: "text", max: 100, required: true },
    { key: "text", label: "Text", kind: "textarea", max: 400 },
    { key: "image", label: "Background image", kind: "image", max: 300, required: true },
  ],
});

function csrCard(name: string, path: string): SectionSchema {
  return {
    title: name,
    text: `The card on the home page and the ${path} page it opens.`,
    fields: [
      { key: "title", label: "Card title", kind: "text", max: 80, required: true },
      { key: "text", label: "Card text (also the page banner text)", kind: "textarea", max: 500, required: true },
      { key: "image", label: "Image", kind: "image", max: 300, required: true },
      { key: "pageEyebrow", label: "Page small label", kind: "text", max: 40 },
      { key: "pageTitle", label: "Page title", kind: "text", max: 80, required: true },
    ],
  };
}

export const PAGE_SCHEMAS = {
  about: {
    hero: banner("The large banner at the top of the About Us page."),
    intro: {
      title: "Who we are",
      text: "The introduction below the banner.",
      fields: [
        eyebrow,
        { key: "heading", label: "Heading", kind: "text", max: 120, required: true },
        { key: "paragraphs", label: "Paragraphs", kind: "paragraphs", max: 2000, maxItems: 10, required: true, hint: "Leave a blank line between paragraphs" },
        { key: "image", label: "Image", kind: "image", max: 300, required: true },
      ],
    },
    vision: {
      title: "Our Vision",
      text: "The numbered vision cards. Each card has a small icon and a text.",
      fields: [
        eyebrow,
        { key: "title", label: "Title", kind: "text", max: 100, required: true },
        { key: "items", label: "Cards", kind: "iconList", max: 600, maxItems: 12, required: true },
      ],
    },
    mission: {
      title: "Our Mission",
      text: "The mission cards. Each card has a small icon and a text.",
      fields: [
        eyebrow,
        { key: "title", label: "Title", kind: "text", max: 100, required: true },
        { key: "items", label: "Cards", kind: "iconList", max: 600, maxItems: 12, required: true },
      ],
    },
    quality: {
      title: "Quality policy",
      text: "The dark quality policy band.",
      fields: [
        eyebrow,
        { key: "heading", label: "Heading", kind: "text", max: 120, required: true },
        { key: "text", label: "Policy text", kind: "textarea", max: 2000, required: true },
        { key: "image", label: "Image", kind: "image", max: 300, required: true },
      ],
    },
    expansion: {
      title: "Future expansion",
      text: "Planned investments. The date label is optional. Remove every item to hide this list.",
      fields: [
        eyebrow,
        { key: "heading", label: "Heading", kind: "text", max: 120, required: true },
        { key: "items", label: "Items", kind: "datedList", max: 400, maxItems: 20 },
      ],
    },
    values: {
      title: "Core values",
      text: "The core values cards.",
      fields: [
        eyebrow,
        { key: "heading", label: "Heading", kind: "text", max: 120, required: true },
        { key: "items", label: "Values", kind: "lines", max: 200, maxItems: 16, hint: "One value per line" },
      ],
    },
  },
  career: {
    hero: banner("The large banner at the top of the Career page."),
    life: {
      title: "Life at M.V.TECHNICS",
      text: "The text and highlight points below the banner.",
      fields: [
        eyebrow,
        { key: "heading", label: "Heading", kind: "text", max: 120, required: true },
        { key: "paragraphs", label: "Paragraphs", kind: "paragraphs", max: 2000, maxItems: 10, required: true, hint: "Leave a blank line between paragraphs" },
        { key: "perks", label: "Highlight points", kind: "lines", max: 120, maxItems: 12, hint: "One point per line" },
      ],
    },
    apply: {
      title: "Apply card",
      text: "The dark card with the resume e-mail. The e-mail address itself is set under Contact details → Career email.",
      fields: [
        eyebrow,
        { key: "heading", label: "Heading", kind: "text", max: 120, required: true },
        { key: "text", label: "Text", kind: "textarea", max: 400 },
        { key: "image", label: "Image", kind: "image", max: 300, required: true },
      ],
    },
    openings: {
      title: "Current openings heading",
      text: "The heading above the job list. Jobs themselves are managed under Careers.",
      fields: [
        eyebrow,
        { key: "title", label: "Title", kind: "text", max: 120, required: true },
        { key: "text", label: "Text", kind: "textarea", max: 400 },
      ],
    },
  },
  csr: {
    section: {
      title: "Home page section",
      text: "The heading of the “Social Responsibility” section on the home page.",
      fields: [
        eyebrow,
        { key: "title", label: "Title", kind: "text", max: 120, required: true },
        { key: "text", label: "Text", kind: "textarea", max: 400 },
      ],
    },
    women: csrCard("Women Empowerment", "/women-empowerment"),
    environment: csrCard("Environment Sustainability", "/social-responsibility"),
    story: {
      title: "Shared page text",
      text: "The text shown on both pages, next to the photo.",
      fields: [
        { key: "heading", label: "Heading", kind: "text", max: 120, required: true },
        { key: "paragraphs", label: "Paragraphs", kind: "paragraphs", max: 2000, maxItems: 10, required: true, hint: "Leave a blank line between paragraphs" },
      ],
    },
    commitments: {
      title: "Our commitment",
      text: "The focus-area cards shown on both pages. Remove every area to hide this section.",
      fields: [
        eyebrow,
        { key: "title", label: "Title", kind: "text", max: 100, required: true },
        { key: "groups", label: "Focus areas", kind: "groupList", max: 300, maxItems: 6, noun: "area" },
      ],
    },
  },
  industry: {
    hero: banner("The large banner at the top of the Industry & Clients page."),
    sectors: {
      title: "Industries we serve",
      text: "The industry photo cards. Each card has a photo and a name.",
      fields: [
        eyebrow,
        { key: "title", label: "Title", kind: "text", max: 120, required: true },
        { key: "items", label: "Industries", kind: "iconList", max: 60, maxItems: 24, required: true, noun: "industry", textLabel: "Name" },
      ],
    },
    clients: {
      title: "Clients",
      text: "Client logos. They show on the Industry & Clients page and in the moving logo strip on the home page and the About Us page.",
      fields: [
        eyebrow,
        { key: "title", label: "Title on the Industry & Clients page", kind: "text", max: 120, required: true },
        { key: "stripTitle", label: "Title of the moving logo strip (home & About Us)", kind: "text", max: 120, required: true },
        { key: "items", label: "Client logos", kind: "iconList", max: 80, maxItems: 40, required: true, noun: "client", textLabel: "Client name" },
      ],
    },
  },
  home: {
    certs: {
      title: "Certifications",
      text: "The “Quality you can verify” part at the bottom of the home page.",
      fields: [
        eyebrow,
        { key: "title", label: "Title", kind: "text", max: 100, required: true },
        { key: "text", label: "Text", kind: "textarea", max: 600 },
        { key: "badges", label: "Logos", kind: "iconList", max: 60, maxItems: 6, noun: "logo", textLabel: "Name" },
        { key: "certificates", label: "Certificates", kind: "iconList", max: 100, maxItems: 12, noun: "certificate", textLabel: "Name" },
      ],
    },
  },
} satisfies Record<string, Record<string, SectionSchema>>;

export type PageName = keyof typeof PAGE_SCHEMAS;
