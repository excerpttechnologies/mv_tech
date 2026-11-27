/** A category slug, e.g. "valve". Categories are managed in the admin panel. */
export type ProductCategory = string;

export type Category = {
  slug: string;
  title: string;
  /** Short label used in eyebrows, e.g. "Valve" in "Valve components". */
  short: string;
  blurb: string;
};

export type Product = {
  id?: string;
  slug: string;
  name: string;
  category: ProductCategory;
  image: string;
  thumb?: string;
  description: string[];
  benefits: string[];
  /** Shown on the public website. Hidden products are only listed in the admin panel. */
  visible?: boolean;
};

/**
 * Initial categories. Seeded into MongoDB on first run; after that categories
 * are managed from the admin panel. Also the fallback when the database is down.
 */
export const seedCategories: Category[] = [
  {
    slug: "industrial",
    title: "Industrial Components",
    short: "Industrial",
    blurb: "Material handling and general-purpose engineered components built for long service life.",
  },
  {
    slug: "valve",
    title: "Valve Components",
    short: "Valve",
    blurb: "High integrity, safety-critical machined components for valves and actuators.",
  },
  {
    slug: "new",
    title: "New Items",
    short: "New",
    blurb: "Our latest additions: tooling, precision spares and customised solutions.",
  },
];

/**
 * Initial catalogue. Seeded into MongoDB on first run; after that products are
 * managed from the admin panel. Also used as a read-only fallback when the
 * database is not configured or unreachable.
 */
