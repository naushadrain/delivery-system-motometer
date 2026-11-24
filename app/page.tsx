import { Navbar } from "@/components/landing/navbar";
import { Hero } from "@/components/landing/hero";
import { Stats } from "@/components/landing/stats";
import { Problems } from "@/components/landing/problems";
import { Solutions } from "@/components/landing/solutions";
import { HowItWorks } from "@/components/landing/how-it-works";
import { VendorSection } from "@/components/landing/vendor-section";
import { RiderSection } from "@/components/landing/rider-section";
import { WhyMotometer } from "@/components/landing/why-motometer";
import { NepalSection } from "@/components/landing/nepal-section";
import { Benefits } from "@/components/landing/benefits";
import { Testimonials } from "@/components/landing/testimonials";
import { Cta } from "@/components/landing/cta";
import { About } from "@/components/landing/about";
import { Contact } from "@/components/landing/contact";
import { Footer } from "@/components/landing/footer";

export default function Home() {
    return (
        <div className="flex min-h-screen flex-col overflow-x-clip">
            <Navbar />

            <main className="flex-1 [&>section[id]]:scroll-mt-22 sm:[&>section[id]]:scroll-mt-24">
                <Hero />
                <Stats />
                <Problems />
                <Solutions />
                <HowItWorks />
                <VendorSection />
                <RiderSection />
                <WhyMotometer />
                <NepalSection />
                <Benefits />
                <Testimonials />
                <Cta />
                <About />
                <Contact />
            </main>

            <Footer />
        </div>
    );
}
