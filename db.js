// SQLite database: schema + first-run seed data for KNR Travels and Cab Service, Srisailam Project.
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');

// Vercel's filesystem is read-only except /tmp (and /tmp is wiped between instances).
const DATA_DIR = process.env.DATA_DIR || (process.env.VERCEL ? '/tmp/knr-data' : path.join(__dirname, 'data'));
fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new Database(path.join(DATA_DIR, 'knr.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS vehicles (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, slug TEXT UNIQUE NOT NULL, type TEXT DEFAULT '',
  seats TEXT DEFAULT '', ac TEXT DEFAULT '', models TEXT DEFAULT '', ideal_for TEXT DEFAULT '',
  description TEXT DEFAULT '', features TEXT DEFAULT '', rate_km TEXT DEFAULT '', rate_day TEXT DEFAULT '',
  image TEXT DEFAULT '', images TEXT DEFAULT '[]',
  is_featured INTEGER DEFAULT 1, active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS services (
  id INTEGER PRIMARY KEY, title TEXT NOT NULL, slug TEXT UNIQUE NOT NULL, icon TEXT DEFAULT 'car', summary TEXT DEFAULT '',
  description TEXT DEFAULT '', points TEXT DEFAULT '', image TEXT DEFAULT '', starting_price TEXT DEFAULT '',
  sort INTEGER DEFAULT 0, active INTEGER DEFAULT 1
);
CREATE TABLE IF NOT EXISTS tours (
  id INTEGER PRIMARY KEY, title TEXT NOT NULL, slug TEXT UNIQUE NOT NULL, badge TEXT DEFAULT '',
  duration TEXT DEFAULT '', distance TEXT DEFAULT '', summary TEXT DEFAULT '', description TEXT DEFAULT '',
  places TEXT DEFAULT '', itinerary TEXT DEFAULT '', best_for TEXT DEFAULT '', price TEXT DEFAULT '',
  image TEXT DEFAULT '', is_featured INTEGER DEFAULT 1, active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS places (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, slug TEXT UNIQUE NOT NULL, category TEXT DEFAULT 'Temple',
  distance TEXT DEFAULT '', time_needed TEXT DEFAULT '', description TEXT DEFAULT '', tip TEXT DEFAULT '',
  image TEXT DEFAULT '', is_featured INTEGER DEFAULT 1, active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS gallery_categories (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, slug TEXT UNIQUE NOT NULL, active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS gallery (
  id INTEGER PRIMARY KEY, image TEXT NOT NULL DEFAULT '', category TEXT DEFAULT '', caption TEXT DEFAULT '',
  is_featured INTEGER DEFAULT 1, active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, rating INTEGER DEFAULT 5, text TEXT NOT NULL, active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY, kind TEXT DEFAULT 'booking', source TEXT DEFAULT 'website',
  name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT DEFAULT '',
  trip_type TEXT DEFAULT '', tour_pref TEXT DEFAULT '', pickup TEXT DEFAULT '', drop_loc TEXT DEFAULT '',
  travel_date TEXT DEFAULT '', travel_time TEXT DEFAULT '', return_date TEXT DEFAULT '', passengers TEXT DEFAULT '',
  vehicle_pref TEXT DEFAULT '', message TEXT DEFAULT '',
  status TEXT DEFAULT 'new', fare_quoted TEXT DEFAULT '',
  vehicle_id INTEGER REFERENCES vehicles(id) ON DELETE SET NULL, vehicle_number TEXT DEFAULT '',
  driver_name TEXT DEFAULT '', driver_phone TEXT DEFAULT '', notes TEXT DEFAULT '',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP, updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
`);

// Safe migration if an existing database lacked gallery.category
try {
  const cols = db.prepare('PRAGMA table_info(gallery)').all().map((c) => c.name);
  if (!cols.includes('category')) db.exec("ALTER TABLE gallery ADD COLUMN category TEXT DEFAULT ''");
} catch {}

const DEFAULT_SETTINGS = {
  business_name: 'KNR Travels and Cab Service',
  tagline: 'Srisailam Darshan, Local Sightseeing & Outstation Cabs',
  slogan: 'Your cab partner in Srisailam',
  hero_title: 'Srisailam darshan, sightseeing & outstation cabs. Travel in comfort.',
  hero_subtitle: 'Local sightseeing cabs, temple darshan trips, outstation rides, Hyderabad airport transfers and Markapur Road station pickups — starting from Srisailam Project.',
  hero_image: '/media/generated/hero.jpg',
  hero_image2: '',
  hero_image3: '',
  about_title: 'Local travel assistance from Near Bus Stand, Srisailam Project',
  about_text: 'KNR Travels and Cab Service operates from Near Bus Stand, Srisailam Project, Andhra Pradesh. We arrange local sightseeing cabs around Srisailam, temple darshan trips across Andhra Pradesh and Telangana, one-way and round-trip outstation cabs, and transfers to Hyderabad and Markapur Road.\n\nShare your travel dates, group size and pickup point — we will check cab availability, advise on Nallamala ghat road timings and give you a clear fare over call or WhatsApp.',
  phone: '+91 78932 27388',
  phone2: '',
  whatsapp: '917893227388',
  email: '',
  address: 'Near Bus Stand, Srisailam Project, Andhra Pradesh 518101',
  hours: '',
  map_link: 'https://www.google.com/maps/search/?api=1&query=16.0735158,78.8734198',
  map_embed: '16.0735158,78.8734198',
  ga_id: '',
  google_rating: '',
  google_reviews: '',
  instagram: '',
  facebook: '',
  youtube: '',
  announcement: 'Planning Srisailam darshan or a Hyderabad transfer? Call or WhatsApp +91 78932 27388 for cab availability.',
};

function seed() {
  const ins = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) ins.run(k, v);

  if (!db.prepare('SELECT 1 FROM users').get()) {
    db.prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)')
      .run(process.env.ADMIN_USER || 'admin', bcrypt.hashSync(process.env.ADMIN_PASSWORD || 'knr@12345', 10));
  }
  if (db.prepare('SELECT COUNT(*) c FROM vehicles').get().c) return;

  // Vehicles: real client photos first; generated representative image where no real photo fits.
  const vehicles = [
    ['Sedan', 'Sedan', '', '', '', 'Couples, small families, local darshan & station/airport transfers',
      'A comfortable sedan cab suited for small families and solo or couple travellers visiting Srisailam or heading to Hyderabad or Markapur Road.\n\nCall to check availability and confirm the cab for your dates.',
      '', '', 'Call to check availability', '/media/generated/sedan.jpg', []],
    ['SUV (Ertiga)', 'SUV', '', '', '', 'Families, elders, ghat road drives & outstation temple tours',
      'Spacious 7-seater MPV/SUV option for families and groups with luggage travelling through the Nallamala hills or on multi-day temple circuits.\n\nCall to check availability and confirm the cab for your dates.',
      '', '', 'Call to check availability', '/media/knr-images/image copy 6.png', []],
    ['Compact SUV (Brezza)', 'Compact SUV', '', '', '', 'Weddings, family functions, local sightseeing & outstation trips',
      'Compact SUV option available for family trips, local sightseeing and wedding or function travel.\n\nCall to check availability for your dates.',
      '', '', 'Call to check availability', '/media/knr-images/image copy 5.png', []],
    ['Force Trax / Cruiser', 'Cruiser / MUV', '', '', '', 'Group pilgrimages, hill ghat drives & family tours',
      'Sturdy multi-utility group vehicle suited for ghat roads, extended families and pilgrim batches travelling around Srisailam and nearby temples.\n\nCall to check availability and seating for your group.',
      '', '', 'Call to check availability', '/media/knr-images/image copy 4.png', []],
    ['Tempo Traveller', 'Tempo Traveller', '', '', '', 'Large pilgrim groups, extended families & group tours from Srisailam',
      'Group travel option so extended families and pilgrim batches can travel together from Srisailam to nearby shrines and outstation destinations.\n\nCall to check availability and confirm seating for your group.',
      '', '', 'Call to check availability', '/media/knr-images/image copy 2.png', []],
  ];
  const vIns = db.prepare(`INSERT INTO vehicles (name, slug, type, seats, ac, models, ideal_for, description, features, rate_km, rate_day, image, images, sort)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
  vehicles.forEach((v, i) => vIns.run(v[0], slugify(v[0]), v[1], v[2], v[3], v[4], v[5], v[6], v[7], v[8], v[9], v[10], JSON.stringify(v[11]), i));

  const services = [
    ['Srisailam Local Sightseeing Cab', 'compass', 'Comfortable cabs for Srisailam temple points, dam viewpoints and forest shrines.',
      'Explore all major spots around Srisailam at your own pace with a local cab pickup from your hotel, choultry or the Bus Stand. We cover Sakshi Ganapathi, Sikharam, Pathala Ganga, Phaladhara Panchadhara, Hatakeswaram, Chenchu Lakshmi Tribal Museum and the Srisailam Dam viewpoints.',
      'Pickup from hotels, lodges or Srisailam Bus Stand\nFlexible stops for darshan, meals and viewpoints\nLocal guidance on temple and viewpoint timings\nCall for fare before your trip'],
    ['Temple Darshan Trips', 'temple', 'Day and multi-day pilgrimage cabs to Mahanandi, Ahobilam, Yaganti, Mantralayam & Tirupati.',
      'Start your temple circuit directly from Srisailam. Whether you are visiting nearby Kurnool and Nandyal shrines or planning a longer pilgrimage to Mantralayam or Tirupati, we help arrange suitable transport and sensible departure timings.',
      'Srisailam, Mahanandi & Ahobilam circuits\nYaganti, Belum Caves & Mantralayam trips\nTirupati – Tirumala pilgrimage travel\nPlanned around darshan and ghat road timings'],
    ['Outstation Cabs (One Way & Round Trip)', 'car', 'One-way drops and round-trip cabs from Srisailam across Andhra Pradesh & Telangana.',
      'Need a cab from Srisailam to Hyderabad, Vijayawada, Kurnool, Nandyal or Tirupati? Book a one-way drop or a multi-day round trip with clear upfront communication on fare and route.',
      'One-way drops and round trips\nNallamala ghat road timing coordination\nDoorstep pickup in Srisailam Project\nCall or WhatsApp for fare quotes'],
    ['Hyderabad Airport & City Transfers', 'plane', 'Direct cab transfers between Srisailam and RGIA Shamshabad Airport or Hyderabad city.',
      'Travel directly between Srisailam Project and Rajiv Gandhi International Airport (Shamshabad) or any part of Hyderabad city via the Mannanur–Kalwakurthy highway. Share your flight or arrival schedule so we can plan around forest checkpost timings.',
      'RGIA Shamshabad Airport pickups & drops\nHyderabad city, railway station & bus point drops\nApprox. 5–6 hours drive via Nallamala ghat\nConfirm night travel restrictions before departure'],
    ['Markapur Road Railway Station Pickup & Drop', 'route', 'Timely station transfers between Srisailam Project and Markapur Road (MRK).',
      'Arriving by train at Markapur Road railway station or heading back to catch your train from Srisailam? We arrange station pickups and drops via Dornala and the Nallamala ghat road.',
      'Markapur Road (MRK) station pickups & drops\nCoordinated with train arrival/departure times\nApprox. 2.5–3 hours drive via Dornala\nAdvance confirmation recommended for night trains'],
    ['Group Travel', 'users', 'Cabs and tempo travellers for family groups, pilgrim batches and group tours.',
      'Travelling with a larger family or pilgrim group? Tell us your headcount and itinerary and we will arrange a suitable vehicle or multiple cabs so your whole group stays coordinated from Srisailam.',
      'Options for families and pilgrim groups\nCoordinated multi-stop local & outstation trips\nLuggage-friendly travel planning\nCall to check group vehicle availability'],
  ];
  const sIns = db.prepare('INSERT INTO services (title, slug, icon, summary, description, points, sort) VALUES (?,?,?,?,?,?,?)');
  services.forEach((sv, i) => sIns.run(sv[0], slugify(sv[0]), sv[1], sv[2], sv[3], sv[4], i));

  // Distances and durations are approximate road estimates starting from Srisailam Project (518101).
  const tours = [
    ['Srisailam Local Darshan & Sightseeing', 'Popular', 'Approx. half / full day', 'Approx. 35–50 km round trip',
      'Cover Srisailam’s main temples and scenic viewpoints in one relaxed local cab trip.',
      'Sri Bhramaramba Mallikarjuna Swamy Temple\nSakshi Ganapathi Temple\nHatakeswaram\nPhaladhara Panchadhara\nSikharam Viewpoint\nPathala Ganga\nChenchu Lakshmi Tribal Museum',
      'Morning: Start from your lodge or Bus Stand; visit Sakshi Ganapathi, Hatakeswaram and Phaladhara Panchadhara\nLate morning: Drive up to Sikharam (Sikhareswara Swamy) for panoramic views\nAfternoon: Chenchu Lakshmi Tribal Museum and rest / darshan break\nEvening: Pathala Ganga (ropeway or steps) and Mallikarjuna & Bhramaramba Temple darshan',
      'Families, pilgrims, first-time visitors',
      'Timings can be adjusted around your temple darshan ticket slot and ropeway queue.',
      '/media/places/srisailam-town-gopuram.jpg'],
    ['Srisailam Dam & Nallamala Day Trip', '', 'Approx. 5–7 hours', 'Approx. 45–65 km round trip',
      'Scenic Nallamala forest road drive with Srisailam Dam viewpoints, Sunnipenta side and local spots.',
      'Srisailam Dam & Viewpoint\nSunnipenta Bridge / Reservoir Views\nSikharam Viewpoint\nPhaladhara Panchadhara\nChenchu Lakshmi Tribal Museum',
      'Morning: Drive across the scenic ghat stretch toward Srisailam Dam viewpoints\nMidday: Stop at Sikharam and Phaladhara Panchadhara\nAfternoon: Visit Chenchu Lakshmi Tribal Museum and return to Srisailam Project',
      'Families, nature lovers, weekend visitors',
      'Dam crest road access and viewpoint timings may vary with dam operations and forest rules.',
      '/media/places/dam-nallamala-tour.jpg'],
    ['Mahanandi & Ahobilam', '', 'Approx. 2 days / 1 night', 'Approx. 160–210 km each way',
      'Visit the sacred Mahanandishwara shrine and the Nava Narasimha temples of Ahobilam.',
      'Mahanandi Temple (Mahanandishwara Swamy)\nAhobilam Lower & Upper Temples (Nava Narasimha Kshetram)\nNallamala forest drive via Atmakur & Nandyal',
      'Day 1: Start early from Srisailam via Dornala / Atmakur to Mahanandi; temple darshan and proceed toward Ahobilam\nDay 2: Ahobilam temple visits; afternoon return drive toward Srisailam (confirm ghat road closing time)',
      'Pilgrims, families',
      'Travel on the Nallamala forest ghat road can be restricted at night — plan your return before checkpost closing hours.',
      '/media/places/ahobilam-tour.jpg'],
    ['Yaganti & Belum Caves', '', 'Approx. 2 days / 1 night', 'Approx. 190–235 km each way',
      'Combine the Uma Maheswara shrine at Yaganti with India’s second-largest natural cave system at Belum.',
      'Yaganti Uma Maheswara Temple\nBelum Caves\nBanaganapalle / Nandyal route',
      'Day 1: Morning departure from Srisailam via Atmakur and Nandyal to Yaganti Temple; afternoon drive to Belum Caves\nDay 2: Explore Belum Caves (or cover on Day 1 with an overnight halt nearby) and drive back to Srisailam',
      'Families, heritage travellers, groups',
      'Belum Caves typically open during daytime hours; confirm ghat road timings for the return leg.',
      '/media/places/yaganti-tour.jpg'],
    ['Mantralayam', '', 'Approx. 2 days / 1 night', 'Approx. 260 km each way',
      'Pilgrimage cab trip from Srisailam to Sri Raghavendra Swamy Mutt on the Tungabhadra river.',
      'Sri Raghavendra Swamy Mutt, Mantralayam\nTungabhadra Riverbank\nKurnool en-route stop (optional)',
      'Day 1: Start from Srisailam via Dornala / Kurnool toward Mantralayam; evening darshan at the Mutt\nDay 2: Morning darshan and Tungabhadra visit; return drive to Srisailam before night ghat restrictions',
      'Pilgrims, families, elders',
      'Confirm departure time in advance to match Nallamala forest checkpost hours.',
      '/media/places/mantralayam-tour.jpg'],
    ['Tirupati Darshan', '', 'Approx. 2–3 days', 'Approx. 385 km each way',
      'Outstation pilgrimage trip from Srisailam to Tirupati, Tirumala and Tiruchanur.',
      'Sri Venkateswara Temple, Tirumala\nSri Padmavathi Ammavari Temple, Tiruchanur\nKapila Theertham / Sri Govindaraja Swamy Temple',
      'Day 1: Start from Srisailam via Dornala–Markapur–Kadapa route; arrive in Tirupati by evening\nDay 2: Tirumala darshan as per your ticket slot, followed by Tiruchanur temple\nDay 3 (or late Day 2): Return journey to Srisailam (timed for ghat road entry)',
      'Pilgrims, families',
      'Route and travel duration depend on traffic and darshan slot timings.',
      '/media/places/tirupati-tour.jpg'],
    ['Srisailam to Hyderabad Drop', 'One-way', 'Approx. 5–6 hours', 'Approx. 200–225 km one way',
      'Direct one-way cab from Srisailam Project to Shamshabad Airport (RGIA) or Hyderabad city.',
      'Srisailam Project pickup\nNallamala Forest Ghat Road\nMannanur & Kalwakurthy Highway\nRGIA Shamshabad Airport / Hyderabad City',
      'Pickup: Doorstep pickup from your hotel, choultry or Srisailam Bus Stand\nRoute: Drive via Mannanur, Dindi / Kalwakurthy highway\nDrop: Shamshabad Airport (approx. 200 km) or Hyderabad city / railway station (approx. 215–225 km)',
      'Airport flyers, families, outstation drops',
      'Important: The Srisailam–Hyderabad forest road passes through Amrabad Tiger Reserve and is subject to night traffic restrictions. Confirm your pickup timing when booking.',
      '/media/places/hyderabad-airport-tour.jpg'],
  ];
  const tIns = db.prepare(`INSERT INTO tours (title, slug, badge, duration, distance, summary, places, itinerary, best_for, description, image, sort) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`);
  tours.forEach((t, i) => tIns.run(t[0], slugify(t[0]), t[1], t[2], t[3], t[4], t[5], t[6], t[7], t[8], t[9], i));

  // Explore Srisailam — 9 places requested, all distances and durations marked approximate.
  const places = [
    ['Mallikarjuna & Bhramaramba Temple', 'Temple', 'Approx. 1 km from Bus Stand', 'Approx. 2–3 hours',
      'One of the twelve sacred Jyotirlingas and eighteen Shakti Peethas, located at the heart of Srisailam town. Pilgrims visit both Sri Mallikarjuna Swamy and Goddess Bhramaramba Devi.',
      'Early mornings and weekday slots are generally less crowded; carry traditional attire if opting for special sevas.',
      '/media/places/srisailam-darshan-tour.jpg'],
    ['Sakshi Ganapathi', 'Temple', 'Approx. 3 km from Srisailam', 'Approx. 30–45 mins',
      'A revered Ganesha shrine along the main approach road where devotees traditionally pray so Lord Ganesha bears witness to their Srisailam pilgrimage.',
      'Often visited first on arrival or on a morning local sightseeing loop.',
      '/media/places/sakshi-ganapathi.jpg'],
    ['Sikharam', 'Temple', 'Approx. 8 km from Srisailam', 'Approx. 1 hour',
      'The highest peak in the Srisailam hills (Sikhareswara Swamy Temple), offering wide views of the Nallamala forest and the Krishna river valley below.',
      'Clear morning light gives the best views across the hills.',
      '/media/generated/sikharam.jpg'],
    ['Pathala Ganga', 'Nature', 'Approx. 2 km + steps / ropeway', 'Approx. 1–2 hours',
      'The sacred Krishna river stretch deep in the valley below the temple, reached via stone steps or the hillside ropeway.',
      'Check ropeway operating hours locally; carry footwear suitable for steps if walking.',
      '/media/generated/pathala-ganga.jpg'],
    ['Srisailam Dam', 'Nature', 'Approx. 14 km via Sunnipenta road', 'Approx. 1–2 hours',
      'One of India’s major hydroelectric dams built across a deep gorge of the Krishna river, surrounded by the forested Nallamala hills.',
      'Gate openings happen mainly during monsoon inflows; viewpoint access follows local security rules.',
      '/media/places/srisailam-dam.jpg'],
    ['Phaladhara Panchadhara', 'Nature', 'Approx. 4 km from Srisailam', 'Approx. 45 mins – 1 hour',
      'A peaceful, shaded stream in the forest valley tucked off the main road, with stone steps leading down to perennial spring-fed water.',
      'Expect a short climb down and back up on stone steps.',
      '/media/places/phaladhara-forest.jpg'],
    ['Hatakeswaram', 'Temple', 'Approx. 4 km from Srisailam', 'Approx. 30–45 mins',
      'An ancient Shiva shrine situated close to Phaladhara Panchadhara in a calm hillside setting surrounded by greenery.',
      'Easy to combine with Phaladhara Panchadhara and Sikharam in one cab loop.',
      '/media/generated/hatakeswaram.jpg'],
    ['Chenchu Lakshmi Tribal Museum', 'Heritage', 'Approx. 1 km from Bus Stand', 'Approx. 45 mins – 1 hour',
      'A well-curated museum showcasing the history, forest crafts, tools and daily life of the indigenous Chenchu community of the Nallamala hills.',
      'Check local museum opening hours and weekly closing day before visiting.',
      '/media/places/chenchu-museum.jpg'],
    ['Akkamahadevi Caves', 'Heritage', 'Approx. 10 km + boat ride', 'Approx. 3–4 hours',
      'Natural caves along the Krishna river gorge named after the 12th-century saint Akkamahadevi, reached by an organised boat trip from the Pathala Ganga jetty.',
      'Boat trips depend on river levels and minimum passenger/group schedules — check morning availability locally.',
      '/media/places/akkamahadevi-caves.jpg'],
  ];
  const plIns = db.prepare('INSERT INTO places (name, slug, category, distance, time_needed, description, tip, image, sort) VALUES (?,?,?,?,?,?,?,?,?)');
  places.forEach((p, i) => plIns.run(p[0], slugify(p[0]), p[1], p[2], p[3], p[4], p[5], p[6], i));

  // Default gallery categories (managed in admin).
  const gcIns = db.prepare('INSERT INTO gallery_categories (name, slug, sort) VALUES (?,?,?)');
  ['Vehicles', 'Temple & Darshan', 'Sightseeing', 'Outstation Trips'].forEach((c, i) => gcIns.run(c, slugify(c), i));

  // Real client photos only in the gallery (never generated representative images or third-party branded photos).
  const gIns = db.prepare('INSERT INTO gallery (image, category, caption, is_featured, active, sort) VALUES (?,?,?,?,?,?)');
  [
    ['/media/knr-images/image copy 6.png', 'Vehicles', 'KNR Travels Ertiga in service', 1, 1],
    ['/media/knr-images/image copy 2.png', 'Vehicles', 'KNR Travels Tempo Traveller', 1, 1],
    ['/media/knr-images/image copy 4.png', 'Vehicles', 'Force Trax Cruiser for group travel', 1, 1],
    ['/media/knr-images/image copy 5.png', 'Vehicles', 'Decorated Brezza SUV for weddings and family functions', 1, 1],
    ['/media/knr-images/image.png', 'Vehicles', 'KNR Travels vehicle branding', 1, 1],
  ].forEach((g, i) => gIns.run(g[0], g[1], g[2], g[3], g[4], i));
}

function slugify(s) {
  return String(s).toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim()
    .replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '') || 'item';
}
function uniqueSlug(table, base, excludeId) {
  let slug = slugify(base), n = 1;
  const q = db.prepare(`SELECT id FROM ${table} WHERE slug = ? AND id != ?`);
  while (q.get(slug, excludeId || 0)) slug = `${slugify(base)}-${++n}`;
  return slug;
}
function getSettings() {
  const out = {};
  for (const r of db.prepare('SELECT key, value FROM settings').all()) out[r.key] = r.value;
  return out;
}

seed();
module.exports = { db, getSettings, slugify, uniqueSlug, DEFAULT_SETTINGS };