export const seedProducts: Product[] = [
  // ---------- Industrial Components ----------
  {
    slug: "stem-clamps",
    name: "Stem Clamps",
    category: "industrial",
    image: "/images/inner-products/stem-clamp.jpg",
    description: [
      "We are one of the trusted manufacturers of a wide range of Stem Clamps. Our Stem Clamps are manufactured from high grade raw material and provide long service life. These are used as material handling equipment to transfer crushed materials from one place to another.",
    ],
    benefits: ["Easy to Use", "Trouble Free Service", "Compact Design"],
  },
  {
    slug: "impeller-wear-rings",
    name: "Impeller Wear Rings",
    category: "industrial",
    image: "/images/inner-products/impeller-wearing-rings.jpg",
    description: [
      "We are instrumental in providing a superior quality range of Impeller Wearing Rings in standard sizes that are easy to use. Our products are made of superior grade materials which are sourced from reliable vendors. They are convenient to use, advanced in variety, superior in performance and are used on a large market scale. We provide them at the most attractive price range.",
    ],
    benefits: ["Strong", "Sustainable", "Secure"],
  },
  {
    slug: "clevis-hooks",
    name: "Clevis Hooks",
    category: "industrial",
    image: "/images/inner-products/clevis-hook.jpg",
    description: [
      "We offer high quality Clevis Hooks that can easily handle heavy loads when attached to the chain assembly. These hooks can be easily installed using a screwdriver or pair of pliers. The clevis pins and spring latch provide added safety. Designed & developed in compliance with set industrial parameters, our range of clevis encompasses farm screw pin clevis, farm utility clevis, farm double clevis and other general purpose clevis.",
    ],
    benefits: [
      "Forged carbon steel",
      "Clear zinc plated finish",
      "For use with Grade 30 & Grade 40 chains",
    ],
  },
  {
    slug: "end-post-base",
    name: "End Post Base",
    category: "industrial",
    image: "/images/inner-products/end-post-base.jpg",
    description: [
      "We present an exclusive range of curtain fittings like brass curtain fittings, brass curtain holders and decorative curtain holders, that showcase fine workmanship and quality. We manufacture, export and supply fittings that are available in various innovative designs; these add a majestic feel to the interiors. These have been developed in compliance with international quality standards.",
    ],
    benefits: ["Fine quality", "Safe in use", "Available in different sizes"],
  },

  // ---------- Valve Components ----------
  {
    slug: "piston-rods",
    name: "Piston Rods",
    category: "valve",
    image: "/images/inner-products/piston-rods.jpg",
    thumb: "/images/products-new/piston-rods.jpg",
    description: [
      "With the valuable assistance of a skilled team of professionals, we are engaged in offering an extensive range of high quality Hydraulic Piston Rods. Our technical knowledge & industrial experience assist us to present a wide segment of Hydraulic Cylinder Piston Rods. As our offered piston rods remain in great demand across the market, these are made available in various sizes and specifications as per the different preferences of our clients. Our offered products are manufactured utilizing advanced machines in accordance with universally accepted norms.",
    ],
    benefits: [
      "Material: All kinds of metals (Specialized in Stainless Steel)",
      "Diameter Size: 5mm to 900mm",
      "Length: Up to 7 Meters",
    ],
  },
  {
    slug: "yoke-pins",
    name: "Yoke Pins",
    category: "valve",
    image: "/images/inner-products/yoke-pins.jpg",
    thumb: "/images/products-new/yoke-pins.jpg",
    description: [
      "These Yoke Pins are made from very high quality raw material which ensures high durability at the user end. Available in a standard range, these Yoke Pins can be availed in customized forms as required by clients.",
    ],
    benefits: [],
  },
  {
    slug: "guide-rod",
    name: "Guide Rod",
    category: "valve",
    image: "/images/inner-products/guide-rod.jpg",
    thumb: "/images/products-new/guide-rods.jpg",
    description: [
      "A clamp is a fastening device used to hold or secure objects tightly together to prevent movement or separation through the application of inward pressure.",
    ],
    benefits: ["Dimensional accuracy", "Corrosion-resistance", "Fine finish"],
  },
  {
    slug: "actuator-stem",
    name: "Actuator Stem",
    category: "valve",
    image: "/images/inner-products/actuator-stem.jpg",
    thumb: "/images/products-new/actuator-stem.jpg",
    description: [
      "We are offering actuator stems for linear motion valves to our valuable clients. These actuators are available in different size and design specifications to meet the exact requirements of our customers. Our range of actuators is known for precision, durability, and easy operation.",
    ],
    benefits: ["Process engineering", "Chemistry, petrochemistry"],
  },
  {
    slug: "split-collars",
    name: "Split Collars",
    category: "valve",
    image: "/images/inner-products/split-collars.jpg",
    thumb: "/images/products-new/split-collars.jpg",
    description: [
      "Split Collars are designed for in-situ repair of damaged pipe lines. The joint is supplied in splits and can be assembled directly on the longitudinal or circumferential cracks in a pipeline to encase the damaged portion without interruption in the supply.",
    ],
    benefits: ["Quality product", "Fine Finish", "Light in Weight"],
  },
  {
    slug: "gear-shaft",
    name: "Gear Shafts",
    category: "valve",
    image: "/images/inner-products/gear-shafts.jpg",
    thumb: "/images/products/gear-shafts.jpg",
    description: [
      "We hold expertise in offering our clients a wide range of Automobile Gear Shafts that are manufactured with utmost accuracy. We offer them in different standard sizes and dimensions and they are performance oriented.",
    ],
    benefits: ["High quality", "Cost effective", "Excellent performance"],
  },
  {
    slug: "shafts-manufacturing",
    name: "Shafts Manufacturing",
    category: "valve",
    image: "/images/inner-products/shafts-manufacturing.jpg",
    description: [
      "Owing to the expertise of our skilled and experienced professionals, we are able to offer an extensive range of Industrial Shafts.",
    ],
    benefits: ["Low maintenance", "Robust", "Highly demanded"],
  },
  {
    slug: "pistons",
    name: "Pistons",
    category: "valve",
    image: "/images/inner-products/pistons.jpg",
    description: [
      "With the help of our professionals we are offering a broad range of Pistons. These pistons are manufactured using world class steel with a high level of precision and cutting edge technology.",
    ],
    benefits: ["Anti-abrasive", "Hassle free functionality", "Strong construction"],
  },
  {
    slug: "castings",
    name: "Castings",
    category: "valve",
    image: "/images/inner-products/castings.jpg",
    description: [
      "We are counted among the recognized firms engaged in offering quality assured Valve Castings. These valves are manufactured by making use of supreme quality raw material, which is procured from the most reliable vendors of the market. Apart from this, we offer these valves in different specifications that help in fulfilling the variegated requirements of our clients.",
    ],
    benefits: [
      "Accurate dimensions",
      "Rugged construction",
      "Durability",
      "Simple fitting",
    ],
  },
  {
    slug: "valves-component",
    name: "Valve Components",
    category: "valve",
    image: "/images/inner-products/valve-components.jpg",
    description: [
      "Our wide range of Valve Components includes Bonnet Rings, bushes, gaskets, glands, yokes, washers, valve seats, valve inserts, thrust washers, anti extrusion rings, end covers, rings, valve stems, etc.",
    ],
    benefits: [
      "High durability and reliability",
      "Available in various specifications",
      "Made up of best grades of materials",
    ],
  },
  {
    slug: "shafts",
    name: "Shafts",
    category: "valve",
    image: "/images/inner-products/shafts.jpg",
    description: [
      "Our wide range of Valve Components includes Bonnet Rings, bushes, gaskets, glands, yokes, washers, valve seats, valve inserts, thrust washers, anti extrusion rings, end covers, rings, valve stems, etc.",
    ],
    benefits: [
      "High durability and reliability",
      "Available in various specifications",
      "Made up of best grades of materials",
    ],
  },
  {
    slug: "split-clamp-id-matching",
    name: "Split Clamp ID Matching",
    category: "valve",
    image: "/images/inner-products/split-clamp.jpg",
    description: [
      "A clamp is a fastening device used to hold or secure objects tightly together to prevent movement or separation through the application of inward pressure.",
      "A stem is the component that connects your handlebars to the frame of your bike. A threadless stem clamps around the steerer tube of your bicycle's fork whereas a quill stem inserts inside the top of the fork steerer tube and is held in place internally.",
    ],
    benefits: [
      "Weight assessment",
      "Client monitoring in real-time",
      "Physical activities",
    ],
  },

  // ---------- New Items ----------
  {
    slug: "galvanized-hook",
    name: "Galvanized Hook",
    category: "new",
    image: "/images/inner-products/glavanized-hook.jpg",
    description: [
      "We are amongst the most reputed names in the industry, offering Galvanized Hooks. Our company has been successful in winning appreciation from the clients as one of the most prominent names in the trading of Galvanized Hooks. Our reputed entity is engaged in supplying Galvanized Hooks.",
    ],
    benefits: ["Good quality product", "Excellent Finish", "Best Material"],
  },
  {
    slug: "machine-tool",
    name: "Machine Tool",
    category: "new",
    image: "/images/inner-products/machine-tools.jpg",
    description: [
      "Quality being the prime concern, we deliver a wide array of Machine Tools that are manufactured with accuracy. Our entire catalog ensures durable finishing and is functionally advanced. We are the Leading Manufacturers and Suppliers of Machine Tools.",
    ],
    benefits: [
      "Excellent quality product",
      "Providing excellent cutting",
      "Flawless finish",
    ],
  },
  {
    slug: "machine-components",
    name: "Machine Components",
    category: "new",
    image: "/images/inner-products/machine-components.jpg",
    description: [
      "We have marked a distinct and dynamic position in the market by providing a high quality array of Machining Components with various specifications. Provided components are precisely designed by our adroit professionals using quality assured raw material and innovative technology. Being a quality oriented organization, we provide these components to our clients after proper checking and assuring their counts on quality.",
    ],
    benefits: ["Easy installation", "Trouble free operation", "Less maintenance"],
  },
  {
    slug: "semi-holder-tools",
    name: "Semi Holder Tools",
    category: "new",
    image: "/images/inner-products/semi-holder-tools.jpg",
    description: [
      "We hold expertise in offering a quality assured assortment of Tool Holders. The Tool Holders we offer are recommended amongst the clients for their availability in different sizes and specifications. Moreover, we have proved our mettle in the domain, thus able to get repeat orders from the clients.",
    ],
    benefits: ["Using high grade material", "Longer performance", "Highly durable"],
  },
  {
    slug: "precision-spare-parts",
    name: "Precision Spare Parts",
    category: "new",
    image: "/images/inner-products/precision-spares.jpg",
    description: [
      "We are dedicatedly engaged in manufacturing and supplying a commendable range of Precision Spare Parts. Finding wide usage in the manufacturing of different machines, these components are highly appreciated.",
    ],
    benefits: ["High Quality", "Long Lasting", "Durable"],
  },
  {
    slug: "customised-tools",
    name: "Customised Tools",
    category: "new",
    image: "/images/inner-products/customised-tool.jpg",
    description: [
      "Our company specializes in offering our customers premium quality Customized Tools that meet the variegated and specific requirements of our customers.",
    ],
    benefits: ["High functionality", "Rust free nature", "Smooth functioning"],
  },
];

export const byCategory = <T extends { category: ProductCategory }>(list: T[], cat: ProductCategory) =>
  list.filter((p) => p.category === cat);

/** Old static-site URL slugs -> new slugs (used for redirects). */
export const legacyProductSlugs: Record<string, string> = {
  "shafts-manfacturing": "shafts-manufacturing",
};
