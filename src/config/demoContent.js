// Centralized replaceable demo business details & editorial placeholders.
// Update live agency settings via Admin Dashboard -> Content Settings once Supabase is connected.

export const PACKAGE_LIMIT = 50;

export const PACKAGE_CATEGORIES = [
  'Luxury Escapes',
  'Nature & Wellness',
  'Heritage & Culture',
  'Mountain Retreats',
  'Adventure & Expeditions',
  'Honeymoon & Couples',
  'Family Holidays',
];

export const DEFAULT_WEBSITE_SETTINGS = {
  id: 1,
  business_name: 'Verdant Horizons Travel',
  tagline: 'Curated Journeys, Crafted with Care',
  logo_url: '',
  phone: '+91 98765 43210',
  whatsapp_number: '919876543210',
  email: 'hello@example-travel.com',
  address: '120 Heritage Arcade, MG Road, Bengaluru 560001 (Replaceable Demo Address)',
  google_maps_embed_url: 'https://www.google.com/maps?q=Bengaluru,India&output=embed',
  social_links: {
    instagram: 'https://instagram.com',
    facebook: 'https://facebook.com',
    youtube: 'https://youtube.com',
  },
  hero_title: 'Journeys Designed Around Wonder & Quiet Luxury',
  hero_subtitle:
    'Bespoke domestic and international itineraries curated with local insight, seamless logistics, and thoughtful hospitality.',
  hero_image_url:
    'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1920&q=80',
  about_story:
    'This is editable demo agency story copy. Use the Admin Content Manager to share your founding story, years of regional expertise, and personal approach to planning memorable holidays.',
  about_mission:
    'To craft thoughtful, transparent, and seamless travel itineraries tailored to each traveller’s pace, comfort, and curiosity.',
  about_vision:
    'To serve as a trusted boutique travel partner known for honest guidance, handpicked stays, and dependable ground support.',
  about_values: [
    {
      title: 'Thoughtful Curation',
      description: 'Every route, transfer, and stay is chosen for comfort, authenticity, and unhurried pacing.',
    },
    {
      title: 'Transparent Proposals',
      description: 'Clear itineraries with upfront inclusions and exclusions—no hidden surprises.',
    },
    {
      title: 'Personal Assistance',
      description: 'Direct human guidance from your initial enquiry through to your safe return home.',
    },
  ],
  why_choose_us: [
    {
      title: 'Handpicked Stays & Experiences',
      description: 'Boutique resorts, heritage havelis, and scenic lodges vetted for comfort and character.',
    },
    {
      title: 'Tailor-Made Itineraries',
      description: 'Customize pace, hotel tier, and sightseeing around your preferred travel dates.',
    },
    {
      title: 'Clear Enquiry & Quote Process',
      description: 'Receive detailed day-by-day proposals before confirming any reservations.',
    },
    {
      title: 'Direct WhatsApp & Phone Support',
      description: 'Speak directly with a travel planner instead of navigating automated call trees.',
    },
  ],
  featured_sections: {
    show_destinations: true,
    show_packages: true,
    show_experiences: true,
    show_testimonials: true,
  },
};

export const DEMO_DESTINATIONS = [
  {
    name: 'Kerala',
    region: 'India',
    category: 'Nature & Wellness',
    summary: 'Misty tea hills in Munnar, spice trails in Thekkady, and tranquil Alleppey backwaters.',
    image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Rajasthan',
    region: 'India',
    category: 'Heritage & Culture',
    summary: 'Sandstone citadels, lakefront palaces, desert dunes, and storied royal hospitality.',
    image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Kashmir',
    region: 'India',
    category: 'Mountain Retreats',
    summary: 'Cedar houseboats on Dal Lake, pine meadows in Pahalgam, and alpine views in Gulmarg.',
    image: 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Ladakh',
    region: 'India',
    category: 'Adventure & Expeditions',
    summary: 'High-altitude passes, cliffside monasteries, and luminous turquoise glacial lakes.',
    image: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Bali',
    region: 'International',
    category: 'Luxury Escapes',
    summary: 'Emerald Ubud rice terraces, temple rituals, wellness sanctuaries, and southern sea cliffs.',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Switzerland',
    region: 'International',
    category: 'Luxury Escapes',
    summary: 'Panoramic alpine rail lines, crystal lakes, charming chalets, and glacier peaks.',
    image: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Bhutan',
    region: 'International',
    category: 'Heritage & Culture',
    summary: 'Pine-clad valleys, ancient dzongs, prayer flags, and mindful Himalayan living.',
    image: 'https://images.unsplash.com/photo-1578530332818-6ba472e67b9f?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Vietnam',
    region: 'International',
    category: 'Honeymoon & Couples',
    summary: 'Limestone karst bays, vibrant street food, and lantern-lit riverside heritage towns.',
    image: 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80',
  },
];

