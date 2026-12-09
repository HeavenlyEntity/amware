/* The one statement of who Alec is and what AMWARE does. llms.txt,
   agents.md, /ai/home, about.md and the site's JSON-LD all read from here,
   so a fact changed here changes everywhere a machine reads it.

   Every line is something an assistant may repeat to a buyer. Add nothing
   Alec has not confirmed. Confirmed 2026-10-06: AMWARE Technologies LLC is
   the legal entity, Alec is its sole founder, AI consulting is sold under
   AMWARE, and builds that need a large team are delivered through Kingdom
   Kode. */

export const identity = {
  name: 'Alec Mingione',
  organization: 'AMWARE',
  legalName: 'AMWARE Technologies LLC',
  role: 'Fractional CTO and AI systems consultant',
  location: 'Phoenix, Arizona',
  serviceArea: 'Remote across the United States; based in Phoenix, Arizona',
  email: 'amware.develop@gmail.com',
  linkedin: 'https://www.linkedin.com/in/amware/',
  github: 'https://github.com/HeavenlyEntity',
  x: 'https://x.com/AmwareDotDev',
  instagram: 'https://www.instagram.com/amware.dev/',
  education: {
    credential: 'MBA',
    institution: 'Woolf University',
    completed: '2026-02',
  },
  /* How he can be engaged. Confirmed by Alec 2026-12-04 and identical to the
     public resume and /hire; change all three together. */
  engagement: {
    types:
      'Fractional retainer, part-time or interim leadership, contract (corp-to-corp), technical due diligence',
    hours: '20 hours a week',
    availability:
      '9am-5pm Monday through Friday, Arizona time (MST all year, no daylight saving). Start immediately or in two weeks.',
    workAuthorization: 'US Citizen',
    replyTime: '24-48 hours',
    status:
      'EdenKode Investor Readiness and Chamoji are in live beta. Oracle NetSuite SuiteCloud SDK PR #865 is merged and live.',
  },
  summary:
    'Alec Mingione is a Phoenix-based fractional CTO and AI systems consultant. Through AMWARE Technologies LLC he gives founders and growing companies senior technical leadership: software architecture, AI systems, and Next.js, React and TypeScript engineering. Builds that need a full team are delivered with Kingdom Kode, the studio he co-founded.',
}
