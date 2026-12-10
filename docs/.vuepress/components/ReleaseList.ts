/**
 * ReleaseList — release notes 时间线（/changelogs 页）。
 *
 * 数据源（与 ExtensionList 同模式）：
 * - SSR/首屏：__RELEASES_CATALOG__（releases-changelog 插件 define 注入的构建期数据，
 *   扫描本仓 releases/*.md）
 * - 客户端：fetch /releases.json 刷新（dev 实时）
 *
 * 渲染：版本倒序时间线；substantive 版本展开 Highlights + 分组（Internal 默认折叠）；
 * 非实质版本（file-based 管线之前，body 仅 compare 链接）只显示 tag + GitHub 链接。
 *
 * .ts rather than .vue: same reason as ExtensionList (SFC compiled output
 * breaks on the tunnel link).
 */
import { defineComponent, ref, computed, h } from "vue";
import { useRoute } from "vuepress/client";

interface ReleaseSection {
  title: string;
  items: string[];
}
/** Section titles come from the English notes; translate them for the default locale. */
const SECTION_TITLES_ZH: Record<string, string> = {
  Features: "新功能",
  "New extensions": "新扩展",
  "New extensions & packages": "新扩展与包",
  "Extension upgrades": "扩展升级",
  "Bug Fixes": "问题修复",
  Performance: "性能",
  "Survive-restart hosting": "托管重启存活",
  "Host & tooling": "宿主与工具链",
  Internationalization: "国际化",
  "Editor, chat & composer UX": "编辑器、聊天与输入框",
  "Host UI & layout": "宿主界面与布局",
  "Stability fixes": "稳定性修复",
  Internal: "内部改动",
};

interface ReleaseEntry {
  tag: string;
  version: string;
  url: string;
  /** Default locale (zh) notes */
  highlights: string[];
  sections: ReleaseSection[];
  /** English notes for /en (releases/en/<tag>.md); absent → fall back to default */
  en?: { highlights: string[]; sections: ReleaseSection[] };
  substantive: boolean;
}

declare const __RELEASES_CATALOG__: string | undefined;

/**
 * Notes are Markdown fragments ("**title**: prose with `code`"). The list renders them with
 * innerHTML, so a raw span would show the asterisks — translate the two inline forms the
 * notes actually use, after escaping the text so no HTML in a note can take over the page.
 */
function mdInline(text: string): string {
  const escaped = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return escaped
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
}

function readCatalog(): ReleaseEntry[] {
  const raw = typeof __RELEASES_CATALOG__ !== "undefined" ? __RELEASES_CATALOG__ : "";
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as { releases?: ReleaseEntry[] };
    return Array.isArray(parsed.releases) ? parsed.releases : [];
  } catch {
    return [];
  }
}

/** release-date 注释从 md 顶部带过来时插件未解析 —— 版本日期展示用 tag 的日期部分兜底 */
function dateOf(entry: ReleaseEntry): string {
  return entry.tag; // 时间线以 tag 排序为准；日期展示在 GitHub 链接旁
}

export default defineComponent({
  name: "ReleaseList",
  setup() {
    const route = useRoute();
    const isEn = computed(() => (route.path || "").startsWith("/en/"));
    const entries = ref<ReleaseEntry[]>(readCatalog());
    const expandedInternal = ref<Record<string, boolean>>({});

    void fetch("/releases.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (j && Array.isArray(j.releases) && j.releases.length) entries.value = j.releases;
      })
      .catch(() => {});

    const toggleInternal = (tag: string) => {
      expandedInternal.value = { ...expandedInternal.value, [tag]: !expandedInternal.value[tag] };
    };

    const t = (zh: string, en: string) => (isEn.value ? en : zh);

    /** Pick the locale's notes: /en uses the en tree, everything else the default (zh). */
    const notesOf = (e: ReleaseEntry) =>
      isEn.value && e.en ? e.en : { highlights: e.highlights, sections: e.sections };

    const sectionTitle = (title: string) => (isEn.value ? title : SECTION_TITLES_ZH[title] ?? title);

    const renderHighlights = (e: ReleaseEntry) => {
      const items = notesOf(e).highlights;
      return items.length
        ? h("ul", { class: "release-highlights" }, items.map((it) => h("li", { innerHTML: mdInline(it) })))
        : null;
    };

    const renderSections = (e: ReleaseEntry) => {
      const visible = e.sections.filter((s) => s.items.length);
      if (!visible.length) return null;
      const internal = visible.find((s) => /^Internal$/i.test(s.title));
      const normal = visible.filter((s) => s !== internal);
      const open = !!expandedInternal.value[e.tag];
      return h(
        "div",
        { class: "release-sections" },
        [
          ...normal.map((s) =>
            h("div", { class: "release-section", key: s.title }, [
              h("h4", sectionTitle(s.title)),
              h("ul", s.items.map((it) => h("li", { innerHTML: mdInline(it) }))),
            ]),
          ),
          ...(internal
            ? [
                h(
                  "div",
                  { class: "release-section release-internal" },
                  [
                    h(
                      "button",
                      {
                        class: "release-internal-toggle",
                        onClick: () => toggleInternal(e.tag),
                      },
                      `${open ? "▾" : "▸"} ${sectionTitle(internal.title)} (${internal.items.length})`,
                    ),
                    ...(open
                      ? [h("ul", internal.items.map((it) => h("li", { innerHTML: mdInline(it) })))]
                      : []),
                  ],
                ),
              ]
            : []),
        ],
      );
    };

    return () =>
      h(
        "div",
        { class: "release-list" },
        entries.value.map((e) =>
          h("section", { class: "release-entry", key: e.tag, id: e.tag }, [
            h("h2", { class: "release-tag" }, [
              h("a", { href: e.url, target: "_blank", rel: "noopener" }, e.tag),
            ]),
            e.substantive
              ? [renderHighlights(e), renderSections(e)]
              : h(
                  "p",
                  { class: "release-legacy" },
                  t(
                    "此版本早于文件式 release notes 管线，完整变更见 ",
                    "This release predates the file-based notes pipeline — see ",
                  ) + h("a", { href: e.url, target: "_blank", rel: "noopener" }, "GitHub Release"),
                ),
          ]),
        ),
      );
  },
});
