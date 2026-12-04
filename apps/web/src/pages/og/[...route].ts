import { OGImageRoute } from "astro-og-canvas";
import { getCollection } from "astro:content";

const notes = await getCollection("notes");
const works = await getCollection("works");
const experiences = await getCollection("experiences");
const uniqueTags = [...new Set(notes.flatMap((note) => note.data.tags))];

const staticPages: Record<string, { title: string }> = {
  home: { title: "Home" },
  about: { title: "About" },
  "eid-al-fitr": { title: "Eid Al-Fitr" },
  notes: { title: "Notes" },
  works: { title: "Works" },
  photos: { title: "Photos" },
  experiences: { title: "Experiences" },
  wakatime: { title: "Wakatime" },
  guestbook: { title: "Guestbook" },
  tags: { title: "Tags" },
  ihsg: { title: "Stock Market Index" },
  tools: { title: "Tools" },
  resign: { title: "Saya Pamit/I'm Resigning" },
  "design-system": { title: "Design System" },
};

const notesPages = Object.fromEntries(
  notes.map(({ id, data }) => [`notes/${id}`, { title: data.title }]),
);

const worksPages = Object.fromEntries(
  works.map(({ id, data }) => [`works/${id}`, { title: data.title }]),
);

const experiencesPages = Object.fromEntries(
  experiences
    .filter(({ data }) => data.hasDetail !== false)
    .map(({ id, data }) => [`experiences/${id}`, { title: data.company }]),
);

const tagsPages = Object.fromEntries(uniqueTags.map((tag) => [`tags/${tag}`, { title: tag }]));

const pages = {
  ...staticPages,
  ...notesPages,
  ...worksPages,
  ...experiencesPages,
  ...tagsPages,
};

const fontRegular =
  "../../node_modules/@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-400-normal.woff";
const fontBold =
  "../../node_modules/@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-700-normal.woff";

export const { getStaticPaths, GET } = await OGImageRoute({
  pages,
  getImageOptions: (_path, page: (typeof pages)[string]) => {
    return {
      title: page.title.toUpperCase(),
      description: "ekel.dev - Product/Devops",
      bgGradient: [[24, 23, 29]],
      logo: {
        path: "./public/images/avatar.png",
        size: [180, 180] as [number, number],
        borderRadius: 100,
      },
      font: {
        title: {
          color: [255, 255, 255],
          size: 60,
          weight: "Bold",
          lineHeight: 1.1,
          families: ["Plus Jakarta Sans"],
        },
        description: {
          color: [160, 160, 160],
          size: 32,
          weight: "Normal",
          families: ["Plus Jakarta Sans"],
        },
      },
      fonts: [fontRegular, fontBold],
      border: {
        color: [255, 255, 255],
        width: 0,
      },
      padding: 60,
    };
  },
});
