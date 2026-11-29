import { unified, type RehypePlugin } from "@astrojs/markdown-remark";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import svelte from "@astrojs/svelte";
import sentry from "@sentry/astro";
import tailwindcss from "@tailwindcss/vite";
import compressor from "astro-compressor";
import { defineConfig, fontProviders } from "astro/config";
import rehypePresetMinify from "rehype-preset-minify";
import rehypeSlug from "rehype-slug";
import remarkSectionize from "remark-sectionize";
import remarkToc from "remark-toc";
import { SENTRY_AUTH_TOKEN, SENTRY_PROJECT } from "./src/utils/env";
import { rehypeCodeBlockWrapper } from "./src/utils/rehype";
import { remarkCodeFilename, remarkReadingTime } from "./src/utils/remark";

export default defineConfig({
  output: "static",
  site: "https://ekel.dev",
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: "Inter",
      cssVariable: "--font-inter",
      weights: ["100 900"],
      // latin-ext carries the marks in the name's pronunciation (ˈ, ī, ə) on the home and about intros.
      subsets: ["latin", "latin-ext"],
    },
    {
      provider: fontProviders.fontsource(),
      name: "Lora",
      cssVariable: "--font-lora",
      weights: ["400 700"],
      styles: ["normal"],
    },
    {
      provider: fontProviders.fontsource(),
      name: "Geist Mono",
      cssVariable: "--font-geist-mono",
    },
    {
      provider: fontProviders.fontsource(),
      name: "Noto Naskh Arabic",
      cssVariable: "--font-noto-naskh-arabic",
      weights: ["400 700"],
      styles: ["normal"],
    },
  ],
  markdown: {
    processor: unified({
      remarkPlugins: [
        [remarkToc, { heading: "toc" }],
        remarkReadingTime,
        remarkSectionize,
        remarkCodeFilename,
      ],
      rehypePlugins: [
        rehypeCodeBlockWrapper,
        rehypePresetMinify as unknown as RehypePlugin,
        rehypeSlug,
      ],
      remarkRehype: {
        footnoteLabel: "Footnotes",
      },
      gfm: true,
    }),
  },
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      conditions: ["browser"],
      noExternal: ["bits-ui", "runed", "svelte-toolbelt", "@hugeicons/svelte"],
    },
  },
  integrations: [
    mdx({
      syntaxHighlight: "shiki",
      shikiConfig: {
        theme: "github-dark-default",
        transformers: [(await import("./src/utils/shiki.ts")).transformerMetaFilename()],
      },
      optimize: true,
    }),
    sitemap({
      changefreq: "weekly",
      priority: 1,
    }),
    compressor({
      gzip: true,
      brotli: true,
    }),
    svelte(),
    sentry({
      project: SENTRY_PROJECT,
      authToken: SENTRY_AUTH_TOKEN,
      telemetry: false,
      bundleSizeOptimizations: {
        excludeDebugStatements: true,
        excludeTracing: true,
      },
    }),
    (await import("@playform/compress")).default(),
  ],
  server: {
    port: 3000,
    host: true,
  },
  devToolbar: {
    enabled: false,
  },
  compressHTML: true,
});
