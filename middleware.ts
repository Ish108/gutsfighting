import { next } from '@vercel/functions';

const SITE_URL = 'https://guts-fight-club-navy.vercel.app';

const MARKDOWN_PAGES: Record<string, string> = {
  '/': `# Guts Fight Club — Boxing & MMA Gym in Champa Gali, Saket, New Delhi

> Authentic Boxing, Mixed Martial Arts (MMA), Muay Thai, Kickboxing, Wrestling, and 12-week Fight Camp at Sultan Sadan, 276, Westend Marg, Champa Gali, Saidulajab, New Delhi 110030. Co-founded by Head Coach Harsh Vardhan Kaushik (5-0-0 IBC Pro Boxer) and Chanderbhan Singh Kanwar. **Round One Free** — introductory gloves and 180-inch cotton hand wraps provided.

## Verified Quick Facts
- **Name:** Guts Fight Club (Guts Boxing & MMA)
- **Address:** Sultan Sadan, 276, Westend Marg, Champa Gali, Saidulajab, New Delhi 110030
- **Nearest Metro:** 4 minutes from Saket Metro Station (Yellow Line, Gate 2); 8 minutes from Select CITYWALK
- **Phone / WhatsApp:** +91 99585 79939 (https://wa.me/919958579939)
- **Hours:** Monday – Saturday, 06:30 – 21:30 IST
- **Instagram:** https://www.instagram.com/gutsfightclub
- **Ring & Floor Spec:** Full 16 ft competition boxing ring, 12 heavy leather bags, zero treadmills, live coaching every round.

## Leadership & Coaches
- **Harsh Vardhan Kaushik (Co-Founder & Head Coach · Boxing & MMA):** Undefeated 5-0-0 IBC Pro Light Heavyweight boxer, 4x Delhi State Medalist, National Games Bronze Medalist, Co-Founder of Hind Fight Promotions.
- **Chanderbhan Singh Kanwar (Co-Founder):** Fighter, editorial model, and Co-Director of Hind Fight Promotions Pvt. Ltd.
- **Guts Floor Corner Team:** Multi-discipline live floor coaches running Boxing, MMA, Muay Thai, Kickboxing, Wrestling, and Youth Fundamentals.

## Core Programs
- [Pure Boxing in Saket](${SITE_URL}/boxing-saket) — 3-minute rounds inside our 16 ft competition ring (stance, jab, footwork, focus mitts, heavy leather bags).
- [MMA & Grappling in Saket](${SITE_URL}/mma-saket) — 5-minute rounds combining striking, level changes, cage wall-wrestling, takedown defense, and submissions.
- [Muay Thai & Kickboxing in Saket](${SITE_URL}/muay-thai-saket) — Art of Eight Limbs: lead teeps, roundhouse kicks, checks, elbows, knees, and Thai clinch.
- [1-on-1 Personal Boxing Coach & Fight Camp](${SITE_URL}/personal-boxing-coach-saket) — Private technical mitt-work and 12-week competition Fight Camp under Head Coach Harsh Kaushik.

## Daily Batch Schedule (Mon–Sat, IST)
- **06:30:** Dawn Bags & Roadwork (118 BPM)
- **09:30:** Technical Boxing & Focus Mitts (138 BPM)
- **16:30:** Youth & Amateur Fundamentals (132 BPM)
- **18:30:** Evening MMA & Coach-Cleared Sparring (174 BPM)
- **20:30:** Late-Shift Fighter Conditioning (162 BPM)

## Key Resources
- [Full Knowledge Base (llms-full.txt)](${SITE_URL}/llms-full.txt)
- [AI Index (llms.txt)](${SITE_URL}/llms.txt)
- [About & FAQ](${SITE_URL}/about)
- [Contact & Directions](${SITE_URL}/contact)
- [Sitemap](${SITE_URL}/sitemap.xml)
`,

  '/about': `# About & FAQ — Guts Fight Club (Saket, New Delhi)

Guts Fight Club (Guts Boxing & MMA) is a dedicated combat sports house at Sultan Sadan, 276, Westend Marg, Champa Gali, Saidulajab, New Delhi 110030. Co-founded by undefeated IBC pro boxer and Head Coach Harsh Vardhan Kaushik (5-0-0) and Chanderbhan Singh Kanwar.

## Frequently Asked Questions
- **Do beginners get hit on day one?** No. First classes cover 180-inch hand wrapping, stance mechanics, focus mitts, and heavy bags. Sparring is strictly optional and coach-cleared.
- **Are gloves provided for the free trial?** Yes. Round One is free with introductory gloves and 180-inch cotton hand wraps provided.
- **Who coaches at Guts Saket?** Head Coach Harsh Vardhan Kaushik (5-0-0 IBC Pro Light Heavyweight, 4x Delhi State Medalist, National Games Bronze Medalist) alongside co-founder Chanderbhan Singh Kanwar and the Guts Floor Corner Team.
- **Timings:** Monday – Saturday, 06:30 – 21:30 IST.
- **Book Round One Free:** WhatsApp +91 99585 79939 (https://wa.me/919958579939)
`,

  '/contact': `# Contact & Directions — Guts Fight Club Saket

- **Address:** Sultan Sadan, 276, Westend Marg, Champa Gali, Saidulajab, New Delhi 110030
- **Coordinates:** 28.5186° N, 77.2006° E
- **Metro:** 4 minutes from Saket Metro Station (Yellow Line, Gate 2)
- **Landmarks:** Near Champa Gali · 8 min from Select CITYWALK · 12–15 min from Hauz Khas, Malviya Nagar, Greater Kailash, and Sainik Farm
- **Phone / WhatsApp:** +91 99585 79939 (https://wa.me/919958579939)
- **Hours:** Monday – Saturday, 06:30 – 21:30 IST
- **Instagram:** https://www.instagram.com/gutsfightclub
`,

  '/privacy': `# Privacy Policy — Guts Fight Club Saket

Guts Fight Club collects only the details you voluntarily submit when booking a Round One Free trial session via WhatsApp or phone (+91 99585 79939). We never sell member contact information, run zero third-party ad trackers, and honor data deletion requests promptly via +91 99585 79939.
`,

  '/boxing-saket': `# Boxing Classes in Saket, Champa Gali & South Delhi — Guts Fight Club

Train authentic Pure Boxing inside a full **16 ft competition boxing ring** at Sultan Sadan, 276 Westend Marg, Champa Gali, Saket (4 minutes from Saket Metro Gate 2).

- **Head Coach:** Harsh Vardhan Kaushik (5-0-0 undefeated IBC Pro Light Heavyweight, 4x Delhi State Medalist, National Games Bronze Medalist).
- **Curriculum:** 3-minute rounds covering balanced stance, jab craft, chin discipline, slip-and-counter footwork, focus mitts, and 12 heavy leather bags.
- **Beginners Welcome:** Zero hard sparring on day one. Round One is free with introductory boxing gloves and 180-inch cotton wraps provided.
- **Hours:** Monday – Saturday, 06:30 – 21:30 IST.
- **Book Round One Free:** https://wa.me/919958579939 (+91 99585 79939)
`,

  '/mma-saket': `# MMA & Grappling Gym in Saket, South Delhi — Guts Fight Club

Complete Mixed Martial Arts (MMA) training in Champa Gali, Saket—combining striking, level changes, cage wall-wrestling, takedown defense, and ground control in structured 5-minute rounds.

- **Location:** Sultan Sadan, 276, Westend Marg, Champa Gali, Saket, New Delhi 110030 (4 min from Saket Metro Gate 2).
- **Zero-Ego Onboarding:** Beginners learn clean striking-to-grappling mechanics safely; live sparring is strictly optional and coach-cleared.
- **Schedule:** Dedicated evening MMA rounds at 18:30 IST plus full floor access Monday – Saturday, 06:30 – 21:30 IST.
- **Book Round One Free:** https://wa.me/919958579939 (+91 99585 79939)
`,

  '/muay-thai-saket': `# Muay Thai & Kickboxing Classes in Saket, New Delhi — Guts Fight Club

Authentic Muay Thai ("Art of Eight Limbs") and Dutch Kickboxing at Sultan Sadan, 276 Westend Marg, Champa Gali, Saket.

- **Curriculum:** Lead teep range control, full hip-turn roundhouse kicks on heavy leather bags, shin checks, sharp elbows, knees, and upright Thai clinch control.
- **Open to All Levels:** Beginners, women, teens, and active fighters train in coach-led rounds scaled to individual conditioning (65–190 BPM).
- **Round One Free:** Introductory gloves and 180-inch cotton wraps provided on the floor.
- **Hours:** Monday – Saturday, 06:30 – 21:30 IST.
- **Book Round One Free:** https://wa.me/919958579939 (+91 99585 79939)
`,

  '/personal-boxing-coach-saket': `# 1-on-1 Personal Boxing Coach & Fight Camp in Saket — Guts Fight Club

Private 1-on-1 boxing & MMA coaching and structured 12-week Fight Camp preparation in Champa Gali, Saket, led by Co-Founder & Head Coach **Harsh Vardhan Kaushik (5-0-0 IBC Pro Boxer)**.

- **Who It Is For:** Complete beginners seeking rapid technical mastery, South Delhi executives training on custom schedules, and amateur/pro fighters preparing for bouts.
- **What Is Included:** Dedicated private focus-mitt rounds, video-checked footwork and guard corrections, heart-rate zone conditioning (up to 190 BPM), and corner strategy.
- **Location:** Sultan Sadan, 276, Westend Marg, Champa Gali, Saidulajab, Saket, New Delhi 110030.
- **Book a Free Trial Assessment:** https://wa.me/919958579939 (+91 99585 79939)
`,
};