export const TRAVEL_EXPERIENCES = [
  {
    title: 'Private Heritage & Culinary Walks',
    category: 'Culture',
    description: 'Guided strolls through historic quarters, artisan workshops, and regional kitchens.',
    image: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1000&q=80',
  },
  {
    title: 'Slow Backwater & Coastal Voyages',
    category: 'Waterways',
    description: 'Unhurried days aboard private houseboats and boutique bay cruises.',
    image: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=1000&q=80',
  },
  {
    title: 'Scenic Alpine & Mountain Rail',
    category: 'Highlands',
    description: 'Panoramic rail journeys and valley drives through dramatic mountain passes.',
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1000&q=80',
  },
  {
    title: 'Restorative Estate & Villa Retreats',
    category: 'Wellness',
    description: 'Boutique tea estates, forest villas, and spa sanctuaries built for quiet rest.',
    image: 'https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=1000&q=80',
  },
];

// Clearly marked editable demo stories
export const DEMO_STORIES = [
  {
    id: 'story-1',
    isDemo: true,
    category: 'Seasonal Planning Guide',
    readTime: '5 min read',
    title: 'When to Visit Kerala: Monsoon Mist vs. Winter Backwaters',
    excerpt:
      'A practical month-by-month look at Munnar tea estates, Alleppey waterways, and Fort Kochi weather to match your travel mood.',
    image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80',
    content: [
      'Choosing the right season in Kerala depends on whether you prefer crisp golden evenings on a houseboat or rejuvenating monsoon greenery in the Western Ghats.',
      'Between October and March, coastal humidity dips and skies remain clear—ideal for combining Fort Kochi heritage walks, Munnar hills, and overnight Alleppey cruises.',
      'From June to August, monsoon showers transform tea slopes into deep emerald and make Ayurvedic retreats especially peaceful, though outdoor trekking may pause during heavy downpours.',
    ],
  },
  {
    id: 'story-2',
    isDemo: true,
    category: 'Itinerary Craft',
    readTime: '4 min read',
    title: 'Pacing Your First Rajasthan Circuit Without Rush',
    excerpt:
      'Why spending two or three nights in fewer heritage cities leaves room for courtyard sunsets and authentic craft studios.',
    image: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80',
    content: [
      'Many first-time itineraries try to squeeze five Rajasthan cities into six days, leaving travellers spending half their holiday on highways.',
      'A balanced 7-day plan pairs Jaipur, Jodhpur, and Udaipur—giving each city unhurried mornings at forts and relaxed evenings by lakes or bazaar rooftops.',
      'Always allow a buffer afternoon for block-printing ateliers, stepwell walks, or simply enjoying your haveli courtyard.',
    ],
  },
  {
    id: 'story-3',
    isDemo: true,
    category: 'High-Altitude Travel',
    readTime: '6 min read',
    title: 'Smart Acclimatization Tips for Ladakh & Himalayan Passes',
    excerpt:
      'Essential hydration, ascent pacing, and packing advice for a comfortable journey from Leh to Nubra Valley and Pangong Lake.',
    image: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=80',
    content: [
      'Landing directly in Leh brings you to 3,500 metres above sea level in minutes. The golden rule is keeping Day 1 completely restful.',
      'Schedule lower-altitude Sham Valley excursions before crossing Khardung La or Chang La, drink plenty of warm fluids, and pack breathable layers for sudden sun-to-wind shifts.',
      'Working with experienced local mountain drivers ensures steady pacing and reliable vehicle readiness throughout the route.',
    ],
  },
  {
    id: 'story-4',
    isDemo: true,
    category: 'International Escapes',
    readTime: '5 min read',
    title: 'Splitting Bali Between Ubud Hills and Uluwatu Cliffs',
    excerpt:
      'How to pair Bali’s spiritual rainforest heartland with southern limestone beaches for an effortless 6-day island sanctuary.',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80',
    content: [
      'Instead of staying in a single busy southern beach strip, splitting your nights between Ubud and Uluwatu reveals two very different sides of Bali.',
      'Start in Ubud for morning terrace walks, craft villages, and restorative spa rituals before moving south to dramatic ocean cliffs and relaxed sunset dining.',
    ],
  },
];

