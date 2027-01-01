// English names and copy for the Kintone plugins (the /en/ site).
//
// Keyed by the plugin `id` in plugins.ts, which stays the single source for slugs,
// images, tiers and status. Every published plugin needs an entry here (the English
// catalogue lists them all); only entries with `page` get their own English product
// page under /en/plugins/<slug>/ — the others link to the Japanese page.
//
// Product pages are kept in ./plugins-en/pages/<id>.ts so each can be written and
// reviewed on its own. Write for readers who use Kintone in English: plain words,
// Kintone's own English UI terms (record list, record details, field, subtable,
// process management, lookup, related records, space field), no Japanese-only idioms.

import fieldStyler from './plugins-en/pages/kw-field-styler';
import mapView from './plugins-en/pages/kw-map-view';
import filePreview from './plugins-en/pages/kw-file-preview';
import conditionalNumbering from './plugins-en/pages/kw-conditional-numbering';
import lookupSuggest from './plugins-en/pages/kw-lookup-suggest';
import conditionalForm from './plugins-en/pages/kw-conditional-form';
import quickSearch from './plugins-en/pages/kw-quick-search';
import sheetEdit from './plugins-en/pages/kw-sheet-edit';
import themeStyler from './plugins-en/pages/kw-theme-styler';
import quickSideView from './plugins-en/pages/kw-quick-side-view';
import quickTab from './plugins-en/pages/kw-quick-tab';

export interface PluginEnScreenshot {
  /** Existing image under /public (the screens show the Japanese UI). */
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
}

export interface PluginEnPage {
  /** <title>, 50-65 characters, ends with " | KIZUNA Works". */
  metaTitle: string;
  /** meta description, 120-160 characters. */
  metaDescription: string;
  /** Hero definition sentence: "<Name> is a free Kintone plugin that ...". 25-45 words. */
  definition: string;
  /** Three short benefit bullets shown under the hero. */
  highlights: [string, string, string];
  /** Problems the plugin solves, phrased as the user's pain. 3 items. */
  problems: { title: string; desc: string }[];
  /** Main features. 6-12 items. */
  features: { title: string; desc: string }[];
  /** 1-3 screenshots reused from the Japanese page. */
  screenshots: PluginEnScreenshot[];
  /** Limitations and notes (screens it runs on, browser, etc.). */
  notes: string[];
  /** Optional FAQ; rendered as FAQPage JSON-LD too, so keep it identical to the text. */
  faqs?: { q: string; a: string }[];
  /** YYYY-MM-DD of the last content change on this English page. */
  dateModified: string;
}

export interface PluginEn {
  /** English product name, "<Name> for Kintone". */
  name: string;
  /** One or two sentences for the catalogue card. Lead with what it does. */
  summary: string;
  page?: PluginEnPage;
}

