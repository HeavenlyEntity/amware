/* The /work portfolio: six selected projects for one reader, a founder
   deciding whether to commission a fractional CTO.

   Every fact here is lifted from identity.js, hire.js, about.js or
   projects.js, where Alec confirmed it. Nothing is invented. A value that
   is not known yet is wrapped in tbc(), which renders as a visibly marked
   placeholder on the page until Alec supplies it. Order is the order the
   reader sees: the work Alec wants more of leads. */

import { identity } from './identity'

/* A placeholder for a fact Alec has not confirmed. The page draws it with a
   dashed outline so it can never pass for a real value. */
export function tbc(hint) {
  return { tbc: true, hint }
}

export const isTbc = (v) => Boolean(v && typeof v === 'object' && v.tbc)

export const PORTFOLIO = {
  name: identity.name,
  discipline: 'Fractional CTO',
  /* Under 30 words: discipline, who for, one checkable proof. */
  positioning:
    'Fractional CTO for founder-led companies of 10 to 100 people. CTO of EdenKode since April 2025, leading 20+ engineers and contractors.',
  email: identity.email,
  location: 'Phoenix, Arizona. Remote across the United States.',
  timezone: 'Arizona time, MST all year',
  availability: tbc(
    'Taking fractional work from December 2026, 20 hours a week'
  ),
  replyTime: 'I reply within 24 to 48 hours.',
  rate: 'No day rate: the retainer is shaped by a first-month diagnostic and your roadmap.',
  social: [
    { label: 'LinkedIn', href: identity.linkedin },
    { label: 'GitHub', href: identity.github },
    { label: 'X', href: identity.x },
  ],
  archive: { href: '/projects', label: 'Archive: every project since 2020' },
  about: [
    'I am a fractional CTO based in Phoenix. I started as an automation programmer at Honeywell Aerospace, shipped production code at Charles Schwab, then spent 4.5 years at NewGen Business Solutions, where I was promoted to Senior Lead and owned the architecture of NetSuite products.',
    'Since April 2025 I have been CTO of EdenKode, leading 20+ employees and contractors with four department leads reporting to me. I finished an MBA at Woolf University in February 2026, so I can present unit economics in the same meeting as the architecture.',
    'I work in TypeScript, React, Next.js, .NET and Oracle NetSuite, and I design AI workflows where a person approves every score that matters. Outside work I build PCs and go to car meets.',
  ],
}

/* Each project page is a small drawing set:
   A-001 the system (cover), A-101 the decision, A-601 the schedule.
   drawing.kind is 'flow' (stages named in place) or 'bars' (a measured
   before and after). Labels are four words or fewer. */
