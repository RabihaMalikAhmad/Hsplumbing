import Image from "next/image";
import { Icon } from "@/components/icons";
import { BookingProvider } from "@/components/BookingContext";
import { BookingTool } from "@/components/BookingTool";
import { StepsPanel } from "@/components/StepsPanel";
import { JobGrid } from "@/components/JobGrid";
import { EmergencyPopup } from "@/components/EmergencyPopup";

export default function Home() {
  return (
    <BookingProvider>
      <div className="topbar">
        <div className="wrap">
          <div className="brand">
            Reehal <span>Plumbing &amp; Heating</span>
          </div>
          <nav>
            <a href="#happens">What happens</a>
            <a href="#fixes">What he fixes</a>
            <a href="#reviews">Reviews</a>
          </nav>
          <a className="header-call" href="tel:07857873515">
            <Icon name="phone" size={16} />
            Call Harpreet
          </a>
        </div>
      </div>

      <div className="mobile-bar">
        <a className="mb-call" href="tel:07857873515">Call</a>
        <a className="mb-book" href="#booking">Book</a>
      </div>

      <EmergencyPopup />

      <section className="hero-split" id="booking">
        <div className="wrap">
          <h1>Know exactly when your plumber&apos;s coming.</h1>
          <p className="lead">Pick a time below and watch what happens next. Harpreet texts you at every step.</p>
          <BookingTool />
        </div>
      </section>

      <div className="trust-strip">
        <div className="wrap">
          <div className="trust-item">
            <Icon name="shield" size={88} strokeWidth={1.3} />
            <strong>Gas Safe</strong>
            <span>Number 658223</span>
          </div>
          <div className="trust-item">
            <Icon name="star" size={88} strokeWidth={1.3} />
            <strong>5.0 on Google</strong>
            <span>From 4 reviews</span>
          </div>
          <div className="trust-item">
            <Icon name="clock" size={88} strokeWidth={1.3} />
            <strong>24/7 call-outs</strong>
            <span>For emergencies</span>
          </div>
          <div className="trust-item">
            <Icon name="pound" size={88} strokeWidth={1.3} />
            <strong>Price first</strong>
            <span>Agreed before he starts</span>
          </div>
        </div>
      </div>

      <section className="section alt" id="happens">
        <div className="wrap">
          <h2>What happens after you book</h2>
          <StepsPanel />
        </div>
      </section>

      <section className="section" id="fixes">
        <div className="wrap">
          <h2>Tap what&apos;s broken</h2>
          <JobGrid />
        </div>
      </section>

      <section className="section" id="reviews">
        <div className="wrap">
          <div className="review-feature">
            <div className="review-photos">
              <div className="rp rp-wide">
                <Image src="/gallery/boiler-swap-after.jpg" alt="Recently installed combi boiler" fill style={{ objectFit: "cover" }} />
              </div>
              <div className="rp">
                <Image src="/gallery/worcester-combi-cheltenham.jpg" alt="Boiler pipework installed in a period property" fill style={{ objectFit: "cover" }} />
              </div>
            </div>
            <div className="review-quote">
              <blockquote>&quot;He came out for the emergency call out really quickly.&quot;</blockquote>
              <cite>Noor Khan, Google review. Photos from one of Harpreet&apos;s boiler jobs.</cite>
            </div>
          </div>
        </div>
      </section>

      <section className="emergency-band">
        <div className="wrap">
          <Icon name="phone" size={56} />
          <h2>Water everywhere? Skip the calendar.</h2>
          <a className="btn-primary" href="tel:07857873515">Call 07857 873515</a>
        </div>
      </section>

      <footer className="bottom">
        <div className="wrap">
          <span>Smethwick, Birmingham, West Bromwich, Oldbury &amp; Edgbaston</span>
          <span>Gas Safe 658223</span>
        </div>
      </footer>
    </BookingProvider>
  );
}
