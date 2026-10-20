// All editable site content lives here. Layout code reads from these objects,
// so updating copy, adding photos or filling in contacts never touches markup.

export const fest = {
  name: 'SANKHYA',
  edition: '2027',
  theme: 'Cultural diversity',
  short: "'27",
  host: 'Tata Institute of Social Sciences, Mumbai',
  dept: 'Labour Market Research Facility (LMRF)',
  tagline: 'Where culture meets the data.',
  dates: 'March 2027 · dates to be announced',
  email: 'sankhya@tiss.ac.in',
  instagram: 'https://www.instagram.com/tiss.sankhya',
  instagramHandle: '@tiss.sankhya',
  registrationOpen: true, // Register buttons open the volunteer drive (public registration comes later)
  registerUrl: 'volunteer.html',
};

// The marquee under the hero reads straight from the tentative line-up below.

// A cultural invitation, rather than an announced programme or lineup.
// Sankhya '27 events and competitions — tentative, will change.
// "A or B" items are shown as two options.
export const lineup = {
  note: 'Tentative — the line-up may change.',
  days: [
    { label: 'Day 1', items: ['Flash Mob', 'Reel Making or Trivia', 'Face Painting or Mehendi Competition', 'Rangoli Competition', 'Movie Screening', 'Treasure Hunt'] },
    { label: 'Day 2', items: ['Theatre', 'Solo Singing', 'Group Singing', 'Solo Dance', 'Group Dance', 'Standup Comedy Show', 'Sustainable Fashion Show', 'Musical Night'] },
  ],
};

export const culture = [
  { label: 'Dance & rhythm', title: 'Many roots.\nNew rhythms.', artifact: 'mudra',
    text: 'Classical grace, folk energy and a beat that belongs to you. Bring your own way of moving.' },
  { label: 'Art & expression', title: 'Old traditions.\nFresh imagination.', artifact: 'kathakali',
    text: 'From handmade details to bold new frames. Make, perform and reimagine what culture can look like.' },
  { label: 'Voices & ideas', title: 'Every voice.\nA place here.', artifact: 'gramophone',
    text: 'Different languages, lived experiences and ways of seeing. One campus, open to all of them.' },
];

