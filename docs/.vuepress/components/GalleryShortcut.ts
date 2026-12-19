/**
 * GalleryShortcut — adds an "open in gallery" entry to every PhotoSwipe preview.
 *
 * The theme enables @vuepress/plugin-photo-swipe globally, so any image click
 * opens a PhotoSwipe overlay. This root component watches for that overlay,
 * injects a small gallery button into its top bar, and binds the `G` shortcut
 * while the preview is open. It performs no work when no preview is visible.
 */
import { defineComponent, onMounted, onUnmounted } from "vue";

const GALLERY_ICON = `<svg class="pswp__icn" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">
  <rect x="5" y="7" width="22" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="2.5"/>
  <circle cx="11.5" cy="13" r="2.2" fill="currentColor"/>
  <path d="M6.5 22.5l6-6 4 4 3-3 5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>
</svg>`;

export default defineComponent({
  name: "GalleryShortcut",

  setup() {
    let observer: MutationObserver | null = null;
    let keyHandler: ((event: KeyboardEvent) => void) | null = null;

    const isEnglish = (): boolean => window.location.pathname.startsWith("/en/");
    const galleryPath = (): string => (isEnglish() ? "/en/gallery/" : "/gallery/");

    const openGallery = (): void => {
      // Close the overlay first so it cannot survive a slow navigation.
      document.querySelector<HTMLButtonElement>(".pswp__button--close")?.click();
      window.location.assign(galleryPath());
    };

    const ensureButton = (): void => {
      const topBar = document.querySelector(".pswp__top-bar");
      if (!topBar || topBar.querySelector(".pswp__button--gallery")) return;

      const button = document.createElement("button");
      button.type = "button";
      button.className = "pswp__button pswp__button--gallery";
      button.title = isEnglish() ? "Open image gallery (G)" : "打开图片库 (G)";
      button.setAttribute("aria-label", button.title);
      button.innerHTML = GALLERY_ICON;
      button.addEventListener("click", openGallery);

      const close = topBar.querySelector(".pswp__button--close");
      topBar.insertBefore(button, close ?? null);
    };

    const sync = (): void => {
      const open = !!document.querySelector(".pswp");
      if (open) {
        ensureButton();
        if (!keyHandler) {
          keyHandler = (event: KeyboardEvent) => {
            if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
            if (event.key.toLowerCase() !== "g") return;
            if (!document.querySelector(".pswp")) return;
            event.preventDefault();
            openGallery();
          };
          document.addEventListener("keydown", keyHandler);
        }
      } else if (keyHandler) {
        document.removeEventListener("keydown", keyHandler);
        keyHandler = null;
      }
    };

    onMounted(() => {
      observer = new MutationObserver(sync);
      observer.observe(document.body, { childList: true, subtree: true });
      sync();
    });

    onUnmounted(() => {
      observer?.disconnect();
      if (keyHandler) document.removeEventListener("keydown", keyHandler);
    });

    return () => null;
  },
});
