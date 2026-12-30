import { Component, Prop, h } from '@stencil/core';
import { moonOutline, sunnyOutline } from 'ionicons/icons';
import '../../../utils/ionic';
import { HeaderData, SiteHeaderEvents } from './SiteHeader.type';

@Component({
  tag: 'app-site-header',
  styleUrl: 'SiteHeader.style.css',
  shadow: true,
})
export class AppSiteHeader {
  @Prop() headerData!: HeaderData;
  @Prop() events!: SiteHeaderEvents;

  render() {
    const { brandName, theme } = this.headerData;
    const isDark = theme === 'dark';
    return (
      <ion-header>
        <ion-toolbar color="primary">
          <ion-title role="heading" aria-level="1">
            {brandName}
          </ion-title>
          <ion-buttons slot="end">
            <ion-button
              aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
              onClick={() => this.events.onThemeChangeClick()}
            >
              <ion-icon slot="icon-only" icon={isDark ? sunnyOutline : moonOutline} aria-hidden="true"></ion-icon>
            </ion-button>
          </ion-buttons>
        </ion-toolbar>
      </ion-header>
    );
  }
}
