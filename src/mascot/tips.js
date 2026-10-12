// What Sanku says, per part of the page. Edit freely — order = page order.
//   selector  element that marks the part (first match on the page is used)
//   label     small kicker above the tip
//   artifact  which folk character Sanku becomes here — animals and people only
//             (src/brand/artifacts.js)
//   mood      'happy' | 'curious' | 'excited' | 'proud'  (how Sanku reacts on arrival)
//   tips      cycled with "Next tip" / tapping Sanku
//   cta       optional action shown under the tip { label, href }
export const SECTIONS = [
  // ── home ─────────────────────────────────────────────
  {
    key: 'hero', artifact: 'owl', selector: '.hero', label: 'Welcome', mood: 'happy',
    tips: [
      "Hi, I'm Sanku. I turn into a different folk animal or character in every part of the site. Drag me around if you like.",
      'Hover the stickers on the poster — the chai steams, the sun turns and the auto drives off as you scroll.',
      "Sankhya '27 is still loading. Dates, lineup and registrations drop soon.",
    ],
    cta: { label: 'See recap', href: 'recap.html' },
  },
  {
    key: 'about', artifact: 'kalighat', selector: '#about', label: 'About', mood: 'curious',
    tips: [
      'Sankhya is run by LMRF, the Labour Market Research Facility at TISS Mumbai — culture, measured.',
      'Two days of culturals. Bring a friend (or a whole crew).',
    ],
  },
  {
    key: 'culture', artifact: 'peacock', selector: '#culture', label: 'Many roots', mood: 'excited',
    tips: [
      'Different rhythms, traditions and ways of seeing. There is room for your expression at Sankhya.',
      'Kathakali, mudras, jhumkas, nimbu-mirchi — every sticker here is drawn after art from across India.',
    ],
  },
  {
    key: 'lineup', artifact: 'horse', selector: '#lineup', label: 'Events', mood: 'excited',
    tips: [
      'Day 1 has the flash mob, rangoli, a movie screening and the treasure hunt. Day 2 is the big stage — theatre, music, dance and the sustainable fashion show.',
      'The line-up is tentative. Follow @tiss.sankhya — changes land there first.',
    ],
    cta: { label: 'Follow on Instagram', href: 'https://www.instagram.com/tiss.sankhya' },
  },
  {
    key: 'register', artifact: 'tiger', selector: '#register', label: 'Registrations', mood: 'excited',
    tips: [
      'Registrations open soon — participants, delegates and audience passes in one place.',
      "Tip: competitions fill up fast. Decide your events early so you're ready on day one.",
    ],
  },
  {
    key: 'contact', artifact: 'parrot', selector: '#contact', label: 'Contact', mood: 'happy',
    tips: [
      "Find the team that matches your question and reach its heads directly — the convenors are at the top.",
      'General questions? sankhya@tiss.ac.in reaches the whole core team.',
    ],
    cta: { label: 'Email the team', href: 'mailto:sankhya@tiss.ac.in' },
  },
  // ── recap page ───────────────────────────────────────
  {
    key: 'recap', artifact: 'camel', selector: '#recap', label: 'Sankhya recap', mood: 'proud',
    tips: [
      'Welcome to the Sankhya recap — the stages, stories and moments of Circle of Life.',
      'Every event from last year lives here. Photos are being added.',
    ],
  },
  {
    key: 'stats', artifact: 'cat', selector: '[data-stats]', label: 'By the numbers', mood: 'proud',
    tips: ['Hover a number — the counters roll again.', '16 sessions in three days. We counted. (Obviously.)'],
  },
  {
    key: 'events', artifact: 'fish', selector: '[data-film-gallery]', label: 'Event snippets', mood: 'happy',
    tips: ['Scroll through the film on desktop, or swipe on your phone.', 'Event names and stories follow the photographs below the film.'],
  },
  {
    key: 'achievements', artifact: 'cow', selector: '.achievements', label: 'Achievements', mood: 'proud',
    tips: ['Our 2026 greenhouse gas inventory was independently verified with limited assurance under ISO 14064-3:2019.', 'The document covers open the verification PDF, GHG inventory PDF and full sustainability report on LinkedIn.'],
  },
  // ── volunteer page ───────────────────────────────────
  {
    key: 'vol-hero', artifact: 'kathakali', selector: '.vol-hero', label: 'Volunteer', mood: 'excited',
    tips: ['Volunteering is open to BS Analytics & Sustainability Studies and MSc Analytics students.', 'You pick one committee (BSASS 2024-28 can pick two). Choose the one you can give the most time to.'],
    cta: { label: 'Start the form', href: '#apply' },
  },
  {
    key: 'vol-apply', artifact: 'warli', selector: '.vol-apply', label: 'Application', mood: 'curious',
    tips: ['Use your TISS email, @stud.tiss.ac.in or @tiss.edu. Pick the ending from the menu.', 'Finance is open to BSASS students of the 2024–28 batch only.', 'The Sustainability committee tracks our emissions and writes the GHG and sustainability reports.'],
  },
  // ── both ─────────────────────────────────────────────
  {
    key: 'footer', artifact: 'elephant', selector: 'footer.footer', label: 'Bye for now', mood: 'happy',
    tips: ['Thanks for scrolling all the way. See you at Sankhya \'27!'],
    cta: { label: 'Back to top', href: '#top' },
  },
];
