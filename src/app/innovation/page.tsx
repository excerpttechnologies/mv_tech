import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import { getPublicSectionSettings } from "@/lib/settings";
import PageHero from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "Innovation",
  description:
    "Our strong tradition of innovation helps us to continually deliver value to our customers.",
};

const galleryImages = [
  "1.jpg",
  "2.jpg",
  "3.jpg",
  "4.jpg",
  "5.jpg",
  "6.jpg",
  "7.jpg",
];

export default async function InnovationPage() {
  const settings = await getPublicSectionSettings();

  if (!settings.innovationEnabled) {
    notFound();
  }

  return (
    <>
      <PageHero
        eyebrow="Innovation"
        title="Innovation"
        text="Our strong tradition of innovation helps us to continually deliver value to our customers."
        crumbs={[{ label: "Innovation" }]}
        image="/images/innovation/1.jpg"
      />

      <section className="section bg-white">
        <div className="container-x">
          <span className="eyebrow">Our approach</span>

          <h2 className="heading-lg mt-4 text-ink-900">
            Technology has changed the game
          </h2>

          <div className="mt-8 space-y-5">
            <p className="prose-muted">
              Technology has changed the game. Today, every company, in every
              sector is vulnerable to competition and disruption. The power
              has shifted from companies to consumers, and markets are
              changing. It&apos;s an exciting time for small, nimble companies.
              But for the big incumbents, it&apos;s terrifying. Or at least it
              should be. The little guys are coming to eat your lunch. They
              are more innovative, creative, and faster. Startups are scaling
              at a global level. The good companies know this, and are
              fighting back with R&amp;D Groups, Labs, and Innovation Teams of
              their own. But it&apos;s not enough to simply put the same people
              in a different room, arm them with Post-It notes and Sharpies,
              and hope for the best.
            </p>

            <p className="prose-muted">
              Our engineering expertise sets us apart with a combination of
              technical knowledge, engineering design capability, application
              experience and innovative custom-designed products to deliver
              safe, reliable and durable solutions.
            </p>

            <p className="prose-muted">
              Developing and launching new businesses requires a platform.
              Teams need to work in a new way, and be led, staffed, and
              measured differently. Let&apos;s explore some of the big components
              of the platform for delivering innovation.
            </p>

            <p className="prose-muted">
              Our strong tradition of innovation helps us to continually
              deliver value to our customers. We listen to and collaborate
              with our customers to identify the products they not only want,
              but need. We constantly build upon our history of proven
              innovation with new products that drive efficiencies. At the
              same time our ongoing development programme ensures current
              products are continuously improved throughout their life cycle.
            </p>

            <p className="prose-muted">
              The Unique, Unbeatable CAM Solution that Provides You with the
              Best Value & Makes You the Most Money! SolidCAM is the leading
              Integrated CAM software – seamlessly integrated into SOLIDWORKS
              and Autodesk Inventor. SolidCAM is the only CAM with the
              unmatched, patented iMachining solution. SolidCAM & iMachining
              provide unbelievable savings and increased efficiency in your
              CNC milling operations, resulting in profits and success for
              our customers worldwide.
            </p>
          </div>
        </div>
      </section>

      <section className="section bg-slate-50">
        <div className="container-x">
          <span className="eyebrow">Gallery</span>

          <h2 className="heading-lg mt-4 text-ink-900">
            Innovation in practice
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {galleryImages.map((image, index) => (
              <div
                key={image}
                className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-white"
              >
                <Image
                  src={`/images/innovation/${image}`}
                  alt={`Innovation ${index + 1}`}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
