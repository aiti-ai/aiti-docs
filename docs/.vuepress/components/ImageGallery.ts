/**
 * ImageGallery — searchable index of screenshots used across the docs.
 *
 * Data source (same pattern as ExtensionList):
 * - SSR/first paint: __IMAGE_CATALOG__ injected by the image-catalog plugin;
 * - dev: fetch /images.json so a Markdown change is reflected after reload.
 *
 * Preview is intentionally delegated to the theme's @vuepress/plugin-photo-swipe:
 * gallery images are plain <img> elements (not wrapped in <a>), so the plugin's
 * default selector picks them up and provides fullscreen zoom / prev / next /
 * download for free.
 *
 * .ts rather than .vue: SFC output has historically broken over the tunnel link
 * (see ExtensionList.ts).
 */
import { computed, defineComponent, h, onMounted, ref } from "vue";
import { useRoute } from "vuepress/client";

interface ImageSource {
  page: string;
  doc: string;
  title: string;
  heading: string;
  locale: "zh" | "en";
  alt: string;
  tags: string[];
}

interface ImageEntry {
  id: string;
  src: string;
  locale: "zh" | "en" | "shared";
  format: string;
  width: number | null;
  height: number | null;
  bytes: number;
  alt: string;
  category: string;
  categories: string[];
  tags: string[];
  sources: ImageSource[];
  availableLocales: Array<"zh" | "en">;
  featured?: boolean;
  hidden?: boolean;
}

interface ImageCatalog {
  schemaVersion: number;
  generatedAt: string;
  count: number;
  warnings: string[];
  images: ImageEntry[];
}

declare const __IMAGE_CATALOG__: string | undefined;

const CATEGORY_LABELS: Record<string, { zh: string; en: string }> = {
  extensions: { zh: "扩展", en: "Extensions" },
  guide: { zh: "指南", en: "Guide" },
  devtools: { zh: "aiti-devtools", en: "aiti-devtools" },
  products: { zh: "产品", en: "Products" },
  ide: { zh: "IDE 插件", en: "IDE Plugins" },
  "ext-dev": { zh: "扩展开发", en: "Extension Development" },
  roadmaps: { zh: "路线图", en: "Roadmaps" },
  feedback: { zh: "反馈", en: "Feedback" },
  changelogs: { zh: "变更历史", en: "Changelogs" },
  other: { zh: "其它", en: "Other" },
};

function readCatalog(): ImageCatalog | null {
  try {
    const raw = typeof __IMAGE_CATALOG__ !== "undefined" ? __IMAGE_CATALOG__ : "";
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ImageCatalog;
    return Array.isArray(parsed?.images) ? parsed : null;
  } catch {
    return null;
  }
}

