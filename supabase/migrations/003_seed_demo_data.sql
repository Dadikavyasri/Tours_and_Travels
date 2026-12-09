-- =============================================================================
-- 003_seed_demo_data.sql
-- Replaceable Demo Seed Data for Website Settings, Tour Packages, and Gallery
-- Note: All business details, packages, and gallery items are sample data
--       designed to be edited or replaced via the Admin Dashboard.
-- =============================================================================

-- 1. Seed default singleton website_settings
INSERT INTO public.website_settings (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

-- 2. Seed sample tour packages (8 curated domestic & international demo itineraries)
INSERT INTO public.tour_packages (
  title,
  slug,
  destination,
  region,
  category,
  duration_days,
  duration_nights,
  duration_label,
  price,
  currency,
  short_description,
  description,
  cover_image_url,
  gallery_images,
  highlights,
  itinerary,
  inclusions,
  exclusions,
  travel_info,
  is_featured,
  is_published
) VALUES
(
  'Emerald Backwaters & Tea Hills of Kerala',
  'kerala-backwaters-tea-hills',
  'Kerala',
  'India',
  'Nature & Wellness',
  6,
  5,
  '5 Nights / 6 Days',
  34500,
  'INR',
  'Glide through tranquil Alleppey backwaters, stroll misty Munnar tea estates, and unwind in heritage coastal Fort Kochi.',
  'Designed for travellers seeking restorative landscapes and unhurried luxury, this 6-day Kerala circuit pairs misty Western Ghats plantations with a private heritage houseboat cruise and colonial Fort Kochi walks.',
  'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1400&q=80',
  '["https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=1200&q=80","https://images.unsplash.com/photo-1589802829985-817e51171b92?auto=format&fit=crop&w=1200&q=80"]'::jsonb,
  '["Private air-conditioned houseboat cruise in Alleppey","Boutique plantation resort stay in Munnar","Guided heritage & spice market walk in Fort Kochi","Scenic drive past Valara & Cheeyappara waterfalls"]'::jsonb,
  '[{"day":1,"title":"Arrival in Kochi & Heritage Walk","description":"Airport pickup and check-in to your boutique Fort Kochi hotel. Evening stroll along Chinese fishing nets and spice quarters."},{"day":2,"title":"Kochi to Munnar Tea Highlands","description":"Scenic ascent into the Western Ghats with waterfall stops. Afternoon check-in amidst emerald tea gardens."},{"day":3,"title":"Munnar Estates & Eravikulam Views","description":"Guided tea-tasting session, Mattupetty Reservoir visit, and quiet evening at leisure."},{"day":4,"title":"Munnar to Thekkady Spice Trails","description":"Drive to Periyar highlands with an aromatic spice plantation tour and optional Kathakali cultural evening."},{"day":5,"title":"Alleppey Private Houseboat Retreat","description":"Board your traditional Kerala kettuvallam for an overnight backwater cruise with freshly prepared regional meals."},{"day":6,"title":"Disembark & Departure","description":"Morning breakfast on the lagoon followed by private transfer to Cochin Airport."}]'::jsonb,
  '["5 nights accommodation in handpicked boutique hotels & private houseboat","Daily breakfast plus all meals on the Alleppey houseboat","Private chauffeur-driven AC vehicle for all transfers & sightseeing","All toll taxes, parking, and driver allowances"]'::jsonb,
  '["Domestic/international airfare","Monument entry tickets & camera fees","Personal expenses, tips, and travel insurance"]'::jsonb,
  '{"best_season":"September to March","pace":"Relaxed","pickup_point":"Cochin International Airport (COK)"}'::jsonb,
  true,
  true
),
(
  'Royal Palaces & Desert Dunes of Rajasthan',
  'royal-palaces-desert-rajasthan',
  'Rajasthan',
  'India',
  'Heritage & Culture',
  7,
  6,
  '6 Nights / 7 Days',
  42000,
  'INR',
  'Explore Jaipur''s sandstone forts, Udaipur''s shimmering lakes, and Jodhpur''s blue lanes with curated haveli stays.',
  'Immerse yourself in Rajputana architecture, private courtyard dinners, and golden Thar horizons. Every stay is chosen for historic character and warm local hospitality.',
  'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1400&q=80',
  '["https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80","https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80"]'::jsonb,
  '["Sunset boat ride on Lake Pichola in Udaipur","Guided tour of Amber Fort & Jaipur Pink City","Boutique heritage haveli accommodation","Jodhpur Mehrangarh Fort & Blue City walk"]'::jsonb,
  '[{"day":1,"title":"Welcome to Jaipur","description":"Arrival in Jaipur and check-in to a restored heritage haveli. Evening cultural bazaar walk."},{"day":2,"title":"Amber Fort & Pink City Icons","description":"Morning visit to Amber Fort, Hawa Mahal facade, and City Palace museum."},{"day":3,"title":"Jaipur to Jodhpur","description":"Drive across Rajasthan heartland to the Blue City. Sunset views near Stepwell Square."},{"day":4,"title":"Mehrangarh Fort & Local Crafts","description":"Explore towering Mehrangarh ramparts and traditional block-printing studios."},{"day":5,"title":"Jodhpur to Udaipur via Ranakpur","description":"Scenic Aravalli drive stopping at Ranakpur''s marble Jain temples before reaching Udaipur."},{"day":6,"title":"Udaipur Palaces & Lake Pichola","description":"City Palace tour followed by a serene sunset cruise on Lake Pichola."},{"day":7,"title":"Departure from Udaipur","description":"Leisurely breakfast and private airport transfer."}]'::jsonb,
  '["6 nights in curated heritage hotels with breakfast","Private AC sedan/SUV throughout the itinerary","Lake Pichola shared sunset boat ride","Guided fort walks in Jaipur and Jodhpur"]'::jsonb,
  '["Flights or train tickets","Lunches, dinners, and monument entry fees","Optional desert safari upgrades"]'::jsonb,
  '{"best_season":"October to March","pace":"Moderate","pickup_point":"Jaipur Airport (JAI)"}'::jsonb,
  true,
  true
),
(
  'Kashmir Meadows, Lakes & Gondola Escape',
  'kashmir-meadows-lakes-escape',
  'Kashmir',
  'India',
  'Mountain Retreats',
  6,
  5,
  '5 Nights / 6 Days',
  38900,
  'INR',
  'Wake up to Dal Lake mist, ride the Gulmarg Gondola above pine forests, and wander along Pahalgam''s Lidder River.',
  'Experience the timeless beauty of Kashmir across Srinagar houseboats, alpine meadows in Gulmarg, and forested valleys of Pahalgam with reliable local ground support.',
  'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1400&q=80',
  '["https://images.unsplash.com/photo-1566837945700-30057527ade0?auto=format&fit=crop&w=1200&q=80"]'::jsonb,
  '["Private Shikara ride across Dal Lake at sunset","Cedar-crafted luxury houseboat stay in Srinagar","Scenic excursion to Gulmarg meadows","Riverside retreat in Pahalgam valley"]'::jsonb,
  '[{"day":1,"title":"Srinagar Arrival & Shikara Cruise","description":"Transfer from Srinagar Airport to your Dal Lake houseboat, followed by an evening Shikara glide."},{"day":2,"title":"Mughal Gardens & Old City","description":"Visit Nishat Bagh, Shalimar Bagh, and heritage craft workshops."},{"day":3,"title":"Srinagar to Gulmarg","description":"Ascend to alpine Gulmarg meadows with free time for Phase 1 Gondola views."},{"day":4,"title":"Gulmarg to Pahalgam","description":"Drive past saffron fields of Pampore to riverside Pahalgam."},{"day":5,"title":"Betaab & Aru Valley Excursion","description":"Half-day valley exploration surrounded by snow-dusted peaks and pine trails."},{"day":6,"title":"Return to Srinagar Airport","description":"Morning departure transfer with memorable mountain views."}]'::jsonb,
  '["5 nights stay (Houseboat + Boutique Resorts) with breakfast & dinner","Private SUV transfers and valley sightseeing","1-hour private Shikara ride on Dal Lake"]'::jsonb,
  '["Gulmarg Gondola tickets (subject to weather & slot availability)","Union cab charges inside Pahalgam valleys","Airfare and personal winter gear"]'::jsonb,
  '{"best_season":"April to October & Dec-Feb for snow","pace":"Relaxed","pickup_point":"Srinagar Airport (SXR)"}'::jsonb,
  true,
  true
),
(
  'Ladakh High Passes & Turquoise Pangong',
  'ladakh-high-passes-pangong',
  'Ladakh',
  'India',
  'Adventure & Expeditions',
  7,
  6,
  '6 Nights / 7 Days',
  44500,
  'INR',
  'Cross Khardung La into Nubra''s silver dunes, visit cliffside monasteries, and camp beside starlit Pangong Tso.',
  'Thoughtfully paced for safe acclimatization, this Himalayan expedition introduces you to Leh''s monastic heritage, Nubra Valley''s Bactrian dunes, and the shifting blues of Pangong Lake.',
  'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1400&q=80',
  '["https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=1200&q=80"]'::jsonb,
  '["Gradual acclimatization schedule in Leh","Khardung La mountain pass crossing","Hunder sand dunes in Nubra Valley","Sunrise over Pangong Tso lake"]'::jsonb,
  '[{"day":1,"title":"Leh Arrival & Acclimatization","description":"Restful arrival day in Leh to adjust gently to high altitude."},{"day":2,"title":"Sham Valley & Magnetic Hill","description":"Visit Hall of Fame, Sangam confluence, and Alchi/Likir monastic art."},{"day":3,"title":"Leh to Nubra Valley via Khardung La","description":"Scenic high-pass crossing into Diskit Monastery and Hunder dunes."},{"day":4,"title":"Turtuk Excursion or Nubra Leisure","description":"Explore apricot orchards and riverside villages in Nubra."},{"day":5,"title":"Nubra to Pangong Lake via Shyok","description":"Dramatic mountain canyon route leading to Pangong Tso."},{"day":6,"title":"Pangong Sunrise to Leh via Chang La","description":"Morning lakeside reflection followed by return drive to Leh."},{"day":7,"title":"Leh Airport Departure","description":"Early morning airport drop-off."}]'::jsonb,
  '["6 nights accommodation with breakfast and dinner","Inner Line Permits & Ladakh environmental fees","Dedicated Innova/Xylo mountain vehicle","Oxygen cylinder carried in vehicle for emergencies"]'::jsonb,
  '["Flights to/from Leh","Monastery entry fees & camel rides","Lunches and personal insurance"]'::jsonb,
  '{"best_season":"May to September","pace":"Active","pickup_point":"Kushok Bakula Rimpochee Airport (IXL)"}'::jsonb,
  false,
  true
),
(
  'Bali Sanctuary: Ubud Rice Terraces & Uluwatu Coast',
  'bali-ubud-uluwatu-sanctuary',
  'Bali',
  'International',
  'Luxury Escapes',
  6,
  5,
  '5 Nights / 6 Days',
  68000,
  'INR',
  'Split your stay between lush Ubud jungle villas and dramatic cliffside sunsets in Uluwatu.',
  'A refined island retreat balancing Balinese temple culture, artisanal cafes, wellness rituals, and coastal relaxation without rushed checklists.',
  'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1400&q=80',
  '["https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=1200&q=80"]'::jsonb,
  '["3 nights in Ubud rainforest boutique resort","2 nights near Uluwatu''s limestone cliffs","Tirta Empul & Tegallalang terrace morning tour","Uluwatu Temple sunset & Kecak performance"]'::jsonb,
  '[{"day":1,"title":"Arrive Bali & Transfer to Ubud","description":"Private airport greeting and transfer to serene Ubud hills."},{"day":2,"title":"Ubud Waterfalls & Rice Terraces","description":"Early morning walk through Tegallalang terraces and hidden waterfalls."},{"day":3,"title":"Artisan Villages & Balinese Spa","description":"Optional pottery/silver workshop and a relaxing traditional massage."},{"day":4,"title":"Ubud to Uluwatu Coast","description":"Southward drive stopping at scenic coastal viewpoints."},{"day":5,"title":"Beach Leisure & Uluwatu Sunset","description":"Relax at Melasti/Padang beaches followed by Uluwatu cliffside sunset."},{"day":6,"title":"Departure from Denpasar","description":"Transfer to Ngurah Rai International Airport."}]'::jsonb,
  '["5 nights 4-star/boutique resort stays with daily breakfast","Private English-speaking driver & AC vehicle","Airport pickup and drop-off","Entry tickets for listed temples"]'::jsonb,
  '["International flights & Indonesia Visa on Arrival","Personal meals not listed above","Water sports or private beach club beds"]'::jsonb,
  '{"best_season":"April to October","pace":"Relaxed","pickup_point":"Ngurah Rai International Airport (DPS)"}'::jsonb,
  true,
  true
),
(
  'Alpine Lakes & Glacier Rail of Switzerland',
  'switzerland-alpine-glacier-rail',
  'Switzerland',
  'International',
  'Luxury Escapes',
  7,
  6,
  '6 Nights / 7 Days',
  165000,
  'INR',
  'Travel seamlessly via Swiss panoramic rail across Lucerne, Interlaken, and snow-crowned Jungfraujoch.',
  'Experience classic Swiss precision and alpine grandeur—from lakeside promenades in Lucerne to cogwheel trains climbing into the Bernese Oberland.',
  'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1400&q=80',
  '["https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=80"]'::jsonb,
  '["Swiss Travel Pass for effortless scenic rail","Mount Titlis & Jungfraujoch alpine excursions","Lake Lucerne panoramic steamer cruise","Curated 4-star central hotels near rail stations"]'::jsonb,
  '[{"day":1,"title":"Zurich Arrival to Lucerne","description":"Scenic train directly from Zurich Airport to charming Lucerne."},{"day":2,"title":"Mount Titlis Snow Excursion","description":"Rotating Rotair cable car ascent and glacier cave walk."},{"day":3,"title":"GoldenPass Express to Interlaken","description":"Panoramic rail journey past lakes and mountain passes."},{"day":4,"title":"Jungfraujoch — Top of Europe","description":"Full-day alpine railway adventure through Lauterbrunnen and Grindelwald."},{"day":5,"title":"Lake Thun & Brienz Exploration","description":"Unwind with a lakeside cruise or charming chalet village walks."},{"day":6,"title":"Interlaken to Zurich","description":"Return to Zurich for Old Town strolls and lakeside dining."},{"day":7,"title":"Departure from Zurich","description":"Easy rail transfer to Zurich Airport."}]'::jsonb,
  '["6 nights 4-star accommodation with Swiss buffet breakfast","2nd Class Swiss Travel Pass (6 consecutive days)","Jungfraujoch & Mt. Titlis mountain excursion passes"]'::jsonb,
  '["International airfare & Schengen visa fees","City tourist taxes payable directly at hotels","Lunches, dinners, and travel insurance"]'::jsonb,
  '{"best_season":"May to September & Dec-Mar","pace":"Moderate","pickup_point":"Zurich Airport (ZRH)"}'::jsonb,
  true,
  true
),
(
  'Bhutan: Monasteries & Pine Valleys of Happiness',
  'bhutan-monasteries-pine-valleys',
  'Bhutan',
  'International',
  'Heritage & Culture',
  6,
  5,
  '5 Nights / 6 Days',
  54000,
  'INR',
  'Journey across Paro, Thimphu, and Punakha suspension bridges to hike the iconic Tiger''s Nest cliff monastery.',
  'A soulful Himalayan kingdom journey featuring Dochula Pass''s 108 chortens, riverside dzongs, organic farmhouses, and guided cultural immersion.',
  'https://images.unsplash.com/photo-1578530332818-6ba472e67b9f?auto=format&fit=crop&w=1400&q=80',
  '["https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80"]'::jsonb,
  '["Guided hike to Taktsang (Tiger''s Nest) Monastery","Dochula Pass panoramic Himalayan views","Punakha Dzong & suspension bridge walk","Licensed Bhutanese cultural guide throughout"]'::jsonb,
  '[{"day":1,"title":"Arrive Paro & Drive to Thimphu","description":"Scenic riverside drive to Bhutan''s capital, visiting Tashichho Dzong."},{"day":2,"title":"Thimphu Cultural Highlights","description":"Buddha Dordenma viewpoint, textile museum, and local crafts market."},{"day":3,"title":"Dochula Pass to Punakha","description":"Cross 3,100m Dochula Pass into fertile Punakha valley."},{"day":4,"title":"Punakha Dzong to Paro","description":"Morning monastery walk followed by scenic drive back to Paro."},{"day":5,"title":"Tiger''s Nest Monastery Hike","description":"Fulfilling half-day ascent to Paro Taktsang perched above the valley."},{"day":6,"title":"Departure from Paro","description":"Airport transfer after breakfast."}]'::jsonb,
  '["5 nights 3-star/boutique certified hotels","Daily breakfast and dinner","Private vehicle with licensed Bhutanese guide","Sustainable Development Fee (SDF) assistance"]'::jsonb,
  '["Flights to Paro / Bagdogra","Applicable Bhutan SDF fees if outside special regional tariff","Tips, beverages, and travel insurance"]'::jsonb,
  '{"best_season":"March to May & Sept to Nov","pace":"Moderate","pickup_point":"Paro International Airport (PBH)"}'::jsonb,
  false,
  true
),
(
  'Vietnam Heritage Bays & Lantern Towns',
  'vietnam-heritage-bays-lantern-towns',
  'Vietnam',
  'International',
  'Honeymoon & Couples',
  7,
  6,
  '6 Nights / 7 Days',
  59500,
  'INR',
  'Cruise limestone karsts in Ha Long Bay, wander Hanoi''s Old Quarter, and dine beside Hoi An''s glowing lanterns.',
  'Crafted for couples and cultural explorers, this north-to-central Vietnam route pairs misty limestone waters with culinary walks and riverside heritage.',
  'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1400&q=80',
  '["https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80"]'::jsonb,
  '["Overnight boutique cruise on Ha Long / Lan Ha Bay","Guided Hanoi street-food & Old Quarter walk","Lantern-lit evenings in UNESCO-listed Hoi An","Ba Na Hills Golden Bridge day excursion"]'::jsonb,
  '[{"day":1,"title":"Hanoi Arrival & Old Quarter","description":"Check-in and sunset walk around Hoan Kiem Lake."},{"day":2,"title":"Hanoi to Ha Long Bay Cruise","description":"Board an overnight luxury junk boat among emerald limestone islets."},{"day":3,"title":"Morning Kayaking & Flight to Da Nang","description":"Tai Chi on deck, disembark, and evening flight to Da Nang/Hoi An."},{"day":4,"title":"Hoi An Ancient Town","description":"Guided heritage walk, Japanese Covered Bridge, and lantern crafting."},{"day":5,"title":"Ba Na Hills & Golden Bridge","description":"Scenic cable car ride above misty forests to the Golden Bridge."},{"day":6,"title":"Coconut Forest & Beach Leisure","description":"Morning basket boat ride and afternoon coastal relaxation."},{"day":7,"title":"Departure from Da Nang","description":"Transfer to Da Nang International Airport."}]'::jsonb,
  '["5 nights boutique hotel stays + 1 night bay cruise with full board","Private airport and intercity transfers","Guided sightseeing as per itinerary"]'::jsonb,
  '["International & domestic Vietnam flights","Vietnam e-visa fee","Personal meals not mentioned and gratuities"]'::jsonb,
  '{"best_season":"February to April & Aug to Oct","pace":"Moderate","pickup_point":"Noi Bai International Airport (HAN)"}'::jsonb,
  false,
  true
)
ON CONFLICT (slug) DO NOTHING;

-- 3. Seed sample gallery categories & images
INSERT INTO public.gallery_categories (name, slug, description, sort_order) VALUES
  ('Mountains & Valleys', 'mountains-valleys', 'Alpine passes, misty tea slopes, and Himalayan horizons.', 1),
  ('Coastal & Backwaters', 'coastal-backwaters', 'Tranquil lagoons, limestone bays, and sunlit beaches.', 2),
  ('Heritage & Culture', 'heritage-culture', 'Palaces, ancient temples, and lantern-lit streets.', 3),
  ('Boutique Stays', 'boutique-stays', 'Curated resorts, heritage havelis, and houseboats.', 4)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.gallery_images (category_id, title, caption, alt_text, image_url, is_published, sort_order)
SELECT c.id, v.title, v.caption, v.alt_text, v.image_url, true, v.sort_order
FROM (
  VALUES
    ('mountains-valleys', 'Alpine Valley Morning', 'Misty alpine peaks and turquoise glacier waters in Switzerland.', 'Snow-capped Swiss Alps and green valley lake', 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=80', 1),
    ('mountains-valleys', 'High Himalayan Road', 'Winding passes connecting Leh and Nubra Valley.', 'Ladakh mountain landscape and winding road', 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=80', 2),
    ('mountains-valleys', 'Kashmir Pine Meadows', 'Quiet morning light across snow-fringed meadows.', 'Green meadows and pine forest in Kashmir', 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80', 3),
    ('coastal-backwaters', 'Kerala Lagoon Cruise', 'Palm-lined waterways in tranquil Alleppey.', 'Traditional houseboat on Kerala backwaters', 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80', 1),
    ('coastal-backwaters', 'Ha Long Karst Waters', 'Emerald islets rising out of northern Vietnam''s bay.', 'Limestone islands in Ha Long Bay Vietnam', 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80', 2),
    ('coastal-backwaters', 'Uluwatu Ocean Cliffs', 'Dramatic coastline along southern Bali.', 'Bali cliffs overlooking turquoise Indian Ocean', 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80', 3),
    ('heritage-culture', 'Jaipur Sandstone Grandeur', 'Warm golden-hour light over Rajasthan palaces.', 'Historic Rajasthan architecture in warm light', 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=80', 1),
    ('heritage-culture', 'Himalayan Monastery Path', 'Prayer flags and serene Bhutanese dzongs.', 'Bhutanese monastery overlooking green mountain valley', 'https://images.unsplash.com/photo-1578530332818-6ba472e67b9f?auto=format&fit=crop&w=1200&q=80', 2),
    ('heritage-culture', 'Hoi An Evening Glow', 'Traditional riverside lanterns at dusk.', 'Warm glowing lanterns in Hoi An ancient town', 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80', 3),
    ('boutique-stays', 'Rainforest Infinity Pool', 'Serene jungle-view retreat in Ubud, Bali.', 'Boutique jungle resort pool surrounded by palms', 'https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=1200&q=80', 1),
    ('boutique-stays', 'Tea Estate Veranda', 'Quiet mornings overlooking Munnar''s misty slopes.', 'Lush green tea plantations in Munnar hills', 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=1200&q=80', 2),
    ('boutique-stays', 'Lakefront Heritage Courtyard', 'Udaipur palace reflections at twilight.', 'Palace hotel reflecting on Udaipur lake at dusk', 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80', 3)
) AS v(cat_slug, title, caption, alt_text, image_url, sort_order)
JOIN public.gallery_categories c ON c.slug = v.cat_slug
WHERE NOT EXISTS (
  SELECT 1 FROM public.gallery_images gi WHERE gi.title = v.title
);
