/**
 * Which module is behind each custom element. `components` are the elements as
 * they are, driven by their attributes and properties: Storybook uses those.
 * `containers` are the ones the site connects to its store.
 *
 * Some elements are only styled (app-tag, app-pill, app-logo-tile). They have no
 * module, so they are not here.
 */
export const components = {
  "app-account-menu": () => import("elegant/ui/molecules/AccountMenu/AccountMenu.component.js"),
  "app-auth-panel": () => import("elegant/ui/organisms/AuthPanel/AuthPanel.component.js"),
  "app-boilerplate-picker": () => import("elegant/ui/organisms/BoilerplatePicker/BoilerplatePicker.component.js"),
  "app-breakdown": () => import("elegant/ui/organisms/Breakdown/Breakdown.component.js"),
  "app-certificate": () => import("elegant/ui/organisms/Certificate/Certificate.component.js"),
  "app-checkout": () => import("elegant/ui/organisms/Checkout/Checkout.component.js"),
  "app-code-tabs": () => import("elegant/ui/molecules/CodeTabs/CodeTabs.component.js"),
  "app-continue-card": () => import("elegant/ui/organisms/ContinueCard/ContinueCard.component.js"),
  "app-continue-link": () => import("elegant/ui/molecules/ContinueLink/ContinueLink.component.js"),
  "app-copy-button": () => import("elegant/ui/atoms/CopyButton/CopyButton.component.js"),
  "app-device-profiles": () => import("elegant/ui/organisms/DeviceProfiles/DeviceProfiles.component.js"),
  "app-done-mark": () => import("elegant/ui/atoms/DoneMark/DoneMark.component.js"),
  "app-filter-list": () => import("elegant/ui/organisms/FilterList/FilterList.component.js"),
  "app-heatmap": () => import("elegant/ui/organisms/Heatmap/Heatmap.component.js"),
  "app-lesson-complete": () => import("elegant/ui/molecules/LessonComplete/LessonComplete.component.js"),
  "app-progress-bar": () => import("elegant/ui/atoms/ProgressBar/ProgressBar.component.js"),
  "app-progress-check": () => import("elegant/ui/atoms/ProgressCheck/ProgressCheck.component.js"),
  "app-progress-rows": () => import("elegant/ui/organisms/ProgressRows/ProgressRows.component.js"),
  "app-progress-stats": () => import("elegant/ui/organisms/ProgressStats/ProgressStats.component.js"),
  "app-progress-tracker": () => import("elegant/ui/molecules/ProgressTracker/ProgressTracker.component.js"),
  "app-quiz": () => import("elegant/ui/organisms/Quiz/Quiz.component.js"),
  "app-recommendations": () => import("elegant/ui/organisms/Recommendations/Recommendations.component.js"),
  "app-site-nav": () => import("elegant/ui/organisms/SiteNav/SiteNav.component.js"),
  "app-skill-row": () => import("elegant/ui/molecules/SkillRow/SkillRow.component.js"),
  "app-sync-status": () => import("elegant/ui/molecules/SyncStatus/SyncStatus.component.js"),
  "app-table-of-contents": () => import("elegant/ui/molecules/TableOfContents/TableOfContents.component.js"),
  "app-term-map": () => import("elegant/ui/organisms/TermMap/TermMap.component.js"),
  "app-typewriter": () => import("elegant/ui/atoms/Typewriter/Typewriter.component.js"),
  "app-workspace": () => import("elegant/ui/organisms/Workspace/Workspace.component.js"),
};

export const containers = {
  "app-account-menu": () => import("elegant/containers/AccountMenu.container.js"),
  "app-auth-panel": () => import("elegant/containers/AuthPanel.container.js"),
  "app-breakdown": () => import("elegant/containers/Breakdown.container.js"),
  "app-certificate": () => import("elegant/containers/Certificate.container.js"),
  "app-checkout": () => import("elegant/containers/Checkout.container.js"),
  "app-continue-card": () => import("elegant/containers/ContinueCard.container.js"),
  "app-continue-link": () => import("elegant/containers/ContinueLink.container.js"),
  "app-device-profiles": () => import("elegant/containers/DeviceProfiles.container.js"),
  "app-done-mark": () => import("elegant/containers/DoneMark.container.js"),
  "app-heatmap": () => import("elegant/containers/Heatmap.container.js"),
  "app-lesson-complete": () => import("elegant/containers/LessonComplete.container.js"),
  "app-progress-check": () => import("elegant/containers/ProgressCheck.container.js"),
  "app-progress-rows": () => import("elegant/containers/ProgressRows.container.js"),
  "app-progress-stats": () => import("elegant/containers/ProgressStats.container.js"),
  "app-progress-tracker": () => import("elegant/containers/ProgressTracker.container.js"),
  "app-recommendations": () => import("elegant/containers/Recommendations.container.js"),
  "app-sync-status": () => import("elegant/containers/SyncStatus.container.js"),
  "app-term-map": () => import("elegant/containers/TermMap.container.js"),
  "app-workspace": () => import("elegant/containers/Workspace.container.js"),
};
