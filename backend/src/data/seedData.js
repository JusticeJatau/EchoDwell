export const seedImages = {
  hero: "/assets/images/hero_modern_residence_1797413434024.jpg",
  owner: "/assets/images/owner_property_walkthrough_1797413434054.jpg",
  compound: "/assets/images/listing_compound_courtyard_1797413434241.jpg",
  duplex: "/assets/images/listing_duplex_interior_1797413436960.jpg",
  terrace: "/assets/images/listing_terrace_home_1797413435195.jpg",
  studio: "/assets/images/listing_studio_apartment_1797413436530.jpg",
};

export const seedProperties = [
  {
    _id: "660000000000000000000101",
    title: "Nayi Nawa Courtyard Residence",
    slug: "nayi-nawa-courtyard-residence",
    description:
      "Quiet gated compound off Gujba Road with paved interlocking grounds, dedicated borehole water supply, and clear annual charges. Ideal for families and working professionals seeking predictable tenancy terms.",
    managementType: "owner",
    propertyType: "compound",
    location: {
      state: "Yobe",
      city: "Damaturu",
      area: "Nayi Nawa",
      landmark: "Near Federal Polytechnic Road",
      publicAddress: "Nayi Nawa Layout, Damaturu, Yobe",
      geo: { type: "Point", coordinates: [11.9608, 11.747] },
    },
    amenities: ["Gated compound", "Borehole water", "Paved parking", "Perimeter fence"],
    utilities: {
      electricity: "Prepaid meter per unit",
      water: "Borehole with overhead tanks",
      roadAccess: "Tarred access road",
      security: "24-hour gate security",
    },
    media: [
      { type: "image", url: seedImages.compound },
      { type: "image", url: seedImages.duplex },
      { type: "image", url: seedImages.studio },
    ],
    units: [
      {
        _id: "660000000000000000001101",
        name: "2-Bedroom Courtyard Flat",
        type: "flat",
        bedrooms: 2,
        bathrooms: 2,
        toilets: 3,
        totalUnits: 4,
        availableUnits: 2,
        rentAmount: 550000,
        rentPeriod: "annually",
        fees: { agency: 55000, legal: 25000, caution: 50000, service: 30000 },
        furnishing: "unfurnished",
        status: "available",
      },
      {
        _id: "660000000000000000001102",
        name: "Self-Contained Studio",
        type: "self-contained",
        bedrooms: 1,
        bathrooms: 1,
        toilets: 1,
        totalUnits: 6,
        availableUnits: 3,
        rentAmount: 280000,
        rentPeriod: "annually",
        fees: { agency: 28000, legal: 15000, caution: 30000, service: 20000 },
        furnishing: "semi-furnished",
        status: "available",
      },
    ],
    listingStatus: "published",
    promotion: { type: "featured" },
    views: 142,
    saves: 19,
  },
  {
    _id: "660000000000000000000102",
    title: "Jabi Lakeview Terrace Homes",
    slug: "jabi-lakeview-terrace-homes",
    description:
      "Well-lit 3-bedroom terrace homes in Jabi with private balconies, fitted kitchen cabinetry, and reliable power backup. Managed by an EchoDwell-verified agency with documented fee breakdowns.",
    managementType: "agency",
    propertyType: "house",
    location: {
      state: "FCT",
      city: "Abuja",
      area: "Jabi",
      landmark: "Off Alex Ekwueme Way",
      publicAddress: "Jabi District, Abuja, FCT",
      geo: { type: "Point", coordinates: [7.4233, 9.0643] },
    },
    amenities: ["Fitted kitchen", "Private balcony", "Backup inverter ready", "Dedicated parking"],
    utilities: {
      electricity: "AEDC Band A + estate backup",
      water: "FCT Water Board + borehole",
      roadAccess: "Paved estate avenue",
      security: "Uniformed estate guards",
    },
    media: [
      { type: "image", url: seedImages.terrace },
      { type: "image", url: seedImages.duplex },
    ],
    units: [
      {
        _id: "660000000000000000001201",
        name: "3-Bedroom Terrace Duplex",
        type: "house",
        bedrooms: 3,
        bathrooms: 3,
        toilets: 4,
        totalUnits: 3,
        availableUnits: 2,
        rentAmount: 3800000,
        rentPeriod: "annually",
        fees: { agency: 380000, legal: 190000, caution: 250000, service: 180000 },
        furnishing: "semi-furnished",
        status: "available",
      },
    ],
    listingStatus: "published",
    promotion: { type: "spotlight" },
    views: 318,
    saves: 47,
  },
  {
    _id: "660000000000000000000103",
    title: "Lekki Phase 1 Sunlit Loft",
    slug: "lekki-phase-1-sunlit-loft",
    description:
      "Double-height modern flat with oak stair detailing, floor-to-ceiling windows, and quiet residential street access. Free scheduled inspections are available Tuesday through Saturday.",
    managementType: "agency",
    propertyType: "flat",
    location: {
      state: "Lagos",
      city: "Lagos",
      area: "Lekki Phase 1",
      landmark: "Off Admiralty Way",
      publicAddress: "Lekki Phase 1, Lagos",
      geo: { type: "Point", coordinates: [3.4733, 6.4474] },
    },
    amenities: ["Double-height living", "24/7 Estate security", "Treated water", "Fitted wardrobes"],
    utilities: {
      electricity: "Dedicated prepaid meter",
      water: "Reverse-osmosis treatment plant",
      roadAccess: "Interlocked street",
      security: "Access-controlled estate gate",
    },
    media: [
      { type: "image", url: seedImages.duplex },
      { type: "image", url: seedImages.hero },
    ],
    units: [
      {
        _id: "660000000000000000001301",
        name: "2-Bedroom Sunlit Loft",
        type: "flat",
        bedrooms: 2,
        bathrooms: 2,
        toilets: 3,
        totalUnits: 2,
        availableUnits: 1,
        rentAmount: 4500000,
        rentPeriod: "annually",
        fees: { agency: 450000, legal: 225000, caution: 300000, service: 250000 },
        furnishing: "semi-furnished",
        status: "available",
      },
    ],
    listingStatus: "published",
    promotion: { type: "boost" },
    views: 274,
    saves: 38,
  },
  {
    _id: "660000000000000000000104",
    title: "Wuse II Garden Studio Suites",
    slug: "wuse-ii-garden-studio-suites",
    description:
      "Compact, thoughtfully finished self-contained suites overlooking a shaded courtyard garden. Built-in timber storage, stone kitchenette counter, and transparent monthly or annual options.",
    managementType: "owner",
    propertyType: "self-contained",
    location: {
      state: "FCT",
      city: "Abuja",
      area: "Wuse II",
      landmark: "Near Aminu Kano Crescent",
      publicAddress: "Wuse II, Abuja, FCT",
      geo: { type: "Point", coordinates: [7.4793, 9.0765] },
    },
    amenities: ["Garden courtyard", "Built-in wardrobe", "Kitchenette", "Quiet street"],
    utilities: {
      electricity: "Prepaid sub-meter",
      water: "Municipal + borehole backup",
      roadAccess: "Paved street",
      security: "Night patrol & gatehouse",
    },
    media: [
      { type: "image", url: seedImages.studio },
      { type: "image", url: seedImages.compound },
    ],
    units: [
      {
        _id: "660000000000000000001401",
        name: "Garden Studio (Furnished)",
        type: "self-contained",
        bedrooms: 1,
        bathrooms: 1,
        toilets: 1,
        totalUnits: 6,
        availableUnits: 4,
        rentAmount: 1650000,
        rentPeriod: "annually",
        fees: { agency: 165000, legal: 80000, caution: 100000, service: 95000 },
        furnishing: "furnished",
        status: "available",
      },
    ],
    listingStatus: "published",
    promotion: { type: "none" },
    views: 186,
    saves: 24,
  },
  {
    _id: "660000000000000000000105",
    title: "Nassarawa GRA Shade Duplex",
    slug: "nassarawa-gra-shade-duplex",
    description:
      "Spacious family duplex in serene Nassarawa GRA with mature shade trees, stone-paved forecourt, and two available wing configurations. Direct owner oversight and straightforward inspection scheduling.",
    managementType: "owner",
    propertyType: "house",
    location: {
      state: "Kano",
      city: "Kano",
      area: "Nassarawa GRA",
      landmark: "Off Lodge Road",
      publicAddress: "Nassarawa GRA, Kano",
      geo: { type: "Point", coordinates: [8.5453, 11.9964] },
    },
    amenities: ["Stone forecourt", "Shade trees", "Guest toilet", "Spacious compound"],
    utilities: {
      electricity: "KEDCO dedicated transformer",
      water: "Borehole & reserve tank",
      roadAccess: "Wide paved avenue",
      security: "Fenced compound with gatehouse",
    },
    media: [
      { type: "image", url: seedImages.owner },
      { type: "image", url: seedImages.terrace },
    ],
    units: [
      {
        _id: "660000000000000000001501",
        name: "3-Bedroom Main Wing",
        type: "house",
        bedrooms: 3,
        bathrooms: 3,
        toilets: 4,
        totalUnits: 2,
        availableUnits: 1,
        rentAmount: 2100000,
        rentPeriod: "annually",
        fees: { agency: 210000, legal: 100000, caution: 150000, service: 75000 },
        furnishing: "unfurnished",
        status: "available",
      },
    ],
    listingStatus: "published",
    promotion: { type: "none" },
    views: 97,
    saves: 14,
  },
  {
    _id: "660000000000000000000106",
    title: "Pompomari Modern Block Flats",
    slug: "pompomari-modern-block-flats",
    description:
      "Newly finished apartment block in Pompomari featuring airy cross-ventilated rooms, balcony terraces, and clear utility metering. Available for immediate viewing.",
    managementType: "agent",
    propertyType: "flat",
    location: {
      state: "Yobe",
      city: "Damaturu",
      area: "Pompomari",
      landmark: "Opposite State Secretariat Axis",
      publicAddress: "Pompomari, Damaturu, Yobe",
      geo: { type: "Point", coordinates: [11.9495, 11.7385] },
    },
    amenities: ["Balcony terrace", "Cross ventilation", "Tiled throughout", "Dedicated parking"],
    utilities: {
      electricity: "Prepaid meter",
      water: "Overhead borehole supply",
      roadAccess: "Good feeder road",
      security: "Gated compound",
    },
    media: [
      { type: "image", url: seedImages.hero },
      { type: "image", url: seedImages.compound },
    ],
    units: [
      {
        _id: "660000000000000000001601",
        name: "1-Bedroom Corner Flat",
        type: "flat",
        bedrooms: 1,
        bathrooms: 1,
        toilets: 2,
        totalUnits: 4,
        availableUnits: 2,
        rentAmount: 420000,
        rentPeriod: "annually",
        fees: { agency: 42000, legal: 20000, caution: 40000, service: 25000 },
        furnishing: "unfurnished",
        status: "available",
      },
      {
        _id: "660000000000000000001602",
        name: "2-Bedroom Terrace Flat",
        type: "flat",
        bedrooms: 2,
        bathrooms: 2,
        toilets: 3,
        totalUnits: 4,
        availableUnits: 2,
        rentAmount: 650000,
        rentPeriod: "annually",
        fees: { agency: 65000, legal: 30000, caution: 60000, service: 35000 },
        furnishing: "unfurnished",
        status: "available",
      },
    ],
    listingStatus: "published",
    promotion: { type: "boost" },
    views: 129,
    saves: 21,
  },
];

export function filterSeedProperties(query = {}) {
  const { search, state, city, area, type, bedrooms } = query;
  const searchTerm = String(search || "").trim().toLowerCase();
  const minBedrooms = Number(bedrooms);

  const filtered = seedProperties.filter((property) => {
    if (type && property.propertyType !== type) return false;
    if (state && !property.location.state?.toLowerCase().includes(String(state).toLowerCase())) return false;
    if (city && !property.location.city?.toLowerCase().includes(String(city).toLowerCase())) return false;
    if (area && !property.location.area?.toLowerCase().includes(String(area).toLowerCase())) return false;
    if (bedrooms && !property.units.some((u) => Number(u.bedrooms) >= minBedrooms)) return false;
    if (searchTerm) {
      const haystack = [
        property.title,
        property.description,
        property.location?.state,
        property.location?.city,
        property.location?.area,
        property.location?.landmark,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(searchTerm)) return false;
    }
    return true;
  });

  return {
    properties: filtered,
    total: filtered.length,
    page: 1,
    pages: 1,
  };
}
