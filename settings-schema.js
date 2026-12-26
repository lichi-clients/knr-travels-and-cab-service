// Editable website content, grouped for the admin "Website Content" screen.
module.exports = [
  { title: 'Business details', fields: [
    { key: 'business_name', label: 'Business name' },
    { key: 'tagline', label: 'Tagline', help: 'Shown in the browser tab and search results.' },
    { key: 'slogan', label: 'Slogan', help: 'Short tagline shown in the footer and page headers.' },
    { key: 'phone', label: 'Phone number (display)' },
    { key: 'phone2', label: 'Second phone number (optional)' },
    { key: 'whatsapp', label: 'WhatsApp number', help: 'Country code + number, digits only. e.g. 917893227388' },
    { key: 'email', label: 'Email (optional)' },
    { key: 'address', label: 'Address', type: 'textarea' },
    { key: 'hours', label: 'Office / booking hours (optional)', type: 'textarea', help: 'One line per row. Leave empty to hide.' },
    { key: 'map_link', label: 'Google Maps link', help: 'Used for the "Get directions" buttons.' },
    { key: 'map_embed', label: 'Map coordinates or query', help: 'Latitude,longitude (e.g. 16.0735158,78.8734198) or search query.' },
  ] },
  { title: 'Home page', fields: [
    { key: 'announcement', label: 'Top announcement bar', help: 'Leave empty to hide.' },
    { key: 'hero_title', label: 'Headline', help: 'Text after the first full stop is shown in accent script style.' },
    { key: 'hero_subtitle', label: 'Text under the headline', type: 'textarea' },
    { key: 'hero_image', label: 'Hero image', type: 'image', help: 'Shown in the home page hero.' },
    { key: 'hero_image2', label: 'Second photo (optional)', type: 'image' },
    { key: 'hero_image3', label: 'Third photo (optional)', type: 'image' },
  ] },
  { title: 'About section', fields: [
    { key: 'about_title', label: 'About headline' },
    { key: 'about_text', label: 'About text', type: 'textarea', help: 'Blank line = new paragraph.' },
  ] },
  { title: 'Analytics, ratings & social links', fields: [
    { key: 'ga_id', label: 'Google Analytics ID (optional)', help: 'e.g. G-XXXXXXXXXX — leave empty to load nothing.' },
    { key: 'google_rating', label: 'Google rating (optional)', help: 'Leave empty to hide the rating badge.' },
    { key: 'google_reviews', label: 'Number of Google reviews (optional)' },
    { key: 'instagram', label: 'Instagram URL (optional)' },
    { key: 'facebook', label: 'Facebook URL (optional)' },
    { key: 'youtube', label: 'YouTube URL (optional)' },
  ] },
];
