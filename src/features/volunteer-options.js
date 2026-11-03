// Volunteer drive options. The same rules are enforced in
// supabase/functions/volunteer/index.ts and the table's CHECK constraints
// (supabase/migrations) — change all three together.
export const EMAIL_DOMAINS = ['stud.tiss.ac.in', 'stud.tiss.edu'];

export const COURSES = [
  { id: 'bs-ass', label: 'BS Analytics & Sustainability Studies', short: 'BSASS', batches: ['2023-27', '2024-28', '2025-29', '2026-30'] },
  { id: 'msc-analytics', label: 'MSc Analytics', short: 'MSc', batches: ['2025-27', '2026-28'] },
];

// artifact: a sticker from src/brand/artifacts.js
export const COMMITTEES = [
  { id: 'logistics', label: 'Logistics', artifact: 'auto', hindi: 'व्यवस्था',
    text: 'Venues, stages, movement and the thousand things in between. You make two days run on time.' },
  { id: 'fashion', label: 'Fashion', artifact: 'bangles', hindi: 'फैशन',
    text: 'Outfit design, styling and backstage dressing for the fashion show. You decide how the ramp looks.' },
  { id: 'design', label: 'Design', artifact: 'quill', hindi: 'रूप',
    text: 'Posters, stage looks, merch and signage. You decide what Sankhya looks like this year.' },
  { id: 'digital-media', label: 'Digital Media', artifact: 'camera', hindi: 'माध्यम',
    text: 'Reels, photos, live stories and the aftermovie. You make sure the moments travel.' },
  { id: 'decor', label: 'Decor', artifact: 'genda', hindi: 'सजावट',
    text: 'Marigold torans, rangoli, lights and stage dressing. You turn the campus into a mela.' },
  { id: 'stage', label: 'Stage & Anchoring', artifact: 'kathakali', hindi: 'रंगमंच',
    text: 'Performances, rehearsals, the run of show and the anchors who host it all. You keep the stage alive.' },
  { id: 'pr-sponsorship', label: 'PR & Sponsorship', artifact: 'gramophone', hindi: 'संपर्क',
    text: 'Partners, outreach and the story Sankhya tells beyond campus, plus the food, craft and game stalls on the mela ground. You bring the festival its friends and run the bazaar.' },
  { id: 'prakriti', label: 'Sustainability', artifact: 'lotus', hindi: 'प्रकृति',
    text: 'Emissions tracking, the GHG inventory and our sustainability reports. You keep Sankhya honest about its footprint.' },
];

// BSASS 2024-28 may pick a second committee; everyone else picks one
export const maxCommittees = (course, batch) => (course === 'bs-ass' && batch === '2024-28' ? 2 : 1);

export const committeeAllowed = (c, course, batch) => !c.only || (c.only.course === course && c.only.batch === batch);
