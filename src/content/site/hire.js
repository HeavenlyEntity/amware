/* /hire, "For hiring managers and recruiters": the page's own words, in one
   place. Every line is from the approved messaging plan (sections 6.6, 6.7
   and 6.8) or the public resume. Add no experience, metric, client or date
   that is not in one of those two.

   The phone number lives here and on /hire only (owner decision in the
   plan): it is a virtual number, kept off the footer and the contact page
   to limit scraping. */

import { identity } from './identity'

export const HIRE = {
  eyebrow: 'For hiring managers and recruiters',
  title:
    'Hiring a fractional CTO, interim VP Engineering or contract engineering leader?',
  intro:
    'I lead engineering as a fractional CTO, interim VP Engineering or contract engineering leader. I modernize the software a business runs on: the B2B SaaS it sells, and the internal platforms its team lives in. Below is what you need to decide in two minutes whether we should talk.',

  pains: [
    {
      pain: 'Releases take too long, and nobody wants to touch the oldest code.',
      proof:
        'At NewGen I built the CI/CD pipeline that cut each NetSuite SuiteApp release from about 2 hours to about 40 minutes.',
    },
    {
      pain: 'Manual scheduling and handoffs eat engineering time.',
      proof:
        'At Charles Schwab I was one of two engineers who replaced 12-year-old Perl scripts with a React and .NET tool used by 30+ application teams, cutting scheduling from 1 to 2 hours to 5 to 10 minutes.',
    },
    {
      pain: 'The board asks about AI and engineering has no plan.',
      proof:
        'At EdenKode I designed AI workflows where a human approves every investor-facing score. The Investor Readiness platform is in live beta.',
    },
  ],

  /* The Contact, Resume and Profiles rows carry links, so the page renders
     them itself after these. */
  glance: [
    {
      term: 'Roles',
      detail:
        'Fractional CTO, interim CTO, interim VP Engineering or Head of Engineering',
    },
    {
      term: 'Engagement types',
      detail:
        'Fractional retainer, part-time, contract (corp-to-corp), technical due diligence',
    },
    {
      term: 'Contracting',
      detail:
        'I send an invoice for the retainer. The agreement follows payment. If you want a proposal or statement of work, I will send one. Billing is through AMWARE Technologies LLC.',
    },
    {
      term: 'Hours',
      detail: '20 hours a week for fractional and contract work',
    },
    {
      term: 'Availability',
      detail:
        '9am-5pm Monday through Friday, Arizona time (MST all year). Start immediately or in two weeks.',
    },
    {
      term: 'Location and time zone',
      detail:
        'Phoenix, AZ. Remote across the US. Onsite in the Phoenix metro. Arizona stays on Mountain Standard Time all year, so it matches Pacific time in summer and Mountain time in winter.',
    },
    { term: 'Work authorization', detail: 'US Citizen' },
    { term: 'Rates', detail: 'Depend on scope' },
    {
      term: 'Start',
      detail:
        'Book a 30-minute intro call, then a 30-day technology diagnostic. The retainer is shaped by that diagnostic and the roadmap.',
    },
    { term: 'Reply time', detail: '24-48 hours' },
  ],

  contact: {
    email: identity.email,
    phone: '(424) 626-8521',
    phoneHref: 'tel:+14246268521',
    hours:
      '9am-5pm Monday through Friday, Arizona time (MST). I reply within 24-48 hours.',
    profiles: [
      /* Shown as the network's icon beside the username. */
      { network: 'LinkedIn', username: 'amware', href: identity.linkedin },
      {
        network: 'GitHub',
        username: 'HeavenlyEntity',
        href: identity.github,
      },
    ],
  },

  takeOn: [
    'Legacy modernization and technical debt reduction',
    'AI strategy and LLM integration with human approval steps',
    'CI/CD and release automation',
    'Architecture review and technical due diligence',
    'Engineering hiring, mentoring and OKRs',
    'Build vs buy and vendor decisions',
  ],

  howIWork: [
    'I start inside your codebase with an architecture review and explain the risks in plain language for leadership.',
    'I work the plan with your own engineers, not around them.',
    'I ship code alongside your team during the engagement, about 20 hours a week.',
    'I set goals with OKRs tied to business strategy (EdenKode).',
    'I now build project management for the client’s team, plus analytics for A/B testing, feature flags and cost tracking, into the plan from day one. That is the lesson from the rescue story below.',
  ],

  ninety: {
    title: 'Sample first 90 days, shaped by the diagnostic',
    phases: [
      {
        days: 'Days 1 to 30',
        name: 'Technology diagnostic',
        items: [
          'Architecture review',
          'Release process review',
          'A risk list in plain language',
          'A fix-first order',
          'A read on team and vendors',
          'A recommended roadmap',
        ],
      },
      {
        days: 'Days 31 to 60',
        name: 'Start the top fixes with your engineers',
        items: [
          'Code review, release automation, project management and the analytics above, put in place where they are missing',
          'The retainer shaped from what the diagnostic found',
        ],
      },
      {
        days: 'Days 61 to 90',
        name: 'Review the roadmap and hiring needs',
        items: ['Decide together to continue, change hours or hand over'],
      },
    ],
  },

  /* The rescue. The client is never named and no dollar rate appears
     (plan section 6.7). TODO(Alec): the plan lists NewGen Business Solutions
     as the employer pending your confirmation (open question 13). */
  caseStudy: {
    employer: 'NewGen Business Solutions',
    tags: [
      'C# .NET 2.0 on IIS, built in 2008',
      'Rebuilt on React and NetSuite',
    ],
    paragraphs: [
      'A landscaping redesign business was running a C# .NET 2.0 application on IIS, built in 2008. It was old and vulnerable. There was no version control and no CI/CD. The only way to roll back was a snapshot of the server.',
      'A teammate tried to fix it and made it worse. The whole application went down. The company could not run estimates or sales orders.',
      'I was asked to take over because I knew .NET. I was working a 40-hour week, and I spent about 3 hours a day on this project to stay inside the client’s budget. I stabilized the application, updated the IIS server version, and updated the app. Then I told the client the system needed to be deprecated and rebuilt from scratch.',
      'The team rebuilt it in about a year on React, with NetSuite as the backend, because the client already had NetSuite. We used what they already had access to for the database and operations. The new system gave their team and customers a much better experience, thanks to the updated design.',
    ],
    lessonLabel: 'What I do differently now:',
    lesson:
      'that engagement did not include enough project management for their teams, or proper analytics for A/B testing, feature flags and cost tracking. I build those in from day one.',
  },

  /* The two employer-side voices lead here (plan section 6.9); the quotes
     themselves are read from content/site/testimonials.js by name. */
  voices: ['Rebecca Sunda', 'Dewayne K.'],

  /* The objections, also published as FAQPage structured data, so every
     answer stays visible on the page.
     TODO(Alec): the plan still has open lines here and they are left out
     until you answer them: how the 20 hours sit beside EdenKode and Kingdom
     Kode week to week (open question 5), the conflict-of-interest line
     (6), and named references (9). The scope answer is the plan's draft
     and is still yours to confirm (7). */
  faq: [
    {
      question: 'Will you stay, or leave to run your own company?',
      answer:
        'Fractional and interim work is my model, not a stopgap. AMWARE runs on a set number of hours and a defined first-month diagnostic, and the retainer is shaped by that diagnostic and the roadmap. I send an invoice for the retainer; the agreement follows payment. I built my career inside established companies first: 4.5 years at NewGen Business Solutions, where I was promoted to Senior Lead Software Engineer, and enterprise engineering at Charles Schwab.',
    },
    {
      question: 'You run other companies. Who gets your time?',
      answer:
        'I am CTO of EdenKode, I run AMWARE, and I co-lead Kingdom Kode, a software and AI studio, with a second managing partner. I also have my own apps, including Gearz (pre-launch), Chamoji (live beta) and MiPi. Hours for your engagement are 20 hours a week, written into the agreement, during 9am-5pm Monday through Friday, Arizona time.',
    },
    {
      question: 'What will you own, and what will you not?',
      answer:
        'I own: architecture, technical roadmap, vendor and build-vs-buy decisions, engineering standards, release process. I advise and support: hiring, team structure, performance process, board and investor technical updates. I do not: take orders without pushing back, or act as the cheapest hourly coder.',
    },
    {
      question: 'How big a team have you led?',
      answer:
        'At EdenKode I lead 20+ employees and contractors, with four department leads reporting to me and front-end, back-end, QA and security pods. I own a technology budget of up to $650K that covers APIs, salaries, contractors and infrastructure. Earlier: a patch-scheduling platform used by 30+ application teams at Schwab (I was one of two engineers), about 1,800 IT staff trained worldwide at Honeywell Aerospace, and about 44 client accounts moved to managed NetSuite bundles at NewGen. These numbers fit a founder-led company of about 10 to 100 people. I will not stretch them.',
    },
    {
      question: 'Can I check this?',
      answer:
        'Yes. Merged work in Oracle’s SuiteCloud SDK (PR #865, live) and Auth.js (PR #8865) is public on GitHub. NewGen and Schwab are checkable employers. EdenKode Investor Readiness and Chamoji are in live beta.',
    },
  ],

  stack: 'Next.js, TypeScript, PostgreSQL, AWS',
}
