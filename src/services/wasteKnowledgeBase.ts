export interface WasteKnowledgeDoc {
  id: string;
  topic: string;
  category: string;
  keywords: string[];
  summary: string;
  detailedGuidance: string;
  precautions: string;
  municipalVariationNote: string;
}

export const WASTE_KNOWLEDGE_BASE: WasteKnowledgeDoc[] = [
  {
    id: 'kb-blue-bin-guide',
    topic: 'Blue Bin (Curbside Dry Recyclables) Guide',
    category: 'recyclable',
    keywords: [
      'blue bin',
      'curbside recycling',
      'what goes in the blue bin',
      'what can i recycle',
      'recyclables',
      'dry waste',
      'single stream',
      'recycling bin',
    ],
    summary:
      'The Blue Bin accepts clean, dry, loose household recyclables: rigid plastics (#1, #2, #5), clean paper and flattened cardboard, aluminum/steel cans, and glass bottles/jars.',
    detailedGuidance:
      'Empty and lightly rinse containers, shake dry, flatten cardboard boxes, and place items loose in the bin (never bag recyclables in plastic garbage bags). Keep caps screwed onto empty plastic bottles.',
    precautions:
      'Keep out "wish-cycling" contaminants: plastic film/bags, Styrofoam, food-soiled paper, cables/hoses (tanglers), batteries, electronics, ceramics, and diapers.',
    municipalVariationNote:
      'Accepted plastic resin numbers (#1–#7) and glass rules vary by city; verify with your local municipal recycling guide.',
  },
  {
    id: 'kb-styrofoam-eps',
    topic: 'Styrofoam & Expanded Polystyrene (Resin Code #6)',
    category: 'general',
    keywords: [
      'styrofoam',
      'polystyrene',
      'eps',
      'foam cup',
      'foam container',
      'packing peanuts',
      'foam packaging',
      'resin 6',
      '#6',
      'takeout foam',
    ],
    summary:
      'Expanded polystyrene (Styrofoam, #6) is NOT accepted in most curbside blue bins because it is 95% air, brittle, and easily contaminates paper and plastic bales.',
    detailedGuidance:
      'Clean white block packaging foam can often be dropped off at specialized EPS densifier/recycling depots or shipping stores (for packing peanuts). Food-soiled foam takeout trays and cups must go into General Waste (Landfill).',
    precautions:
      'Never break Styrofoam into loose beads before disposal, and never place it in curbside recycling—it shatters in sorting equipment and ruins other recyclables.',
    municipalVariationNote:
      'A small number of municipalities run dedicated foam drop-off events or specialized densifier stations.',
  },
  {
    id: 'kb-pet-plastic',
    topic: 'PET Plastic Bottles (Resin Code #1)',
    category: 'recyclable',
    keywords: [
      'plastic bottle',
      'plastic bottles',
      'water bottle',
      'water bottles',
      'soda bottle',
      'soda bottles',
      'pet',
      'pet bottle',
      'polyethylene terephthalate',
      'beverage bottle',
      'resin 1',
      '#1',
    ],
    summary:
      'Yes — clear or tinted plastic beverage bottles (#1 PET and #2 HDPE) are widely recyclable in your curbside Blue Bin.',
    detailedGuidance:
      'Empty all liquid completely, give the bottle a quick rinse to remove sticky residue, and screw the plastic cap back on before placing it loose in the Blue Bin. Do not bag recyclables inside plastic trash bags.',
    precautions:
      'Do not recycle plastic bottles that held motor oil, pesticides, or harsh chemicals — take those to a Household Hazardous Waste (HHW) facility.',
    municipalVariationNote:
      'Most modern sorting facilities prefer caps screwed back on, though a few municipalities ask for caps removed.',
  },
  {
    id: 'kb-plastics-resin-codes',
    topic: 'Household Plastics & Resin Codes (#1–#7)',
    category: 'recyclable',
    keywords: [
      'plastic',
      'hdpe',
      'ldpe',
      'polypropylene',
      'plastic bag',
      'plastic film',
      'yogurt tub',
      'milk jug',
      'shampoo bottle',
      'resin code',
      'cling wrap',
      'bubble wrap',
    ],
    summary:
      'Rigid containers marked #1 (PET), #2 (HDPE — milk jugs, detergent bottles), and #5 (PP — yogurt tubs) are widely recycled curbside; soft plastic films (#4 LDPE bags/wraps) require grocery store drop-off.',
    detailedGuidance:
      'Rinse rigid #1, #2, and #5 containers and place them loose in the Blue Bin. Bundle clean, dry plastic grocery bags, bread bags, and bubble wrap separately for retail store film drop-off bins.',
    precautions:
      'Never put plastic bags or film in curbside bins—they jam sorting rollers. #3 (PVC), #6 (PS), and #7 (mixed multi-layer plastics) are generally non-recyclable curbside.',
    municipalVariationNote:
      'Curbside acceptance of #5 tubs and #2/#4 films varies significantly by local MRF capability.',
  },
  {
    id: 'kb-aluminum-cans',
    topic: 'Aluminum Cans, Steel Tins & Foil',
    category: 'recyclable',
    keywords: [
      'aluminum can',
      'aluminium can',
      'soda can',
      'beer can',
      'tin can',
      'steel can',
      'beverage can',
      'foil',
      'metal can',
      'metal',
    ],
    summary:
      'Infinitely recyclable metal requiring up to 95% less energy to recycle than primary smelting.',
    detailedGuidance:
      'Empty and rinse cans to remove sticky beverage or food residue, then place loose in the Blue Bin. Clean aluminum foil can be balled up to at least 2 inches (golf-ball size) before recycling.',
    precautions:
      'Do not crush cans completely flat if your city uses optical sorters, as flat cans can be misclassified as paper on single-stream conveyor belts. Discard heavily food-encrusted foil in general waste.',
    municipalVariationNote:
      'Widely accepted globally in virtually all dry recyclable streams.',
  },
  {
    id: 'kb-paper-cardboard-cartons',
    topic: 'Clean Paper, Cardboard & Beverage Cartons',
    category: 'recyclable',
    keywords: [
      'paper',
      'cardboard',
      'box',
      'newspaper',
      'magazine',
      'envelope',
      'receipt',
      'milk carton',
      'tetra pak',
      'juice carton',
      'shipping box',
      'amazon box',
    ],
    summary:
      'Clean, dry office paper, newspapers, magazines, and flattened corrugated cardboard are core Blue Bin recyclables.',
    detailedGuidance:
      'Break down and flatten cardboard boxes to save bin space, remove excess packing tape or foam inserts, and keep paper dry. Rinse empty milk/juice cartons (Tetra Paks) if your city accepts them.',
    precautions:
      'Thermal store receipts (BPA/BPS coated), laminated paper, tissues, paper towels, and wet/greasy paper cannot be recycled with clean fiber.',
    municipalVariationNote:
      'Tetra Pak / gable-top carton recycling depends on local hydropulper availability.',
  },
  {
    id: 'kb-wet-cardboard',
    topic: 'Wet or Soggy Cardboard',
    category: 'context_dependent',
    keywords: [
      'wet cardboard',
      'soggy cardboard',
      'damp cardboard',
      'rain soaked cardboard',
      'moldy cardboard',
      'wet paper',
      'soaked cardboard',
    ],
    summary:
      'No — wet or soggy cardboard should not be placed in the recycling bin while wet, because moisture weakens paper fibers and causes mold that ruins clean paper bales.',
    detailedGuidance:
      'If the cardboard is only damp from clean rainwater, spread it out to air-dry completely before flattening it for the Blue Bin. If it is soggy, disintegrating, moldy, or soaked with food/grease, tear it into pieces for the Green Compost Bin (uncoated brown cardboard only) or place it in General Waste.',
    precautions:
      'Never mix wet or moldy cardboard with dry recyclables — moisture spreads through the bin and causes entire paper loads to be rejected at sorting plants.',
    municipalVariationNote:
      'Many municipal green-bin programs accept uncoated soggy cardboard for industrial composting.',
  },
  {
    id: 'kb-pizza-box-grease',
    topic: 'Pizza Boxes & Food-Contaminated Cardboard',
    category: 'context_dependent',
    keywords: [
      'pizza box',
      'pizza boxes',
      'greasy',
      'grease',
      'greasy cardboard',
      'food box',
      'oil soaked paper',
      'stained cardboard',
    ],
    summary:
      'Cardboard heavily soaked with food grease or cheese cannot be recycled with clean paper because oils weaken paper fiber bonding during pulping.',
    detailedGuidance:
      'Remove all leftover food and wax liners. Tear off the clean cardboard lid and recycle it in the Blue Bin (dry cardboard). Place the grease-soaked bottom half in the Green Organic/Compost Bin (if accepted) or General Waste.',
    precautions:
      'Never place oil-saturated or cheese-stuck cardboard into clean paper recycling, as grease ruins paper pulp batches.',
    municipalVariationNote:
      'Many modern municipal compost programs accept food-soiled pizza boxes directly in the green organics bin; some recyclers also accept lightly spotted boxes if completely empty of food.',
  },
  {
    id: 'kb-coffee-cups-takeout',
    topic: 'Disposable Coffee Cups & Takeout Containers',
    category: 'context_dependent',
    keywords: [
      'coffee cup',
      'paper cup',
      'takeout',
      'takeout container',
      'clamshell',
      'straw',
      'plastic lid',
      'cup sleeve',
    ],
    summary:
      'Most disposable paper coffee cups have a thin polyethylene (PE) plastic lining fused to the inside to prevent leaks, making them non-recyclable in standard paper streams.',
    detailedGuidance:
      'Separate the parts: place the dry cardboard cup sleeve in the Blue Bin; recycle clean #5/#1 plastic lids if accepted locally; dispose of plastic-lined paper cups in General Waste unless your city has a dedicated cup-recycling program.',
    precautions:
      'Never put liquid-filled cups in recycling bins—spilled coffee ruins dry paper recyclables.',
    municipalVariationNote:
      'Select cities and café chains operate specialized poly-coated cup take-back bins.',
  },
  {
    id: 'kb-banana-peels-organic',
    topic: 'Food Waste, Vegetable Peels & Composting (Green Bin)',
    category: 'organic',
    keywords: [
      'banana peel',
      'banana peels',
      'vegetable peel',
      'vegetable peels',
      'veggie peels',
      'potato peels',
      'apple core',
      'orange peel',
      'fruit scrap',
      'fruit scraps',
      'vegetable',
      'vegetables',
      'compost',
      'composted',
      'composting',
      'food waste',
      'food scrap',
      'food scraps',
      'coffee grounds',
      'eggshell',
      'eggshells',
      'green bin',
      'yard waste',
      'leaves',
    ],
    summary:
      'Yes — fruit and vegetable peels, coffee grounds, and plant-based kitchen scraps are ideal for home composting or your municipal Green Bin.',
    detailedGuidance:
      'Chop large peels into smaller pieces to speed up breakdown, remove any plastic produce stickers or ties, and layer nitrogen-rich "greens" (vegetable peels, fruit scraps) with 2–3 parts carbon-rich "browns" (dry leaves, shredded brown paper, or uncoated cardboard). Keep the pile lightly damp like a wrung-out sponge and turn it every 1–2 weeks for airflow.',
    precautions:
      'In backyard compost bins, avoid meat, dairy, oils, and pet waste because they attract pests and create odors (municipal industrial green bins may accept meat and dairy).',
    municipalVariationNote:
      'If you lack yard space, use a municipal organics bin, countertop bokashi bucket, or indoor vermicompost (worm) bin.',
  },
  {
    id: 'kb-bioplastics-compostable',
    topic: 'Compostable Plastics & PLA Bioplastics',
    category: 'context_dependent',
    keywords: [
      'bioplastic',
      'compostable plastic',
      'pla',
      'biodegradable cup',
      'compostable cutlery',
      'plant based plastic',
    ],
    summary:
      'Plant-based PLA bioplastics look like clear #1 PET plastic but are NOT recyclable in the Blue Bin and rarely break down in backyard compost.',
    detailedGuidance:
      'Check for BPI / ASTM D6400 certification. Only place certified compostable bioplastics in municipal Green Bins if your local commercial composter explicitly accepts them; otherwise place in General Waste.',
    precautions:
      'Never mix PLA bioplastic cups into curbside plastic recycling—they have a different melting point and contaminate recycled PET resin.',
    municipalVariationNote:
      'Many industrial composting facilities screen out bioplastics because they resemble conventional plastic film.',
  },
  {
    id: 'kb-lithium-batteries',
    topic: 'Household & Rechargeable Batteries (Lithium-ion, Alkaline, AA/AAA)',
    category: 'hazardous',
    keywords: [
      'battery',
      'batteries',
      'used battery',
      'lithium battery',
      'li-ion',
      'aa battery',
      'aaa battery',
      'button cell',
      'coin battery',
      'powerbank',
      'power bank',
      'car battery',
    ],
    summary:
      'Batteries contain reactive chemicals and heavy metals and pose severe fire hazards when crushed in curbside recycling or trash collection trucks.',
    detailedGuidance:
      'Never throw batteries in household recycling or trash bins. Tape the positive/negative terminals with clear non-conductive tape (essential for lithium, 9V, and button cells) and drop them off at an authorized battery collection kiosk, electronics store, or municipal HHW/e-waste depot.',
    precautions:
      'Swollen, leaking, or punctured lithium-ion batteries must be isolated in a non-flammable container (e.g., sand or kitty litter) and brought immediately to a hazardous waste facility.',
    municipalVariationNote:
      'Drop-off recycling is mandatory in most jurisdictions; some retailers accept alkaline and rechargeable batteries free of charge.',
  },
  {
    id: 'kb-mobile-phones-ewaste',
    topic: 'Old Mobile Phones & Smartphones (E-Waste)',
    category: 'ewaste',
    keywords: [
      'mobile phone',
      'mobile phones',
      'old phone',
      'old phones',
      'smartphone',
      'smartphones',
      'cell phone',
      'cell phones',
      'iphone',
      'android phone',
    ],
    summary:
      'Old mobile phones are E-Waste and should be donated, traded in, or dropped off at a certified e-waste recycler — never thrown in household trash or curbside recycling.',
    detailedGuidance:
      'Back up your photos and contacts, sign out of accounts, remove SIM and microSD cards, and perform a full factory reset to wipe personal data. If the phone still works, donate or trade it in; otherwise bring it to an authorized e-waste drop-off bin, mobile carrier store, or electronics retailer take-back program.',
    precautions:
      'Never crush, puncture, or bin a phone with a cracked or swollen lithium-ion battery — isolate it in a non-flammable container and take it to a hazardous waste or certified e-waste facility immediately.',
    municipalVariationNote:
      'Most electronics retailers and municipal e-waste depots accept old mobile phones free of charge.',
  },
  {
    id: 'kb-mobile-chargers-cables',
    topic: 'Electronic Waste, Chargers & Cables (E-Waste)',
    category: 'ewaste',
    keywords: [
      'mobile charger',
      'phone charger',
      'charging cable',
      'usb cable',
      'adapter',
      'power cord',
      'headphones',
      'earbuds',
      'laptop',
      'laptops',
      'computer',
      'electronic waste',
      'electronics',
      'e-waste',
      'ewaste',
      'tv',
      'printer',
      'copper wire',
      'wire',
      'wiring',
    ],
    summary:
      'Electronic waste (e-waste) must go to certified e-waste drop-off centers or retailer take-back bins — never into curbside recycling or landfill trash.',
    detailedGuidance:
      'Wipe personal data from storage devices, keep cords bundled neatly, and bring chargers, small gadgets, laptops, and appliances to a municipal e-waste depot or electronics store recycling kiosk so copper, gold, and rare-earth metals are safely recovered.',
    precautions:
      'Never place cables or electronics in single-stream blue bins: cords jam sorting rollers ("tanglers") and built-in lithium batteries can ignite in compactor trucks.',
    municipalVariationNote:
      'Check local municipal e-waste collection days or retailer take-back programs in your area.',
  },
  {
    id: 'kb-broken-glass',
    topic: 'Broken Glass, Drinking Glasses, Mirrors & Ceramics',
    category: 'general',
    keywords: [
      'broken glass',
      'shattered glass',
      'broken bottle',
      'broken jar',
      'drinking glass',
      'window glass',
      'mirror',
      'ceramic',
      'ceramics',
      'pyrex',
      'porcelain',
    ],
    summary:
      'No — broken glass is generally NOT accepted in curbside recycling bins because sharp shards endanger sanitation workers and contaminate paper and plastic streams.',
    detailedGuidance:
      'Sweep up shards carefully with a broom and dustpan (never bare hands). Wrap the broken glass tightly in several layers of newspaper or seal it inside a puncture-proof cardboard box, label the outside "Broken Glass," and place it in General Waste.',
    precautions:
      'Even unbroken drinking glasses, Pyrex bakeware, window panes, mirrors, and ceramics must NEVER enter glass recycling — they melt at different temperatures than bottle glass and ruin entire recycling batches.',
    municipalVariationNote:
      'A few municipalities with dedicated drop-off glass banks accept broken container glass separately; verify locally before dropping off.',
  },
  {
    id: 'kb-glass-bottles-jars',
    topic: 'Intact Glass Bottles and Food Jars',
    category: 'recyclable',
    keywords: [
      'glass',
      'glass bottle',
      'glass bottles',
      'glass jar',
      'glass jars',
      'wine bottle',
      'beer bottle',
      'jam jar',
      'mason jar',
    ],
    summary:
      'Intact glass beverage bottles and food jars are 100% infinitely recyclable without loss of quality.',
    detailedGuidance:
      'Empty and rinse bottles and jars, remove metal lids (recycle clean metal lids separately), and place unbroken containers into your Blue Bin or local glass drop-off bank.',
    precautions:
      'Do NOT include broken glass, drinking glasses, Pyrex, ceramics, window panes, light bulbs, or mirrors — they injure sorters or melt at different temperatures.',
    municipalVariationNote:
      'Some municipalities collect container glass at dedicated drop-off banks rather than curbside single-stream bins.',
  },
  {
    id: 'kb-aerosol-paint-hazardous',
    topic: 'Aerosol Cans, Paint & Household Hazardous Waste (HHW)',
    category: 'hazardous',
    keywords: [
      'aerosol',
      'aerosol can',
      'spray paint',
      'paint',
      'paint can',
      'pesticide',
      'bleach',
      'cleaner',
      'solvent',
      'varnish',
      'motor oil',
      'chemical',
      'hazardous',
      'propane',
    ],
    summary:
      'Pressurized canisters, leftover paints, solvents, pesticides, and motor oil are Household Hazardous Waste (HHW) that pollute soil/water and can explode in compactor trucks.',
    detailedGuidance:
      'Keep products in original labeled containers with tight lids and bring them to a designated municipal Household Hazardous Waste (HHW) drop-off depot or paint-stewardship retailer.',
    precautions:
      'Never pour paint, solvents, or motor oil down drains or onto soil. Never puncture, burn, or crush pressurized aerosol cans.',
    municipalVariationNote:
      'Some cities accept completely empty, depressurized steel aerosol cans or fully dried latex paint cans in specific streams—check local HHW rules first.',
  },
  {
    id: 'kb-light-bulbs',
    topic: 'Light Bulbs (CFL, Fluorescent Tubes, LED, Incandescent)',
    category: 'hazardous',
    keywords: [
      'light bulb',
      'lightbulb',
      'bulb',
      'cfl',
      'fluorescent',
      'led bulb',
      'incandescent',
      'halogen',
      'tube light',
    ],
    summary:
      'CFLs and fluorescent tubes contain toxic mercury vapor and must be recycled as hazardous/e-waste; LED bulbs contain electronic circuits for e-waste drop-off.',
    detailedGuidance:
      'Bring CFLs, fluorescent tubes, and LED bulbs to hardware store recycling kiosks or municipal HHW/e-waste centers. Standard incandescent and halogen bulbs are non-recyclable—wrap safely to prevent cuts and place in General Waste.',
    precautions:
      'Never put any light bulbs in household glass recycling bins. If a CFL breaks, ventilate the room for 10–15 minutes and scoop shards carefully with stiff cardboard (avoid vacuuming mercury dust).',
    municipalVariationNote:
      'Many home-improvement retailers provide free year-round CFL and LED drop-off bins.',
  },
  {
    id: 'kb-medicine-sharps',
    topic: 'Expired Medications & Medical Sharps',
    category: 'hazardous',
    keywords: [
      'medicine',
      'medication',
      'pill',
      'pills',
      'prescription',
      'drugs',
      'pharmacy',
      'syringe',
      'needle',
      'sharps',
      'inhaler',
    ],
    summary:
      'Pharmaceuticals and medical sharps require specialized safe disposal to prevent waterway contamination and needle-stick injuries to sanitation workers.',
    detailedGuidance:
      'Drop off unused or expired medications at authorized pharmacy take-back kiosks or community drug take-back events. Place needles, lancets, and syringes in an FDA-cleared rigid sharps container and deliver to a pharmacy, clinic, or municipal sharps program.',
    precautions:
      'Never flush medications down the toilet or pour them down sinks, and never place loose needles in recycling or regular trash bags.',
    municipalVariationNote:
      'Pharmacy take-back availability and mail-back sharps programs vary by region.',
  },
  {
    id: 'kb-textiles-clothing',
    topic: 'Textiles, Clothing, Linens & Shoes',
    category: 'context_dependent',
    keywords: [
      'clothes',
      'clothing',
      'shirt',
      'jeans',
      'fabric',
      'textile',
      'shoes',
      'sneakers',
      'towel',
      'bedsheet',
      'blanket',
    ],
    summary:
      'Textiles and shoes do NOT go in curbside recycling bins because fabric jams sorting equipment, but over 90% can be reused or fiber-recycled.',
    detailedGuidance:
      'Wash and dry wearable clothes/shoes and donate to charities or thrift stores. Take torn, stained, or worn-out clean textiles to dedicated textile recycling drop-off bins or retailer take-back programs.',
    precautions:
      'Keep textiles dry and clean; moldy, wet, or oil/chemical-soaked rags must go to General Waste (or HHW if soaked in flammable solvents).',
    municipalVariationNote:
      'Many cities partner with textile-recovery organizations providing neighborhood drop boxes.',
  },
  {
    id: 'kb-cooking-oil',
    topic: 'Used Cooking Oil & Kitchen Grease',
    category: 'context_dependent',
    keywords: [
      'cooking oil',
      'vegetable oil',
      'frying oil',
      'bacon grease',
      'kitchen grease',
      'fat',
      'oil',
    ],
    summary:
      'Used cooking oil clogs plumbing pipes ("fatbergs") and contaminates waterways, but liquid vegetable oil can often be recycled into biodiesel.',
    detailedGuidance:
      'Let oil cool completely, pour it into a sealed rigid container (like an old jar or plastic bottle), and take large quantities to a municipal cooking-oil/biodiesel drop-off station. Small amounts of cooled solidified grease can be scraped into the Green Bin (if accepted) or sealed in General Waste.',
    precautions:
      'Never pour hot oil or liquid grease down kitchen sinks, toilets, or storm drains.',
    municipalVariationNote:
      'Check if your city offers residential cooking-oil recycling depots or accepts small amounts absorbed in paper towels in the green compost bin.',
  },
];

