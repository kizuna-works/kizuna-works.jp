import type { PluginEnPage } from '../../plugins-en';

const page: PluginEnPage = {
  metaTitle: 'Map View for Kintone: record addresses on a map | KIZUNA Works',
  metaDescription:
    'Show Kintone record addresses as pins on one map. No API key is needed for the standard map. Adjust positions and get routes.',
  definition:
    'Map View for Kintone is a premium plugin with a free plan that shows the addresses in your Kintone apps as pins on one map, so you can open records and routes from each pin.',
  highlights: [
    'The standard map works without an API key',
    'Drag a pin to correct its position',
    'Overlay other apps with the premium plan',
  ],
  problems: [
    'A list of addresses does not show where your customers or sites are.',
    'Looking up each address in a map service one by one takes time.',
    'Records from separate apps cannot be seen on the same map.',
  ],
  features: [
    'Pins for all records in the current list view, with clustering',
    'Pin cards with record fields, record link and route button',
    'Position correction by dragging, double-click (desktop) or long press (smartphone), with latitude and longitude fields',
    'Confirmation of the pin position when you change an address and save',
    'Turn pin clustering on or off, and filter by empty or not empty values',
    'Other ways to correct a position: find by street and house number (standard map, addresses outside Japan), search the address in Google Maps, or paste coordinates',
    'Create the latitude, longitude and position log fields from the settings screen (not columns inside a table)',
    'Map above a standard table list view, showing the records on the current page (desktop)',
    'Several addresses per record and one pin per table row (premium)',
    'Pin colors by drop-down or radio button value (premium)',
    'Map on the record details page, in a space or in a sidebar tab (desktop)',
    'Open the map with a chosen record by URL (kwmv_record)',
    'Works with Sidebar Enhancer, Layout Pro, KIZUNA Bridge, Portal Pro and AI Business Card Assist (each has its own plan)',
    'Coarse display by prefecture or city, and hiding of Google buttons',
    'Overlay of other apps and nearby pins (premium)',
    'Choice of starting point and in-page routes on desktop (premium)',
    'Scale bar, zoom slider, zooming around the open pin and a button to zoom in on a pin',
    'Straight-line distance between two pins; route distance and travel time by car or on foot on Google Maps (premium, optional)',
    'Optional Google Maps display with your own API key (premium)',
    'Optional address lookup with Google to place pins on Google Maps (premium, off by default)',
  ],
  screenshots: [
    { src: '/images/map-view-shot-01.png', alt: 'Pins on a map with a pin card open (Japanese UI)', width: 1366, height: 850 },
    { src: '/images/map-view-shot-03.png', alt: 'Map on a record details page (Japanese UI)', width: 1366, height: 900 },
    { src: '/images/map-view-shot-04.png', alt: 'Straight-line distance between two pins (Japanese UI)', width: 1366, height: 850 },
    { src: '/images/map-view-shot-05.png', alt: 'Plugin settings screen (Japanese UI)', width: 1366, height: 900 },
  ],
  notes: [
    'Positions are approximate: town level in Japan, postal code or city level elsewhere. Approximate positions are drawn as blurred circles; the size does not indicate an error range.',
    'For an address without a country name, the default country and Japan are searched first, then the country is estimated from large city names. No pin is placed when it cannot be decided. Japanese addresses in Latin letters are placed down to the chome level.',
    'Find by house number matches only numbers that exist in the map data; otherwise it stops at the street. It reads nearby map tiles (about 2 to 8 MB) and does not send the address. Data: OpenStreetMap (ODbL).',
    'The free plan shows one address setting of the app (the first one that is not a table).',
    'Addresses written in Thai, Arabic or Cyrillic scripts are not supported.',
    'Route distance and travel time are off by default, need the Routes API, and send the two positions or addresses to Google for each pair you pick. Public transport is not supported. Charges are counted per lookup; check the Google pricing page.',
    'By default, addresses are not sent to a geocoding service. They are sent to Google when you open a route or Google Maps, or use a route inside the page.',
    'If you turn on address lookup with Google, addresses (including postal codes) are sent to Google from the browser of each viewer. Records with latitude and longitude, coarse layers, layers with Google buttons hidden and hidden layers are not sent. The pin is placed where Google returns it; an address that cannot be resolved to the house number stays approximate. Results stay in the browser for up to 30 days and are not saved to records. The Geocoding API must be enabled.',
    'Google Maps usage, including address lookups, is billed by Google to your own account. Charges apply beyond the free usage. Check the official pricing page (as of December 2026): https://mapsplatform.google.com/pricing/',
  ],
  dateModified: '2027-01-01',
};

export default page;
