export const site = {
  name: "M.V.TECHNICS",
  shortName: "MVT",
  tagline: "Precision valve & machined components for critical applications",
  description:
    "M.V.TECHNICS is a specialized valve manufacturing enterprise actively involved in Oil, Gas, Petrochemical, Engineering & Manufacturing Industries. Manufacturers of high integrity, safety-critical machined components like valve and actuator stems, shafts and more.",
  url: "https://mvtechnics.in",
  certification: "ISO 9001 : 2015",
  anniversary: "20th Anniversary",
  address: {
    line1: "#B-54, Dyvasandra Industrial Estate, ITI Ancillary,",
    line2: "Mahadevapura Post, White Field Road,",
    city: "Bangalore - 560048",
    full: "#B-54, Dyvasandra Industrial Estate, ITI Ancillary, Mahadevapura Post, White Field Road, Bangalore-560048",
  },
  emails: ["support@mvtechnics.in", "admin@mvtechnics.in"],
  phones: [
    { label: "+91 80 4116 3212", href: "tel:+918041163212" },
    { label: "+91 96866 87624", href: "tel:+919686687624" },
  ],
  phoneNote: "+91 96866 87624, 25, 26, 27, 28",
  mapEmbed:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d7775.231751467435!2d77.68285777631316!3d12.996402830350709!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae110cf0c9fd7b%3A0xae95bcf10465f185!2sM+V+Technics!5e0!3m2!1sen!2sin!4v1557487687565!5m2!1sen!2sin",
  footerBlurb:
    "Our strength is in making Valve Components meeting radiography and other stringent testing requirements for high pressure and critical applications. We also manufacture Ball Valve Components and Gate Valve Components of very high quality.",
  credit: { name: "Excerpt Technology", url: "https://excerptech.com/" },
};

export type NavItem = { label: string; href: string };

export const mainNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about-us" },
  { label: "Our Products", href: "/products" },
  { label: "Our Machinery", href: "/our-machinery" },
  { label: "Industry & Clients", href: "/industry" },
  // { label: "Innovation", href: "/innovation" },
  { label: "Career", href: "/career" },
  { label: "Contact", href: "/contact-us" },
];

export const quickLinks: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about-us" },
  { label: "Our Products", href: "/products" },
  { label: "Our Machinery", href: "/our-machinery" },
  { label: "Manufacturing & Facilities", href: "/manufacturing-facilities" },
  { label: "Design & Development", href: "/research-development" },
  { label: "Industry & Clients", href: "/industry" },
  { label: "Innovation", href: "/innovation" },
  { label: "Career", href: "/career" },
  { label: "Contact", href: "/contact-us" },
];
