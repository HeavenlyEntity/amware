import { Hero } from '@/components/landing/hero'
import { TwoLanes } from '@/components/landing/two-lanes'
import { ThreeWays } from '@/components/landing/three-ways'
import { ProofBand } from '@/components/landing/proof-band'
import { Features } from '@/components/landing/features'
import { Stats } from '@/components/landing/stats'
import { Testimonials } from '@/components/landing/testimonials'
import { Pricing } from '@/components/landing/pricing'
import { FAQ } from '@/components/landing/faq'
import { FinalCTA } from '@/components/landing/final-cta'
import { MasterpieceInterlude } from '@/components/landing/glyph-matrix/masterpiece-interlude'

/* Homepage sequencing: the role-first Hero, who Alec helps (Two Lanes),
   how to work with him (Three Ways), checkable Proof, then the template's
   Features, Stats, Testimonials, Pricing, FAQ and Final CTA. The AMWARE
   creed closes the site from the footer (see components/Footer.jsx).

   "How We Ship" (landing/how-it-works.jsx, with its fig.01 to fig.03 in
   ship-figures.jsx) is no longer rendered: fig.03 carried the unlabeled
   "99.98% uptime" and "+38% traffic" readout. Both files are kept, unused.
   The earlier terminal-cover-sheet homepage is in HomeContent.legacy.jsx. */

export default function HomeContent({ kits = [], services = [] }) {
  return (
    /* Each section brings 24px of side padding, which is the whole gutter on a
       phone. From `sm` the page frame sits 32px in from the viewport and from
       `lg` 64px, so the wrapper adds the difference plus breathing room and
       no section's cards or text can cross the frame line. */
    <div className="amw sm:px-6 lg:px-16">
      <Hero />
      <TwoLanes />
      <ThreeWays />
      <ProofBand />
      <Features />
      <Stats />
      <Testimonials />
      <Pricing kits={kits} services={services} />
      <FAQ />
      <FinalCTA />
      <MasterpieceInterlude />
    </div>
  )
}
