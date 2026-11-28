/**
 * bank.ts — the Find Five word bank. ONE data file holds every set
 * the game can deal: a hidden theme, exactly five single words that
 * belong to it, and three decoy themes.
 *
 * THE SINGLE-WORD RULE: every clue word is ONE token, letters only,
 * 3 to 10 letters. Word searches need single words — no phrases, no
 * spaces, no hyphens. The test suite checks every word in the bank
 * against this rule.
 *
 * YEARLY FRESHNESS (Keith's rule, Nov 27, 2026): players with good
 * memories will remember repeated sets, so the bank is built for
 * yearly replacement.
 *  - Every set carries a `season` — the bank year it belongs to.
 *  - The game deals ONLY the active season's sets (ACTIVE_SEASON
 *    below), in a seeded no-repeat rotation across the whole active
 *    bank: no set repeats until its tier's pool is exhausted.
 *  - Next year's bank is a DATA-ONLY swap: add the new year's sets
 *    with the new season number and flip ACTIVE_SEASON. No code
 *    changes. The swap procedure is written out in the review
 *    document (Find-Five-Word-Bank).
 *
 * NO SHARED THEMES WITH THE COMMON THREAD (Keith's rule, Nov 27,
 * 2026): the two daily word games must never serve the same theme
 * on the same day, so no non-seasonal Find Five theme duplicates a
 * Common Thread theme — not word for word, and not in other words
 * either. Same business world, different slice of it. The one
 * exception is holidays: both games may run Christmas sets at
 * Christmas. When EITHER game's bank is refreshed, this rule is
 * re-checked across both banks (the Find Five test suite pins the
 * literal layer against a snapshot of the Common Thread themes).
 *
 * Categories: "business" (themes a small-business owner lives),
 * "general" (everyday life), "seasonal" (holiday sets, deliberately
 * obvious and fun. Each seasonal set deals on exactly one day a
 * year, its designated day inside its window; every other day
 * deals the normal rotation).
 *
 * No em dashes anywhere in bank copy (Keith's standing rule).
 */

export type Tier = "easy" | "standard" | "hard";
export type Category = "business" | "general" | "seasonal";

export interface WordSet {
  id: string;
  /** The hidden theme — never displayed until every word is found. */
  theme: string;
  /** Exactly five single words (one token, letters only, 3 to 10). */
  words: readonly [string, string, string, string, string];
  /** Three decoy themes shown beside the real one at naming time. */
  decoys: readonly [string, string, string];
  tier: Tier;
  category: Category;
  tags: readonly string[];
  /** The bank year this set belongs to (the yearly freshness rule). */
  season: number;
  /**
   * Seasonal sets only: the dealing window as MM-DD bounds in the
   * same calendar year, inclusive both ends, plus `day`: the one
   * MM-DD inside the window on which this set deals each year.
   * Windows recur yearly.
   */
  window?: { start: string; end: string; day: string; label: string };
}

/** The bank year currently being dealt. Flip this (data only) when a
 *  new year's sets land — see the review document for the procedure. */
export const ACTIVE_SEASON = 2026;