// ── Sankhya 2026 recap ──────────────────────────────────────────────────
// Add photographs to `recap.photos` for the filmstrip, and
// `result: '1st — Team Name'` to an event to show achievements.
export const recap = {
  title: 'Circle of Life',
  year: '2026',
  quote: 'Come and watch, as the magical circle of ideas, action, and celebration comes alive.',
  dates: 'March 14 – 16, 2026',
  // Real archive photos only: the fashion show opens the reel, the stalls close it. Frames are built from the camera
  // originals by scripts/build_recap_photos.py; the filmstrip grows sideways.
  photos: [
    {
      id: 'fashion-01',
      eventId: 're-vogue',
      src: '/img/recap/events/re-vogue/fashion-01-1600.webp',
      srcset: '/img/recap/events/re-vogue/fashion-01-960.webp 960w, /img/recap/events/re-vogue/fashion-01-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'Participants on the Re: Vogue runway in front of the Sankhya stage backdrop.',
      title: 'Re: Vogue', caption: 'Sustainable Fashion Show', day: 'Day 03',
    },
    {
      id: 're-vogue-02', eventId: 're-vogue',
      src: '/img/recap/events/re-vogue/re-vogue-02-1600.webp',
      srcset: '/img/recap/events/re-vogue/re-vogue-02-960.webp 960w, /img/recap/events/re-vogue/re-vogue-02-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'A model in denim and sunglasses on the blue-lit runway.',
    },
    {
      id: 're-vogue-03', eventId: 're-vogue',
      src: '/img/recap/events/re-vogue/re-vogue-03-1600.webp',
      srcset: '/img/recap/events/re-vogue/re-vogue-03-960.webp 960w, /img/recap/events/re-vogue/re-vogue-03-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'A model in a patchwork shirt walking beneath the Sankhya letters.',
    },
    {
      id: 're-vogue-04', eventId: 're-vogue',
      src: '/img/recap/events/re-vogue/re-vogue-04-1600.webp',
      srcset: '/img/recap/events/re-vogue/re-vogue-04-960.webp 960w, /img/recap/events/re-vogue/re-vogue-04-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'Three models in hand-painted tees on the Re: Vogue runway.',
    },
    {
      id: 're-vogue-05', eventId: 're-vogue',
      src: '/img/recap/events/re-vogue/re-vogue-05-1600.webp',
      srcset: '/img/recap/events/re-vogue/re-vogue-05-960.webp 960w, /img/recap/events/re-vogue/re-vogue-05-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'A model in a patchwork striped shirt posing on the ramp.',
    },
    {
      id: 're-vogue-06', eventId: 're-vogue',
      src: '/img/recap/events/re-vogue/re-vogue-06-1600.webp',
      srcset: '/img/recap/events/re-vogue/re-vogue-06-960.webp 960w, /img/recap/events/re-vogue/re-vogue-06-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'Two models posing together in reworked outfits under coloured lights.',
    },
    {
      id: 're-vogue-07', eventId: 're-vogue',
      src: '/img/recap/events/re-vogue/re-vogue-07-1600.webp',
      srcset: '/img/recap/events/re-vogue/re-vogue-07-960.webp 960w, /img/recap/events/re-vogue/re-vogue-07-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'Three models in upcycled outfits lined up on the blue stage.',
    },
    {
      id: 're-vogue-08', eventId: 're-vogue',
      src: '/img/recap/events/re-vogue/re-vogue-08-1600.webp',
      srcset: '/img/recap/events/re-vogue/re-vogue-08-960.webp 960w, /img/recap/events/re-vogue/re-vogue-08-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'Models in reworked sarees and corsets walking in line.',
    },
    {
      id: 're-vogue-09', eventId: 're-vogue',
      src: '/img/recap/events/re-vogue/re-vogue-09-1600.webp',
      srcset: '/img/recap/events/re-vogue/re-vogue-09-960.webp 960w, /img/recap/events/re-vogue/re-vogue-09-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'Models in pink, white and denim looks holding a final pose.',
    },
    {
      id: 're-vogue-10', eventId: 're-vogue',
      src: '/img/recap/events/re-vogue/re-vogue-10-1600.webp',
      srcset: '/img/recap/events/re-vogue/re-vogue-10-960.webp 960w, /img/recap/events/re-vogue/re-vogue-10-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'A model in a draped saree look on stage, and a model walking through the audience.',
    },
    {
      id: 're-vogue-11', eventId: 're-vogue',
      src: '/img/recap/events/re-vogue/re-vogue-11-1600.webp',
      srcset: '/img/recap/events/re-vogue/re-vogue-11-960.webp 960w, /img/recap/events/re-vogue/re-vogue-11-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'The menswear line walking out under red light.',
    },
    {
      id: 're-vogue-12', eventId: 're-vogue',
      src: '/img/recap/events/re-vogue/re-vogue-12-1600.webp',
      srcset: '/img/recap/events/re-vogue/re-vogue-12-960.webp 960w, /img/recap/events/re-vogue/re-vogue-12-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'The full Re: Vogue cast on the smoky stage for the finale.',
    },
    {
      id: 're-vogue-13', eventId: 're-vogue',
      src: '/img/recap/events/re-vogue/re-vogue-13-1600.webp',
      srcset: '/img/recap/events/re-vogue/re-vogue-13-960.webp 960w, /img/recap/events/re-vogue/re-vogue-13-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'The Re: Vogue cast together after the show.',
    },
    {
      id: 'surreal-01', eventId: 'surreal',
      src: '/img/recap/events/surreal/surreal-01-1600.webp',
      srcset: '/img/recap/events/surreal/surreal-01-960.webp 960w, /img/recap/events/surreal/surreal-01-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'A solo singer on the green Sankhya stage, seen from the back of the hall.',
    },
    {
      id: 'surreal-02', eventId: 'surreal',
      src: '/img/recap/events/surreal/surreal-02-1600.webp',
      srcset: '/img/recap/events/surreal/surreal-02-960.webp 960w, /img/recap/events/surreal/surreal-02-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'A guitarist and a singer performing, and a prize handed over on the blue-lit Sankhya stage.',
    },
    {
      id: 'waste-renaissance-01', eventId: 'waste-renaissance',
      src: '/img/recap/events/waste-renaissance/waste-renaissance-01-1600.webp',
      srcset: '/img/recap/events/waste-renaissance/waste-renaissance-01-960.webp 960w, /img/recap/events/waste-renaissance/waste-renaissance-01-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'A “There is no planet B” installation built from chicken wire and discarded packaging.',
    },
    {
      id: 'waste-renaissance-02', eventId: 'waste-renaissance',
      src: '/img/recap/events/waste-renaissance/waste-renaissance-02-1600.webp',
      srcset: '/img/recap/events/waste-renaissance/waste-renaissance-02-960.webp 960w, /img/recap/events/waste-renaissance/waste-renaissance-02-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'A painted portrait standee and the “There is no planet B” installation at night.',
    },
    {
      id: 'pulse-01', eventId: 'pulse',
      src: '/img/recap/events/pulse/pulse-01-1600.webp',
      srcset: '/img/recap/events/pulse/pulse-01-960.webp 960w, /img/recap/events/pulse/pulse-01-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'A solo dancer in a lilac saree beneath the Sankhya letters.',
    },
    {
      id: 'pulse-02', eventId: 'pulse',
      src: '/img/recap/events/pulse/pulse-02-1600.webp',
      srcset: '/img/recap/events/pulse/pulse-02-960.webp 960w, /img/recap/events/pulse/pulse-02-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'A solo dancer mid-pose on the star-studded Sankhya stage.',
    },
    {
      id: 'crew-sync-01', eventId: 'crew-sync',
      src: '/img/recap/events/crew-sync/crew-sync-01-1600.webp',
      srcset: '/img/recap/events/crew-sync/crew-sync-01-960.webp 960w, /img/recap/events/crew-sync/crew-sync-01-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'A dance crew in matching outfits performing on the green Sankhya stage.',
    },
    {
      id: 'the-carbon-inheritance-01', eventId: 'the-carbon-inheritance',
      src: '/img/recap/events/the-carbon-inheritance/the-carbon-inheritance-01-1600.webp',
      srcset: '/img/recap/events/the-carbon-inheritance/the-carbon-inheritance-01-960.webp 960w, /img/recap/events/the-carbon-inheritance/the-carbon-inheritance-01-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'An actor delivering a monologue at the microphone.',
    },
    {
      id: 'the-carbon-inheritance-02', eventId: 'the-carbon-inheritance',
      src: '/img/recap/events/the-carbon-inheritance/the-carbon-inheritance-02-1600.webp',
      srcset: '/img/recap/events/the-carbon-inheritance/the-carbon-inheritance-02-960.webp 960w, /img/recap/events/the-carbon-inheritance/the-carbon-inheritance-02-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'Three actors on stage during The Carbon Inheritance.',
    },
    {
      id: 'conference-01', eventId: 'conference',
      src: '/img/recap/events/conference/conference-01-1600.webp',
      srcset: '/img/recap/events/conference/conference-01-960.webp 960w, /img/recap/events/conference/conference-01-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'Speakers at the podium and a memento handed over in front of the Sankhya academic event slide.',
    },
    {
      id: 'conference-02', eventId: 'conference',
      src: '/img/recap/events/conference/conference-02-1600.webp',
      srcset: '/img/recap/events/conference/conference-02-960.webp 960w, /img/recap/events/conference/conference-02-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'Guests receiving mementos while delegates follow the conference from the lecture hall.',
    },
    {
      id: 'conference-03', eventId: 'conference',
      src: '/img/recap/events/conference/conference-03-1600.webp',
      srcset: '/img/recap/events/conference/conference-03-960.webp 960w, /img/recap/events/conference/conference-03-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'Delegates listening from the curved benches of the conference hall.',
    },
    {
      id: 'stalls-01', eventId: 'stalls',
      src: '/img/recap/events/stalls/stalls-01-1600.webp',
      srcset: '/img/recap/events/stalls/stalls-01-960.webp 960w, /img/recap/events/stalls/stalls-01-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'Students browsing a stall of football jerseys, stationery and trinkets.',
      title: 'Stalls', caption: 'Food, craft and flower stalls',
      description: 'The mela ground between events: burgers, jerseys, thrift, trinkets and fresh flowers.',
    },
    {
      id: 'stalls-02', eventId: 'stalls',
      src: '/img/recap/events/stalls/stalls-02-1600.webp',
      srcset: '/img/recap/events/stalls/stalls-02-960.webp 960w, /img/recap/events/stalls/stalls-02-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'Two stall-keepers holding up stickers at a table of handmade badges and prints.',
      title: 'Stalls', caption: 'Food, craft and flower stalls',
      description: 'The mela ground between events: burgers, jerseys, thrift, trinkets and fresh flowers.',
    },
    {
      id: 'stalls-03', eventId: 'stalls',
      src: '/img/recap/events/stalls/stalls-03-1600.webp',
      srcset: '/img/recap/events/stalls/stalls-03-960.webp 960w, /img/recap/events/stalls/stalls-03-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'Sliders on a tray beside the M’s Burgers stand.',
      title: 'Stalls', caption: 'Food, craft and flower stalls',
      description: 'The mela ground between events: burgers, jerseys, thrift, trinkets and fresh flowers.',
    },
    {
      id: 'stalls-04', eventId: 'stalls',
      src: '/img/recap/events/stalls/stalls-04-1600.webp',
      srcset: '/img/recap/events/stalls/stalls-04-960.webp 960w, /img/recap/events/stalls/stalls-04-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'A thrift clothes stall, a fresh bouquet held up, and the flower stall with jars of blooms.',
      title: 'Stalls', caption: 'Food, craft and flower stalls',
      description: 'The mela ground between events: burgers, jerseys, thrift, trinkets and fresh flowers.',
    },
    {
      id: 'stalls-05', eventId: 'stalls',
      src: '/img/recap/events/stalls/stalls-05-1600.webp',
      srcset: '/img/recap/events/stalls/stalls-05-960.webp 960w, /img/recap/events/stalls/stalls-05-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'Visitors at a stall of rackets, toys and games under the yellow canopy.',
      title: 'Stalls', caption: 'Food, craft and flower stalls',
      description: 'The mela ground between events: burgers, jerseys, thrift, trinkets and fresh flowers.',
    },
    {
      id: 'stalls-06', eventId: 'stalls',
      src: '/img/recap/events/stalls/stalls-06-1600.webp',
      srcset: '/img/recap/events/stalls/stalls-06-960.webp 960w, /img/recap/events/stalls/stalls-06-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'A bouquet of gypsophila and wild flowers handed across the flower stall.',
      title: 'Stalls', caption: 'Food, craft and flower stalls',
      description: 'The mela ground between events: burgers, jerseys, thrift, trinkets and fresh flowers.',
    },
    {
      id: 'stalls-07', eventId: 'stalls',
      src: '/img/recap/events/stalls/stalls-07-1600.webp',
      srcset: '/img/recap/events/stalls/stalls-07-960.webp 960w, /img/recap/events/stalls/stalls-07-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'Friends catching up between the stalls, and a Sankhya \'26 crew tee on the mela ground.',
      title: 'Stalls', caption: 'Food, craft and flower stalls',
      description: 'The mela ground between events: burgers, jerseys, thrift, trinkets and fresh flowers.',
    },
    {
      id: 'stalls-08', eventId: 'stalls',
      src: '/img/recap/events/stalls/stalls-08-1600.webp',
      srcset: '/img/recap/events/stalls/stalls-08-960.webp 960w, /img/recap/events/stalls/stalls-08-1600.webp 1600w',
      width: 1600, height: 900,
      alt: 'A crowd gathered around the stall tables on the mela ground.',
      title: 'Stalls', caption: 'Food, craft and flower stalls',
      description: 'The mela ground between events: burgers, jerseys, thrift, trinkets and fresh flowers.',
    },
  ],
  // Counted from the published 2026 schedule — edit freely (footfall, colleges…).
  stats: [
    { n: 3, label: 'Days' },
    { n: 16, label: 'Sessions on the schedule' },
    { n: 9, label: 'Competitions' },
    { n: 1, label: 'Academic conference' },
  ],
  days: [
    {
      label: 'Day 01', date: 'Mar 14', theme: 'Academic',
      items: [
        { time: '10:00', end: '18:00', title: 'Conference', sub: 'Full-day academic track' },
        { time: '—', title: 'Visualising the Field', sub: 'Dashboard presentation',
          body: 'An interactive dashboard visualising Kochi fieldwork data to reveal social patterns in health, education and migration — bridging lived urban experience with data-driven analysis.' },
        { time: '—', title: 'Voices Behind the Data', sub: 'Panel discussion',
          body: 'An expert panel on the Kochi fieldwork, bridging academic theory with grassroots data to explore pathways for inclusive development.' },
      ],
    },
    {
      label: 'Day 02', date: 'Mar 15', theme: 'Competitions',
      items: [
        { time: '10:00', title: "There's No Planet B", sub: 'Shark Tank × Policy Hackathon' },
        { time: '16:00', title: 'Loop Lapeta', sub: 'Treasure Hunt' },
        { time: '18:30', title: 'SurReal', sub: 'Solo Singing Competition' },
        { time: '19:00', title: 'ResoNation', sub: 'Group Singing Competition' },
        { time: '19:30', title: 'The Loud Lounge', sub: 'Open Mic' },
        { time: '20:30', title: 'GreenScreen', sub: 'Short Film Competition' },
        { time: '21:30', title: 'Aftermovie Screening', sub: 'Day two wrap' },
      ],
    },
    {
      label: 'Day 03', date: 'Mar 16', theme: 'Culturals',
      items: [
        { time: '14:00', title: 'Waste Renaissance', sub: 'Best Out of Waste' },
        { time: '18:00', title: 'Pulse', sub: 'Solo Dance Competition' },
        { time: '19:00', title: 'Crew Sync', sub: 'Group Dance Competition' },
        { time: '19:45', title: 'The Carbon Inheritance', sub: 'Theatrical Play' },
        { time: '20:15', title: 'Re: Vogue', sub: 'Sustainable Fashion Show' },
        { time: '21:00', title: 'The Showdown', sub: 'Musical Night' },
      ],
    },
  ],
  events: [
    { id: 'greenscreen', name: 'GreenScreen', kind: 'Short Film', blurb: '10–12 minute short film making competition.', day: 'Day 02', cat: 'Film' },
    { id: 'surreal', name: 'SurReal', kind: 'Solo Singing', blurb: 'One voice, one stage, one shot.', day: 'Day 02', cat: 'Music' },
    { id: 'resonation', name: 'ResoNation', kind: 'Group Singing', blurb: 'Harmonies built by the whole crew.', day: 'Day 02', cat: 'Music' },
    { id: 'crew-sync', name: 'Crew Sync', kind: 'Group Dance', blurb: 'Choreography in perfect sync.', day: 'Day 03', cat: 'Dance' },
    { id: 'pulse', name: 'Pulse', kind: 'Solo Dance', blurb: 'A solo floor for a single rhythm.', day: 'Day 03', cat: 'Dance' },
    { id: 'the-loud-lounge', name: 'The Loud Lounge', kind: 'Open Mic', blurb: 'Poetry, stand-up, stories — the mic is open.', day: 'Day 02', cat: 'Stage' },
    { id: 're-vogue', name: 'Re: Vogue', kind: 'Sustainable Fashion Show', blurb: 'A runway built on reuse and reinvention.', day: 'Day 03', cat: 'Fashion' },
    { id: 'theres-no-planet-b', name: "There's No Planet B", kind: 'Policy Hackathon', blurb: 'Shark Tank meets policy design for a finite planet.', day: 'Day 02', cat: 'Academic' },
    { id: 'visualising-the-field', name: 'Visualising the Field', kind: 'Dashboard Presentation', blurb: 'Kochi fieldwork, turned into an interactive dashboard.', day: 'Day 01', cat: 'Academic' },
    { id: 'waste-renaissance', name: 'Waste Renaissance', kind: 'Best Out of Waste', blurb: 'Discarded material, reimagined.', day: 'Day 03', cat: 'Craft' },
    { id: 'the-carbon-inheritance', name: 'The Carbon Inheritance', kind: 'Theatrical Play', blurb: 'A play on what we leave behind.', day: 'Day 03', cat: 'Stage' },
    { id: 'the-showdown', name: 'The Showdown', kind: 'Musical Night', blurb: 'The closing night, turned all the way up.', day: 'Day 03', cat: 'Music' },
    { id: 'conference', name: 'Conference', kind: 'Academic Conference', blurb: 'A full-day academic track at Sankhya.', day: 'Day 01', cat: 'Academic' },
    { id: 'voices-behind-the-data', name: 'Voices Behind the Data', kind: 'Panel Discussion', blurb: 'An expert panel connecting the Kochi fieldwork, academic theory and grassroots experience.', day: 'Day 01', cat: 'Academic' },
    { id: 'loop-lapeta', name: 'Loop Lapeta', kind: 'Treasure Hunt', blurb: 'The Day 02 treasure hunt.', day: 'Day 02', cat: 'Games' },
    { id: 'aftermovie-screening', name: 'Aftermovie Screening', kind: 'Screening', blurb: 'The day two wrap, on screen.', day: 'Day 02', cat: 'Film' },
  ],
};

