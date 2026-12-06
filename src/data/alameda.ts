export const WA_NUMBER = '919873644525';
export const CALL_TEL = '+919873644525';
export const WA_DEFAULT_TEXT =
  'Hi, I am interested in 150 sq. yd. plots in DLF Alameda, Sector 73.';

export interface TownshipHighlight {
  metric: string;
  title: string;
  desc: string;
  tag: string;
}

export interface AmenityItem {
  title: string;
  sub: string;
  img: string;
  alt: string;
}

export interface GalleryItem {
  src: string;
  title: string;
  sub: string;
  desc: string;
  alt: string;
}

export interface LandmarkItem {
  name: string;
  km: string;
  time: string;
  note: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export const TOWNSHIP_HIGHLIGHTS: TownshipHighlight[] = [
  {
    metric: '150 Sq. Yd.',
    title: 'Ready-to-Build Plots',
    desc: 'Demarcated freehold parcels in settled Sector 73 residential blocks.',
    tag: 'Last 7 Plots',
  },
  {
    metric: 'Freehold',
    title: 'Clear HRERA Plot Title',
    desc: 'Direct sale-deed registry, verified conveyance & bank plot loans.',
    tag: 'Verified',
  },
  {
    metric: '114 Acres',
    title: 'Settled DLF Township',
    desc: 'Tree-lined avenues, central parks & lived-in neighborhoods.',
    tag: 'Established',
  },
  {
    metric: '24x7',
    title: 'Infrastructure & Security',
    desc: 'Underground utilities, power backup, CCTV entry & maintenance.',
    tag: 'Active Now',
  },
  {
    metric: 'Sector 73',
    title: 'Prime SPR Road Access',
    desc: '400m off SPR, 6 mins to NH-48, next to DLF Corporate Greens.',
    tag: 'Connected',
  },
];

export const AMENITIES: AmenityItem[] = [
  {
    title: 'Community Clubhouse',
    sub: "Residents' lounge and family gathering spaces",
    img: '/assets/amenity-clubhouse.jpg',
    alt: 'Community clubhouse lounge',
  },
  {
    title: 'Equipped Gym',
    sub: 'Sunlit fitness center inside the township',
    img: '/assets/amenity-gym.jpg',
    alt: 'Equipped fitness gym',
  },
  {
    title: 'Swimming Pool',
    sub: 'Outdoor leisure pool framed by palms',
    img: '/assets/amenity-pool.jpg',
    alt: 'Outdoor swimming pool',
  },
  {
    title: 'Jogging & Yoga Parks',
    sub: 'Morning walking trails and open green lawns',
    img: '/assets/gallery-06.jpg',
    alt: 'Jogging and yoga parks',
  },
  {
    title: "Kids' Play Zones",
    sub: 'Safe gated play areas surrounded by trees',
    img: '/assets/amenity-kids.jpg',
    alt: "Children's play zones",
  },
  {
    title: 'Daily Shopping',
    sub: 'In-township convenience stores and cafes',
    img: '/assets/amenity-shopping.jpg',
    alt: 'Daily community shopping and cafes',
  },
];

export const ACTUAL_PLOT_PHOTOS: (GalleryItem & { plotNo: number })[] = [
  {
    plotNo: 1,
    src: '/assets/plot-actual-01.jpg',
    title: 'Plot 1 · 150 Sq. Yd. Frontage',
    sub: 'Demarcated Plot 1 facing wide internal road and footpath',
    desc: 'Cleaned on-site view of Plot 1 (150 sq. yd.) showing the paved road, grey interlock footpath, boundary wall, and lush green canopy backdrop.',
    alt: 'Plot 1 actual cleaned view of 150 sq. yd. plot in Sector 73',
  },
  {
    plotNo: 2,
    src: '/assets/plot-actual-02.jpg',
    title: 'Plot 2 · 150 Sq. Yd. Street Span',
    sub: 'Plot 2 along wide asphalt avenue with streetlights and curbs',
    desc: 'Cleaned diagonal view highlighting Plot 2 (150 sq. yd.), the paved internal road, yellow-and-black curb, street lighting, and green tree canopy.',
    alt: 'Plot 2 actual cleaned street view of 150 sq. yd. plot',
  },
  {
    plotNo: 3,
    src: '/assets/plot-actual-03.jpg',
    title: 'Plot 3 · 150 Sq. Yd. Center Lot',
    sub: 'Level ready-to-build ground of Plot 3 with boundary wall',
    desc: 'Actual cleaned straight-on view of Plot 3 (150 sq. yd.) showing the leveled plot ground, finished boundary wall, and paved footpath frontage.',
    alt: 'Plot 3 actual cleaned frontage view of 150 sq. yd. plot',
  },
  {
    plotNo: 4,
    src: '/assets/plot-actual-04.jpg',
    title: 'Plot 4 · 150 Sq. Yd. End Parcel',
    sub: 'Plot 4 frontage with clear boundary and paved avenue access',
    desc: 'Cleaned wide view covering Plot 4 (150 sq. yd.), seamless paved interlock footpath, boundary wall, and mature green township greenery.',
    alt: 'Plot 4 actual cleaned wide view of 150 sq. yd. plot',
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    src: '/assets/gallery-01.jpg',
    title: 'Main Entrance Boulevard',
    sub: 'Fluted limestone colonnade and monument sign',
    desc: 'Symmetrical stone-paved entry lined with fluted cream pillars, palms, and the alameda monument wall.',
    alt: 'Main entrance avenue at DLF Alameda',
  },
  {
    src: '/assets/gallery-02.jpg',
    title: 'Corner Pillar Colonnade',
    sub: 'Wide corner avenues and manicured hedges',
    desc: 'Fluted cream limestone columns framing wide corner roads, perimeter hedges, and the corner alameda sign.',
    alt: 'Corner intersection framed by cream columns at DLF Alameda',
  },
  {
    src: '/assets/gallery-03.jpg',
    title: 'Canopy Arrival & Gatehouse',
    sub: 'Shaded arrival court with gated security',
    desc: 'Mature rain-tree canopy overhanging the stone arrival plaza, alameda monument wall, and security gatehouse.',
    alt: 'Rain-tree canopy and limestone security gatehouse at DLF Alameda',
  },
  {
    src: '/assets/gallery-08.jpg',
    title: 'Morning Fountain Plaza',
    sub: 'Paired monument walls and central fountain jets',
    desc: 'Grand arrival plaza with central fountain jets framed by fluted pillars and paired alameda limestone walls.',
    alt: 'Entrance fountain plaza framed by fluted cream pillars',
  },
  {
    src: '/assets/gallery-04.jpg',
    title: 'Curved Residential Lane',
    sub: 'Low-density residential streets with finished homes',
    desc: 'Sunlit stone-paved residential curve with sculpted hedges and finished residences.',
    alt: 'Curved internal street with hedges and limestone home',
  },
  {
    src: '/assets/gallery-05.jpg',
    title: 'Tree-Lined Internal Avenue',
    sub: 'Wide shaded footpaths and classic street lighting',
    desc: 'Wide shaded internal avenue bordered by pedestrian footpaths and classic street lamps.',
    alt: 'Tree-lined internal avenue in morning sunlight',
  },
  {
    src: '/assets/gallery-06.jpg',
    title: 'Central Park Greens',
    sub: 'Open morning lawns and stone walking trails',
    desc: 'Manicured park lawns with winding stone walking paths and palms.',
    alt: 'Manicured central park lawns and winding stone path',
  },
  {
    src: '/assets/gallery-07.jpg',
    title: 'Mature Shade Frontage',
    sub: 'Established greenery along the estate perimeter',
    desc: 'Sunlit shade trees arching over wrought-iron boundary fencing and hedges.',
    alt: 'Sunlit shade tree over wrought-iron estate fence',
  },
];

export const LANDMARKS: LandmarkItem[] = [
  { name: 'Southern Peripheral Road (SPR)', km: '0.4 km', time: '2 min', note: 'Direct Sector 73 frontage link' },
  { name: 'NH-48 (Delhi-Jaipur Expressway)', km: '3.2 km', time: '6 min', note: 'Via Kherki Daula & SPR interchange' },
  { name: 'Golf Course Extension Road', km: '4.8 km', time: '9 min', note: 'Direct SPR eastward corridor' },
  { name: 'Vega Schools (Sector 48)', km: '2.7 km', time: '6 min', note: 'Sohna Road & SPR educational belt' },
  { name: "St. Xavier's High School (Sector 49)", km: '4.1 km', time: '10 min', note: 'Golf Course Ext. & Sohna Road' },
  { name: 'Medanta The Medicity', km: '9.2 km', time: '16 min', note: 'Sector 38 tertiary hospital' },
  { name: 'Artemis Hospital (Sector 51)', km: '8.6 km', time: '15 min', note: 'Via Golf Course Extension link' },
  { name: 'DLF Corporate Greens & SPR Offices', km: '2.4 km', time: '5 min', note: 'Sector 74A immediate commercial hub' },
  { name: 'DLF Cyber City & Udyog Vihar', km: '22.4 km', time: '28 min', note: 'Direct via NH-48 expressway' },
  { name: 'Indira Gandhi International Airport (T3)', km: '28.9 km', time: '35 min', note: 'NH-48 / Dwarka Expressway route' },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    q: 'What is included in ₹3.90 Cr*, and what is the per sq. yd. rate?',
    a: 'The ₹3.90 Cr* price reflects the indicative base plot consideration for 150 sq. yd. ready-to-build freehold parcels at ₹2.60 Lakh / Sq. Yd. Statutory stamp duty, registration fees, and standard society dues are detailed transparently in the cost sheet before you decide.',
  },
  {
    q: 'Is the neighborhood settled, or is construction still active?',
    a: 'All main township infrastructure is active today: paved internal roads, underground power, water supply, green parks, and gated security. Because families build homes on their own schedule, some streets have active home construction. Walking the street during your visit lets you pick the quietest block.',
  },
  {
    q: 'What title documents can I verify before registry?',
    a: "DLF Alameda is an HRERA-registered freehold colony. Buyers verify the seller's conveyance deed, DLF no-dues certificate, and exact plot demarcation before proceeding directly to registered sale deed execution.",
  },
  {
    q: 'Do leading banks approve plot loans in DLF Alameda?',
    a: 'Yes. Major Indian private and public sector banks offer both plot-purchase and plot-plus-construction loans here, typically up to 75% to 80% of registered agreement value based on eligibility.',
  },
  {
    q: 'Are 150 sq. yd. plots ready for immediate registry?',
    a: 'Yes. Only the last 7 ready-to-build 150 sq. yd. freehold plots are available at this exclusive ₹2.60 Lakh / Sq. Yd. (₹3.90 Cr*) pricing, ready for direct sale-deed execution.',
  },
  {
    q: 'How is the ₹3.90 Cr* price below market fair value?',
    a: 'Prevailing market fair value for comparable ready-to-build freehold plots in Sector 73 stands around ₹3.50 Lakh / Sq. Yd. (₹5.25 Cr). At today’s exclusive offer of ₹2.60 Lakh / Sq. Yd. (₹3.90 Cr*), buyers save ₹90,000 per sq. yd., or ₹1.35 Cr across 150 sq. yd.',
  },
];

export const BUDGET_OPTIONS = [
  { label: '₹3.90 – 4.25 Cr', value: '₹3.90 to 4.25 Cr' },
  { label: '₹4.25 – 4.75 Cr', value: '₹4.25 to 4.75 Cr' },
  { label: '₹4.75 Cr+', value: '₹4.75 Cr+' },
];

export const DOWN_PAYMENT_OPTIONS = [
  { label: '₹1.50 Cr', value: 15000000 },
  { label: '₹1.75 Cr', value: 17500000 },
  { label: '₹2.00 Cr', value: 20000000 },
  { label: '₹2.50 Cr', value: 25000000 },
];

export const TENURE_OPTIONS = [15, 20, 25];