// Clearly marked sample testimonials — NEVER represented as real verified customer reviews
export const DEMO_TESTIMONIALS = [
  {
    id: 'demo-rev-1',
    isDemo: true,
    author: 'Sample Traveller A. (Demo Placeholder)',
    location: 'Bengaluru — Kerala Family Trip',
    rating: 5,
    quote:
      'Sample testimonial placeholder: Replace this card with verified client feedback after completing customer journeys. Highlights smooth transfers and comfortable hotel selection.',
  },
  {
    id: 'demo-rev-2',
    isDemo: true,
    author: 'Sample Traveller B. (Demo Placeholder)',
    location: 'Mumbai — Rajasthan Heritage Circuit',
    rating: 5,
    quote:
      'Sample testimonial placeholder: Replace with an actual client quote praising clear itinerary pacing, honest inclusions, and responsive trip support.',
  },
  {
    id: 'demo-rev-3',
    isDemo: true,
    author: 'Sample Traveller C. (Demo Placeholder)',
    location: 'Delhi — Bali Couples Escape',
    rating: 5,
    quote:
      'Sample testimonial placeholder: Replace with genuine post-trip customer review describing boutique resort choices and smooth airport pickups.',
  },
  {
    id: 'demo-rev-4',
    isDemo: true,
    author: 'Sample Traveller D. (Demo Placeholder)',
    location: 'Pune — Kashmir Valley Tour',
    rating: 5,
    quote:
      'Sample testimonial placeholder: Replace with authentic feedback regarding houseboat hospitality and local driver reliability.',
  },
];

// Editable placeholder FAQ content pending business sign-off
export const DEMO_FAQS = [
  {
    category: 'Booking Requests',
    question: 'Does submitting the enquiry form confirm my tour booking immediately?',
    answer:
      'No. Submitting an enquiry shares your preferred destination, travel dates, and group size with our travel planners. A booking is only confirmed after we share a customized itinerary proposal, verify hotel/transport availability, and complete formal confirmation steps with you.',
  },
  {
    category: 'Package Customization',
    question: 'Can I customize hotel categories, travel dates, or itinerary pace?',
    answer:
      'Yes. All listed tour packages serve as curated starting points. During your enquiry follow-up, we can tailor hotel tiers, add extra nights, or adjust sightseeing to match your pace and preferences. (Editable placeholder policy)',
  },
  {
    category: 'Payments & Quotes',
    question: 'How are quotes shared and what payment methods are accepted?',
    answer:
      'After reviewing your enquiry, we provide a transparent itemized quote detailing inclusions and exclusions. Payment instructions and installment milestones are shared directly once you approve the itinerary. (Replace with official agency payment terms)',
  },
  {
    category: 'Cancellations & Changes',
    question: 'What is the cancellation or rescheduling policy?',
    answer:
      'Cancellation and date-change terms depend on hotel, flight, and local operator policies applicable to your selected dates. Full written terms are provided with every final quote prior to confirmation. (Editable placeholder policy)',
  },
  {
    category: 'Flights & Visas',
    question: 'Are flights and international visas included in package prices?',
    answer:
      'Unless explicitly stated under package Inclusions, airfares and visa fees are excluded so travellers can depart from any city or use existing air miles. Our team can assist with guidance upon request.',
  },
  {
    category: 'Support',
    question: 'How quickly will someone respond to my enquiry?',
    answer:
      'Enquiries are typically reviewed within one business day via phone, email, or WhatsApp using the contact details you provide. (Replace with your official response SLA)',
  },
];