// ── Core committee ──────────────────────────────────────────────────────
// The Contact section: convenors, then one card per volunteer committee
// (labels and stickers come from features/volunteer-options.js), then the
// website maintainer.
// person: { name, role, email, phone ('+91…'), photo ('/img/team/<file>.jpg', or '' for initials) }
export const core = {
  convenors: [
    { name: 'Shreyit Sinha', role: 'Convenor', email: 'm2024bsass027@stud.tiss.ac.in', phone: '+917759811300', photo: '' },
    { name: 'Ravi Pratap Singh', role: 'Convenor', email: 'm2024bsass022@stud.tiss.ac.in', phone: '+916392637140', photo: '' },
  ],
  // committee heads, keyed by committee id.
  // A committee with no heads yet reads "Heads to be announced".
  heads: {
    logistics: [
      { name: 'Jeel', phone: '+919512231208' },
      { name: 'Yeshashwini', phone: '+919665528546' },
    ],
    fashion: [{ name: 'Arya', phone: '+918603996055' }],
    design: [{ name: 'Utkarsh', phone: '+919850343055' }],
    'digital-media': [{ name: 'Riya', phone: '+919606314422' }],
    decor: [{ name: 'Merry', phone: '+919188783419' }],
    stage: [{ name: 'Aarushi', phone: '+919372984001' }],
    'pr-sponsorship': [
      { name: 'Divy', phone: '+919454658280' },
      { name: 'Yug', phone: '+918355915300' },
    ],
    prakriti: [],
  },
  // a committee run with a partner organisation instead of (or as well as)
  // student heads. logo: a transparent image in public/partners/ ('' shows the name);
  // scripts/build-partner-logo.py cleans one supplied on white
  partners: {
    prakriti: {
      name: 'REVYVE', logo: '/partners/revyve.webp',
      instagram: 'https://www.instagram.com/revyve.club',
      linkedin: 'https://www.linkedin.com/company/revyveclub/',
    },
  },
  website: { name: 'Shreyit Sinha', role: 'Website maintainer', email: 'm2024bsass027@stud.tiss.ac.in', phone: '', github: 'https://github.com/Shreyit' },
};