const STOP_WORDS = new Set([
  'a',
  'an',
  'the',
  'is',
  'are',
  'am',
  'was',
  'were',
  'be',
  'can',
  'could',
  'should',
  'would',
  'do',
  'does',
  'did',
  'i',
  'my',
  'we',
  'you',
  'it',
  'they',
  'them',
  'this',
  'that',
  'these',
  'those',
  'to',
  'of',
  'in',
  'on',
  'at',
  'for',
  'from',
  'with',
  'by',
  'into',
  'about',
  'what',
  'where',
  'how',
  'when',
  'why',
  'which',
  'go',
  'goes',
  'put',
  'throw',
  'away',
  'dispose',
  'disposal',
  'recycle',
  'recyclable',
  'waste',
  'item',
  'items',
  'please',
  'help',
  'tell',
  'me',
]);

function stemToken(token: string): string {
  if (token.length <= 3) return token;
  if (token.endsWith('ies') && token.length > 4) return token.slice(0, -3) + 'y';
  if (token.endsWith('es') && /(shes|ches|xes|zes|ses)$/.test(token)) return token.slice(0, -2);
  if (token.endsWith('s') && !token.endsWith('ss')) return token.slice(0, -1);
  if (token.endsWith('ing') && token.length > 5) return token.slice(0, -3);
  return token;
}

