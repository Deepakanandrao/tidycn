# Tidycn Class Reference

Auto-generated reference of all **442** `.tcn-*` component classes and **49** Bootstrap/shadcn aliases across **64** Base UI components (upstream style: `base-rhea`).

All classes are defined inside Tailwind CSS v4 `@layer components` so any utility class passed in `className` overrides them without `!important`.

## Naming Grammar

| Pattern | Example | Purpose |
| --- | --- | --- |
| `.tcn-<component>` | `.tcn-btn`, `.tcn-card`, `.tcn-slider` | Root component or CVA base class |
| `.tcn-<component>-<part>` | `.tcn-card-header`, `.tcn-modal-content`, `.tcn-slider-thumb` | Sub-element mapped from `data-slot` |
| `.tcn-<component>-<variant>` | `.tcn-btn-destructive`, `.tcn-btn-sm`, `.tcn-alert-danger` | Variant, size, or conditional state modifier |

## Components Index

[Accordion](#accordion) · [Alert](#alert) · [Alert Dialog](#alert-dialog) · [Aspect Ratio](#aspect-ratio) · [Attachment](#attachment) · [Avatar](#avatar) · [Badge](#badge) · [Breadcrumb](#breadcrumb) · [Bubble](#bubble) · [Button](#button) · [Button Group](#button-group) · [Calendar](#calendar) · [Card](#card) · [Carousel](#carousel) · [Chart](#chart) · [Checkbox](#checkbox) · [Code Block](#code-block) · [Combobox](#combobox) · [Command](#command) · [Context Menu](#context-menu) · [Dialog](#dialog) · [Drawer](#drawer) · [Dropdown Menu](#dropdown-menu) · [Empty](#empty) · [Field](#field) · [Hover Card](#hover-card) · [Input](#input) · [Input Group](#input-group) · [Input Otp](#input-otp) · [Item](#item) · [Kbd](#kbd) · [Label](#label) · [Marker](#marker) · [Menubar](#menubar) · [Message](#message) · [Message Scroller](#message-scroller) · [Native Select](#native-select) · [Navigation Menu](#navigation-menu) · [Pagination](#pagination) · [Popover](#popover) · [Progress](#progress) · [Questionnaire](#questionnaire) · [Radio Group](#radio-group) · [Resizable](#resizable) · [Scroll Area](#scroll-area) · [Select](#select) · [Separator](#separator) · [Sheet](#sheet) · [Sidebar](#sidebar) · [Skeleton](#skeleton) · [Slider](#slider) · [Spinner](#spinner) · [Switch](#switch) · [Table](#table) · [Tabs](#tabs) · [Textarea](#textarea) · [Toast](#toast) · [Toggle](#toggle) · [Toggle Group](#toggle-group) · [Tooltip](#tooltip) · [Trace](#trace)

## Accordion

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/accordion` · CSS: `registry/rhea/styles/accordion.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-accordion` | — | `slot` | `data-slot="accordion"` | Root container styles for Accordion. | 6 utilities |
| `.tcn-accordion-item` | — | `slot` | `data-slot="accordion-item"` | Individual selectable or repeatable item of Accordion. | 2 utilities |
| `.tcn-accordion-trigger` | `.tcn-accordion-button` | `slot` | `data-slot="accordion-trigger"` | Interactive element that toggles or opens the component of Accordion. | 20 utilities |
| `.tcn-accordion-trigger-icon` | — | `slot` | `data-slot="accordion-trigger-icon"` | Icon element slot of Accordion. | 3 utilities |
| `.tcn-accordion-trigger-icon-expanded` | — | `slot` | `data-slot="accordion-trigger-icon" (#2)` | Icon element slot (variant #2) of Accordion. | 4 utilities |
| `.tcn-accordion-content` | `.tcn-accordion-body` | `slot` | `data-slot="accordion-content"` | Main body content container of Accordion. | 5 utilities |

## Alert

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/alert` · CSS: `registry/rhea/styles/alert.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-alert` | — | `base` | `alertVariants (base)` | Base structural and interactive styles for Alert. | 18 utilities |
| `.tcn-alert-default` | — | `variant` | `alertVariants (variant="default")` | Default primary visual style for Alert (variant="default"). | 2 utilities |
| `.tcn-alert-destructive` | `.tcn-alert-danger` | `variant` | `alertVariants (variant="destructive")` | Destructive or danger action style for Alert (variant="destructive"). | 4 utilities |
| `.tcn-alert-title` | `.tcn-alert-heading` | `slot` | `data-slot="alert-title"` | Primary heading text of Alert. | 5 utilities |
| `.tcn-alert-description` | — | `slot` | `data-slot="alert-description"` | Secondary descriptive text of Alert. | 8 utilities |
| `.tcn-alert-action` | — | `slot` | `data-slot="alert-action"` | Action button or control slot of Alert. | 3 utilities |

## Alert Dialog

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/alert-dialog` · CSS: `registry/rhea/styles/alert-dialog.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-alert-dialog-overlay` | — | `slot` | `data-slot="alert-dialog-overlay"` | Full-screen dimmed backdrop overlay behind floating panels of Alert Dialog. | 11 utilities |
| `.tcn-alert-dialog-content` | — | `slot` | `data-slot="alert-dialog-content"` | Main body content container of Alert Dialog. | 28 utilities |
| `.tcn-alert-dialog-header` | — | `slot` | `data-slot="alert-dialog-header"` | Top header section of Alert Dialog. | 10 utilities |
| `.tcn-alert-dialog-footer` | — | `slot` | `data-slot="alert-dialog-footer"` | Bottom footer section of Alert Dialog. | 7 utilities |
| `.tcn-alert-dialog-media` | — | `slot` | `data-slot="alert-dialog-media"` | Media, image, or icon wrapper of Alert Dialog. | 9 utilities |
| `.tcn-alert-dialog-title` | — | `slot` | `data-slot="alert-dialog-title"` | Primary heading text of Alert Dialog. | 3 utilities |
| `.tcn-alert-dialog-description` | — | `slot` | `data-slot="alert-dialog-description"` | Secondary descriptive text of Alert Dialog. | 7 utilities |

## Aspect Ratio

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/aspect-ratio` · CSS: `registry/rhea/styles/aspect-ratio.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-aspect-ratio` | — | `slot` | `data-slot="aspect-ratio"` | Root container styles for Aspect Ratio. | 2 utilities |

## Attachment

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/attachment` · CSS: `registry/rhea/styles/attachment.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-attachment` | — | `base` | `attachmentVariants (base)` | Base structural and interactive styles for Attachment. | 17 utilities |
| `.tcn-attachment-md` | — | `variant` | `attachmentVariants (size="default")` | Default primary visual style for Attachment (size="default"). | 5 utilities |
| `.tcn-attachment-sm` | — | `variant` | `attachmentVariants (size="sm")` | Small compact size for Attachment (size="sm"). | 5 utilities |
| `.tcn-attachment-xs` | — | `variant` | `attachmentVariants (size="xs")` | Extra-small compact size for Attachment (size="xs"). | 6 utilities |
| `.tcn-attachment-orientation-horizontal` | — | `variant` | `attachmentVariants (orientation="horizontal")` | Horizontal row layout orientation for Attachment (orientation="horizontal"). | 2 utilities |
| `.tcn-attachment-orientation-vertical` | — | `variant` | `attachmentVariants (orientation="vertical")` | Vertical column layout orientation for Attachment (orientation="vertical"). | 3 utilities |
| `.tcn-attachment-media` | — | `base` | `attachmentMediaVariants (base)` | Base structural and interactive styles for Attachment. | 22 utilities |
| `.tcn-attachment-media-image` | — | `variant` | `attachmentMediaVariants (variant="image")` | variant "image" style for Attachment. | 6 utilities |
| `.tcn-attachment-content` | — | `slot` | `data-slot="attachment-content"` | Main body content container of Attachment. | 5 utilities |
| `.tcn-attachment-title` | — | `slot` | `data-slot="attachment-title"` | Primary heading text of Attachment. | 7 utilities |
| `.tcn-attachment-description` | — | `slot` | `data-slot="attachment-description"` | Secondary descriptive text of Attachment. | 8 utilities |
| `.tcn-attachment-actions` | — | `slot` | `data-slot="attachment-actions"` | Action buttons container of Attachment. | 9 utilities |
| `.tcn-attachment-trigger` | — | `slot` | `data-slot="attachment-trigger"` | Interactive element that toggles or opens the component of Attachment. | 4 utilities |
| `.tcn-attachment-group` | — | `slot` | `data-slot="attachment-group"` | Logical grouping container for related items of Attachment. | 13 utilities |

## Avatar

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/avatar` · CSS: `registry/rhea/styles/avatar.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-avatar` | — | `slot` | `data-slot="avatar"` | Root container styles for Avatar. | 15 utilities |
| `.tcn-avatar-image` | — | `slot` | `data-slot="avatar-image"` | Styles the image element in Avatar. | 4 utilities |
| `.tcn-avatar-fallback` | — | `slot` | `data-slot="avatar-fallback"` | Fallback content shown when media is unavailable of Avatar. | 9 utilities |
| `.tcn-avatar-badge` | — | `slot` | `data-slot="avatar-badge"` | Compact status or count badge of Avatar. | 20 utilities |
| `.tcn-avatar-group` | — | `slot` | `data-slot="avatar-group"` | Logical grouping container for related items of Avatar. | 4 utilities |
| `.tcn-avatar-group-count` | — | `slot` | `data-slot="avatar-group-count"` | Styles the group count element in Avatar. | 17 utilities |

## Badge

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/badge` · CSS: `registry/rhea/styles/badge.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-badge` | — | `base` | `badgeVariants (base)` | Base structural and interactive styles for Badge. | 27 utilities |
| `.tcn-badge-primary` | `.tcn-badge-default` | `variant` | `badgeVariants (variant="default")` | Default primary visual style for Badge (variant="default"). | 3 utilities |
| `.tcn-badge-secondary` | — | `variant` | `badgeVariants (variant="secondary")` | Secondary subtle surface style for Badge (variant="secondary"). | 3 utilities |
| `.tcn-badge-destructive` | `.tcn-badge-danger` | `variant` | `badgeVariants (variant="destructive")` | Destructive or danger action style for Badge (variant="destructive"). | 6 utilities |
| `.tcn-badge-outline` | — | `variant` | `badgeVariants (variant="outline")` | Bordered outline style with transparent or neutral background for Badge (variant="outline"). | 4 utilities |
| `.tcn-badge-ghost` | — | `variant` | `badgeVariants (variant="ghost")` | Borderless low-emphasis style that highlights on hover for Badge (variant="ghost"). | 3 utilities |
| `.tcn-badge-link` | — | `variant` | `badgeVariants (variant="link")` | Inline text link style with underline on hover for Badge (variant="link"). | 3 utilities |

## Breadcrumb

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/breadcrumb` · CSS: `registry/rhea/styles/breadcrumb.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-breadcrumb-list` | — | `slot` | `data-slot="breadcrumb-list"` | List container holding items or triggers of Breadcrumb. | 8 utilities |
| `.tcn-breadcrumb-item` | — | `slot` | `data-slot="breadcrumb-item"` | Individual selectable or repeatable item of Breadcrumb. | 3 utilities |
| `.tcn-breadcrumb-link` | — | `slot` | `data-slot="breadcrumb-link"` | Navigable hyperlink item of Breadcrumb. | 2 utilities |
| `.tcn-breadcrumb-page` | — | `slot` | `data-slot="breadcrumb-page"` | Current active breadcrumb page item of Breadcrumb. | 2 utilities |
| `.tcn-breadcrumb-separator` | — | `slot` | `data-slot="breadcrumb-separator"` | Visual divider line between sections or items of Breadcrumb. | 1 utility |
| `.tcn-breadcrumb-ellipsis` | — | `slot` | `data-slot="breadcrumb-ellipsis"` | Overflow ellipsis indicator of Breadcrumb. | 5 utilities |

## Bubble

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/bubble` · CSS: `registry/rhea/styles/bubble.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-bubble` | — | `base` | `bubbleVariants (base)` | Base structural and interactive styles for Bubble. | 10 utilities |
| `.tcn-bubble-default` | — | `variant` | `bubbleVariants (variant="default")` | Default primary visual style for Bubble (variant="default"). | 3 utilities |
| `.tcn-bubble-secondary` | — | `variant` | `bubbleVariants (variant="secondary")` | Secondary subtle surface style for Bubble (variant="secondary"). | 3 utilities |
| `.tcn-bubble-muted` | — | `variant` | `bubbleVariants (variant="muted")` | Muted background surface variant for Bubble (variant="muted"). | 2 utilities |
| `.tcn-bubble-tinted` | — | `variant` | `bubbleVariants (variant="tinted")` | variant "tinted" style for Bubble. | 5 utilities |
| `.tcn-bubble-outline` | — | `variant` | `bubbleVariants (variant="outline")` | Bordered outline style with transparent or neutral background for Bubble (variant="outline"). | 5 utilities |
| `.tcn-bubble-ghost` | — | `variant` | `bubbleVariants (variant="ghost")` | Borderless low-emphasis style that highlights on hover for Bubble (variant="ghost"). | 7 utilities |
| `.tcn-bubble-destructive` | `.tcn-bubble-danger` | `variant` | `bubbleVariants (variant="destructive")` | Destructive or danger action style for Bubble (variant="destructive"). | 5 utilities |
| `.tcn-bubble-reactions` | — | `base` | `bubbleReactionsVariants (base)` | Base structural and interactive styles for Bubble. | 16 utilities |
| `.tcn-bubble-reactions-side-top` | — | `variant` | `bubbleReactionsVariants (side="top")` | Anchored to the top edge for Bubble (side="top"). | 2 utilities |
| `.tcn-bubble-reactions-side-bottom` | — | `variant` | `bubbleReactionsVariants (side="bottom")` | Anchored to the bottom edge for Bubble (side="bottom"). | 2 utilities |
| `.tcn-bubble-reactions-align-start` | — | `variant` | `bubbleReactionsVariants (align="start")` | align "start" style for Bubble. | 1 utility |
| `.tcn-bubble-reactions-align-end` | — | `variant` | `bubbleReactionsVariants (align="end")` | align "end" style for Bubble. | 1 utility |
| `.tcn-bubble-group` | — | `slot` | `data-slot="bubble-group"` | Logical grouping container for related items of Bubble. | 4 utilities |
| `.tcn-bubble-content` | — | `slot` | `data-slot="bubble-content"` | Main body content container of Bubble. | 19 utilities |

## Button

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/button` · CSS: `registry/rhea/styles/button.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-btn` | — | `base` | `buttonVariants (base)` | Base structural and interactive styles for Button. | 28 utilities |
| `.tcn-btn-primary` | `.tcn-btn-default` | `variant` | `buttonVariants (variant="default")` | Default primary visual style for Button (variant="default"). | 3 utilities |
| `.tcn-btn-outline` | — | `variant` | `buttonVariants (variant="outline")` | Bordered outline style with transparent or neutral background for Button (variant="outline"). | 8 utilities |
| `.tcn-btn-secondary` | — | `variant` | `buttonVariants (variant="secondary")` | Secondary subtle surface style for Button (variant="secondary"). | 5 utilities |
| `.tcn-btn-ghost` | — | `variant` | `buttonVariants (variant="ghost")` | Borderless low-emphasis style that highlights on hover for Button (variant="ghost"). | 5 utilities |
| `.tcn-btn-destructive` | `.tcn-btn-danger` | `variant` | `buttonVariants (variant="destructive")` | Destructive or danger action style for Button (variant="destructive"). | 8 utilities |
| `.tcn-btn-link` | — | `variant` | `buttonVariants (variant="link")` | Inline text link style with underline on hover for Button (variant="link"). | 3 utilities |
| `.tcn-btn-md` | — | `variant` | `buttonVariants (size="default")` | Default primary visual style for Button (size="default"). | 5 utilities |
| `.tcn-btn-xs` | — | `variant` | `buttonVariants (size="xs")` | Extra-small compact size for Button (size="xs"). | 7 utilities |
| `.tcn-btn-sm` | — | `variant` | `buttonVariants (size="sm")` | Small compact size for Button (size="sm"). | 5 utilities |
| `.tcn-btn-lg` | — | `variant` | `buttonVariants (size="lg")` | Large prominent size for Button (size="lg"). | 5 utilities |
| `.tcn-btn-icon` | — | `variant` | `buttonVariants (size="icon")` | Square icon-only sizing for Button (size="icon"). | 1 utility |
| `.tcn-btn-icon-xs` | — | `variant` | `buttonVariants (size="icon-xs")` | Extra-small square icon-only size for Button (size="icon-xs"). | 2 utilities |
| `.tcn-btn-icon-sm` | — | `variant` | `buttonVariants (size="icon-sm")` | Small square icon-only size for Button (size="icon-sm"). | 1 utility |
| `.tcn-btn-icon-lg` | — | `variant` | `buttonVariants (size="icon-lg")` | Large square icon-only size for Button (size="icon-lg"). | 1 utility |

## Button Group

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/button-group` · CSS: `registry/rhea/styles/button-group.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-btn-group` | `.tcn-button-group` | `base` | `buttonGroupVariants (base)` | Base structural and interactive styles for Button Group. | 15 utilities |
| `.tcn-btn-group-orientation-horizontal` | — | `variant` | `buttonGroupVariants (orientation="horizontal")` | Horizontal row layout orientation for Button Group (orientation="horizontal"). | 4 utilities |
| `.tcn-btn-group-orientation-vertical` | — | `variant` | `buttonGroupVariants (orientation="vertical")` | Vertical column layout orientation for Button Group (orientation="vertical"). | 5 utilities |
| `.tcn-button-group-text` | — | `slot` | `data-slot="button-group-text"` | Styles the text element in Button Group. | 11 utilities |
| `.tcn-button-group-separator` | — | `slot` | `data-slot="button-group-separator"` | Visual divider line between sections or items of Button Group. | 7 utilities |

## Calendar

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/calendar` · CSS: `registry/rhea/styles/calendar.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-calendar-day-button` | — | `slot` | `<Button> in CalendarDayButton` | Styles that CalendarDayButton adds to the button it renders. | 34 utilities |

## Card

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/card` · CSS: `registry/rhea/styles/card.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-card` | — | `slot` | `data-slot="card"` | Root container styles for Card. | 18 utilities |
| `.tcn-card-header` | — | `slot` | `data-slot="card-header"` | Top header section of Card. | 9 utilities |
| `.tcn-card-title` | — | `slot` | `data-slot="card-title"` | Primary heading text of Card. | 2 utilities |
| `.tcn-card-description` | `.tcn-card-subtitle` | `slot` | `data-slot="card-description"` | Secondary descriptive text of Card. | 2 utilities |
| `.tcn-card-action` | — | `slot` | `data-slot="card-action"` | Action button or control slot of Card. | 5 utilities |
| `.tcn-card-body` | `.tcn-card-content` | `slot` | `data-slot="card-content"` | Main body content container of Card. | 1 utility |
| `.tcn-card-footer` | — | `slot` | `data-slot="card-footer"` | Bottom footer section of Card. | 5 utilities |

## Carousel

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/carousel` · CSS: `registry/rhea/styles/carousel.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-carousel` | — | `slot` | `data-slot="carousel"` | Root container styles for Carousel. | 1 utility |
| `.tcn-carousel-inner` | `.tcn-carousel-content` | `slot` | `data-slot="carousel-content"` | Main body content container of Carousel. | 1 utility |
| `.tcn-carousel-item` | — | `slot` | `data-slot="carousel-item"` | Individual selectable or repeatable item of Carousel. | 4 utilities |
| `.tcn-carousel-item-horizontal` | — | `modifier` | `data-slot="carousel-item" (orientation === "horizontal")` | Conditional modifier for Carousel carousel item when orientation === "horizontal". | 1 utility |
| `.tcn-carousel-item-vertical` | — | `modifier` | `data-slot="carousel-item" (!(orientation === "horizontal"))` | Conditional fallback modifier for Carousel carousel item when orientation === "horizontal" is false. | 1 utility |
| `.tcn-carousel-control-prev` | `.tcn-carousel-previous` | `slot` | `data-slot="carousel-previous"` | Previous navigation control button of Carousel. | 3 utilities |
| `.tcn-carousel-previous-horizontal` | — | `modifier` | `data-slot="carousel-previous" (orientation === "horizontal")` | Conditional modifier for Carousel carousel previous when orientation === "horizontal". | 3 utilities |
| `.tcn-carousel-previous-vertical` | — | `modifier` | `data-slot="carousel-previous" (!(orientation === "horizontal"))` | Conditional fallback modifier for Carousel carousel previous when orientation === "horizontal" is false. | 4 utilities |
| `.tcn-carousel-control-next` | `.tcn-carousel-next` | `slot` | `data-slot="carousel-next"` | Next navigation control button of Carousel. | 3 utilities |
| `.tcn-carousel-next-horizontal` | — | `modifier` | `data-slot="carousel-next" (orientation === "horizontal")` | Conditional modifier for Carousel carousel next when orientation === "horizontal". | 3 utilities |
| `.tcn-carousel-next-vertical` | — | `modifier` | `data-slot="carousel-next" (!(orientation === "horizontal"))` | Conditional fallback modifier for Carousel carousel next when orientation === "horizontal" is false. | 4 utilities |

## Chart

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/chart` · CSS: `registry/rhea/styles/chart.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-chart` | — | `slot` | `data-slot="chart"` | Root container styles for Chart. | 16 utilities |

## Checkbox

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/checkbox` · CSS: `registry/rhea/styles/checkbox.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-form-check-input` | `.tcn-checkbox` | `slot` | `data-slot="checkbox"` | Root container styles for Checkbox. | 34 utilities |
| `.tcn-checkbox-indicator` | — | `slot` | `data-slot="checkbox-indicator"` | Visual status or active-state indicator of Checkbox. | 5 utilities |

## Code Block

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/code-block` · CSS: `registry/rhea/styles/code-block.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-code-block` | — | `base` | `codeBlockVariants (base)` | Base structural and interactive styles for Code Block. | 12 utilities |
| `.tcn-code-block-default` | — | `variant` | `codeBlockVariants (variant="default")` | Default primary visual style for Code Block (variant="default"). | 5 utilities |
| `.tcn-code-block-destructive` | `.tcn-code-block-danger` | `variant` | `codeBlockVariants (variant="destructive")` | Destructive or danger action style for Code Block (variant="destructive"). | 6 utilities |
| `.tcn-code-block-line` | — | `base` | `codeBlockLineVariants (base)` | Base structural and interactive styles for Code Block. | 23 utilities |
| `.tcn-code-block-line-added` | — | `variant` | `codeBlockLineVariants (variant="added")` | variant "added" style for Code Block. | 2 utilities |
| `.tcn-code-block-line-removed` | — | `variant` | `codeBlockLineVariants (variant="removed")` | variant "removed" style for Code Block. | 3 utilities |
| `.tcn-code-block-line-highlighted` | — | `variant` | `codeBlockLineVariants (variant="highlighted")` | variant "highlighted" style for Code Block. | 1 utility |
| `.tcn-code-block-header` | — | `slot` | `data-slot="code-block-header"` | Top header section of Code Block. | 12 utilities |
| `.tcn-code-block-title` | — | `slot` | `data-slot="code-block-title"` | Primary heading text of Code Block. | 14 utilities |
| `.tcn-code-block-actions` | — | `slot` | `data-slot="code-block-actions"` | Action buttons container of Code Block. | 24 utilities |
| `.tcn-code-block-copy-button` | — | `slot` | `data-slot="code-block-copy-button"` | Clipboard copy button of Code Block. | 2 utilities |
| `.tcn-code-block-content` | — | `slot` | `data-slot="code-block-content"` | Main body content container of Code Block. | 19 utilities |
| `.tcn-code-block-code` | — | `slot` | `data-slot="code-block-code"` | Styles the code element in Code Block. | 6 utilities |
| `.tcn-code-block-line-content` | — | `slot` | `data-slot="code-block-line-content"` | Main body content container of Code Block. | 1 utility |
| `.tcn-code-block-footer` | — | `slot` | `data-slot="code-block-footer"` | Bottom footer section of Code Block. | 10 utilities |

## Combobox

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/combobox` · CSS: `registry/rhea/styles/combobox.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-combobox-trigger` | — | `slot` | `data-slot="combobox-trigger"` | Interactive element that toggles or opens the component of Combobox. | 1 utility |
| `.tcn-combobox-input-group` | — | `slot` | `<InputGroup> in ComboboxInput` | Styles that ComboboxInput adds to the input group it renders. | 1 utility |
| `.tcn-combobox-trigger-button` | — | `slot` | `data-slot="input-group-button"` | Styles the input group button element in Combobox. | 2 utilities |
| `.tcn-combobox-content` | — | `slot` | `data-slot="combobox-content"` | Main body content container of Combobox. | 34 utilities |
| `.tcn-combobox-list` | — | `slot` | `data-slot="combobox-list"` | List container holding items or triggers of Combobox. | 7 utilities |
| `.tcn-combobox-item` | — | `slot` | `data-slot="combobox-item"` | Individual selectable or repeatable item of Combobox. | 22 utilities |
| `.tcn-combobox-label` | — | `slot` | `data-slot="combobox-label"` | Descriptive text label of Combobox. | 4 utilities |
| `.tcn-combobox-empty` | — | `slot` | `data-slot="combobox-empty"` | Empty-state fallback container of Combobox. | 8 utilities |
| `.tcn-combobox-separator` | — | `slot` | `data-slot="combobox-separator"` | Visual divider line between sections or items of Combobox. | 4 utilities |
| `.tcn-combobox-chips` | — | `slot` | `data-slot="combobox-chips"` | Container holding selected token chips of Combobox. | 24 utilities |
| `.tcn-combobox-chip` | — | `slot` | `data-slot="combobox-chip"` | Removable selected token chip of Combobox. | 18 utilities |
| `.tcn-combobox-chip-remove` | — | `slot` | `data-slot="combobox-chip-remove"` | Styles the chip remove element in Combobox. | 5 utilities |
| `.tcn-combobox-chip-input` | — | `slot` | `data-slot="combobox-chip-input"` | Editable text input field of Combobox. | 3 utilities |

## Command

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/command` · CSS: `registry/rhea/styles/command.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-command` | — | `slot` | `data-slot="command"` | Root container styles for Command. | 8 utilities |
| `.tcn-command-dialog-header` | — | `slot` | `<DialogHeader> in CommandDialog` | Styles that CommandDialog adds to the dialog header it renders. | 1 utility |
| `.tcn-command-dialog-content` | — | `slot` | `<DialogContent> in CommandDialog` | Styles that CommandDialog adds to the dialog content it renders. | 5 utilities |
| `.tcn-command-input-wrapper` | — | `slot` | `data-slot="command-input-wrapper"` | Layout wrapper container of Command. | 2 utilities |
| `.tcn-command-input-group` | — | `slot` | `<InputGroup> in CommandInput` | Styles that CommandInput adds to the input group it renders. | 2 utilities |
| `.tcn-command-input` | — | `slot` | `data-slot="command-input"` | Editable text input field of Command. | 5 utilities |
| `.tcn-command-list` | — | `slot` | `data-slot="command-list"` | List container holding items or triggers of Command. | 6 utilities |
| `.tcn-command-empty` | — | `slot` | `data-slot="command-empty"` | Empty-state fallback container of Command. | 3 utilities |
| `.tcn-command-group` | — | `slot` | `data-slot="command-group"` | Logical grouping container for related items of Command. | 8 utilities |
| `.tcn-command-separator` | — | `slot` | `data-slot="command-separator"` | Visual divider line between sections or items of Command. | 3 utilities |
| `.tcn-command-item` | — | `slot` | `data-slot="command-item"` | Individual selectable or repeatable item of Command. | 21 utilities |
| `.tcn-command-shortcut` | — | `slot` | `data-slot="command-shortcut"` | Keyboard shortcut hint label of Command. | 5 utilities |

## Context Menu

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/context-menu` · CSS: `registry/rhea/styles/context-menu.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-context-menu-trigger` | — | `slot` | `data-slot="context-menu-trigger"` | Interactive element that toggles or opens the component of Context Menu. | 1 utility |
| `.tcn-context-menu-content` | — | `slot` | `data-slot="context-menu-content"` | Main body content container of Context Menu. | 28 utilities |
| `.tcn-context-menu-label` | — | `slot` | `data-slot="context-menu-label"` | Descriptive text label of Context Menu. | 5 utilities |
| `.tcn-context-menu-item` | — | `slot` | `data-slot="context-menu-item"` | Individual selectable or repeatable item of Context Menu. | 26 utilities |
| `.tcn-context-menu-sub-trigger` | — | `slot` | `data-slot="context-menu-sub-trigger"` | Interactive element that toggles or opens the component of Context Menu. | 18 utilities |
| `.tcn-context-menu-sub-content` | — | `slot` | `data-slot="context-menu-sub-content"` | Main body content container of Context Menu. | 1 utility |
| `.tcn-context-menu-checkbox-item` | — | `slot` | `data-slot="context-menu-checkbox-item"` | Individual selectable or repeatable item of Context Menu. | 21 utilities |
| `.tcn-context-menu-radio-item` | — | `slot` | `data-slot="context-menu-radio-item"` | Individual selectable or repeatable item of Context Menu. | 21 utilities |
| `.tcn-context-menu-separator` | — | `slot` | `data-slot="context-menu-separator"` | Visual divider line between sections or items of Context Menu. | 4 utilities |
| `.tcn-context-menu-shortcut` | — | `slot` | `data-slot="context-menu-shortcut"` | Keyboard shortcut hint label of Context Menu. | 5 utilities |

## Dialog

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/dialog` · CSS: `registry/rhea/styles/dialog.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-modal-backdrop` | `.tcn-dialog-overlay` | `slot` | `data-slot="dialog-overlay"` | Full-screen dimmed backdrop overlay behind floating panels of Dialog. | 11 utilities |
| `.tcn-modal-content` | `.tcn-dialog-content` | `slot` | `data-slot="dialog-content"` | Main body content container of Dialog. | 28 utilities |
| `.tcn-dialog-close` | — | `slot` | `<Button> in DialogContent` | Styles that DialogContent adds to the button it renders. | 4 utilities |
| `.tcn-modal-header` | `.tcn-dialog-header` | `slot` | `data-slot="dialog-header"` | Top header section of Dialog. | 3 utilities |
| `.tcn-modal-footer` | `.tcn-dialog-footer` | `slot` | `data-slot="dialog-footer"` | Bottom footer section of Dialog. | 5 utilities |
| `.tcn-modal-title` | `.tcn-dialog-title` | `slot` | `data-slot="dialog-title"` | Primary heading text of Dialog. | 3 utilities |
| `.tcn-modal-description` | `.tcn-dialog-description` | `slot` | `data-slot="dialog-description"` | Secondary descriptive text of Dialog. | 5 utilities |

## Drawer

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/drawer` · CSS: `registry/rhea/styles/drawer.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-drawer-overlay` | — | `slot` | `data-slot="drawer-overlay"` | Full-screen dimmed backdrop overlay behind floating panels of Drawer. | 18 utilities |
| `.tcn-drawer-swipe-handle` | — | `slot` | `data-slot="drawer-swipe-handle"` | Touch drag handle bar of Drawer. | 30 utilities |
| `.tcn-drawer-viewport` | — | `slot` | `data-slot="drawer-viewport"` | Scrollable or clipped viewport region of Drawer. | 6 utilities |
| `.tcn-drawer-popup` | — | `slot` | `data-slot="drawer-popup"` | Styles the popup element in Drawer. | 85 utilities |
| `.tcn-drawer-content` | — | `slot` | `data-slot="drawer-content"` | Main body content container of Drawer. | 14 utilities |
| `.tcn-drawer-header` | — | `slot` | `data-slot="drawer-header"` | Top header section of Drawer. | 9 utilities |
| `.tcn-drawer-footer` | — | `slot` | `data-slot="drawer-footer"` | Bottom footer section of Drawer. | 7 utilities |
| `.tcn-drawer-title` | — | `slot` | `data-slot="drawer-title"` | Primary heading text of Drawer. | 3 utilities |
| `.tcn-drawer-description` | — | `slot` | `data-slot="drawer-description"` | Secondary descriptive text of Drawer. | 3 utilities |

## Dropdown Menu

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/dropdown-menu` · CSS: `registry/rhea/styles/dropdown-menu.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-dropdown-menu` | `.tcn-dropdown-menu-content` | `slot` | `data-slot="dropdown-menu-content"` | Main body content container of Dropdown Menu. | 30 utilities |
| `.tcn-dropdown-header` | `.tcn-dropdown-menu-label` | `slot` | `data-slot="dropdown-menu-label"` | Descriptive text label of Dropdown Menu. | 5 utilities |
| `.tcn-dropdown-item` | `.tcn-dropdown-menu-item` | `slot` | `data-slot="dropdown-menu-item"` | Individual selectable or repeatable item of Dropdown Menu. | 26 utilities |
| `.tcn-dropdown-menu-sub-trigger` | — | `slot` | `data-slot="dropdown-menu-sub-trigger"` | Interactive element that toggles or opens the component of Dropdown Menu. | 22 utilities |
| `.tcn-dropdown-menu-sub-content` | — | `slot` | `data-slot="dropdown-menu-sub-content"` | Main body content container of Dropdown Menu. | 21 utilities |
| `.tcn-dropdown-menu-checkbox-item` | — | `slot` | `data-slot="dropdown-menu-checkbox-item"` | Individual selectable or repeatable item of Dropdown Menu. | 22 utilities |
| `.tcn-dropdown-menu-checkbox-item-indicator` | — | `slot` | `data-slot="dropdown-menu-checkbox-item-indicator"` | Visual status or active-state indicator of Dropdown Menu. | 6 utilities |
| `.tcn-dropdown-menu-radio-item` | — | `slot` | `data-slot="dropdown-menu-radio-item"` | Individual selectable or repeatable item of Dropdown Menu. | 22 utilities |
| `.tcn-dropdown-menu-radio-item-indicator` | — | `slot` | `data-slot="dropdown-menu-radio-item-indicator"` | Visual status or active-state indicator of Dropdown Menu. | 6 utilities |
| `.tcn-dropdown-divider` | `.tcn-dropdown-menu-separator` | `slot` | `data-slot="dropdown-menu-separator"` | Visual divider line between sections or items of Dropdown Menu. | 4 utilities |
| `.tcn-dropdown-menu-shortcut` | — | `slot` | `data-slot="dropdown-menu-shortcut"` | Keyboard shortcut hint label of Dropdown Menu. | 5 utilities |

## Empty

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/empty` · CSS: `registry/rhea/styles/empty.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-empty-media` | — | `base` | `emptyMediaVariants (base)` | Base structural and interactive styles for Empty. | 7 utilities |
| `.tcn-empty-media-default` | — | `variant` | `emptyMediaVariants (variant="default")` | Default primary visual style for Empty (variant="default"). | 1 utility |
| `.tcn-empty-media-icon` | — | `variant` | `emptyMediaVariants (variant="icon")` | Square icon-only sizing for Empty (variant="icon"). | 9 utilities |
| `.tcn-empty` | — | `slot` | `data-slot="empty"` | Root container styles for Empty. | 13 utilities |
| `.tcn-empty-header` | — | `slot` | `data-slot="empty-header"` | Top header section of Empty. | 5 utilities |
| `.tcn-empty-title` | — | `slot` | `data-slot="empty-title"` | Primary heading text of Empty. | 3 utilities |
| `.tcn-empty-description` | — | `slot` | `data-slot="empty-description"` | Secondary descriptive text of Empty. | 5 utilities |
| `.tcn-empty-content` | — | `slot` | `data-slot="empty-content"` | Main body content container of Empty. | 9 utilities |

## Field

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/field` · CSS: `registry/rhea/styles/field.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-field` | — | `base` | `fieldVariants (base)` | Base structural and interactive styles for Field. | 4 utilities |
| `.tcn-field-orientation-vertical` | — | `variant` | `fieldVariants (orientation="vertical")` | Vertical column layout orientation for Field (orientation="vertical"). | 3 utilities |
| `.tcn-field-orientation-horizontal` | — | `variant` | `fieldVariants (orientation="horizontal")` | Horizontal row layout orientation for Field (orientation="horizontal"). | 5 utilities |
| `.tcn-field-orientation-responsive` | — | `variant` | `fieldVariants (orientation="responsive")` | orientation "responsive" style for Field. | 9 utilities |
| `.tcn-field-set` | — | `slot` | `data-slot="field-set"` | Styles the set element in Field. | 5 utilities |
| `.tcn-field-legend` | — | `slot` | `data-slot="field-legend"` | Fieldset legend heading of Field. | 4 utilities |
| `.tcn-field-group` | — | `slot` | `data-slot="field-group"` | Logical grouping container for related items of Field. | 6 utilities |
| `.tcn-field-content` | — | `slot` | `data-slot="field-content"` | Main body content container of Field. | 5 utilities |
| `.tcn-field-label` | — | `slot` | `data-slot="field-label"` | Descriptive text label of Field. | 15 utilities |
| `.tcn-field-title` | — | `slot` | `data-slot="field-label" (#2)` | Descriptive text label (variant #2) of Field. | 7 utilities |
| `.tcn-field-description` | — | `slot` | `data-slot="field-description"` | Secondary descriptive text of Field. | 12 utilities |
| `.tcn-field-separator` | — | `slot` | `data-slot="field-separator"` | Visual divider line between sections or items of Field. | 5 utilities |
| `.tcn-field-separator-line` | — | `slot` | `<Separator> in FieldSeparator` | Styles that FieldSeparator adds to the separator it renders. | 3 utilities |
| `.tcn-field-separator-content` | — | `slot` | `data-slot="field-separator-content"` | Main body content container of Field. | 7 utilities |
| `.tcn-field-error` | — | `slot` | `data-slot="field-error"` | Validation error message text of Field. | 3 utilities |

## Hover Card

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/hover-card` · CSS: `registry/rhea/styles/hover-card.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-hover-card-content` | — | `slot` | `data-slot="hover-card-content"` | Main body content container of Hover Card. | 26 utilities |

## Input

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/input` · CSS: `registry/rhea/styles/input.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-form-control` | `.tcn-input` | `slot` | `data-slot="input"` | Root container styles for Input. | 33 utilities |

## Input Group

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/input-group` · CSS: `registry/rhea/styles/input-group.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-input-group-text` | `.tcn-input-group-addon` | `base` | `inputGroupAddonVariants (base)` | Base structural and interactive styles for Input Group. | 16 utilities |
| `.tcn-input-group-text-align-inline-start` | — | `variant` | `inputGroupAddonVariants (align="inline-start")` | Addon positioned at the inline start (left in LTR) for Input Group (align="inline-start"). | 4 utilities |
| `.tcn-input-group-text-align-inline-end` | — | `variant` | `inputGroupAddonVariants (align="inline-end")` | Addon positioned at the inline end (right in LTR) for Input Group (align="inline-end"). | 4 utilities |
| `.tcn-input-group-text-align-block-start` | — | `variant` | `inputGroupAddonVariants (align="block-start")` | Addon positioned at the block start (top) for Input Group (align="block-start"). | 7 utilities |
| `.tcn-input-group-text-align-block-end` | — | `variant` | `inputGroupAddonVariants (align="block-end")` | Addon positioned at the block end (bottom) for Input Group (align="block-end"). | 7 utilities |
| `.tcn-input-group-button` | — | `base` | `inputGroupButtonVariants (base)` | Base structural and interactive styles for Input Group. | 6 utilities |
| `.tcn-input-group-button-xs` | — | `variant` | `inputGroupButtonVariants (size="xs")` | Extra-small compact size for Input Group (size="xs"). | 5 utilities |
| `.tcn-input-group-button-icon-xs` | — | `variant` | `inputGroupButtonVariants (size="icon-xs")` | Extra-small square icon-only size for Input Group (size="icon-xs"). | 4 utilities |
| `.tcn-input-group-button-icon-sm` | — | `variant` | `inputGroupButtonVariants (size="icon-sm")` | Small square icon-only size for Input Group (size="icon-sm"). | 3 utilities |
| `.tcn-input-group` | — | `slot` | `data-slot="input-group"` | Root container styles for Input Group. | 31 utilities |
| `.tcn-input-group-control` | — | `slot` | `data-slot="input-group-control"` | Form input or interactive control of Input Group. | 9 utilities |
| `.tcn-input-group-textarea` | — | `slot` | `data-slot="input-group-control" (#2)` | Form input or interactive control (variant #2) of Input Group. | 11 utilities |

## Input Otp

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/input-otp` · CSS: `registry/rhea/styles/input-otp.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-input-otp` | — | `slot` | `data-slot="input-otp"` | Root container styles for Input Otp. | 1 utility |
| `.tcn-input-otp-group` | — | `slot` | `data-slot="input-otp-group"` | Logical grouping container for related items of Input Otp. | 7 utilities |
| `.tcn-input-otp-slot` | — | `slot` | `data-slot="input-otp-slot"` | Individual character or digit slot box of Input Otp. | 23 utilities |
| `.tcn-input-otp-separator` | — | `slot` | `data-slot="input-otp-separator"` | Visual divider line between sections or items of Input Otp. | 3 utilities |

## Item

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/item` · CSS: `registry/rhea/styles/item.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-item` | — | `base` | `itemVariants (base)` | Base structural and interactive styles for Item. | 15 utilities |
| `.tcn-item-default` | — | `variant` | `itemVariants (variant="default")` | Default primary visual style for Item (variant="default"). | 1 utility |
| `.tcn-item-outline` | — | `variant` | `itemVariants (variant="outline")` | Bordered outline style with transparent or neutral background for Item (variant="outline"). | 1 utility |
| `.tcn-item-muted` | — | `variant` | `itemVariants (variant="muted")` | Muted background surface variant for Item (variant="muted"). | 2 utilities |
| `.tcn-item-md` | — | `variant` | `itemVariants (size="default")` | Default primary visual style for Item (size="default"). | 3 utilities |
| `.tcn-item-sm` | — | `variant` | `itemVariants (size="sm")` | Small compact size for Item (size="sm"). | 3 utilities |
| `.tcn-item-xs` | — | `variant` | `itemVariants (size="xs")` | Extra-small compact size for Item (size="xs"). | 5 utilities |
| `.tcn-item-media` | — | `base` | `itemMediaVariants (base)` | Base structural and interactive styles for Item. | 8 utilities |
| `.tcn-item-media-default` | — | `variant` | `itemMediaVariants (variant="default")` | Default primary visual style for Item (variant="default"). | 1 utility |
| `.tcn-item-media-icon` | — | `variant` | `itemMediaVariants (variant="icon")` | Square icon-only sizing for Item (variant="icon"). | 1 utility |
| `.tcn-item-media-image` | — | `variant` | `itemMediaVariants (variant="image")` | variant "image" style for Item. | 8 utilities |
| `.tcn-item-group` | — | `slot` | `data-slot="item-group"` | Logical grouping container for related items of Item. | 6 utilities |
| `.tcn-item-separator` | — | `slot` | `data-slot="item-separator"` | Visual divider line between sections or items of Item. | 1 utility |
| `.tcn-item-content` | — | `slot` | `data-slot="item-content"` | Main body content container of Item. | 6 utilities |
| `.tcn-item-title` | — | `slot` | `data-slot="item-title"` | Primary heading text of Item. | 9 utilities |
| `.tcn-item-description` | — | `slot` | `data-slot="item-description"` | Secondary descriptive text of Item. | 8 utilities |
| `.tcn-item-actions` | — | `slot` | `data-slot="item-actions"` | Action buttons container of Item. | 3 utilities |
| `.tcn-item-header` | — | `slot` | `data-slot="item-header"` | Top header section of Item. | 5 utilities |
| `.tcn-item-footer` | — | `slot` | `data-slot="item-footer"` | Bottom footer section of Item. | 5 utilities |

## Kbd

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/kbd` · CSS: `registry/rhea/styles/kbd.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-kbd` | — | `slot` | `data-slot="kbd"` | Root container styles for Kbd. | 21 utilities |
| `.tcn-kbd-group` | — | `slot` | `data-slot="kbd-group"` | Logical grouping container for related items of Kbd. | 3 utilities |

## Label

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/label` · CSS: `registry/rhea/styles/label.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-form-label` | `.tcn-label` | `slot` | `data-slot="label"` | Root container styles for Label. | 11 utilities |

## Marker

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/marker` · CSS: `registry/rhea/styles/marker.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-marker` | — | `base` | `markerVariants (base)` | Base structural and interactive styles for Marker. | 13 utilities |
| `.tcn-marker-separator` | — | `variant` | `markerVariants (variant="separator")` | variant "separator" style for Marker. | 10 utilities |
| `.tcn-marker-border` | — | `variant` | `markerVariants (variant="border")` | variant "border" style for Marker. | 3 utilities |
| `.tcn-marker-icon` | — | `slot` | `data-slot="marker-icon"` | Icon element slot of Marker. | 3 utilities |
| `.tcn-marker-content` | — | `slot` | `data-slot="marker-content"` | Main body content container of Marker. | 7 utilities |

## Menubar

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/menubar` · CSS: `registry/rhea/styles/menubar.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-menubar` | — | `slot` | `data-slot="menubar"` | Root container styles for Menubar. | 6 utilities |
| `.tcn-menubar-trigger` | — | `slot` | `data-slot="menubar-trigger"` | Interactive element that toggles or opens the component of Menubar. | 11 utilities |
| `.tcn-menubar-content` | — | `slot` | `data-slot="menubar-content"` | Main body content container of Menubar. | 19 utilities |
| `.tcn-menubar-item` | — | `slot` | `data-slot="menubar-item"` | Individual selectable or repeatable item of Menubar. | 17 utilities |
| `.tcn-menubar-checkbox-item` | — | `slot` | `data-slot="menubar-checkbox-item"` | Individual selectable or repeatable item of Menubar. | 21 utilities |
| `.tcn-menubar-radio-item` | — | `slot` | `data-slot="menubar-radio-item"` | Individual selectable or repeatable item of Menubar. | 22 utilities |
| `.tcn-menubar-label` | — | `slot` | `data-slot="menubar-label"` | Descriptive text label of Menubar. | 5 utilities |
| `.tcn-menubar-separator` | — | `slot` | `data-slot="menubar-separator"` | Visual divider line between sections or items of Menubar. | 4 utilities |
| `.tcn-menubar-shortcut` | — | `slot` | `data-slot="menubar-shortcut"` | Keyboard shortcut hint label of Menubar. | 5 utilities |
| `.tcn-menubar-sub-trigger` | — | `slot` | `data-slot="menubar-sub-trigger"` | Interactive element that toggles or opens the component of Menubar. | 12 utilities |
| `.tcn-menubar-sub-content` | — | `slot` | `data-slot="menubar-sub-content"` | Main body content container of Menubar. | 20 utilities |

## Message

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/message` · CSS: `registry/rhea/styles/message.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-message-group` | — | `slot` | `data-slot="message-group"` | Logical grouping container for related items of Message. | 4 utilities |
| `.tcn-message` | — | `slot` | `data-slot="message"` | Root container styles for Message. | 7 utilities |
| `.tcn-message-avatar` | — | `slot` | `data-slot="message-avatar"` | User avatar image or fallback badge of Message. | 11 utilities |
| `.tcn-message-content` | — | `slot` | `data-slot="message-content"` | Main body content container of Message. | 7 utilities |
| `.tcn-message-header` | — | `slot` | `data-slot="message-header"` | Top header section of Message. | 9 utilities |
| `.tcn-message-footer` | — | `slot` | `data-slot="message-footer"` | Bottom footer section of Message. | 10 utilities |

## Message Scroller

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/message-scroller` · CSS: `registry/rhea/styles/message-scroller.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-message-scroller` | — | `slot` | `data-slot="message-scroller"` | Root container styles for Message Scroller. | 6 utilities |
| `.tcn-message-scroller-viewport` | — | `slot` | `data-slot="message-scroller-viewport"` | Scrollable or clipped viewport region of Message Scroller. | 12 utilities |
| `.tcn-message-scroller-content` | — | `slot` | `data-slot="message-scroller-content"` | Main body content container of Message Scroller. | 5 utilities |
| `.tcn-message-scroller-item` | — | `slot` | `data-slot="message-scroller-item"` | Individual selectable or repeatable item of Message Scroller. | 4 utilities |
| `.tcn-message-scroller-button` | — | `slot` | `data-slot="message-scroller-button"` | Styles the button element in Message Scroller. | 25 utilities |

## Native Select

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/native-select` · CSS: `registry/rhea/styles/native-select.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-native-select-wrapper` | — | `slot` | `data-slot="native-select-wrapper"` | Layout wrapper container of Native Select. | 3 utilities |
| `.tcn-native-select` | — | `slot` | `data-slot="native-select"` | Root container styles for Native Select. | 30 utilities |
| `.tcn-native-select-icon` | — | `slot` | `data-slot="native-select-icon"` | Icon element slot of Native Select. | 8 utilities |
| `.tcn-native-select-option` | — | `slot` | `data-slot="native-select-option"` | Styles the option element in Native Select. | 2 utilities |
| `.tcn-native-select-optgroup` | — | `slot` | `data-slot="native-select-optgroup"` | Styles the optgroup element in Native Select. | 2 utilities |

## Navigation Menu

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/navigation-menu` · CSS: `registry/rhea/styles/navigation-menu.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-navigation-menu` | — | `slot` | `data-slot="navigation-menu"` | Root container styles for Navigation Menu. | 6 utilities |
| `.tcn-navigation-menu-list` | — | `slot` | `data-slot="navigation-menu-list"` | List container holding items or triggers of Navigation Menu. | 6 utilities |
| `.tcn-navigation-menu-item` | — | `slot` | `data-slot="navigation-menu-item"` | Individual selectable or repeatable item of Navigation Menu. | 1 utility |
| `.tcn-navigation-menu-content` | — | `slot` | `data-slot="navigation-menu-content"` | Main body content container of Navigation Menu. | 36 utilities |
| `.tcn-navigation-menu-link` | — | `slot` | `data-slot="navigation-menu-link"` | Navigable hyperlink item of Navigation Menu. | 23 utilities |
| `.tcn-navigation-menu-indicator` | — | `slot` | `data-slot="navigation-menu-indicator"` | Visual status or active-state indicator of Navigation Menu. | 11 utilities |
| `.tcn-navigation-menu-trigger` | — | `base` | `navigationMenuTriggerStyle (base)` | Base structural and interactive styles for Navigation Menu. | 24 utilities |

## Pagination

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/pagination` · CSS: `registry/rhea/styles/pagination.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-pagination` | — | `slot` | `data-slot="pagination"` | Root container styles for Pagination. | 4 utilities |
| `.tcn-pagination-content` | — | `slot` | `data-slot="pagination-content"` | Main body content container of Pagination. | 3 utilities |
| `.tcn-pagination-previous` | — | `slot` | `<PaginationLink> in PaginationPrevious` | Styles that PaginationPrevious adds to the pagination link it renders. | 1 utility |
| `.tcn-pagination-next` | — | `slot` | `<PaginationLink> in PaginationNext` | Styles that PaginationNext adds to the pagination link it renders. | 1 utility |
| `.tcn-pagination-ellipsis` | — | `slot` | `data-slot="pagination-ellipsis"` | Overflow ellipsis indicator of Pagination. | 5 utilities |

## Popover

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/popover` · CSS: `registry/rhea/styles/popover.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-popover` | `.tcn-popover-content` | `slot` | `data-slot="popover-content"` | Main body content container of Popover. | 29 utilities |
| `.tcn-popover-header` | — | `slot` | `data-slot="popover-header"` | Top header section of Popover. | 4 utilities |
| `.tcn-popover-title` | — | `slot` | `data-slot="popover-title"` | Primary heading text of Popover. | 2 utilities |
| `.tcn-popover-description` | — | `slot` | `data-slot="popover-description"` | Secondary descriptive text of Popover. | 1 utility |

## Progress

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/progress` · CSS: `registry/rhea/styles/progress.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-progress` | — | `slot` | `data-slot="progress"` | Root container styles for Progress. | 3 utilities |
| `.tcn-progress-track` | — | `slot` | `data-slot="progress-track"` | Background rail track of Progress. | 8 utilities |
| `.tcn-progress-bar` | `.tcn-progress-indicator` | `slot` | `data-slot="progress-indicator"` | Visual status or active-state indicator of Progress. | 3 utilities |
| `.tcn-progress-label` | — | `slot` | `data-slot="progress-label"` | Descriptive text label of Progress. | 2 utilities |
| `.tcn-progress-value` | — | `slot` | `data-slot="progress-value"` | Styles the value element in Progress. | 4 utilities |

## Questionnaire

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/questionnaire` · CSS: `registry/rhea/styles/questionnaire.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-questionnaire` | — | `slot` | `data-slot="questionnaire"` | Root container styles for Questionnaire. | 5 utilities |
| `.tcn-questionnaire-progress` | — | `slot` | `data-slot="questionnaire-progress"` | Progress indicator bar of Questionnaire. | 7 utilities |
| `.tcn-questionnaire-item` | — | `slot` | `data-slot="questionnaire-item"` | Individual selectable or repeatable item of Questionnaire. | 7 utilities |
| `.tcn-questionnaire-title` | — | `slot` | `data-slot="questionnaire-title"` | Primary heading text of Questionnaire. | 4 utilities |
| `.tcn-questionnaire-description` | — | `slot` | `data-slot="questionnaire-description"` | Secondary descriptive text of Questionnaire. | 3 utilities |
| `.tcn-questionnaire-choices` | — | `slot` | `data-slot="questionnaire-choices"` | Container holding selectable answer options of Questionnaire. | 3 utilities |
| `.tcn-questionnaire-choice` | — | `slot` | `data-slot="questionnaire-choice"` | Selectable answer option card of Questionnaire. | 26 utilities |
| `.tcn-questionnaire-choice-input` | — | `slot` | `data-slot="questionnaire-choice-input"` | Editable text input field of Questionnaire. | 6 utilities |
| `.tcn-questionnaire-choice-indicator` | — | `slot` | `data-slot="questionnaire-choice-indicator"` | Visual status or active-state indicator of Questionnaire. | 18 utilities |
| `.tcn-questionnaire-choice-indicator-dot` | — | `slot` | `data-slot="questionnaire-choice-indicator-dot"` | Styles the choice indicator dot element in Questionnaire. | 7 utilities |
| `.tcn-questionnaire-choice-indicator-check` | — | `slot` | `data-slot="questionnaire-choice-indicator-check"` | Styles the choice indicator check element in Questionnaire. | 4 utilities |
| `.tcn-questionnaire-choice-label` | — | `slot` | `data-slot="questionnaire-choice-label"` | Descriptive text label of Questionnaire. | 6 utilities |
| `.tcn-questionnaire-choice-shortcut` | — | `slot` | `data-slot="questionnaire-choice-shortcut"` | Keyboard shortcut hint label of Questionnaire. | 19 utilities |
| `.tcn-questionnaire-choice-description` | — | `slot` | `data-slot="questionnaire-choice-description"` | Secondary descriptive text of Questionnaire. | 1 utility |
| `.tcn-questionnaire-input-wrapper` | — | `slot` | `data-slot="questionnaire-input-wrapper"` | Layout wrapper container of Questionnaire. | 3 utilities |
| `.tcn-questionnaire-input` | — | `slot` | `data-slot="questionnaire-input"` | Editable text input field of Questionnaire. | 30 utilities |
| `.tcn-questionnaire-error` | — | `slot` | `data-slot="questionnaire-error"` | Validation error message text of Questionnaire. | 3 utilities |
| `.tcn-questionnaire-actions` | — | `slot` | `data-slot="questionnaire-actions"` | Action buttons container of Questionnaire. | 7 utilities |
| `.tcn-questionnaire-previous` | — | `slot` | `data-slot="questionnaire-previous"` | Previous navigation control button of Questionnaire. | 5 utilities |
| `.tcn-questionnaire-skip` | — | `slot` | `data-slot="questionnaire-skip"` | Skip step action button of Questionnaire. | 5 utilities |
| `.tcn-questionnaire-next` | — | `slot` | `data-slot="questionnaire-next"` | Next navigation control button of Questionnaire. | 5 utilities |
| `.tcn-questionnaire-submit` | — | `slot` | `data-slot="questionnaire-submit"` | Submit action button of Questionnaire. | 5 utilities |

## Radio Group

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/radio-group` · CSS: `registry/rhea/styles/radio-group.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-radio-group` | — | `slot` | `data-slot="radio-group"` | Root container styles for Radio Group. | 3 utilities |
| `.tcn-form-radio` | `.tcn-radio-group-item` | `slot` | `data-slot="radio-group-item"` | Individual selectable or repeatable item of Radio Group. | 28 utilities |
| `.tcn-radio-group-indicator` | — | `slot` | `data-slot="radio-group-indicator"` | Visual status or active-state indicator of Radio Group. | 4 utilities |

## Resizable

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/resizable` · CSS: `registry/rhea/styles/resizable.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-resizable-panel-group` | — | `slot` | `data-slot="resizable-panel-group"` | Logical grouping container for related items of Resizable. | 4 utilities |
| `.tcn-resizable-handle` | — | `slot` | `data-slot="resizable-handle"` | Resizable split-pane drag handle of Resizable. | 23 utilities |

## Scroll Area

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/scroll-area` · CSS: `registry/rhea/styles/scroll-area.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-scroll-area` | — | `slot` | `data-slot="scroll-area"` | Root container styles for Scroll Area. | 1 utility |
| `.tcn-scroll-area-viewport` | — | `slot` | `data-slot="scroll-area-viewport"` | Scrollable or clipped viewport region of Scroll Area. | 7 utilities |
| `.tcn-scroll-area-scrollbar` | — | `slot` | `data-slot="scroll-area-scrollbar"` | Custom scrollbar track of Scroll Area. | 13 utilities |
| `.tcn-scroll-area-thumb` | — | `slot` | `data-slot="scroll-area-thumb"` | Draggable handle knob of Scroll Area. | 4 utilities |

## Select

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/select` · CSS: `registry/rhea/styles/select.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-select-group` | — | `slot` | `data-slot="select-group"` | Logical grouping container for related items of Select. | 2 utilities |
| `.tcn-select-value` | — | `slot` | `data-slot="select-value"` | Styles the value element in Select. | 3 utilities |
| `.tcn-form-select` | `.tcn-select-trigger` | `slot` | `data-slot="select-trigger"` | Interactive element that toggles or opens the component of Select. | 36 utilities |
| `.tcn-select-content` | — | `slot` | `data-slot="select-content"` | Main body content container of Select. | 30 utilities |
| `.tcn-select-label` | — | `slot` | `data-slot="select-label"` | Descriptive text label of Select. | 4 utilities |
| `.tcn-select-item` | — | `slot` | `data-slot="select-item"` | Individual selectable or repeatable item of Select. | 25 utilities |
| `.tcn-select-separator` | — | `slot` | `data-slot="select-separator"` | Visual divider line between sections or items of Select. | 5 utilities |
| `.tcn-select-scroll-up-button` | — | `slot` | `data-slot="select-scroll-up-button"` | Styles the scroll up button element in Select. | 10 utilities |
| `.tcn-select-scroll-down-button` | — | `slot` | `data-slot="select-scroll-down-button"` | Styles the scroll down button element in Select. | 10 utilities |

## Separator

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/separator` · CSS: `registry/rhea/styles/separator.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-separator` | — | `slot` | `data-slot="separator"` | Root container styles for Separator. | 6 utilities |

## Sheet

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/sheet` · CSS: `registry/rhea/styles/sheet.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-offcanvas-backdrop` | `.tcn-sheet-overlay` | `slot` | `data-slot="sheet-overlay"` | Full-screen dimmed backdrop overlay behind floating panels of Sheet. | 9 utilities |
| `.tcn-offcanvas` | `.tcn-sheet-content` | `slot` | `data-slot="sheet-content"` | Main body content container of Sheet. | 42 utilities |
| `.tcn-sheet-close` | — | `slot` | `<Button> in SheetContent` | Styles that SheetContent adds to the button it renders. | 4 utilities |
| `.tcn-offcanvas-header` | `.tcn-sheet-header` | `slot` | `data-slot="sheet-header"` | Top header section of Sheet. | 4 utilities |
| `.tcn-sheet-footer` | — | `slot` | `data-slot="sheet-footer"` | Bottom footer section of Sheet. | 5 utilities |
| `.tcn-offcanvas-title` | `.tcn-sheet-title` | `slot` | `data-slot="sheet-title"` | Primary heading text of Sheet. | 3 utilities |
| `.tcn-sheet-description` | — | `slot` | `data-slot="sheet-description"` | Secondary descriptive text of Sheet. | 2 utilities |

## Sidebar

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/sidebar` · CSS: `registry/rhea/styles/sidebar.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-sidebar-menu-button` | — | `base` | `sidebarMenuButtonVariants (base)` | Base structural and interactive styles for Sidebar. | 37 utilities |
| `.tcn-sidebar-menu-button-default` | — | `variant` | `sidebarMenuButtonVariants (variant="default")` | Default primary visual style for Sidebar (variant="default"). | 2 utilities |
| `.tcn-sidebar-menu-button-outline` | — | `variant` | `sidebarMenuButtonVariants (variant="outline")` | Bordered outline style with transparent or neutral background for Sidebar (variant="outline"). | 5 utilities |
| `.tcn-sidebar-menu-button-md` | — | `variant` | `sidebarMenuButtonVariants (size="default")` | Default primary visual style for Sidebar (size="default"). | 2 utilities |
| `.tcn-sidebar-menu-button-sm` | — | `variant` | `sidebarMenuButtonVariants (size="sm")` | Small compact size for Sidebar (size="sm"). | 2 utilities |
| `.tcn-sidebar-menu-button-lg` | — | `variant` | `sidebarMenuButtonVariants (size="lg")` | Large prominent size for Sidebar (size="lg"). | 4 utilities |
| `.tcn-sidebar-wrapper` | — | `slot` | `data-slot="sidebar-wrapper"` | Layout wrapper container of Sidebar. | 4 utilities |
| `.tcn-sidebar` | — | `slot` | `data-slot="sidebar"` | Root container styles for Sidebar. | 6 utilities |
| `.tcn-sidebar-mobile` | — | `slot` | `data-slot="sidebar" (#2)` | Alternate variant #2 root container for Sidebar. | 5 utilities |
| `.tcn-sidebar-sheet-header` | — | `slot` | `<SheetHeader> in Sidebar` | Styles that Sidebar adds to the sheet header it renders. | 1 utility |
| `.tcn-sidebar-desktop` | — | `slot` | `data-slot="sidebar" (#3)` | Alternate variant #3 root container for Sidebar. | 3 utilities |
| `.tcn-sidebar-gap` | — | `slot` | `data-slot="sidebar-gap"` | Layout spacer reserving width of Sidebar. | 8 utilities |
| `.tcn-sidebar-gap-floating` | — | `modifier` | `data-slot="sidebar-gap" (variant === "floating" \|\| variant === "inset")` | Conditional modifier for Sidebar sidebar gap when variant === "floating" \|\| variant === "inset". | 1 utility |
| `.tcn-sidebar-gap-default` | — | `modifier` | `data-slot="sidebar-gap" (!(variant === "floating" \|\| variant === "inset"))` | Conditional fallback modifier for Sidebar sidebar gap when variant === "floating" \|\| variant === "inset" is false. | 1 utility |
| `.tcn-sidebar-container` | — | `slot` | `data-slot="sidebar-container"` | Outer layout container of Sidebar. | 14 utilities |
| `.tcn-sidebar-container-floating` | — | `modifier` | `data-slot="sidebar-container" (variant === "floating" \|\| variant === "inset")` | Conditional modifier for Sidebar sidebar container when variant === "floating" \|\| variant === "inset". | 2 utilities |
| `.tcn-sidebar-container-default` | — | `modifier` | `data-slot="sidebar-container" (!(variant === "floating" \|\| variant === "inset"))` | Conditional fallback modifier for Sidebar sidebar container when variant === "floating" \|\| variant === "inset" is false. | 3 utilities |
| `.tcn-sidebar-inner` | — | `slot` | `data-slot="sidebar-inner"` | Styles the inner element in Sidebar. | 8 utilities |
| `.tcn-sidebar-rail` | — | `slot` | `data-slot="sidebar-rail"` | Interactive resize or toggle rail edge of Sidebar. | 26 utilities |
| `.tcn-sidebar-inset` | — | `slot` | `data-slot="sidebar-inset"` | Main content area inset beside the sidebar of Sidebar. | 11 utilities |
| `.tcn-sidebar-input` | — | `slot` | `data-slot="sidebar-input"` | Editable text input field of Sidebar. | 4 utilities |
| `.tcn-sidebar-header` | — | `slot` | `data-slot="sidebar-header"` | Top header section of Sidebar. | 5 utilities |
| `.tcn-sidebar-footer` | — | `slot` | `data-slot="sidebar-footer"` | Bottom footer section of Sidebar. | 4 utilities |
| `.tcn-sidebar-separator` | — | `slot` | `data-slot="sidebar-separator"` | Visual divider line between sections or items of Sidebar. | 3 utilities |
| `.tcn-sidebar-content` | — | `slot` | `data-slot="sidebar-content"` | Main body content container of Sidebar. | 9 utilities |
| `.tcn-sidebar-group` | — | `slot` | `data-slot="sidebar-group"` | Logical grouping container for related items of Sidebar. | 6 utilities |
| `.tcn-sidebar-group-label` | — | `slot` | `data-slot="sidebar-group-label"` | Descriptive text label of Sidebar. | 19 utilities |
| `.tcn-sidebar-group-action` | — | `slot` | `data-slot="sidebar-group-action"` | Action button or control slot of Sidebar. | 23 utilities |
| `.tcn-sidebar-group-content` | — | `slot` | `data-slot="sidebar-group-content"` | Main body content container of Sidebar. | 2 utilities |
| `.tcn-sidebar-menu` | — | `slot` | `data-slot="sidebar-menu"` | Navigation menu list container of Sidebar. | 5 utilities |
| `.tcn-sidebar-menu-item` | — | `slot` | `data-slot="sidebar-menu-item"` | Single menu row wrapper of Sidebar. | 1 utility |
| `.tcn-sidebar-menu-action` | — | `slot` | `data-slot="sidebar-menu-action"` | Secondary hover or inline action on a menu item of Sidebar. | 27 utilities |
| `.tcn-sidebar-menu-action-show-on-hover` | — | `modifier` | `data-slot="sidebar-menu-action" (showOnHover)` | Conditional modifier for Sidebar sidebar menu action when showOnHover is truthy. | 5 utilities |
| `.tcn-sidebar-menu-badge` | — | `slot` | `data-slot="sidebar-menu-badge"` | Counter or status badge on a menu item of Sidebar. | 21 utilities |
| `.tcn-sidebar-menu-skeleton` | — | `slot` | `data-slot="sidebar-menu-skeleton"` | Loading skeleton placeholder for a menu row of Sidebar. | 6 utilities |
| `.tcn-sidebar-menu-skeleton-icon` | — | `slot` | `<Skeleton> in SidebarMenuSkeleton` | Styles that SidebarMenuSkeleton adds to the skeleton it renders. | 2 utilities |
| `.tcn-sidebar-menu-skeleton-text` | — | `slot` | `<Skeleton> in SidebarMenuSkeleton` | Styles that SidebarMenuSkeleton adds to the skeleton it renders. | 3 utilities |
| `.tcn-sidebar-menu-sub` | — | `slot` | `data-slot="sidebar-menu-sub"` | Nested submenu list of Sidebar. | 11 utilities |
| `.tcn-sidebar-menu-sub-item` | — | `slot` | `data-slot="sidebar-menu-sub-item"` | Nested submenu row of Sidebar. | 1 utility |
| `.tcn-sidebar-menu-sub-button` | — | `slot` | `data-slot="sidebar-menu-sub-button"` | Nested submenu interactive button of Sidebar. | 30 utilities |

## Skeleton

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/skeleton` · CSS: `registry/rhea/styles/skeleton.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-skeleton` | — | `slot` | `data-slot="skeleton"` | Root container styles for Skeleton. | 3 utilities |

## Slider

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/slider` · CSS: `registry/rhea/styles/slider.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-slider` | — | `slot` | `data-slot="slider"` | Root container styles for Slider. | 2 utilities |
| `.tcn-form-range-track` | `.tcn-slider-track` | `slot` | `data-slot="slider-track"` | Background rail track of Slider. | 10 utilities |
| `.tcn-slider-range` | — | `slot` | `data-slot="slider-range"` | Active filled range bar inside the track of Slider. | 4 utilities |
| `.tcn-form-range-thumb` | `.tcn-slider-thumb` | `slot` | `data-slot="slider-thumb"` | Draggable handle knob of Slider. | 19 utilities |

## Spinner

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/spinner` · CSS: `registry/rhea/styles/spinner.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-spinner` | `.tcn-spinner-border` | `slot` | `data-slot="spinner"` | Root container styles for Spinner. | 2 utilities |

## Switch

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/switch` · CSS: `registry/rhea/styles/switch.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-form-switch` | `.tcn-switch` | `slot` | `data-slot="switch"` | Root container styles for Switch. | 32 utilities |
| `.tcn-switch-thumb` | — | `slot` | `data-slot="switch-thumb"` | Draggable handle knob of Switch. | 14 utilities |

## Table

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/table` · CSS: `registry/rhea/styles/table.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-table-container` | — | `slot` | `data-slot="table-container"` | Outer layout container of Table. | 3 utilities |
| `.tcn-table` | — | `slot` | `data-slot="table"` | Root container styles for Table. | 3 utilities |
| `.tcn-table-header` | — | `slot` | `data-slot="table-header"` | Top header section of Table. | 1 utility |
| `.tcn-table-body` | — | `slot` | `data-slot="table-body"` | Main body content area of Table. | 1 utility |
| `.tcn-table-footer` | — | `slot` | `data-slot="table-footer"` | Bottom footer section of Table. | 4 utilities |
| `.tcn-table-row` | — | `slot` | `data-slot="table-row"` | Table horizontal row of Table. | 5 utilities |
| `.tcn-table-head` | — | `slot` | `data-slot="table-head"` | Table header cell of Table. | 8 utilities |
| `.tcn-table-cell` | — | `slot` | `data-slot="table-cell"` | Table body data cell of Table. | 4 utilities |
| `.tcn-table-caption` | — | `slot` | `data-slot="table-caption"` | Table caption text of Table. | 3 utilities |

## Tabs

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/tabs` · CSS: `registry/rhea/styles/tabs.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-tabs-list` | `.tcn-nav-tabs` | `base` | `tabsListVariants (base)` | Base structural and interactive styles for Tabs. | 12 utilities |
| `.tcn-tabs-list-default` | — | `variant` | `tabsListVariants (variant="default")` | Default primary visual style for Tabs (variant="default"). | 1 utility |
| `.tcn-tabs-list-line` | — | `variant` | `tabsListVariants (variant="line")` | Minimal bottom-border underline indicator style for Tabs (variant="line"). | 2 utilities |
| `.tcn-tabs` | — | `slot` | `data-slot="tabs"` | Root container styles for Tabs. | 3 utilities |
| `.tcn-tabs-trigger` | `.tcn-nav-link` | `slot` | `data-slot="tabs-trigger"` | Interactive element that toggles or opens the component of Tabs. | 56 utilities |
| `.tcn-tabs-content` | `.tcn-tab-pane` | `slot` | `data-slot="tabs-content"` | Main body content container of Tabs. | 3 utilities |

## Textarea

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/textarea` · CSS: `registry/rhea/styles/textarea.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-form-textarea` | `.tcn-textarea` | `slot` | `data-slot="textarea"` | Root container styles for Textarea. | 27 utilities |

## Toast

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/toast` · CSS: `registry/rhea/styles/toast.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-toast-viewport` | — | `slot` | `data-slot="toast-viewport"` | Scrollable or clipped viewport region of Toast. | 13 utilities |
| `.tcn-toast` | — | `slot` | `data-slot="toast"` | Root container styles for Toast. | 46 utilities |
| `.tcn-toast-content` | — | `slot` | `data-slot="toast-content"` | Main body content container of Toast. | 11 utilities |
| `.tcn-toast-header` | `.tcn-toast-title` | `slot` | `data-slot="toast-title"` | Primary heading text of Toast. | 2 utilities |
| `.tcn-toast-body` | `.tcn-toast-description` | `slot` | `data-slot="toast-description"` | Secondary descriptive text of Toast. | 2 utilities |
| `.tcn-toast-action` | — | `slot` | `data-slot="toast-action"` | Action button or control slot of Toast. | 1 utility |
| `.tcn-toast-close` | — | `slot` | `data-slot="toast-close"` | Close button control of Toast. | 7 utilities |
| `.tcn-toast-icon` | — | `slot` | `data-slot="toast-icon"` | Icon element slot of Toast. | 3 utilities |

## Toggle

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/toggle` · CSS: `registry/rhea/styles/toggle.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-toggle` | — | `base` | `toggleVariants (base)` | Base structural and interactive styles for Toggle. | 24 utilities |
| `.tcn-toggle-default` | — | `variant` | `toggleVariants (variant="default")` | Default primary visual style for Toggle (variant="default"). | 1 utility |
| `.tcn-toggle-outline` | — | `variant` | `toggleVariants (variant="outline")` | Bordered outline style with transparent or neutral background for Toggle (variant="outline"). | 4 utilities |
| `.tcn-toggle-md` | — | `variant` | `toggleVariants (size="default")` | Default primary visual style for Toggle (size="default"). | 5 utilities |
| `.tcn-toggle-sm` | — | `variant` | `toggleVariants (size="sm")` | Small compact size for Toggle (size="sm"). | 5 utilities |
| `.tcn-toggle-lg` | — | `variant` | `toggleVariants (size="lg")` | Large prominent size for Toggle (size="lg"). | 5 utilities |

## Toggle Group

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/toggle-group` · CSS: `registry/rhea/styles/toggle-group.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-toggle-group` | — | `slot` | `data-slot="toggle-group"` | Root container styles for Toggle Group. | 8 utilities |
| `.tcn-toggle-group-item` | — | `slot` | `data-slot="toggle-group-item"` | Individual selectable or repeatable item of Toggle Group. | 17 utilities |

## Tooltip

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/tooltip` · CSS: `registry/rhea/styles/tooltip.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-tooltip` | `.tcn-tooltip-content` | `slot` | `data-slot="tooltip-content"` | Main body content container of Tooltip. | 33 utilities |

## Trace

Install: `npx shadcn@latest add Deepakanandrao/tidycn/rhea/trace` · CSS: `registry/rhea/styles/trace.css`

| Class | Aliases | Type | Upstream Target | Meaning | Utilities |
| --- | --- | --- | --- | --- | --- |
| `.tcn-trace` | — | `slot` | `data-slot="trace"` | Root container styles for Trace. | 14 utilities |
| `.tcn-trace-line` | — | `slot` | `data-slot="trace-line"` | Single code or trace line of Trace. | 15 utilities |
| `.tcn-trace-icon` | — | `slot` | `data-slot="trace-icon"` | Icon element slot of Trace. | 8 utilities |
| `.tcn-trace-title` | — | `slot` | `data-slot="trace-title"` | Primary heading text of Trace. | 3 utilities |
| `.tcn-trace-description` | — | `slot` | `data-slot="trace-description"` | Secondary descriptive text of Trace. | 3 utilities |
| `.tcn-trace-collapsible` | — | `slot` | `data-slot="trace-collapsible"` | Styles the collapsible element in Trace. | 4 utilities |
| `.tcn-trace-collapsible-trigger` | — | `slot` | `data-slot="trace-collapsible-trigger"` | Interactive element that toggles or opens the component of Trace. | 16 utilities |
| `.tcn-trace-collapsible-trigger-icon` | — | `slot` | `<TraceIcon> in TraceCollapsibleTrigger` | Styles that TraceCollapsibleTrigger adds to the trace icon it renders. | 2 utilities |
| `.tcn-trace-collapsible-content` | — | `slot` | `data-slot="trace-collapsible-content"` | Main body content container of Trace. | 7 utilities |
| `.tcn-trace-collapsible-content-inner` | — | `slot` | `data-slot="trace-collapsible-content-inner"` | Styles the collapsible content inner element in Trace. | 10 utilities |

