import { defineClientConfig } from 'vuepress/client';

// Import custom styles
import './styles/index.css';
import ExtensionList from './components/ExtensionList.ts';
import LatestVersion from './components/LatestVersion.ts';
import ReleaseList from './components/ReleaseList.ts';
import ShareTargetStatus from './components/ShareTargetStatus.ts';
import FbPrefill from './components/FbPrefill.ts';
import ImageGallery from './components/ImageGallery.ts';
import GalleryShortcut from './components/GalleryShortcut.ts';

declare global {
  interface Window {
    _hmt: unknown[][] | undefined;
  }
}

export default defineClientConfig({
  enhance({ app, router, siteData }) {
    // 全局组件注册（按需扩展）
    app.component('ExtensionList', ExtensionList);
    app.component('LatestVersion', LatestVersion);
    app.component('ReleaseList', ReleaseList);
    app.component('ShareTargetStatus', ShareTargetStatus);
    app.component('FbPrefill', FbPrefill);
    app.component('ImageGallery', ImageGallery);

    // Baidu Analytics: this site is an SPA — hm.js would only track the initial
    // page load. Disable auto pageview and report one PV per route change instead.
    if (typeof window !== 'undefined') {
      window._hmt = window._hmt || [];
      window._hmt.push(['_setAutoPageview', false]);
      router?.afterEach((to) => {
        window._hmt?.push(['_trackPageview', to.fullPath]);
      });
    }
  },
  layouts: {},
  setup() {
    // ...
  },
  rootComponents: [
    GalleryShortcut,
  ],
});