function tokenizeQuery(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9#\-\s]/g, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

export function retrieveRagContext(query: string): WasteKnowledgeDoc[] {
  const normalized = (query || '').toLowerCase().trim();
  if (!normalized) return [];

  const queryTokens = tokenizeQuery(normalized);
  const queryStems = new Set(queryTokens.map(stemToken));

  const scored = WASTE_KNOWLEDGE_BASE.map((doc) => {
    let score = 0;
    const topicLower = doc.topic.toLowerCase();

    if (normalized.includes(topicLower)) {
      score += 14;
    }

    for (const kw of doc.keywords) {
      const kwLower = kw.toLowerCase();
      if (normalized.includes(kwLower)) {
        // Multi-word exact phrase matches get higher weight
        score += kwLower.includes(' ') ? 10 : 6;
        continue;
      }

      // Check token/stem overlap for keywords (e.g., "batteries" -> "battery", "boxes" -> "box")
      const kwTokens = tokenizeQuery(kwLower);
      if (kwTokens.length > 0) {
        let matchedKwTokens = 0;
        for (const kt of kwTokens) {
          const ks = stemToken(kt);
          if (queryStems.has(ks) || queryTokens.includes(kt)) {
            matchedKwTokens++;
          }
        }
        if (matchedKwTokens === kwTokens.length) {
          score += kwTokens.length > 1 ? 9 : 6;
        }
      }
    }

    // Topic word stem boost (only for distinctive words, not generic containers)
    const genericTopicWords = new Set(['bin', 'box', 'can', 'cup', 'bag', 'scrap', 'food', 'waste', 'guide', 'clean', 'household', 'dry', 'wet', 'general', 'other']);
    const topicTokens = tokenizeQuery(topicLower);
    for (const tt of topicTokens) {
      if (!genericTopicWords.has(stemToken(tt)) && queryStems.has(stemToken(tt))) {
        score += 2;
      }
    }

    // Category match (smaller weight so specific materials outrank broad categories)
    if (normalized.includes(doc.category.toLowerCase().replace('_', ' '))) {
      score += 2;
    }

    return { doc, score };
  });

  return scored
    .filter((item) => item.score >= 5)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((item) => item.doc);
}