function kb(bytes: number): string {
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export default defineComponent({
  name: "ImageGallery",

  setup() {
    const route = useRoute();
    const isEn = computed(() => (route.path || "").startsWith("/en/"));
    const catalog = ref<ImageCatalog | null>(readCatalog());
    const loading = ref(!catalog.value);
    const error = ref("");
    const query = ref("");
    const category = ref("all");
    const selectedTags = ref<string[]>([]);
    const showAll = ref(false);

    onMounted(async () => {
      // Production: SSR data is already in the bundle. Dev: refresh from the
      // generated JSON so Markdown edits are visible after a page reload.
      if (!import.meta.env.DEV && catalog.value) return;
      try {
        const response = await fetch("/images.json", { cache: "no-store" });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        catalog.value = (await response.json()) as ImageCatalog;
      } catch (cause) {
        error.value = String(cause);
      } finally {
        loading.value = false;
      }
    });

    const locale = computed(() => (isEn.value ? "en" : "zh"));

    const localesOf = (image: ImageEntry): Array<"zh" | "en"> => {
      if (image.availableLocales?.length) return image.availableLocales;
      if (image.locale === "shared") return ["zh", "en"];
      return [image.locale];
    };

    /** Default: only images referenced by documents in the current language. */
    const allImages = computed(() => {
      const images = catalog.value?.images ?? [];
      if (showAll.value) return images;
      return images.filter((image) => localesOf(image).includes(locale.value));
    });

    const categoryLabel = (key: string): string => {
      const label = CATEGORY_LABELS[key];
      return label ? (isEn.value ? label.en : label.zh) : key;
    };

    const sourcesInLocale = (image: ImageEntry): ImageSource[] =>
      image.sources.filter((source) => source.locale === locale.value);

    /** Prefer the caption written by the current language's page. */
    const altFor = (image: ImageEntry): string => {
      const alts = sourcesInLocale(image)
        .map((source) => source.alt)
        .filter(Boolean)
        .sort((a, b) => b.length - a.length);
      return alts[0] || image.alt;
    };

    /** Tags are per language too: do not show English page tags on a Chinese page. */
    const tagsFor = (image: ImageEntry): string[] => {
      const current = sourcesInLocale(image).flatMap((source) => source.tags ?? []);
      return [...new Set(current.length ? current : image.tags)];
    };

    const matchesQuery = (image: ImageEntry, rawQuery: string): boolean => {
      const terms = rawQuery.toLowerCase().split(/\s+/).filter(Boolean);
      if (!terms.length) return true;
      const sourceText = image.sources
        .filter((source) => showAll.value || source.locale === locale.value)
        .flatMap((source) => [source.title, source.heading, source.doc]);
      const haystack = [
        altFor(image),
        image.src,
        image.category,
        ...tagsFor(image),
        ...sourceText,
      ]
        .join(" ")
        .toLowerCase();
      return terms.every((term) => haystack.includes(term));
    };

    const filtered = computed(() =>
      allImages.value.filter((image) => {
        if (image.hidden) return false;
        const categories = image.categories?.length ? image.categories : [image.category];
        if (category.value !== "all" && !categories.includes(category.value)) return false;
        if (
          selectedTags.value.length &&
          !selectedTags.value.every((tag) => tagsFor(image).includes(tag))
        ) {
          return false;
        }
        return matchesQuery(image, query.value.trim());
      }),
    );

    const categories = computed(() => {
      const counts = new Map<string, number>();
      for (const image of allImages.value) {
        const keys = image.categories?.length ? image.categories : [image.category];
        for (const key of keys) counts.set(key, (counts.get(key) ?? 0) + 1);
      }
      return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]));
    });

    const topTags = computed(() => {
      const counts = new Map<string, number>();
      for (const image of allImages.value) {
        for (const tag of tagsFor(image)) counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
      return [...counts.entries()]
        .filter(([, count]) => count > 1)
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .slice(0, 12);
    });

    const toggleTag = (tag: string): void => {
      selectedTags.value = selectedTags.value.includes(tag)
        ? selectedTags.value.filter((item) => item !== tag)
        : [...selectedTags.value, tag];
    };

    const clearFilters = (): void => {
      query.value = "";
      category.value = "all";
      selectedTags.value = [];
    };

    const toggleShowAll = (): void => {
      showAll.value = !showAll.value;
    };

    /** In the default view keep sources in the current language; "show all" exposes every source. */
    const sourcesFor = (image: ImageEntry): ImageSource[] => {
      const current = image.sources.filter((source) => source.locale === locale.value);
      const list = showAll.value || !current.length ? image.sources : current;
      const seen = new Set<string>();
      return list.filter((source) => {
        const key = `${source.page}#${source.heading}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    };

    return {
      isEn,
      catalog,
      loading,
      error,
      query,
      category,
      selectedTags,
      showAll,
      allImages,
      filtered,
      categories,
      topTags,
      categoryLabel,
      toggleTag,
      toggleShowAll,
      clearFilters,
      sourcesFor,
      altFor,
      tagsFor,
    };
  },

  render() {
    const t = (zh: string, en: string): string => (this.isEn ? en : zh);

    const chip = (
      key: string,
      label: string,
      count: number | undefined,
      active: boolean,
      onClick: () => void,
    ) =>
      h(
        "button",
        {
          key,
          type: "button",
          class: ["ig-chip", { active }],
          "aria-pressed": active ? "true" : "false",
          onClick,
        },
        [
          label,
          count !== undefined ? h("span", { class: "ig-chip-n" }, String(count)) : null,
        ],
      );

    const toolbar = h("div", { class: "ig-toolbar" }, [
      h("input", {
        class: "ig-search",
        type: "search",
        value: this.query,
        placeholder: t("搜索图片 / 文档 / 标签…", "Search images / docs / tags…"),
        "aria-label": t("搜索图片", "Search images"),
        onInput: (event: Event) => {
          this.query = (event.target as HTMLInputElement).value;
        },
      }),
      h("div", { class: "ig-chips" }, [
        chip("all", t("全部", "All"), this.allImages.length, this.category === "all", () => {
          this.category = "all";
        }),
        ...this.categories.map(([key, count]) =>
          chip(key, this.categoryLabel(key), count, this.category === key, () => {
            this.category = key;
          }),
        ),
      ]),
      this.topTags.length
        ? h(
            "div",
            { class: "ig-chips ig-tag-chips" },
            this.topTags.map(([tag, count]) =>
              chip(tag, `#${tag}`, count, this.selectedTags.includes(tag), () => {
                this.toggleTag(tag);
              }),
            ),
          )
        : null,
      h("div", { class: "ig-meta" }, [
        h(
          "button",
          {
            type: "button",
            class: ["ig-chip", "ig-lang-toggle", { active: this.showAll }],
            "aria-pressed": this.showAll ? "true" : "false",
            onClick: this.toggleShowAll,
          },
          this.showAll
            ? t("只看当前语言", "Current language only")
            : t("显示全部", "Show all"),
        ),
        h(
          "span",
          null,
          t(
            `${this.filtered.length} / ${this.allImages.length} 张图片`,
            `${this.filtered.length} / ${this.allImages.length} images`,
          ),
        ),
        this.query || this.category !== "all" || this.selectedTags.length
          ? h(
              "button",
              { type: "button", class: "ig-clear", onClick: this.clearFilters },
              t("清除筛选", "Clear filters"),
            )
          : null,
      ]),
    ]);

    const card = (image: ImageEntry) =>
      h("article", { class: "ig-card", key: image.id }, [
        h("div", { class: "ig-thumb-wrap" }, [
          h("img", {
            class: "ig-thumb",
            src: image.src,
            alt: this.altFor(image),
            loading: "lazy",
            decoding: "async",
            width: image.width ?? undefined,
            height: image.height ?? undefined,
          }),
        ]),
        h("div", { class: "ig-card-body" }, [
          h("p", { class: "ig-caption" }, this.altFor(image)),
          h("div", { class: "ig-card-meta" }, [
            h("span", { class: "ig-cat" }, this.categoryLabel(image.category)),
            this.showAll && image.availableLocales?.length
              ? h(
                  "span",
                  { class: "ig-cat" },
                  image.availableLocales
                    .map((item) => (item === "zh" ? "中文" : "English"))
                    .join(" · "),
                )
              : null,
            image.width && image.height
              ? h("span", null, `${image.width}×${image.height}`)
              : null,
            h("span", null, kb(image.bytes)),
          ]),
          this.tagsFor(image).length
            ? h(
                "div",
                { class: "ig-card-tags" },
                this.tagsFor(image).slice(0, 8).map((tag) =>
                  h("span", { class: "ig-tag", key: tag }, `#${tag}`),
                ),
              )
            : null,
          h(
            "ul",
            { class: "ig-sources" },
            this.sourcesFor(image).map((source) =>
              h("li", { key: `${source.page}#${source.heading}` }, [
                h("a", { href: source.page }, source.title),
                source.heading
                  ? h("span", { class: "ig-source-heading" }, ` · ${source.heading}`)
                  : null,
              ]),
            ),
          ),
        ]),
      ]);

    return h("div", { class: "image-gallery" }, [
      toolbar,
      this.error ? h("p", { class: "ig-error" }, this.error) : null,
      this.loading && !this.allImages.length
        ? h("p", { class: "ig-note" }, t("正在加载图片索引…", "Loading image index…"))
        : null,
      !this.loading && !this.filtered.length
        ? h("div", { class: "ig-empty" }, [
            h("p", null, t("没有找到图片", "No images found")),
            h(
              "button",
              { type: "button", class: "ig-clear", onClick: this.clearFilters },
              t("清除筛选", "Clear filters"),
            ),
          ])
        : null,
      h(
        "div",
        { class: "ig-grid" },
        this.filtered.map((image) => card(image)),
      ),
    ]);
  },
});