export const WORD_BANK: readonly WordSet[] = [
  // ── Business · Easy ─────────────────────────────────────────────
  {
    id: "biz-coffee-menu",
    theme: "On a coffee shop menu",
    words: ["Latte", "Mocha", "Espresso", "Coldbrew", "Affogato"],
    decoys: ["Drinks at a juice bar", "Italian desserts", "Breakfast cereals"],
    tier: "easy", category: "business", tags: ["food", "drinks"], season: 2026,
  },
  {
    id: "biz-landscaper-trailer",
    theme: "In a landscaper's trailer",
    words: ["Mower", "Edger", "Blower", "Shovel", "Pruner"],
    decoys: ["Tools in a carpenter's shop", "Yard sale finds", "Camping gear"],
    tier: "easy", category: "business", tags: ["trades", "outdoors"], season: 2026,
  },
  {
    id: "biz-food-truck-menu",
    theme: "On a food truck menu",
    words: ["Tacos", "Burger", "Fries", "Wrap", "Shake"],
    decoys: ["At a school cafeteria", "Fast food slogans", "In a lunchbox"],
    tier: "easy", category: "business", tags: ["food"], season: 2026,
  },
  {
    id: "biz-supply-closet",
    theme: "In an office supply closet",
    words: ["Paper", "Stapler", "Folders", "Tape", "Clips"],
    decoys: ["In a craft room", "In a mail room", "In a classroom closet"],
    tier: "easy", category: "business", tags: ["office"], season: 2026,
  },
  {
    id: "biz-car-wash",
    theme: "Used at a car wash",
    words: ["Soap", "Wax", "Rinse", "Brush", "Vacuum"],
    decoys: ["Used at a laundromat", "Cleaning a pool", "Washing a dog"],
    tier: "easy", category: "business", tags: ["auto"], season: 2026,
  },
  {
    id: "biz-barber-shop",
    theme: "In a barber shop",
    words: ["Clippers", "Razor", "Comb", "Shears", "Chair"],
    decoys: ["In a tailor shop", "In a nail salon", "In a dentist office"],
    tier: "easy", category: "business", tags: ["grooming"], season: 2026,
  },
  {
    id: "biz-pizza-menu",
    theme: "On a pizza shop menu",
    words: ["Meatball", "Mushroom", "Sausage", "Onions", "Peppers"],
    decoys: ["Salad bar toppings", "In a sub sandwich", "Soup ingredients"],
    tier: "easy", category: "business", tags: ["food"], season: 2026,
  },
  {
    id: "biz-florist-cooler",
    theme: "In a florist's cooler",
    words: ["Roses", "Tulips", "Daisies", "Lilies", "Ribbon"],
    decoys: ["In a garden center", "In a greenhouse", "At a farmers market"],
    tier: "easy", category: "business", tags: ["flowers"], season: 2026,
  },
  {
    id: "biz-farmers-market",
    theme: "Sold at a farmers market",
    words: ["Honey", "Corn", "Eggs", "Apples", "Bread"],
    decoys: ["Sold at a bake sale", "Picnic foods", "In a farmhouse pantry"],
    tier: "easy", category: "business", tags: ["food", "local"], season: 2026,
  },
  {
    id: "biz-dog-grooming",
    theme: "In a dog grooming salon",
    words: ["Shampoo", "Brush", "Dryer", "Towels", "Leash"],
    decoys: ["In a vet's exam room", "At a dog park", "In a pet store"],
    tier: "easy", category: "business", tags: ["pets"], season: 2026,
  },
  {
    id: "biz-moving-truck",
    theme: "Gear on a moving truck",
    words: ["Dolly", "Straps", "Blankets", "Ramp", "Boxes"],
    decoys: ["In a storage unit", "In a warehouse aisle", "Garage sale piles"],
    tier: "easy", category: "business", tags: ["moving"], season: 2026,
  },
  {
    id: "biz-tattoo-studio",
    theme: "In a tattoo studio",
    words: ["Ink", "Needles", "Gloves", "Stencil", "Flash"],
    decoys: ["In an art studio", "In a clinic", "In a print shop"],
    tier: "easy", category: "business", tags: ["art"], season: 2026,
  },
  {
    id: "biz-bike-shop",
    theme: "At a bike repair shop",
    words: ["Chain", "Spokes", "Pump", "Wrench", "Tires"],
    decoys: ["At a motorcycle shop", "In a sporting goods store", "On a cycling tour"],
    tier: "easy", category: "business", tags: ["repair"], season: 2026,
  },
  {
    id: "biz-hotel-room",
    theme: "Standard in a hotel room",
    words: ["Safe", "Minibar", "Robe", "Keycard", "Pillows"],
    decoys: ["In a cruise cabin", "In a hospital room", "In a dorm room"],
    tier: "easy", category: "business", tags: ["hospitality"], season: 2026,
  },
  {
    id: "biz-roadwork-signs",
    theme: "Signs at a roadwork site",
    words: ["Detour", "Cones", "Merge", "Slow", "Flagger"],
    decoys: ["Signs on a highway", "In a driving test", "At a school crossing"],
    tier: "easy", category: "business", tags: ["roads"], season: 2026,
  },
  {
    id: "biz-laundromat",
    theme: "In a laundromat",
    words: ["Washers", "Dryers", "Baskets", "Quarters", "Folding"],
    decoys: ["In a locker room", "In a dorm basement", "In a hotel laundry"],
    tier: "easy", category: "business", tags: ["laundry"], season: 2026,
  },
  {
    id: "biz-dealership-departments",
    theme: "Departments at a car dealership",
    words: ["Showroom", "Service", "Parts", "Finance", "Detail"],
    decoys: ["Departments in a big store", "Areas of an auto plant", "Sections of a mall"],
    tier: "easy", category: "business", tags: ["auto"], season: 2026,
  },
  {
    id: "biz-brewery",
    theme: "In a craft brewery",
    words: ["Kegs", "Hops", "Malt", "Tanks", "Taps"],
    decoys: ["In a winery", "In a distillery", "In a soda plant"],
    tier: "easy", category: "business", tags: ["drinks"], season: 2026,
  },
  {
    id: "biz-janitor-cart",
    theme: "On a janitor's cart",
    words: ["Mop", "Broom", "Bucket", "Spray", "Sign"],
    decoys: ["In a housekeeping closet", "On a cleaning aisle", "In a school hallway"],
    tier: "easy", category: "business", tags: ["cleaning"], season: 2026,
  },
  {
    id: "biz-print-shop",
    theme: "Machines in a print shop",
    words: ["Press", "Copier", "Cutter", "Binder", "Posters"],
    decoys: ["Machines in a factory", "In a school office", "In a photo studio"],
    tier: "easy", category: "business", tags: ["printing"], season: 2026,
  },
  {
    id: "biz-bakery-case",
    theme: "In a bakery case",
    words: ["Muffins", "Scones", "Bagels", "Tarts", "Loaves"],
    decoys: ["In a deli case", "At a bake sale", "In a grocery bakery aisle"],
    tier: "easy", category: "business", tags: ["food"], season: 2026,
  },
  {
    id: "biz-salon-menu",
    theme: "Services on a salon menu",
    words: ["Haircut", "Color", "Blowout", "Perm", "Trim"],
    decoys: ["Services at a spa", "Services at a nail salon", "In a grooming package"],
    tier: "easy", category: "business", tags: ["grooming"], season: 2026,
  },
  {
    id: "biz-pawn-shop",
    theme: "For sale in a pawn shop",
    words: ["Guitars", "Watches", "Rings", "Cameras", "Tools"],
    decoys: ["For sale at a flea market", "In an antique shop", "In a thrift store"],
    tier: "easy", category: "business", tags: ["retail"], season: 2026,
  },
  {
    id: "biz-drive-thru",
    theme: "Parts of a drive-thru",
    words: ["Menu", "Speaker", "Window", "Tray", "Straw"],
    decoys: ["Parts of a food court", "At a toll booth", "At a bank drive-up"],
    tier: "easy", category: "business", tags: ["food"], season: 2026,
  },
  // ── Business · Standard ─────────────────────────────────────────
  {
    id: "biz-electrician-toolbox",
    theme: "In an electrician's toolbox",
    words: ["Voltmeter", "Pliers", "Cutters", "Tester", "Conduit"],
    decoys: ["In a cable installer's kit", "In an HVAC tech's bag", "In a lineman's bucket"],
    tier: "standard", category: "business", tags: ["trades"], season: 2026,
  },
  {
    id: "biz-balance-sheet",
    theme: "Found on a balance sheet",
    words: ["Assets", "Equity", "Cash", "Loans", "Property"],
    decoys: ["Found in a bank statement", "Found in a will", "Found in a lease"],
    tier: "standard", category: "business", tags: ["money", "numbers"], season: 2026,
  },
  {
    id: "biz-roofing-job",
    theme: "On a roofing job",
    words: ["Shingles", "Flashing", "Nailgun", "Ladder", "Harness"],
    decoys: ["On a siding job", "In a gutter crew's truck", "On a chimney sweep's list"],
    tier: "standard", category: "business", tags: ["trades"], season: 2026,
  },
  {
    id: "biz-tailor-table",
    theme: "On a tailor's table",
    words: ["Thimble", "Needle", "Thread", "Chalk", "Pattern"],
    decoys: ["On a quilter's table", "In a costume shop", "On a craft fair table"],
    tier: "standard", category: "business", tags: ["craft"], season: 2026,
  },
  {
    id: "biz-caterer-van",
    theme: "In a caterer's van",
    words: ["Trays", "Tongs", "Ladles", "Aprons", "Coolers"],
    decoys: ["In a church kitchen", "In a cafeteria kitchen", "In a soup kitchen"],
    tier: "standard", category: "business", tags: ["food"], season: 2026,
  },
  {
    id: "biz-warehouse-aisle",
    theme: "In a warehouse aisle",
    words: ["Pallets", "Crates", "Labels", "Shrinkwrap", "Barcode"],
    decoys: ["In a stockroom", "In a shipping office", "On a freight train"],
    tier: "standard", category: "business", tags: ["logistics"], season: 2026,
  },
  {
    id: "biz-locksmith",
    theme: "Tools of a locksmith",
    words: ["Blanks", "Picks", "Keycutter", "Deadbolt", "Cylinder"],
    decoys: ["Tools of a safe cracker", "In a hardware store aisle", "Tools of a door installer"],
    tier: "standard", category: "business", tags: ["trades"], season: 2026,
  },
  {
    id: "biz-open-house",
    theme: "At an open house",
    words: ["Flyers", "Cookies", "Staging", "Brochure", "Lockbox"],
    decoys: ["At a model home", "At a home staging warehouse", "At a rental showing"],
    tier: "standard", category: "business", tags: ["real estate"], season: 2026,
  },
  {
    id: "biz-photographer-kit",
    theme: "In a photographer's kit",
    words: ["Lenses", "Tripod", "Filters", "Battery", "Strobe"],
    decoys: ["In a videographer's kit", "In a birdwatcher's pack", "In a reporter's bag"],
    tier: "standard", category: "business", tags: ["media"], season: 2026,
  },
  {
    id: "biz-tow-truck",
    theme: "Gear on a tow truck",
    words: ["Winch", "Flatbed", "Beacon", "Chains", "Jumper"],
    decoys: ["Gear on a snowplow", "Gear on a farm tractor", "Gear on a rescue boat"],
    tier: "standard", category: "business", tags: ["auto"], season: 2026,
  },
  {
    id: "biz-dentist-tray",
    theme: "On a dentist's tray",
    words: ["Mirror", "Probe", "Drill", "Suction", "Gauze"],
    decoys: ["On a surgeon's tray", "In a hygienist's drawer", "On a vet's tray"],
    tier: "standard", category: "business", tags: ["health"], season: 2026,
  },
  {
    id: "biz-storage-facility",
    theme: "At a storage facility",
    words: ["Units", "Locks", "Gate", "Carts", "Auction"],
    decoys: ["At a parking garage", "At a marina", "At a campground office"],
    tier: "standard", category: "business", tags: ["rentals"], season: 2026,
  },
  {
    id: "biz-dry-cleaner",
    theme: "In a dry cleaner's",
    words: ["Press", "Rack", "Tags", "Hangers", "Steamer"],
    decoys: ["In a hotel laundry", "In a costume rental", "In a bridal shop"],
    tier: "standard", category: "business", tags: ["laundry"], season: 2026,
  },
  {
    id: "biz-charter-boat",
    theme: "On a charter fishing boat",
    words: ["Tackle", "Bait", "Nets", "License", "Captain"],
    decoys: ["On a ferry", "On a shrimp boat", "At a bait shop"],
    tier: "standard", category: "business", tags: ["outdoors", "boats"], season: 2026,
  },
  {
    id: "biz-detail-cart",
    theme: "In a car detailer's cart",
    words: ["Polish", "Claybar", "Buffer", "Vacuum", "Dressing"],
    decoys: ["In a body shop", "In a tire shop", "At a car wash tunnel"],
    tier: "standard", category: "business", tags: ["auto"], season: 2026,
  },
  {
    id: "biz-notary-desk",
    theme: "On a notary's desk",
    words: ["Stamp", "Seal", "Journal", "Embosser", "Oath"],
    decoys: ["On a clerk's desk", "On a registrar's desk", "In a law office"],
    tier: "standard", category: "business", tags: ["paperwork"], season: 2026,
  },
  {
    id: "biz-pest-control",
    theme: "In a pest control kit",
    words: ["Sprayer", "Traps", "Granules", "Fogger", "Respirator"],
    decoys: ["In a lawn care kit", "In a pool service kit", "In a beekeeper's kit"],
    tier: "standard", category: "business", tags: ["trades"], season: 2026,
  },
  {
    id: "biz-walk-in-cooler",
    theme: "In the walk-in cooler",
    words: ["Produce", "Dairy", "Seafood", "Poultry", "Leftovers"],
    decoys: ["In a grocery freezer", "In a home fridge", "In a deli cooler"],
    tier: "standard", category: "business", tags: ["food"], season: 2026,
  },
  {
    id: "biz-mobile-mechanic",
    theme: "In a mobile mechanic's van",
    words: ["Scanner", "Jack", "Sockets", "Charger", "Fluids"],
    decoys: ["In a roadside assistance kit", "In a race pit cart", "In a fleet garage"],
    tier: "standard", category: "business", tags: ["auto", "repair"], season: 2026,
  },
  {
    id: "biz-closing-folder",
    theme: "In a home closing folder",
    words: ["Deed", "Survey", "Appraisal", "Escrow", "Mortgage"],
    decoys: ["In a loan officer's folder", "In a will and estate file", "In a rental lease file"],
    tier: "standard", category: "business", tags: ["real estate", "paperwork"], season: 2026,
  },
  {
    id: "biz-screen-printing",
    theme: "In a screen printing shop",
    words: ["Screens", "Squeegee", "Inks", "Dryer", "Platen"],
    decoys: ["In an embroidery shop", "In a sign shop", "In a print broker's office"],
    tier: "standard", category: "business", tags: ["printing"], season: 2026,
  },
  {
    id: "biz-golf-shed",
    theme: "In the golf course shed",
    words: ["Aerator", "Trimmer", "Spreader", "Bunker", "Flags"],
    decoys: ["In a park maintenance shed", "In a stadium grounds closet", "In a cemetery shed"],
    tier: "standard", category: "business", tags: ["outdoors"], season: 2026,
  },
  {
    id: "biz-vet-clinic",
    theme: "In a vet clinic",
    words: ["Kennels", "Scales", "Xray", "Microchip", "Leashes"],
    decoys: ["In an animal shelter", "In a pet boarding kennel", "In a wildlife rehab"],
    tier: "standard", category: "business", tags: ["pets", "health"], season: 2026,
  },
  {
    id: "biz-color-bar",
    theme: "At the salon color bar",
    words: ["Developer", "Toner", "Foils", "Bowls", "Brushes"],
    decoys: ["At a paint store counter", "In a makeup studio", "At a wig shop"],
    tier: "standard", category: "business", tags: ["grooming"], season: 2026,
  },
  {
    id: "biz-appliance-kit",
    theme: "In an appliance repair kit",
    words: ["Multimeter", "Thermostat", "Belts", "Valves", "Element"],
    decoys: ["In an HVAC repair kit", "In a vending machine kit", "In an elevator tech's bag"],
    tier: "standard", category: "business", tags: ["repair", "trades"], season: 2026,
  },
  {
    id: "biz-night-cleaning",
    theme: "On a night cleaning route",
    words: ["Offices", "Banks", "Schools", "Clinics", "Gyms"],
    decoys: ["On a paper route", "On a security patrol", "On a snow route"],
    tier: "standard", category: "business", tags: ["cleaning"], season: 2026,
  },
  {
    id: "biz-window-washer",
    theme: "On a window washer's belt",
    words: ["Pole", "Holster", "Scraper", "Harness", "Descender"],
    decoys: ["On a rock climber's belt", "On a roofer's belt", "On a lineman's belt"],
    tier: "standard", category: "business", tags: ["cleaning", "heights"], season: 2026,
  },
  {
    id: "biz-security-shift",
    theme: "Carried on a security shift",
    words: ["Radio", "Badge", "Flashlight", "Keys", "Camera"],
    decoys: ["Carried on a police shift", "In a mall kiosk", "At a front gate"],
    tier: "standard", category: "business", tags: ["security"], season: 2026,
  },
  {
    id: "biz-party-rental",
    theme: "In a party rental warehouse",
    words: ["Tables", "Chairs", "Linens", "Tents", "Heaters"],
    decoys: ["In a wedding barn", "In a banquet hall closet", "In a church hall"],
    tier: "standard", category: "business", tags: ["events"], season: 2026,
  },
  // ── Business · Hard ─────────────────────────────────────────────
  {
    id: "biz-dry-storage",
    theme: "On the dry storage shelf",
    words: ["Saffron", "Arrowroot", "Couscous", "Quinoa", "Tahini"],
    decoys: ["In a spice merchant's bins", "In a health food store", "In a home pantry"],
    tier: "hard", category: "business", tags: ["food"], season: 2026,
  },
  {
    id: "biz-customs-file",
    theme: "In a customs file",
    words: ["Tariff", "Manifest", "Harmonized", "Origin", "Brokerage"],
    decoys: ["In a freight quote", "In a shipping claim", "In a passport office file"],
    tier: "hard", category: "business", tags: ["trade", "paperwork"], season: 2026,
  },
  {
    id: "biz-brewery-lab",
    theme: "In the brewery lab",
    words: ["Hydrometer", "Beaker", "Titration", "Culture", "Samples"],
    decoys: ["In a winery lab", "In a water testing lab", "In a dairy lab"],
    tier: "hard", category: "business", tags: ["drinks", "science"], season: 2026,
  },
  {
    id: "biz-surveyor-kit",
    theme: "In a surveyor's kit",
    words: ["Theodolite", "Prism", "Stadia", "Plumb", "Benchmark"],
    decoys: ["In a geologist's kit", "In an astronomer's kit", "In a civil engineer's truck"],
    tier: "hard", category: "business", tags: ["trades", "land"], season: 2026,
  },
  {
    id: "biz-blacksmith",
    theme: "In a blacksmith's shop",
    words: ["Anvil", "Quench", "Tongs", "Bellows", "Mandrel"],
    decoys: ["In a farrier's shop", "In a welder's shop", "In a knife maker's studio"],
    tier: "hard", category: "business", tags: ["craft", "metal"], season: 2026,
  },
  {
    id: "biz-marina-dock",
    theme: "Around a marina dock",
    words: ["Diesel", "Octane", "Bilge", "Mooring", "Fender"],
    decoys: ["Around a truck stop", "Around a boatyard lift", "Around an RV park"],
    tier: "hard", category: "business", tags: ["boats"], season: 2026,
  },
  {
    id: "biz-upholstery",
    theme: "In an upholstery shop",
    words: ["Webbing", "Tufting", "Piping", "Batting", "Tacks"],
    decoys: ["In a drapery workroom", "In a mattress factory", "In a furniture repair shop"],
    tier: "hard", category: "business", tags: ["craft"], season: 2026,
  },
  {
    id: "biz-shop-lease",
    theme: "Written into a shop lease",
    words: ["Escalation", "Premises", "Tenant", "Renewal", "Deposit"],
    decoys: ["Clauses in a home lease", "Parts of a franchise agreement", "Sections of an insurance policy"],
    tier: "hard", category: "business", tags: ["paperwork", "rentals"], season: 2026,
  },
  {
    id: "biz-compounding-pharmacy",
    theme: "In a compounding pharmacy",
    words: ["Mortar", "Pestle", "Capsules", "Ointment", "Balance"],
    decoys: ["In an apothecary museum", "In a herbalist shop", "In a hospital pharmacy"],
    tier: "hard", category: "business", tags: ["health"], season: 2026,
  },
  {
    id: "biz-machinist-bench",
    theme: "On a machinist's bench",
    words: ["Micrometer", "Calipers", "Lathe", "Boring", "Coolant"],
    decoys: ["On a watchmaker's bench", "On a gunsmith's bench", "In a tool and die shop"],
    tier: "hard", category: "business", tags: ["metal", "precision"], season: 2026,
  },
  {
    id: "biz-commercial-laundry",
    theme: "In a commercial laundry",
    words: ["Extractor", "Folder", "Mangle", "Tunnel", "Sorting"],
    decoys: ["In a hospital laundry", "In a uniform rental plant", "In a prison laundry"],
    tier: "hard", category: "business", tags: ["laundry"], season: 2026,
  },
  {
    id: "biz-grain-elevator",
    theme: "At a grain elevator",
    words: ["Silo", "Auger", "Moisture", "Grading", "Elevator"],
    decoys: ["At a feed mill", "At a flour mill", "At a rail siding"],
    tier: "hard", category: "business", tags: ["farming"], season: 2026,
  },
  {
    id: "biz-sign-shop",
    theme: "In a sign shop",
    words: ["Plotter", "Vinyl", "Transfer", "Weeding", "Laminate"],
    decoys: ["In a wrap shop", "In a sticker factory", "In a banner shop"],
    tier: "hard", category: "business", tags: ["printing"], season: 2026,
  },
  {
    id: "biz-hvac-install",
    theme: "On an HVAC install sheet",
    words: ["Ductwork", "Plenum", "Condensate", "Damper", "Handler"],
    decoys: ["On a plumbing rough-in", "On a sheet metal order", "On a furnace tune-up list"],
    tier: "hard", category: "business", tags: ["trades"], season: 2026,
  },
  {
    id: "biz-butcher-shop",
    theme: "In a butcher shop",
    words: ["Primals", "Marbling", "Aging", "Grinder", "Bandsaw"],
    decoys: ["In a steakhouse kitchen", "In a deli meat case", "In a smokehouse"],
    tier: "hard", category: "business", tags: ["food"], season: 2026,
  },
  {
    id: "biz-estate-auction",
    theme: "At an estate auction",
    words: ["Gavel", "Paddle", "Reserve", "Catalog", "Preview"],
    decoys: ["At a livestock auction", "At a courtroom sale", "In an antique mall"],
    tier: "hard", category: "business", tags: ["sales"], season: 2026,
  },
  {
    id: "biz-solar-install",
    theme: "On a solar install",
    words: ["Inverter", "Racking", "Conduit", "Panels", "Disconnect"],
    decoys: ["On an electrical service upgrade", "On a roof replacement", "On a generator install"],
    tier: "hard", category: "business", tags: ["trades", "energy"], season: 2026,
  },
  {
    id: "biz-septic-call",
    theme: "On a septic service call",
    words: ["Riser", "Baffle", "Effluent", "Pumper", "Snake"],
    decoys: ["On a sewer line call", "On a well service call", "On a porta-potty route"],
    tier: "hard", category: "business", tags: ["trades"], season: 2026,
  },
  {
    id: "biz-franchise-agreement",
    theme: "In a franchise agreement",
    words: ["Royalty", "Territory", "Franchisee", "Initial", "Training"],
    decoys: ["In a licensing deal", "In a distributorship", "In a partnership buyout"],
    tier: "hard", category: "business", tags: ["paperwork"], season: 2026,
  },
  // ── General · Easy ──────────────────────────────────────────────
  {
    id: "gen-beach-bag",
    theme: "In a beach bag",
    words: ["Towel", "Umbrella", "Shades", "Sandals", "Snorkel"],
    decoys: ["In a pool locker", "In a picnic basket", "In a gym bag"],
    tier: "easy", category: "general", tags: ["summer", "outdoors"], season: 2026,
  },
  {
    id: "gen-board-game-box",
    theme: "Inside a board game box",
    words: ["Dice", "Tokens", "Board", "Cards", "Timer"],
    decoys: ["Inside a card game tin", "In a casino drawer", "In a classroom game shelf"],
    tier: "easy", category: "general", tags: ["games"], season: 2026,
  },
  {
    id: "gen-camping-trip",
    theme: "Packed for a camping trip",
    words: ["Lantern", "Tent", "Stakes", "Firewood", "Cooler"],
    decoys: ["Packed for a road trip", "Packed for a fishing trip", "In a scout's pack"],
    tier: "easy", category: "general", tags: ["outdoors"], season: 2026,
  },
  {
    id: "gen-wedding",
    theme: "Seen at a wedding",
    words: ["Altar", "Vows", "Bouquet", "Aisle", "Usher"],
    decoys: ["Seen at a graduation", "Seen at a christening", "Seen at a reunion"],
    tier: "easy", category: "general", tags: ["celebration"], season: 2026,
  },
  {
    id: "gen-gym-bag",
    theme: "In a gym bag",
    words: ["Shoes", "Bottle", "Lock", "Sneakers", "Shorts"],
    decoys: ["In a school locker", "In a swim bag", "In a dance bag"],
    tier: "easy", category: "general", tags: ["fitness"], season: 2026,
  },
  {
    id: "gen-road-trip",
    theme: "On a long road trip",
    words: ["Playlist", "Snacks", "Atlas", "Coffee", "Pillow"],
    decoys: ["On a long flight", "On a train ride", "In a tour bus"],
    tier: "easy", category: "general", tags: ["travel"], season: 2026,
  },
  {
    id: "gen-kindergarten",
    theme: "In a kindergarten room",
    words: ["Crayons", "Cubbies", "Naptime", "Glue", "Puzzles"],
    decoys: ["In a preschool room", "In a daycare", "In a Sunday school room"],
    tier: "easy", category: "general", tags: ["school"], season: 2026,
  },
  {
    id: "gen-movie-theater",
    theme: "At a movie theater",
    words: ["Popcorn", "Tickets", "Previews", "Seats", "Soda"],
    decoys: ["At a drive-in", "At a film festival", "At a playhouse"],
    tier: "easy", category: "general", tags: ["entertainment"], season: 2026,
  },
  {
    id: "gen-snow-day",
    theme: "For a snow day",
    words: ["Shovel", "Salt", "Mittens", "Cocoa", "Boots"],
    decoys: ["For a ski trip", "For a winter drive", "In a mudroom"],
    tier: "easy", category: "general", tags: ["winter"], season: 2026,
  },
  // ── General · Standard ──────────────────────────────────────────
  {
    id: "gen-airport",
    theme: "In an airport",
    words: ["Gates", "Customs", "Carousel", "Lounge", "Boarding"],
    decoys: ["In a train station", "In a bus terminal", "On a cruise ship"],
    tier: "standard", category: "general", tags: ["travel"], season: 2026,
  },
  {
    id: "gen-chessboard",
    theme: "On a chessboard",
    words: ["Knight", "Bishop", "Castle", "Check", "Gambit"],
    decoys: ["In a card game", "In a medieval fair", "In a strategy video game"],
    tier: "standard", category: "general", tags: ["games"], season: 2026,
  },
  {
    id: "gen-sewing-basket",
    theme: "In a sewing basket",
    words: ["Bobbin", "Seam", "Spool", "Ripper", "Elastic"],
    decoys: ["In a knitting basket", "In a craft drawer", "In a costume trunk"],
    tier: "standard", category: "general", tags: ["craft"], season: 2026,
  },
  {
    id: "gen-tackle-box",
    theme: "In a tackle box",
    words: ["Lures", "Hooks", "Sinkers", "Bobbers", "Line"],
    decoys: ["In a bait shop cooler", "In a fly fishing vest", "In a boat locker"],
    tier: "standard", category: "general", tags: ["outdoors", "fishing"], season: 2026,
  },
  {
    id: "gen-garden-shed",
    theme: "In a garden shed",
    words: ["Hose", "Trowel", "Seeds", "Pots", "Fertilizer"],
    decoys: ["In a potting bench", "In a greenhouse", "In a garage corner"],
    tier: "standard", category: "general", tags: ["garden", "home"], season: 2026,
  },
  {
    id: "gen-science-fair",
    theme: "At a science fair",
    words: ["Volcano", "Poster", "Judges", "Ribbons", "Display"],
    decoys: ["At a county fair", "At an art show", "In a school hallway"],
    tier: "standard", category: "general", tags: ["school"], season: 2026,
  },
  {
    id: "gen-moving-day",
    theme: "On a home moving day",
    words: ["Marker", "Pizza", "Bubble", "Cartons", "Dolly"],
    decoys: ["On a spring cleaning day", "In a storage locker", "At a yard sale setup"],
    tier: "standard", category: "general", tags: ["home"], season: 2026,
  },
  {
    id: "gen-hotel-lobby",
    theme: "In a hotel lobby",
    words: ["Doorman", "Luggage", "Valet", "Cart", "Bell"],
    decoys: ["In a train station lobby", "In an apartment lobby", "In a theater lobby"],
    tier: "standard", category: "general", tags: ["travel"], season: 2026,
  },
  {
    id: "gen-ski-mountain",
    theme: "On the ski mountain",
    words: ["Lift", "Goggles", "Poles", "Bunny", "Lodge"],
    decoys: ["At a sledding hill", "At an ice rink", "On a snowboard trip"],
    tier: "standard", category: "general", tags: ["winter", "sports"], season: 2026,
  },
  {
    id: "gen-treehouse",
    theme: "Up in a treehouse",
    words: ["Rope", "Hammock", "Ladder", "Plank", "Lookout"],
    decoys: ["In a backyard fort", "In a hunting blind", "At a playground"],
    tier: "standard", category: "general", tags: ["outdoors", "kids"], season: 2026,
  },
  {
    id: "gen-book-club",
    theme: "At book club",
    words: ["Chapters", "Bookmark", "Sequel", "Author", "Wine"],
    decoys: ["At a library sale", "In a writing group", "At a poetry reading"],
    tier: "standard", category: "general", tags: ["reading"], season: 2026,
  },
  {
    id: "gen-airplane-seat",
    theme: "In an airplane seat",
    words: ["Magazine", "Headset", "Blanket", "Window", "Tray"],
    decoys: ["In a train seat", "In a tour bus seat", "In a movie seat"],
    tier: "standard", category: "general", tags: ["travel"], season: 2026,
  },
  {
    id: "gen-tailgate",
    theme: "At a tailgate party",
    words: ["Grill", "Canopy", "Cornhole", "Brats", "Cooler"],
    decoys: ["At a backyard barbecue", "At a block party", "At a campsite cookout"],
    tier: "standard", category: "general", tags: ["sports", "food"], season: 2026,
  },
  {
    id: "gen-haunted-house",
    theme: "In a haunted house ride",
    words: ["Cobwebs", "Actors", "Fog", "Screams", "Props"],
    decoys: ["In an escape room", "In a corn maze", "In a horror movie set"],
    tier: "standard", category: "general", tags: ["entertainment"], season: 2026,
  },
  {
    id: "gen-cruise",
    theme: "On a cruise",
    words: ["Deck", "Buffet", "Cabin", "Port", "Excursion"],
    decoys: ["On a ferry ride", "At a beach resort", "On a riverboat"],
    tier: "standard", category: "general", tags: ["travel"], season: 2026,
  },
  {
    id: "gen-yoga-class",
    theme: "In a yoga class",
    words: ["Mats", "Blocks", "Straps", "Bolster", "Instructor"],
    decoys: ["In a pilates class", "In a meditation retreat", "In a dance class"],
    tier: "standard", category: "general", tags: ["fitness"], season: 2026,
  },
  // ── General · Hard ──────────────────────────────────────────────
  {
    id: "gen-orchestra",
    theme: "In the orchestra",
    words: ["Oboe", "Cello", "Conductor", "Podium", "Scores"],
    decoys: ["In a jazz band", "In a marching band", "At a piano recital"],
    tier: "hard", category: "general", tags: ["music"], season: 2026,
  },
  {
    id: "gen-vineyard",
    theme: "At a vineyard",
    words: ["Trellis", "Pruning", "Crush", "Barrels", "Harvest"],
    decoys: ["At an olive grove", "At an apple orchard", "At a hop farm"],
    tier: "hard", category: "general", tags: ["farming", "drinks"], season: 2026,
  },
  {
    id: "gen-courtroom",
    theme: "In a courtroom",
    words: ["Gavel", "Jury", "Verdict", "Testimony", "Bailiff"],
    decoys: ["In a legislature", "In a town hall meeting", "In a mock trial class"],
    tier: "hard", category: "general", tags: ["civic"], season: 2026,
  },
  {
    id: "gen-lighthouse",
    theme: "At a lighthouse",
    words: ["Beacon", "Fresnel", "Spiral", "Keeper", "Foghorn"],
    decoys: ["At a fire lookout", "On a buoy tender", "In a clock tower"],
    tier: "hard", category: "general", tags: ["coast"], season: 2026,
  },
  {
    id: "gen-observatory",
    theme: "At an observatory",
    words: ["Telescope", "Dome", "Planets", "Meteor", "Eclipse"],
    decoys: ["At a planetarium", "In an astronomy club", "At a space museum"],
    tier: "hard", category: "general", tags: ["science", "space"], season: 2026,
  },
  {
    id: "gen-apiary",
    theme: "At an apiary",
    words: ["Hives", "Smoker", "Frames", "Extractor", "Veil"],
    decoys: ["At a honey farm stand", "In an orchard at bloom", "At a maple sugar shack"],
    tier: "hard", category: "general", tags: ["farming", "bees"], season: 2026,
  },
  {
    id: "gen-sailboat-race",
    theme: "In a sailboat race",
    words: ["Tack", "Regatta", "Buoy", "Spinnaker", "Crew"],
    decoys: ["In a rowing regatta", "In a kayak race", "In a yacht club dinner"],
    tier: "hard", category: "general", tags: ["boats", "sports"], season: 2026,
  },
  // ── Seasonal · Easy (dealt in-window, ahead of the rotation) ────
  {
    id: "sea-christmas-tree",
    theme: "Under the Christmas tree",
    words: ["Presents", "Bicycle", "Train", "Puzzle", "Skates"],
    decoys: ["Under a birthday tree", "In Santa's workshop", "In a toy store window"],
    tier: "easy", category: "seasonal", tags: ["holiday", "christmas"], season: 2026,
    window: { start: "12-24", end: "12-26", day: "12-25", label: "Christmas" },
  },
  {
    id: "sea-christmas-table",
    theme: "On the Christmas table",
    words: ["Turkey", "Gravy", "Rolls", "Pie", "Eggnog"],
    decoys: ["On a Sunday dinner table", "On a wedding buffet", "In a bakery window"],
    tier: "easy", category: "seasonal", tags: ["holiday", "christmas"], season: 2026,
    window: { start: "12-24", end: "12-26", day: "12-26", label: "Christmas" },
  },
  {
    id: "sea-christmas-hanging",
    theme: "Hanging at Christmas",
    words: ["Stocking", "Wreath", "Lights", "Tinsel", "Garland"],
    decoys: ["Hanging at a birthday", "Hanging in a classroom", "Hanging at a wedding"],
    tier: "easy", category: "seasonal", tags: ["holiday", "christmas"], season: 2026,
    window: { start: "12-24", end: "12-26", day: "12-24", label: "Christmas" },
  },
  {
    id: "sea-thanksgiving-table",
    theme: "On the Thanksgiving table",
    words: ["Stuffing", "Potatoes", "Pumpkin", "Gravy", "Turkey"],
    decoys: ["On a harvest table", "On a potluck table", "On a diner counter"],
    tier: "easy", category: "seasonal", tags: ["holiday", "thanksgiving"], season: 2026,
    window: { start: "11-25", end: "11-28", day: "11-26", label: "Thanksgiving" },
  },
  {
    id: "sea-thanksgiving-day",
    theme: "Thanksgiving day at home",
    words: ["Parade", "Football", "Couch", "Nap", "Family"],
    decoys: ["A lazy Sunday at home", "A snow day at home", "A birthday at home"],
    tier: "easy", category: "seasonal", tags: ["holiday", "thanksgiving"], season: 2026,
    window: { start: "11-25", end: "11-28", day: "11-27", label: "Thanksgiving" },
  },
  {
    id: "sea-july-fourth",
    theme: "On the Fourth of July",
    words: ["Parade", "Flags", "Picnic", "Cookout", "Anthem"],
    decoys: ["On New Year's Eve", "At a town fair", "At a stadium game"],
    tier: "easy", category: "seasonal", tags: ["holiday", "independence day"], season: 2026,
    window: { start: "07-03", end: "07-05", day: "07-04", label: "Independence Day" },
  },
  {
    id: "sea-july-cookout",
    theme: "At a Fourth of July cookout",
    words: ["Burgers", "Peaches", "Lemonade", "Lanterns", "Corn"],
    decoys: ["At a Labor Day cookout", "At a pool party", "At a church picnic"],
    tier: "easy", category: "seasonal", tags: ["holiday", "independence day"], season: 2026,
    window: { start: "07-03", end: "07-05", day: "07-05", label: "Independence Day" },
  },
  {
    id: "sea-halloween-night",
    theme: "On Halloween night",
    words: ["Costumes", "Candy", "Pumpkin", "Ghost", "Witch"],
    decoys: ["On a full moon night", "At a costume party", "At a school carnival"],
    tier: "easy", category: "seasonal", tags: ["holiday", "halloween"], season: 2026,
    window: { start: "10-30", end: "10-31", day: "10-31", label: "Halloween" },
  },
  {
    id: "sea-halloween-yard",
    theme: "In a haunted yard display",
    words: ["Pumpkins", "Spiders", "Webs", "Skeleton", "Fog"],
    decoys: ["In a haunted corn maze", "In a horror movie set", "In an old cemetery"],
    tier: "easy", category: "seasonal", tags: ["holiday", "halloween"], season: 2026,
    window: { start: "10-30", end: "10-31", day: "10-30", label: "Halloween" },
  },
  {
    id: "sea-valentines",
    theme: "On Valentine's Day",
    words: ["Roses", "Cards", "Candies", "Dinner", "Hearts"],
    decoys: ["On an anniversary", "On a first date", "On Mother's Day"],
    tier: "easy", category: "seasonal", tags: ["holiday", "valentines"], season: 2026,
    window: { start: "02-13", end: "02-14", day: "02-14", label: "Valentine's Day" },
  },
  {
    id: "sea-new-year-eve",
    theme: "On New Year's Eve",
    words: ["Cheers", "Toast", "Confetti", "Balloons", "Midnight"],
    decoys: ["At a wedding reception", "At a birthday bash", "At a graduation party"],
    tier: "easy", category: "seasonal", tags: ["holiday", "new year"], season: 2026,
    window: { start: "01-01", end: "01-02", day: "01-01", label: "New Year" },
  },
  {
    id: "sea-new-year-day",
    theme: "On New Year's Day",
    words: ["Calendar", "Brunch", "Parade", "Football", "Greens"],
    decoys: ["On a January Monday", "On a day off", "On a fresh start"],
    tier: "easy", category: "seasonal", tags: ["holiday", "new year"], season: 2026,
    window: { start: "01-01", end: "01-02", day: "01-02", label: "New Year" },
  },
  {
    id: "sea-tax-time",
    theme: "At tax time",
    words: ["Refund", "Forms", "Receipts", "Deadline", "Filing"],
    decoys: ["At audit time", "At budget time", "At payroll time"],
    tier: "easy", category: "seasonal", tags: ["holiday", "tax day"], season: 2026,
    window: { start: "04-13", end: "04-15", day: "04-15", label: "Tax Day" },
  },
  {
    id: "sea-mothers-day",
    theme: "For Mother's Day",
    words: ["Flowers", "Brunch", "Card", "Perfume", "Pancakes"],
    decoys: ["For a birthday", "For an anniversary", "For a thank you"],
    tier: "easy", category: "seasonal", tags: ["holiday", "mothers day"], season: 2026,
    window: { start: "05-09", end: "05-10", day: "05-10", label: "Mother's Day" },
  },
  {
    id: "sea-fathers-day",
    theme: "For Father's Day",
    words: ["Tie", "Golf", "Tools", "Grill", "Fishing"],
    decoys: ["For a retirement", "For a promotion", "For a housewarming"],
    tier: "easy", category: "seasonal", tags: ["holiday", "fathers day"], season: 2026,
    window: { start: "06-20", end: "06-21", day: "06-21", label: "Father's Day" },
  },
  {
    id: "sea-backpack",
    theme: "In a new backpack",
    words: ["Pencils", "Notebook", "Eraser", "Ruler", "Glue"],
    decoys: ["In a new tote bag", "In a new gym bag", "In a new briefcase"],
    tier: "easy", category: "seasonal", tags: ["holiday", "back to school"], season: 2026,
    window: { start: "08-24", end: "09-01", day: "08-24", label: "Back to School" },
  },
  {
    id: "sea-first-day",
    theme: "On the first day of school",
    words: ["Teacher", "Desk", "Lunchbox", "Bus", "Schedule"],
    decoys: ["On the first day of camp", "On the first day of work", "On picture day"],
    tier: "easy", category: "seasonal", tags: ["holiday", "back to school"], season: 2026,
    window: { start: "08-24", end: "09-01", day: "08-25", label: "Back to School" },
  },
  {
    id: "sea-labor-day",
    theme: "On Labor Day weekend",
    words: ["Cookout", "Beach", "Parade", "Sale", "Weekend"],
    decoys: ["On Memorial Day weekend", "On a summer weekend", "On a long weekend"],
    tier: "easy", category: "seasonal", tags: ["holiday", "labor day"], season: 2026,
    window: { start: "09-05", end: "09-07", day: "09-07", label: "Labor Day" },
  },
];