export const WORK = [
  {
    slug: 'edenkode-investor-readiness',
    title: 'EdenKode Investor Readiness',
    client: 'EdenKode',
    year: '2025–now',
    role: 'CTO',
    team: '20+ employees and contractors, four department leads',
    outcome: 'Live at edenkode.io; every score is reviewed by a person.',
    outcomeSource: 'edenkode.io, public application open',
    figure: null,
    image: 'edenkode',
    imageAlt:
      'The EdenKode home page: the headline "Position the company before capital is called" beside a gold EK coin, with counters for 31 readiness signals, 8 diligence vectors and 8 delivery phases.',
    link: { href: 'https://edenkode.io', label: 'edenkode.io' },
    context:
      'A strategic advisory firm needed one repeatable way to tell founders whether they are ready to raise capital, and it needed the final call to stay with a person. I have led the build as CTO since April 2025.',
    constraint:
      'Scores are shown to founders and investors, so an AI mistake would be read as the firm’s judgement.',
    cover: {
      view: 'System',
      units: 'Signals',
      kind: 'flow',
      stages: ['IR-01 intake', 'Evidence', 'AI draft score', 'Human review'],
      measure: { from: 1, to: 1, value: '31' },
      desc: 'The assessment pipeline: IR-01 intake, then document and bank evidence across 31 signals and 8 vectors, then an AI-drafted advisory score, then a super-admin review.',
    },
    decision: {
      headline: 'AI drafts the score. A person decides.',
      body: 'I kept scoring advisory: the AI drafts, a super-admin reviews, and no score applies itself.',
      taken: 'Human review',
      notTaken: 'Auto-apply score',
    },
    credits: tbc('Names and roles of the EdenKode leads to credit'),
  },
  {
    slug: 'legacy-dotnet-rescue',
    title: 'Legacy .NET application rescue',
    client: 'Landscaping redesign business, unnamed',
    year: tbc('Year of the rescue'),
    role: 'Lead on the rescue, then the rebuild team',
    team: 'Rescue alone; rebuild with the NewGen team',
    outcome:
      'Brought back online, then rebuilt in about a year on React and NetSuite.',
    outcomeSource: 'Alec’s account; client not named by agreement',
    figure: null,
    image: null,
    context:
      'A landscaping redesign business ran its estimates and sales orders on a C# .NET 2.0 application on IIS, built in 2008, with no version control and no CI/CD. A teammate’s fix took the whole application down.',
    constraint:
      'The only rollback was a server snapshot, and the client’s budget allowed about 3 hours of my day.',
    cover: {
      view: 'Recovery path',
      units: 'Years',
      kind: 'flow',
      stages: ['.NET 2.0 on IIS', 'Stabilize', 'Deprecate', 'React + NetSuite'],
      measure: { from: 3, to: 3, value: '≈1' },
      desc: 'The recovery path: a .NET 2.0 application on IIS was stabilized, then deprecated, then rebuilt on React with NetSuite as the backend in about a year.',
    },
    decision: {
      headline: 'Stabilize it, then say it must be rebuilt.',
      body: 'Once it was running I told the client to stop patching. The rebuild used the NetSuite account they already had.',
      taken: 'Rebuild from scratch',
      notTaken: 'Keep patching',
    },
    credits: tbc(
      'The NewGen engineers on the rebuild, and confirm NewGen as employer'
    ),
  },
  {
    slug: 'schwab-patch-scheduling',
    title: 'Patch-scheduling platform',
    client: 'Charles Schwab',
    year: tbc('Years at Schwab'),
    role: 'One of two engineers',
    team: 'Two engineers',
    outcome: 'Scheduling cut from 1 to 2 hours to 5 to 10 minutes.',
    outcomeSource: 'Used by 30+ application teams',
    figure: { value: '5–10', unit: 'min, down from 1–2 h' },
    image: null,
    context:
      'Charles Schwab scheduled patches with 12-year-old Perl scripts. Two of us replaced them with a React and .NET tool now used by 30+ application teams.',
    constraint:
      'Thirty-plus application teams depended on the scripts while we replaced them.',
    cover: {
      view: 'Time to schedule',
      units: 'Minutes',
      kind: 'bars',
      scaleMax: 120,
      bars: [
        { label: 'Perl scripts', min: 60, max: 120 },
        { label: 'React + .NET', min: 5, max: 10 },
      ],
      desc: 'Time to schedule a patch: 60 to 120 minutes with the Perl scripts, 5 to 10 minutes with the React and .NET tool.',
    },
    decision: {
      headline: 'Replace the scripts, not wrap them.',
      body: 'We rebuilt scheduling as a React and .NET tool rather than keep the 12-year-old Perl running underneath.',
      taken: 'React + .NET tool',
      notTaken: 'Maintain the Perl',
    },
    credits: tbc('The other engineer’s name, if they agree'),
  },
  {
    slug: 'conventionsuite',
    title: 'ConventionSuite GSC',
    client: 'NewGen Business Solutions',
    year: '2024',
    role: 'Senior Lead, team of three',
    team: 'Three developers',
    outcome:
      'Launched with general service contractors; shipped as a NetSuite SuiteApp.',
    outcomeSource: 'conventionsuite.com',
    figure: null,
    image: null,
    link: { href: 'https://conventionsuite.com', label: 'conventionsuite.com' },
    context:
      'General service contractors run the service contracts and exhibitor orders behind every trade show, and they needed it inside Oracle NetSuite. I owned the architecture as Senior Lead at NewGen in 2024.',
    constraint:
      'It had to live inside each customer’s NetSuite account and install through NetSuite’s own bundle network.',
    cover: {
      view: 'System',
      units: '—',
      kind: 'flow',
      stages: [
        'Exhibitor orders',
        'Next.js app',
        'Oracle NetSuite',
        'SuiteApp bundle',
      ],
      measure: null,
      desc: 'Exhibitor orders flow into a Next.js application backed by Oracle NetSuite, packaged with the SuiteCloud SDK and distributed as a SuiteApp bundle.',
    },
    decision: {
      headline: 'One SuiteApp, not one install per client.',
      body: 'We packaged it with the SuiteCloud SDK and shipped through the bundle network.',
      taken: 'SuiteApp bundle',
      notTaken: 'Custom install each',
      /* Inferred from the record, not confirmed: shown with a marker. */
      pending: 'Alec to confirm this was the fork',
    },
    credits: tbc('The two other developers on the team'),
  },
  {
    slug: 'honeywell-laptop-imaging',
    title: 'VB Remote Sat',
    client: 'Honeywell Aerospace',
    year: '2020',
    role: 'Sole engineer',
    team: 'Built alone, rolled out to desktop support worldwide',
    outcome: 'On a 36-laptop day, 26 finished instead of 12.',
    outcomeSource: 'Alec’s count on a 36-laptop day; 100+ techs trained',
    figure: { value: '26', unit: 'of 36 laptops a day' },
    image: null,
    context:
      'At Honeywell Aerospace headquarters 10 to 30 laptops reached IT every day, and each had to be imaged and set up the same day. On a 36-laptop day the old process finished 12.',
    constraint: 'Every laptop had to be ready the day it arrived.',
    cover: {
      view: 'Laptops per day',
      units: 'Laptops',
      kind: 'bars',
      scaleMax: 36,
      capacity: 36,
      bars: [
        { label: 'By hand', min: 12, max: 12 },
        { label: 'VB Remote Sat', min: 26, max: 26 },
      ],
      desc: 'Laptops finished on a 36-laptop day: 12 by hand, 26 with VB Remote Sat.',
    },
    decision: {
      headline: 'Automate the setup, not the queue.',
      body: 'I automated imaging and every setup step across several remote sessions at once, in minutes instead of hours.',
      taken: 'Automate imaging',
      notTaken: 'Image by hand',
    },
    credits:
      'Built by Alec; rolled out to desktop support teams across the globe.',
  },
  {
    slug: 'authjs-netsuite-provider',
    title: 'Auth.js NetSuite provider',
    client: 'Open source, personal',
    year: '2023',
    role: 'Sole author',
    team: 'Solo, contributed upstream',
    outcome: 'Merged into Auth.js for the v5 release.',
    outcomeSource: 'authjs.dev provider docs',
    figure: null,
    image: null,
    link: {
      href: 'https://authjs.dev/getting-started/providers/netsuite?framework=next-js',
      label: 'authjs.dev',
    },
    context:
      'Hybrid NetSuite applications had no standard way to sign users in through NetSuite. In 2023 I wrote a NetSuite provider for Auth.js.',
    constraint:
      'A provider merged upstream has to meet a maintainer’s bar, not mine.',
    cover: {
      view: 'Sign-in flow',
      units: '—',
      kind: 'flow',
      stages: ['Next.js app', 'Auth.js', 'NetSuite provider', 'NetSuite OAuth'],
      measure: null,
      desc: 'A Next.js application signs in through Auth.js, which hands off to the NetSuite provider and NetSuite OAuth.',
    },
    decision: {
      headline: 'Contribute it upstream.',
      body: 'I merged the provider into Auth.js itself so every NetSuite team gets it, instead of keeping a private fork.',
      taken: 'Merge upstream',
      notTaken: 'Private fork',
    },
    credits: 'Written by Alec; reviewed and merged by the Auth.js maintainers.',
  },
]

export const workBySlug = (slug) => WORK.find((w) => w.slug === slug)

export function nextWork(slug) {
  const i = WORK.findIndex((w) => w.slug === slug)
  return WORK[(i + 1) % WORK.length]
}
