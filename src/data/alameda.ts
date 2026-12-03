export const WA_NUMBER = '919873644525';
export const CALL_TEL = '+919873644525';
export const WA_DEFAULT_TEXT =
  'Hi, I am interested in 150 sq. yd. plots in DLF Alameda, Sector 73.';

export interface TownshipStat {
  value: string;
  label: string;
}

export interface TownshipHighlight {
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

export type VsKey = 'price' | 'freedom' | 'time';

export interface VsContent {
  winTag: string;
  winBig: string;
  winSub: string;
  winBar: string;
  winList: string[];
  loseTag: string;
  loseBig: string;
  loseSub: string;
  loseBar: string;
  loseList: string[];
}

export const TOWNSHIP_STATS: TownshipStat[] = [
  { value: '114 Acres', label: 'Gated plotted township' },
  { value: 'Sector 73', label: '400m off SPR Road' },
  { value: 'Low-Rise', label: 'Stilt + 4 family homes' },
  { value: '24x7', label: 'Gated security & power' },
];

export const TOWNSHIP_HIGHLIGHTS: TownshipHighlight[] = [
  {
    title: '114-Acre Settled Township',
    desc: 'Wide tree-lined internal avenues, landscaped central parks, and quiet low-density blocks already lived in by families.',
    tag: 'Established',
  },
  {
    title: 'Clear Freehold Title',
    desc: 'HRERA-registered township with direct registry, verified conveyance deeds, and clear DLF no-dues records.',
    tag: 'Verified',
  },
  {
    title: 'Stilt + 4 Independent Living',
    desc: 'Design a multi-floor family residence with private stilt parking, sunlit balconies, and full ownership of your land.',
    tag: 'Your Way',
  },
  {
    title: 'Ready Infrastructure & Security',
    desc: 'Underground utilities, 24x7 power backup, stormwater drainage, CCTV-monitored gated entry, and dedicated maintenance.',
    tag: 'Active Now',
  },
  {
    title: 'Prime SPR Road Growth Belt',
    desc: '6-minute access to NH-48, DLF Corporate Greens next door, and proven long-term resale liquidity.',
    tag: 'High Demand',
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

export const VS_DATA: Record<VsKey, VsContent> = {
  price: {
    winTag: 'Save ₹60L to ₹1.9 Cr',
    winBig: '₹ 3.90 Cr*',
    winSub: 'Direct freehold land ownership inside a settled 114-acre DLF township.',
    winBar: '68%',
    winList: [
      '100% own land plus full independent home rights',
      'Ready for immediate registry today',
      'Build a family villa or independent floors at your pace',
    ],
    loseTag: 'Higher Ticket',
    loseBig: '₹ 4.50 to 5.80 Cr',
    loseSub: 'High-density tower living with multi-year handover timelines.',
    loseBar: '96%',
    loseList: [
      'Shared walls, crowded lifts, no actual land title',
      '3 to 5 years of under-construction waiting',
      'Fixed builder layout you cannot expand or customize',
    ],
  },
  freedom: {
    winTag: 'Complete Privacy',
    winBig: 'Your Own Address',
    winSub: 'Design every room, balcony, sunlight angle, and private stilt parking bay.',
    winBar: '94%',
    winList: [
      'Independent multi-floor home with zero upstairs neighbors',
      'Private stilt parking for your family and guests',
      'Option to keep floors for family or earn rental income',
    ],
    loseTag: 'Fixed Plan',
    loseBig: 'One Shared Floorplate',
    loseSub: 'Standardized tower apartment sharing walls, corridors, and elevators.',
    loseBar: '42%',
    loseList: [
      'Cannot change structural layout or expand later',
      'Shared basement parking and crowded peak-hour lifts',
      'High monthly tower maintenance charges forever',
    ],
  },
  time: {
    winTag: 'Zero Delivery Risk',
    winBig: 'Ready Today',
    winSub: 'Walk the actual road, inspect the plot, and complete registry right away.',
    winBar: '100%',
    winList: [
      'Completed internal roads, power, parks, and security',
      'Immediate registered sale deed with clear title',
      'Start building whenever your family is ready',
    ],
    loseTag: 'Long Wait',
    loseBig: '3 to 5 Years',
    loseSub: 'Pay installments today while waiting years for tower handover.',
    loseBar: '28%',
    loseList: [
      'Construction delays push possession dates out',
      'Cannot walk your actual flat before buying',
      'Money stays locked during multi-year build cycles',
    ],
  },
};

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
    q: 'What is included in ₹3.90 Cr*, and what extra charges apply?',
    a: 'The ₹3.90 Cr* price reflects the indicative base plot consideration for select 150 sq. yd. freehold parcels. Stamp duty, registration fees, any corner or park-facing premium, and standard society dues are listed clearly in the cost sheet shared before you decide.',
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
    q: 'Can I build Stilt + 4 independent floors on a 150 sq. yd. plot?',
    a: 'DLF Alameda is a low-rise plotted township where families build multi-floor independent homes with private stilt parking, subject to prevailing Haryana building bylaws and DTCP approvals. Many buyers live on one or two floors and hold or rent the remaining floors.',
  },
  {
    q: 'Do plot owners get access to the clubhouse and township amenities?',
    a: "Yes. Residents inside the 114-acre DLF Alameda township enjoy access to the landscaped parks, walking trails, kids' play areas, daily community shopping, and the township clubhouse with gym and swimming pool, subject to standard society membership norms.",
  },
];

export const BUDGET_OPTIONS = [
  { label: '₹3.90 – 4.50 Cr', value: '₹3.90 to 4.50 Cr' },
  { label: '₹4.50 – 6.00 Cr', value: '₹4.50 to 6.00 Cr' },
  { label: '₹6.00 Cr+', value: '₹6.00 Cr+' },
];

export const DOWN_PAYMENT_OPTIONS = [
  { label: '₹1.50 Cr', value: 15000000 },
  { label: '₹1.75 Cr', value: 17500000 },
  { label: '₹2.00 Cr', value: 20000000 },
  { label: '₹2.50 Cr', value: 25000000 },
];

export const TENURE_OPTIONS = [15, 20, 25];