export const pluginsEn: Record<string, PluginEn> = {
  // ---- Free plugins -------------------------------------------------------
  'kw-field-styler': {
    name: 'Field Styler for Kintone',
    summary: 'Style fields without code: background and text colors, fonts, sizes, label colors and conditional styles (up to 10 conditions, including "this month"; shown as fills or labels), on detail, create, edit and print screens. Also auto-fills readings of kanji in hiragana, katakana or romaji.',
    page: fieldStyler,
  },
  'kw-conditional-numbering': {
    name: 'Conditional Auto Numbering for Kintone',
    summary: 'Assign sequential numbers that switch rules by field values such as department or category. Sub-numbers per product ID, up to 3 numbers at once, bulk numbering after CSV import and duplicate repair.',
    page: conditionalNumbering,
  },
  'kw-form-deco': {
    name: 'FormDeco for Kintone',
    summary: 'Decorate the record form without code: border styles, and space fields as headings, text, images, callouts and link buttons. Collapsible headings, sticky headings and page breaks for printing.',
  },
  'kw-lookup-suggest': {
    name: 'Lookup Suggest for Kintone',
    summary: 'Show lookup candidates live as you type and pick one with the arrow and Enter keys, without opening the lookup dialog. Searches several fields at once and works inside subtables and on mobile.',
    page: lookupSuggest,
  },
  'kw-quick-search': {
    name: 'Quick Search for Kintone',
    summary: 'Add a search bar to the record list. AND/OR keyword search across fields, exact phrases, date ranges, user and organization fields, related records and attachment file names.',
    page: quickSearch,
  },
  'kw-file-icon-marker': {
    name: 'Attachment Icons for Kintone',
    summary: 'Show whether each record has attachments, their file types and how many, as icons in the record list. 28 file-type icons with count badges.',
  },
  'kw-quick-side-view': {
    name: 'Quick Side View for Kintone',
    summary: 'Click a row in the record list to open the record in a side panel. View and edit up to 5 records side by side without leaving the list.',
    page: quickSideView,
  },
  'kw-record-lock': {
    name: 'Record Lock for Kintone',
    summary: 'Lock records automatically by status, date or field values. Lock the whole record or chosen fields, set different rules per status, and exempt chosen users.',
  },
  'kw-field-comment': {
    name: 'Field Comment for Kintone',
    summary: 'Add help icons or always-visible comments next to field labels, group headings, form labels, table names and table column headers. Hover, click or always-on display, also on create and edit screens.',
  },
  'kw-theme-styler': {
    name: 'Theme Styler for Kintone',
    summary: 'Color the whole app at once: header, rows, borders and form background. Add a title band with links to related apps, your portal or external sites.',
    page: themeStyler,
  },
  'kw-address-assist': {
    name: 'Address Assist for Kintone',
    summary: 'Fill in addresses from Japanese postal codes and the other way round, embed a Google Maps preview and copy addresses in one click. Sort addresses into regions such as the 8 regions of Japan or your own sales areas. Designed for Japanese addresses.',
  },
  'kw-quick-history-view': {
    name: 'Quick History View for Kintone',
    summary: 'Record who changed which field, from what to what and when, on every save, and show it as a timeline table on the record details screen. Subtable row edits, additions and deletions are recorded too, and you can switch the view to show only edits to entered values.',
  },
  'kw-related-record-popup': {
    name: 'Related Records Popup for Kintone',
    summary: 'Hover an icon on a list row to see its related records in a popup, without opening the record. Tabs for several related-records fields and automatic paging.',
  },
  'kw-summary-bar': {
    name: 'Summary Bar for Kintone',
    summary: 'Show sum, average, max, min and count cards above the record list. Recalculates as you filter, totals hours and minutes, sets decimals and rounding per card, and colors cards by value.',
  },
  'kw-csv-export': {
    name: 'Easy CSV Export for Kintone',
    summary: 'Export the filtered list to CSV in one click with saved templates for columns, header names, encoding and conditions. Subtable rows, related records and up to 500 columns.',
  },
  'kw-quick-tab': {
    name: 'Quick Tab for Kintone',
    summary: 'Split long record forms into tabs automatically, using space fields as boundaries. An "All" tab, required-field error jump, sticky tab bar and per-tab visibility rules.',
    page: quickTab,
  },
  'kw-file-preview': {
    name: 'File Preview for Kintone',
    summary: 'Preview attached images, PDF, Excel, Word, PowerPoint and text files full-screen without downloading. Zoom, print, search inside PDFs, copy a link to the page or the selected text you are viewing (also from the record list), browse several files in a row, and open password-protected files in the browser.',
    page: filePreview,
  },
  'kw-quick-toc': {
    name: 'Quick Table of Contents for Kintone',
    summary: 'Show a table-of-contents side menu on record screens. Jump to a section in one click or show only that section, with conditions per status or field value.',
  },
  'kw-list-styler': {
    name: 'List Styler for Kintone',
    summary: 'Show subtable rows as rows of the record list, freeze key columns, add zebra stripes, row numbers and hover, and color rows by date, choice or empty-value conditions.',
  },
  'kw-input-assist': {
    name: 'Input Assist for Kintone',
    summary: 'Pick values from past entries or other apps, clean up pasted values with per-field dictionaries, open narrow fields in a large editor, guide input order and check duplicates before saving. Combination duplicate checks also run when saving on the mobile app.',
  },
  'kw-conditional-form': {
    name: 'Conditional Form for Kintone',
    summary: 'Show, hide, require, lock, auto-fill and filter fields by conditions on values, status or user. Validate formats, and stop or confirm before save, approve or delete. Subtable columns can be targeted too, locked row by row, and the add and remove row buttons can be hidden.',
    page: conditionalForm,
  },
  'kw-sheet-edit': {
    name: 'Sheet Edit for Kintone',
    summary: 'Turn a custom view into a spreadsheet-style grid and edit records in place. Copy and paste, range edit, autofill, subtable rows, conditional colors, frozen columns and Excel export.',
    page: sheetEdit,
  },
  'kw-sticky-board': {
    name: 'Sticky Board for Kintone',
    summary: 'Pin sticky notes on records, address them to people and get "Got it" replies back. Category counts above the list and note marks on each row keep hand-overs from getting lost. Add due dates and sort by them, and minimize notes into a tray at the bottom.',
  },
  'kw-mail-assist': {
    name: 'Mail Assist for Kintone',
    summary: 'Build the subject, body and recipients from record values and open your mail client in one click. Templates, several recipient fields, subtable values and BCC.',
  },
  'kw-comment-control': {
    name: 'Comment Control for Kintone',
    summary: 'Open records with the comment sidebar collapsed for more space, and show color-coded comment count badges in the record list with full-text previews.',
  },
  'kw-user-autofill': {
    name: 'User Autofill for Kintone',
    summary: 'Copy the selected user\'s organization, title, email and other profile data into fields automatically. Show profile cards and approval stamps that also print.',
  },
  'kw-bulk-update': {
    name: 'Easy Bulk Update for Kintone',
    summary: 'Update or clear one field across every record in the filtered list. Add or subtract numbers, undo right away, and roll back later from the change history.',
  },
  'kw-excel-paste': {
    name: 'Excel Paste for Kintone',
    summary: 'Paste a table from Excel to fill many subtable rows or create many records at once. Preview the values first; header rows are matched to fields automatically.',
  },
  'kw-ambiguous-match': {
    name: 'Fuzzy Match for Kintone',
    summary: 'While you type a company or customer name, show similar existing records despite spelling variations, so duplicates are caught before saving. Tuned for Japanese name variants.',
  },
  'kw-status-bulk-action': {
    name: 'Status Bulk Action for Kintone',
    summary: 'Run process management actions on many records at once from the record list. Groups records by status, sets the next assignee automatically and skips records that fail your conditions.',
  },
  'kw-accordion-tab': {
    name: 'Accordion Tab for Kintone',
    summary: 'Split long record forms into collapsible sections using space fields as headings. Completion badges, sticky headings and per-user or password-protected sections.',
  },
  'kw-elapsed-assist': {
    name: 'Elapsed Time Assist for Kintone',
    summary: 'Calculate elapsed days, years, age, days remaining and tenure from a date field, refreshed to today on every view, and add durations to a start date or time.',
  },
  'kw-reuse-control': {
    name: 'Reuse Control for Kintone',
    summary: 'Choose which fields and subtable columns are kept when a record is reused; everything else is cleared. Different patterns per user, organization or group.',
  },
  'kw-record-recovery': {
    name: 'Record Recovery for Kintone',
    summary: 'Back up a record, attachments included, just before it is deleted, and restore it later from the record list or the settings in one click.',
  },
  'kw-read-check': {
    name: 'Read Check for Kintone',
    summary: 'Log who opened each record automatically and show who read it, when and how many times in a sidebar tab. Logs are kept in a separate app.',
  },
  'kw-text-join': {
    name: 'Text Join for Kintone',
    summary: 'Join values from several fields, including drop-downs, users and dates, into one text field with formatting. Subtable rows, conditional rules and duplicate checks.',
  },
  'kw-view-tab': {
    name: 'View Tab for Kintone',
    summary: 'Show the views of an app as tabs above the record list and switch with one click. Choose the views, order, labels and colors, show long view names in full, and optionally show record counts, or just a mark for views that have records, on the tabs.',
  },
  'kw-view-control': {
    name: 'View Control for Kintone',
    summary: 'Show or hide record list views and graphs per user, organization or group, choose which view opens first, and guard direct links to hidden views.',
  },
  'kw-table-assist': {
    name: 'Table Assist for Kintone',
    summary: 'Reorder subtable rows by drag and drop, duplicate and move rows, total only the ticked rows into a number field, and page or filter long tables.',
  },
  'kw-file-export': {
    name: 'Attachment Export for Kintone',
    summary: 'Download the attachments of filtered or selected records as one ZIP with your own folder structure and file names. Type filter, size estimate and automatic splitting. On the record details screen you can pick the template each time you export.',
  },
  'kw-after-save': {
    name: 'After-Save Navigation for Kintone',
    summary: 'Choose where Kintone goes after saving: the record, a new record form, a list view, another app or a URL. Separate settings for create and edit, and per user or value.',
  },
  'kw-lottery-roulette': {
    name: 'Lottery Roulette for Kintone',
    summary: 'Assign people or categories automatically: random, round-robin, load-balanced or weighted, with a roulette animation. Assign many records at once from the list.',
  },
  'kw-autosave-assist': {
    name: 'Autosave Assist for Kintone',
    summary: 'Save a record automatically when the create or edit screen is left idle, so input is never lost. Autosaved records are marked in the list.',
  },
  'kw-link-assist': {
    name: 'Link Assist for Kintone',
    summary: 'Clean URLs on save: remove tracking parameters and normalize scheme, www, trailing slash and query order to prevent duplicates. Turns mail and phone values into links, and copies or suggests references such as "MANUAL-1 Title".',
  },
  'kw-clip-assist': {
    name: 'Copy Assist for Kintone',
    summary: 'Copy selected rows, the current page or every filtered record, or a field, a whole record or a subtable, to the clipboard. Numbers and dates paste correctly into Excel.',
  },
  'kw-split-view': {
    name: 'Split View for Kintone',
    summary: 'Split record screens into two independently scrolling panes at two space fields, so distant fields can be compared side by side. Width is remembered per user.',
  },
  'kw-table-preview': {
    name: 'Table Preview for Kintone',
    summary: 'Add a column to the record list that shows each record\'s subtable row count and totals as a badge. Hover to see the rows, and edit them in place.',
  },
  'kw-image-compress': {
    name: 'Image Compress for Kintone',
    summary: 'Compress attached images automatically right after saving, including photos in subtables. Choose a preset or a size limit, and compress existing records in bulk.',
  },
  'kw-footprint': {
    name: 'Footprint for Kintone',
    summary: 'Show who viewed and who edited each record as marks in a list column and next to fields. See who has not looked yet and filter to those records. Can also show a banner with the name and start time when someone is editing the same record.',
  },
  'kw-date-assist': {
    name: 'Date Input Assist for Kintone',
    summary: 'Speed up date and time entry: quick-pick buttons such as "end of last month", business-day aware calendars and shorthand like +3. Works in subtables and on mobile. Can also show dates in the Japanese era calendar on detail, list and print screens.',
  },
  'kw-my-shortcut': {
    name: 'My Shortcut for Kintone',
    summary: 'Register values you type often to your own shortcut keys, then fill a field by pressing the key. Personal and shared entries, up to 5,000 characters each. Entries without a key can be picked from the list.',
  },
  'kw-option-search': {
    name: 'Option Search for Kintone',
    summary: 'Type to filter the options of drop-down, multi-choice and checkbox fields, and pick with the keyboard alone. Find options by aliases such as readings or codes, and see recently used options first.',
  },

  // ---- KIZUNA Pro ------------------------------------------------------------
  'kw-bridge': {
    name: 'KIZUNA Bridge for Kintone',
    summary: 'Automate work across apps with rules: create and update records in other apps, advance statuses and fill subtable rows on save or at the press of a button, and connect KIZUNA Works plugins.',
  },
  'kw-search-pro': {
    name: 'Search Pro for Kintone',
    summary: 'Search, filters, summary cards and CSV export in one plugin, linked by one set of conditions. Saved conditions and bulk actions on the results.',
  },
  'kw-lookup-pro': {
    name: 'Lookup Pro for Kintone',
    summary: 'Live suggestions, candidate filtering, registering new master records in place, free lookups and master sync in one plugin with one settings screen.',
  },
  'kw-file-pro': {
    name: 'File Pro for Kintone',
    summary: 'Attachment preview, list icons, ZIP export, image compression and PDF editing in one plugin, plus storage reports, attachment search and download restrictions. On the record detail screen you can pick the export template each time. The preview can search inside PDFs, copy a link to the spot or selected text you are viewing, and can also be turned on for Kintone mobile.',
  },
  'kw-design-pro': {
    name: 'Design Pro for Kintone',
    summary: 'Six design plugins in one: field styles, form decoration, themes, comment control, user autofill and printable reports, plus display patterns and print layouts. The pattern you switch to can carry over to the next record or reset each time a record is opened. Readings of kanji can be auto-filled in hiragana, katakana or romaji.',
  },
  'kw-portal-pro': {
    name: 'Portal Pro for Kintone',
    summary: 'Build the Kintone portal and space portals from widgets by drag and drop: app lists, notices, record lists, charts, cards, calendars, embedded list views, Map View maps, Team Schedule calendars and quick entry forms. Content changes per viewer, with 20 styles, a hero band and a left menu. On screens where the administrator allows it, users can rearrange their own portal on a PC: move, resize, hide and add widgets (locked ones stay put), choose where the app menu sits, and build their own widgets from apps they can view. The left menu hides links to spaces and apps the viewer cannot open, with your own hover and group colors, and "My tasks" can open a chosen list view such as "Assigned to me". The calendar can lay a week out with the days side by side, color events by the value of a field, open the app from its heading, and add or open events in a small window. "My tasks" can find the apps to read automatically, and the space announcements can be shown on the portal.',
  },
  'kw-sheet-pro': {
    name: 'Sheet Pro for Kintone',
    summary: 'Work in the record list with Excel-style operations, filter rows from a search box above the sheet, import and export Excel files, and get a pivot-style summary. Includes Sheet Edit, Excel Paste, Copy Assist and Horizontal Sheet.',
  },
  'kw-layout-pro': {
    name: 'Layout Pro for Kintone',
    summary: 'Build the record screen layout in one settings screen: left and right panes, tabs, accordions and the table of contents. Step-by-step input, a list of unfilled required fields, and section links. Includes Quick TOC, Quick Tab, Accordion Tab, Split View and Sidebar Enhancer.',
  },
  'kw-input-guide-pro': {
    name: 'Input Guide Pro for Kintone',
    summary: 'Set up input help in one settings screen: input assist, date input, field comments, annotations, option search and fuzzy matching. Check everything before saving, unify spelling variants, show field descriptions automatically and see a progress bar. Combination duplicate checks also run when saving on the mobile app. Settings of the single plugins can be imported.',
  },

  // ---- Premium plugins -------------------------------------------------------
  'kw-report-designer': {
    name: 'Report Designer for Kintone',
    summary: 'Place record values, subtable rows and related record lists on your own PDF or a blank page to create printable forms and reports. Shapes, tables, check marks and stamps.',
  },
  'kw-dashboard': {
    name: 'Dashboard for Kintone',
    summary: 'Charts, number cards and cross tabs on one always-on dashboard in a custom view. A shared period selector, cross-app totals and custom fiscal periods.',
  },
  'kw-attribute-filter': {
    name: 'Attribute Filter for Kintone',
    summary: 'Narrow user, organization and group choices by the person\'s organization, title, other field values or status, and block values outside the list on save.',
  },
  'kw-lookup-sync': {
    name: 'Lookup Sync for Kintone',
    summary: 'Push changes in master records to the lookup copies in other apps automatically. Target apps and fields are found by scanning.',
  },
  'kw-related-enhancer': {
    name: 'Related Records Enhancer for Kintone',
    summary: 'Add totals, styling, search and grouping to related-records lists, aggregate subtable rows from other apps, and write the totals back to fields.',
  },
  'kw-card-board': {
    name: 'Card Board for Kintone',
    summary: 'Show the record list as a two-tier kanban board and drag cards to change status, choices or text values. Totals per lane and attachment thumbnails. Lanes can also be users, organizations or groups.',
  },
  'kw-chat-notify': {
    name: 'Chat Notify for Kintone',
    summary: 'Send record events (create, update, delete, status change) to Slack, Microsoft Teams, Google Chat, LINE WORKS or Chatwork with templates and conditions.',
  },
  'kw-sidebar-enhancer': {
    name: 'Sidebar Enhancer for Kintone',
    summary: 'Add tabs to the record sidebar: create records in other apps, preview URLs and maps, status history with days in status, checklists and an app guide.',
  },
  'kw-input-template': {
    name: 'Input Template for Kintone',
    summary: 'Fill several fields and subtable rows at once by picking a saved set of values. Shared templates from admins and personal templates for each user, which can be edited while saving and afterwards. A shared template can also fill in values and table rows as soon as the new record screen opens. Lookups are fetched automatically on apply.',
  },
  'kw-barcode-assist': {
    name: 'Barcode Assist for Kintone',
    summary: 'Scan barcodes and QR codes with a phone camera or a scanner to fill fields, find records and check planned against actual, and print A4 label sheets.',
  },
  'kw-pdf-edit': {
    name: 'PDF Edit Assist for Kintone',
    summary: 'Add stamps, handwriting, text, shapes and arrows to attached PDFs and save them. A mobile signing mode, true redaction and version history.',
  },
  'kw-calendar-view': {
    name: 'Calendar View for Kintone',
    summary: 'Show records on year, month, week, day and list calendars and on timelines per person or room. Drag to reschedule, find free time, warn on double booking, and switch time zones.',
  },
  'kw-drive-connect': {
    name: 'Google Drive Connect for Kintone',
    summary: 'Move attachments to Google Drive and keep only the link in Kintone. Per-record folders, no double transfers, and optional deletion to save storage.',
  },
  'kw-lookup-filter': {
    name: 'Lookup Filter for Kintone',
    summary: 'Turn the lookup dialog into a searchable screen and narrow candidates by values on the record you are editing. Handles masters with tens of thousands of records.',
  },
  'kw-form-connect': {
    name: 'Google Forms Connect for Kintone',
    summary: 'Import Google Forms responses into a Kintone app through the response spreadsheet. Map columns to fields in a table, with no script and no duplicates.',
  },
  'kw-lookup-add': {
    name: 'Lookup Add for Kintone',
    summary: 'Register a master record that is missing from the lookup without leaving the record you are typing, then fetch it right away. Shows similar records first.',
  },
  'kw-annotation': {
    name: 'Annotation Assist for Kintone',
    summary: 'Pin notes where Kintone cannot place a label, such as next to a button or at the top of the screen. Place them by dragging, and show them by status or viewer.',
  },
  'kw-sheets-sync': {
    name: 'Spreadsheet Sync for Kintone',
    summary: 'Two-way sync between Google Sheets and Kintone. Rows entered in the sheet become records, and Kintone edits are written back to the same row.',
  },
  'kw-quick-filter': {
    name: 'Quick Filter for Kintone',
    summary: 'Put filter boxes above the record list and filter by picking values with counts. Works with subtable values, lookups, related records and date ranges.',
  },
  'kw-horizontal-sheet': {
    name: 'Horizontal Sheet for Kintone',
    summary: 'A custom view that lays records out as columns under up to three header levels, with in-place editing, Excel-style column filtering, divider lines and per-value colors for categories, aggregate columns and conditional formatting.',
  },
  'kw-free-lookup': {
    name: 'Free Lookup for Kintone',
    summary: 'Add Fetch and Clear buttons to a text field and copy values from records in another app, without a lookup field. Switch source apps and fetch per subtable row.',
  },
  'kw-box-connect': {
    name: 'Box Connect for Kintone',
    summary: 'Move attachments to Box and keep only the link in Kintone. Per-record folders, shared links, bulk transfer from the list, several attachment fields in one rule and adding files to Box directly.',
  },
  'kw-record-acl-assist': {
    name: 'Record Permission Assist for Kintone',
    summary: 'Fill the fields used by record permissions from the record\'s own values on every save, including parent organizations and mapped values.',
  },
  'kw-due-alert': {
    name: 'Due Alert for Kintone',
    summary: 'Show records that are due soon or overdue with colors and marks in the list, a count band and a notice on the detail screen, without adding notifications.',
  },
  'kw-acl-checker': {
    name: 'Access Permission Checker for Kintone',
    summary: 'Preview record screens as another user, department or group without switching accounts. Shows which permission row applied, and detects unreachable rows with how to fix them.',
  },
  'kw-admin-assist': {
    name: 'Admin Assist for Kintone',
    summary: 'Find process management assignees that dropped out after a reorganization by comparing recorded past states with today, with an org chart, process flow diagrams and an app list on one screen. Also lists the plugins and JavaScript/CSS customizations in your apps to find ones that need review, and exports app settings documents. Adds selected fields to other apps in bulk without overwriting existing ones (checking is free; running the copy is Premium).',
  },
  'kw-ai-card-assist': {
    name: 'AI Business Card Assist for Kintone',
    summary: 'Photograph a business card and your own generative AI (Gemini, OpenAI, Claude or Azure OpenAI) reads it. Check the result, then register it in a business card app. Works on smartphones, links cards to a company master (also after registration), fills in the missing furigana or English name, and warns about duplicates. Card images go only to the AI provider you choose, never to KIZUNA Works.',
  },
  'kw-ai-ocr-assist': {
    name: 'AI-OCR Assist for Kintone',
    summary: 'Assign the areas to read and the fields to fill on a sample document once, and your own generative AI (Gemini, OpenAI, Claude or Azure OpenAI) reads invoices, purchase orders and similar documents (images or PDFs). Check the result, then import it into kintone records. The assignment can be drafted by AI, line items go into subtable rows, and amounts are cross-checked. Documents go only to the AI provider you choose, never to KIZUNA Works.',
  },
  'kw-zoom-connect': {
    name: 'Zoom Connect for Kintone',
    summary: 'Press one button on a schedule record to create a Zoom meeting in your own Zoom account and write the join URL, meeting ID and passcode back to the record. Delete or recreate the meeting from the record, and see a notice when the record date and the Zoom meeting date no longer match. Premium imports upcoming meetings (including ones created directly in Zoom) into records from the list view, one record per occurrence for recurring meetings, marking deleted ones. The import can also run automatically when the list is opened (from every time to once a day), and can write whether each meeting is recurring to a field. It also picks a free Zoom user automatically, copies the invitation, applies default meeting settings, records the actual start, end and attendee count, and works with KIZUNA Bridge. Supports Japanese, English and Simplified Chinese.',
  },
  'kw-team-schedule': {
    name: 'Team Schedule for Kintone',
    summary: 'Share the schedules of people, departments and facilities on a single calendar in Kintone. Group week, group day and personal day, week and month views; click an empty slot to add an event and drag to change its time. It warns when the same person or facility is double-booked, supports private events whose title and memo are visible only to participants and the creator, repeating events, holidays, records such as daily reports created from an event, and smartphone screens. Premium shows 6 or more people, adds more facilities, can block double-booking, and adds tentative events, booking while viewing free time, unrecorded marks and more designs. With Portal Pro, the calendar can also be placed on the Kintone portal. Supports Japanese, English and Simplified Chinese.',
  },
  'kw-map-view': {
    name: 'Map View for Kintone',
    summary:
      'Show the addresses in your Kintone apps as pins on one map. Open records and routes from a pin, adjust positions, and show a map on record pages.',
    page: mapView,
  },
};