export const config = {
  matcher: [
    '/',
    '/about',
    '/contact',
    '/privacy',
    '/boxing-saket',
    '/mma-saket',
    '/muay-thai-saket',
    '/personal-boxing-coach-saket',
    '/((?!assets/|images/|fonts/|favicon\\.png|apple-touch-icon\\.png|robots\\.txt|sitemap\\.xml|llms\\.txt|llms-full\\.txt).*)',
  ],
};

function normalizePath(pathname: string): string {
  let clean = pathname.replace(/\.html$/i, '');
  if (clean === '/index' || clean === '') return '/';
  if (clean.length > 1 && clean.endsWith('/')) {
    clean = clean.slice(0, -1);
  }
  return clean;
}

export default function middleware(request: Request) {
  const accept = (request.headers.get('accept') || '').toLowerCase();
  const wantsMarkdown = accept.includes('text/markdown');

  if (wantsMarkdown) {
    const url = new URL(request.url);
    const key = normalizePath(url.pathname);
    const body = MARKDOWN_PAGES[key];

    if (body) {
      return new Response(body, {
        status: 200,
        headers: {
          'Content-Type': 'text/markdown; charset=utf-8',
          Vary: 'Accept',
          'Cache-Control': 'public, max-age=3600',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    const notFoundMd = `# 404 Not Found — Guts Fight Club (Saket, New Delhi)

The requested route (\`${url.pathname}\`) does not exist on Guts Fight Club.

## Valid Machine-Readable Resources
- [AI Index (llms.txt)](${SITE_URL}/llms.txt)
- [Full Knowledge Base (llms-full.txt)](${SITE_URL}/llms-full.txt)
- [Home](${SITE_URL}/)
- [Pure Boxing in Saket](${SITE_URL}/boxing-saket)
- [MMA in Saket](${SITE_URL}/mma-saket)
- [Muay Thai in Saket](${SITE_URL}/muay-thai-saket)
- [Personal Boxing Coach in Saket](${SITE_URL}/personal-boxing-coach-saket)
- [About & FAQ](${SITE_URL}/about)
- [Contact & Directions](${SITE_URL}/contact)
- [Sitemap](${SITE_URL}/sitemap.xml)
`;

    return new Response(notFoundMd, {
      status: 404,
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        Vary: 'Accept',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  }

  return next({
    headers: {
      Vary: 'Accept',
    },
  });
}
