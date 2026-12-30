import { initialize } from '@ionic/core/components';
import { defineCustomElement as defineApp } from '@ionic/core/components/ion-app.js';
import { defineCustomElement as defineButton } from '@ionic/core/components/ion-button.js';
import { defineCustomElement as defineButtons } from '@ionic/core/components/ion-buttons.js';
import { defineCustomElement as defineCheckbox } from '@ionic/core/components/ion-checkbox.js';
import { defineCustomElement as defineContent } from '@ionic/core/components/ion-content.js';
import { defineCustomElement as defineHeader } from '@ionic/core/components/ion-header.js';
// @ts-expect-error Ionic ships no types for this one file.
import { defineCustomElement as defineIcon } from '@ionic/core/components/ion-icon.js';
import { defineCustomElement as defineImg } from '@ionic/core/components/ion-img.js';
import { defineCustomElement as defineInput } from '@ionic/core/components/ion-input.js';
import { defineCustomElement as defineItem } from '@ionic/core/components/ion-item.js';
import { defineCustomElement as defineLabel } from '@ionic/core/components/ion-label.js';
import { defineCustomElement as defineList } from '@ionic/core/components/ion-list.js';
import { defineCustomElement as defineRouterLink } from '@ionic/core/components/ion-router-link.js';
import { defineCustomElement as defineSegment } from '@ionic/core/components/ion-segment.js';
import { defineCustomElement as defineSegmentButton } from '@ionic/core/components/ion-segment-button.js';
import { defineCustomElement as defineSkeletonText } from '@ionic/core/components/ion-skeleton-text.js';
import { defineCustomElement as defineSpinner } from '@ionic/core/components/ion-spinner.js';
import { defineCustomElement as defineTitle } from '@ionic/core/components/ion-title.js';
import { defineCustomElement as defineToast } from '@ionic/core/components/ion-toast.js';
import { defineCustomElement as defineToolbar } from '@ionic/core/components/ion-toolbar.js';

/**
 * Ionic (https://ionicframework.com/docs/components) is the component library
 * built with Stencil. This registers the parts of it the app uses, and every
 * component that draws an <ion-*> element imports this file. To use another
 * one, add it here. `initialize` comes first: it picks the look, iOS on Apple
 * phones and Material Design elsewhere, and components are unstyled without it.
 */
initialize();

[
  defineApp,
  defineButton,
  defineButtons,
  defineCheckbox,
  defineContent,
  defineHeader,
  defineIcon,
  defineImg,
  defineInput,
  defineItem,
  defineLabel,
  defineList,
  defineRouterLink,
  defineSegment,
  defineSegmentButton,
  defineSkeletonText,
  defineSpinner,
  defineTitle,
  defineToast,
  defineToolbar,
].forEach((define) => define());
