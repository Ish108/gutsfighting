export interface InstagramMediaItem {
  id: string;
  title: string;
  year: string;
  tag: string;
  type: 'image' | 'video';
  src: string;
  poster?: string;
  alt: string;
  caption: string;
  instagramUrl: string;
}

/**
 * @gutsfightclub Saket Floor Archive.
 * Supports both 'image' (.webp/.jpg) and 'video' (.mp4 Instagram Reels).
 * Drop downloaded @gutsfightclub reels/photos into `public/media/instagram/`
 * and point `src` (and `type: 'video'`) here to swap in live clips instantly.
 */
export const GUTS_INSTAGRAM_FEED: InstagramMediaItem[] = [
  {
    id: 'ig-01',
    title: 'RING DAWN',
    year: '2026',
    tag: '06:30 · SAKET',
    type: 'image',
    src: '/images/asset-10.webp',
    alt: 'Monochrome ringside view of Guts Fight Club Saket athletes watching live boxing rounds beneath the Tyson poster wall',
    caption: 'First bell at 06:30 in Champa Gali. Real rounds, full floor attention.',
    instagramUrl: 'https://www.instagram.com/gutsfightclub/',
  },
  {
    id: 'ig-02',
    title: 'BAG LINE',
    year: '2026',
    tag: 'HEAVY LEATHER',
    type: 'image',
    src: '/images/asset-7.webp',
    alt: 'Close-up of red Guts Fight Club boxing gloves working the pocket against blue sparring gloves in Saket',
    caption: 'Ten honest three-minute rounds of clean boxing work on Westend Marg.',
    instagramUrl: 'https://www.instagram.com/gutsfightclub/',
  },
  {
    id: 'ig-03',
    title: 'HAND WRAPS',
    year: '2026',
    tag: '180" COTTON',
    type: 'image',
    src: '/images/manifesto-pic-2.webp',
    alt: 'Red Guts Fight Club branded leather boxing gloves across black-and-white ring ropes in Saket, New Delhi',
    caption: '180-inch cotton wraps underneath, Guts leather on top. Round One Free.',
    instagramUrl: 'https://www.instagram.com/gutsfightclub/',
  },
  {
    id: 'ig-04',
    title: 'HIGH GUARD',
    year: '2026',
    tag: 'SHELL DEFENSE',
    type: 'image',
    src: '/images/asset-11.webp',
    alt: 'Monochrome portrait of a boxer holding a tight high shell guard against the ring ropes at Guts Fight Club Saket',
    caption: 'Chin tucked, elbows tight. Stay composed inside the pocket.',
    instagramUrl: 'https://www.instagram.com/gutsfightclub/',
  },
  {
    id: 'ig-05',
    title: 'SPARRING',
    year: '2026',
    tag: '18:30 · LIVE',
    type: 'image',
    src: '/images/asset-12.webp',
    alt: 'Live technical boxing sparring at Guts Fight Club Saket in front of the vintage championship poster wall',
    caption: 'Evening technical sparring in Saket. Controlled pace, zero ego.',
    instagramUrl: 'https://www.instagram.com/gutsfightclub/',
  },
  {
    id: 'ig-06',
    title: 'POWER CROSS',
    year: '2026',
    tag: 'MITT WORK',
    type: 'image',
    src: '/images/asset-9.webp',
    alt: 'Boxer wearing red Guts Fight Club gloves extending a crisp lead punch across the Saket boxing ring',
    caption: 'Hip rotation through the target. Timing beats brute force.',
    instagramUrl: 'https://www.instagram.com/gutsfightclub/',
  },
  {
    id: 'ig-07',
    title: 'CAGE CLINCH',
    year: '2026',
    tag: 'MMA FLOOR',
    type: 'image',
    src: '/images/clinch.webp',
    alt: 'Silhouetted fighters drilling inside clinch frames',
    caption: 'Underhooks, head position, and wall control under fatigue.',
    instagramUrl: 'https://www.instagram.com/gutsfightclub/',
  },
  {
    id: 'ig-08',
    title: 'CORNER BRIEF',
    year: '2026',
    tag: 'FIGHT CAMP',
    type: 'image',
    src: '/images/disc-mma.webp',
    alt: 'MMA fighter receiving quiet pre-round coaching under spotlight',
    caption: 'Sixty seconds between rounds. Breathe, listen, adjust.',
    instagramUrl: 'https://www.instagram.com/gutsfightclub/',
  },
  {
    id: 'ig-09',
    title: 'ORTHODOX',
    year: '2026',
    tag: 'STANCE LAB',
    type: 'image',
    src: '/images/asset-1.webp',
    alt: 'Two fighters in blue and black headgear drilling tight inside-pocket boxing defense at Guts Fight Club Saket',
    caption: 'Footwork and head position solve half of combat before the exchange starts.',
    instagramUrl: 'https://www.instagram.com/gutsfightclub/',
  },
  {
    id: 'ig-10',
    title: 'EIGHT LIMBS',
    year: '2026',
    tag: 'MUAY THAI',
    type: 'image',
    src: '/images/disc-muaythai.webp',
    alt: 'Sharp striking exchange beneath dark industrial rafters',
    caption: 'Lead teeps, clean checks, and balanced return kicks.',
    instagramUrl: 'https://www.instagram.com/gutsfightclub/',
  },
  {
    id: 'ig-11',
    title: 'SWEET SCIENCE',
    year: '2026',
    tag: 'RING ROPES',
    type: 'image',
    src: '/images/asset-13.webp',
    alt: 'Monochrome close-up of a fighter in black headgear and Guts gloves slipping a punch in the Saket ring',
    caption: 'Old-school boxing purism coached daily at 276 Westend Marg, Saket.',
    instagramUrl: 'https://www.instagram.com/gutsfightclub/',
  },
  {
    id: 'ig-12',
    title: 'LACE-UP',
    year: '2026',
    tag: 'BELL RUNG',
    type: 'image',
    src: '/images/asset-5.webp',
    alt: 'Monochrome portrait of a Guts Fight Club boxer catching breath beneath the overhead spotlight between rounds',
    caption: 'Last bell at 21:30 IST. Leave everything on the Saket canvas.',
    instagramUrl: 'https://www.instagram.com/gutsfightclub/',
  },
];

