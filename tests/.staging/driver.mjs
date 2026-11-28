// tests/.staging/driver.ts
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// tests/.staging/lib/dates.ts
var MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec"
];
function startOfDayMs(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).getTime();
}
function addDays(key, n) {
  const [y, m, d] = key.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}
function shortDate(key) {
  const [, m, d] = key.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}`;
}

// tests/.staging/lib/bank.ts
var ACTIVE_SEASON = 2026;
var WORD_BANK = [
  // ── Business · Easy ─────────────────────────────────────────────
  {
    id: "biz-coffee-menu",
    theme: "On a coffee shop menu",
    words: ["Latte", "Mocha", "Espresso", "Coldbrew", "Affogato"],
    decoys: ["Drinks at a juice bar", "Italian desserts", "Breakfast cereals"],
    tier: "easy",
    category: "business",
    tags: ["food", "drinks"],
    season: 2026
  },
  {
    id: "biz-landscaper-trailer",
    theme: "In a landscaper's trailer",
    words: ["Mower", "Edger", "Blower", "Shovel", "Pruner"],
    decoys: ["Tools in a carpenter's shop", "Yard sale finds", "Camping gear"],
    tier: "easy",
    category: "business",
    tags: ["trades", "outdoors"],
    season: 2026
  },
  {
    id: "biz-food-truck-menu",
    theme: "On a food truck menu",
    words: ["Tacos", "Burger", "Fries", "Wrap", "Shake"],
    decoys: ["At a school cafeteria", "Fast food slogans", "In a lunchbox"],
    tier: "easy",
    category: "business",
    tags: ["food"],
    season: 2026
  },
  {
    id: "biz-supply-closet",
    theme: "In an office supply closet",
    words: ["Paper", "Stapler", "Folders", "Tape", "Clips"],
    decoys: ["In a craft room", "In a mail room", "In a classroom closet"],
    tier: "easy",
    category: "business",
    tags: ["office"],
    season: 2026
  },
  {
    id: "biz-car-wash",
    theme: "Used at a car wash",
    words: ["Soap", "Wax", "Rinse", "Brush", "Vacuum"],
    decoys: ["Used at a laundromat", "Cleaning a pool", "Washing a dog"],
    tier: "easy",
    category: "business",
    tags: ["auto"],
    season: 2026
  },
  {
    id: "biz-barber-shop",
    theme: "In a barber shop",
    words: ["Clippers", "Razor", "Comb", "Shears", "Chair"],
    decoys: ["In a tailor shop", "In a nail salon", "In a dentist office"],
    tier: "easy",
    category: "business",
    tags: ["grooming"],
    season: 2026
  },
  {
    id: "biz-pizza-menu",
    theme: "On a pizza shop menu",
    words: ["Meatball", "Mushroom", "Sausage", "Onions", "Peppers"],
    decoys: ["Salad bar toppings", "In a sub sandwich", "Soup ingredients"],
    tier: "easy",
    category: "business",
    tags: ["food"],
    season: 2026
  },
  {
    id: "biz-florist-cooler",
    theme: "In a florist's cooler",
    words: ["Roses", "Tulips", "Daisies", "Lilies", "Ribbon"],
    decoys: ["In a garden center", "In a greenhouse", "At a farmers market"],
    tier: "easy",
    category: "business",
    tags: ["flowers"],
    season: 2026
  },
  {
    id: "biz-farmers-market",
    theme: "Sold at a farmers market",
    words: ["Honey", "Corn", "Eggs", "Apples", "Bread"],
    decoys: ["Sold at a bake sale", "Picnic foods", "In a farmhouse pantry"],
    tier: "easy",
    category: "business",
    tags: ["food", "local"],
    season: 2026
  },
  {
    id: "biz-dog-grooming",
    theme: "In a dog grooming salon",
    words: ["Shampoo", "Brush", "Dryer", "Towels", "Leash"],
    decoys: ["In a vet's exam room", "At a dog park", "In a pet store"],
    tier: "easy",
    category: "business",
    tags: ["pets"],
    season: 2026
  },
  {
    id: "biz-moving-truck",
    theme: "Gear on a moving truck",
    words: ["Dolly", "Straps", "Blankets", "Ramp", "Boxes"],
    decoys: ["In a storage unit", "In a warehouse aisle", "Garage sale piles"],
    tier: "easy",
    category: "business",
    tags: ["moving"],
    season: 2026
  },
  {
    id: "biz-tattoo-studio",
    theme: "In a tattoo studio",
    words: ["Ink", "Needles", "Gloves", "Stencil", "Flash"],
    decoys: ["In an art studio", "In a clinic", "In a print shop"],
    tier: "easy",
    category: "business",
    tags: ["art"],
    season: 2026
  },
  {
    id: "biz-bike-shop",
    theme: "At a bike repair shop",
    words: ["Chain", "Spokes", "Pump", "Wrench", "Tires"],
    decoys: ["At a motorcycle shop", "In a sporting goods store", "On a cycling tour"],
    tier: "easy",
    category: "business",
    tags: ["repair"],
    season: 2026
  },
  {
    id: "biz-hotel-room",
    theme: "Standard in a hotel room",
    words: ["Safe", "Minibar", "Robe", "Keycard", "Pillows"],
    decoys: ["In a cruise cabin", "In a hospital room", "In a dorm room"],
    tier: "easy",
    category: "business",
    tags: ["hospitality"],
    season: 2026
  },
  {
    id: "biz-roadwork-signs",
    theme: "Signs at a roadwork site",
    words: ["Detour", "Cones", "Merge", "Slow", "Flagger"],
    decoys: ["Signs on a highway", "In a driving test", "At a school crossing"],
    tier: "easy",
    category: "business",
    tags: ["roads"],
    season: 2026
  },
  {
    id: "biz-laundromat",
    theme: "In a laundromat",
    words: ["Washers", "Dryers", "Baskets", "Quarters", "Folding"],
    decoys: ["In a locker room", "In a dorm basement", "In a hotel laundry"],
    tier: "easy",
    category: "business",
    tags: ["laundry"],
    season: 2026
  },
  {
    id: "biz-dealership-departments",
    theme: "Departments at a car dealership",
    words: ["Showroom", "Service", "Parts", "Finance", "Detail"],
    decoys: ["Departments in a big store", "Areas of an auto plant", "Sections of a mall"],
    tier: "easy",
    category: "business",
    tags: ["auto"],
    season: 2026
  },
  {
    id: "biz-brewery",
    theme: "In a craft brewery",
    words: ["Kegs", "Hops", "Malt", "Tanks", "Taps"],
    decoys: ["In a winery", "In a distillery", "In a soda plant"],
    tier: "easy",
    category: "business",
    tags: ["drinks"],
    season: 2026
  },
  {
    id: "biz-janitor-cart",
    theme: "On a janitor's cart",
    words: ["Mop", "Broom", "Bucket", "Spray", "Sign"],
    decoys: ["In a housekeeping closet", "On a cleaning aisle", "In a school hallway"],
    tier: "easy",
    category: "business",
    tags: ["cleaning"],
    season: 2026
  },
  {
    id: "biz-print-shop",
    theme: "Machines in a print shop",
    words: ["Press", "Copier", "Cutter", "Binder", "Posters"],
    decoys: ["Machines in a factory", "In a school office", "In a photo studio"],
    tier: "easy",
    category: "business",
    tags: ["printing"],
    season: 2026
  },
  {
    id: "biz-bakery-case",
    theme: "In a bakery case",
    words: ["Muffins", "Scones", "Bagels", "Tarts", "Loaves"],
    decoys: ["In a deli case", "At a bake sale", "In a grocery bakery aisle"],
    tier: "easy",
    category: "business",
    tags: ["food"],
    season: 2026
  },
  {
    id: "biz-salon-menu",
    theme: "Services on a salon menu",
    words: ["Haircut", "Color", "Blowout", "Perm", "Trim"],
    decoys: ["Services at a spa", "Services at a nail salon", "In a grooming package"],
    tier: "easy",
    category: "business",
    tags: ["grooming"],
    season: 2026
  },
  {
    id: "biz-pawn-shop",
    theme: "For sale in a pawn shop",
    words: ["Guitars", "Watches", "Rings", "Cameras", "Tools"],
    decoys: ["For sale at a flea market", "In an antique shop", "In a thrift store"],
    tier: "easy",
    category: "business",
    tags: ["retail"],
    season: 2026
  },
  {
    id: "biz-drive-thru",
    theme: "Parts of a drive-thru",
    words: ["Menu", "Speaker", "Window", "Tray", "Straw"],
    decoys: ["Parts of a food court", "At a toll booth", "At a bank drive-up"],
    tier: "easy",
    category: "business",
    tags: ["food"],
    season: 2026
  },
  // ── Business · Standard ─────────────────────────────────────────
  {
    id: "biz-electrician-toolbox",
    theme: "In an electrician's toolbox",
    words: ["Voltmeter", "Pliers", "Cutters", "Tester", "Conduit"],
    decoys: ["In a cable installer's kit", "In an HVAC tech's bag", "In a lineman's bucket"],
    tier: "standard",
    category: "business",
    tags: ["trades"],
    season: 2026
  },
  {
    id: "biz-balance-sheet",
    theme: "Found on a balance sheet",
    words: ["Assets", "Equity", "Cash", "Loans", "Property"],
    decoys: ["Found in a bank statement", "Found in a will", "Found in a lease"],
    tier: "standard",
    category: "business",
    tags: ["money", "numbers"],
    season: 2026
  },
  {
    id: "biz-roofing-job",
    theme: "On a roofing job",
    words: ["Shingles", "Flashing", "Nailgun", "Ladder", "Harness"],
    decoys: ["On a siding job", "In a gutter crew's truck", "On a chimney sweep's list"],
    tier: "standard",
    category: "business",
    tags: ["trades"],
    season: 2026
  },
  {
    id: "biz-tailor-table",
    theme: "On a tailor's table",
    words: ["Thimble", "Needle", "Thread", "Chalk", "Pattern"],
    decoys: ["On a quilter's table", "In a costume shop", "On a craft fair table"],
    tier: "standard",
    category: "business",
    tags: ["craft"],
    season: 2026
  },
  {
    id: "biz-caterer-van",
    theme: "In a caterer's van",
    words: ["Trays", "Tongs", "Ladles", "Aprons", "Coolers"],
    decoys: ["In a church kitchen", "In a cafeteria kitchen", "In a soup kitchen"],
    tier: "standard",
    category: "business",
    tags: ["food"],
    season: 2026
  },
  {
    id: "biz-warehouse-aisle",
    theme: "In a warehouse aisle",
    words: ["Pallets", "Crates", "Labels", "Shrinkwrap", "Barcode"],
    decoys: ["In a stockroom", "In a shipping office", "On a freight train"],
    tier: "standard",
    category: "business",
    tags: ["logistics"],
    season: 2026
  },
  {
    id: "biz-locksmith",
    theme: "Tools of a locksmith",
    words: ["Blanks", "Picks", "Keycutter", "Deadbolt", "Cylinder"],
    decoys: ["Tools of a safe cracker", "In a hardware store aisle", "Tools of a door installer"],
    tier: "standard",
    category: "business",
    tags: ["trades"],
    season: 2026
  },
  {
    id: "biz-open-house",
    theme: "At an open house",
    words: ["Flyers", "Cookies", "Staging", "Brochure", "Lockbox"],
    decoys: ["At a model home", "At a home staging warehouse", "At a rental showing"],
    tier: "standard",
    category: "business",
    tags: ["real estate"],
    season: 2026
  },
  {
    id: "biz-photographer-kit",
    theme: "In a photographer's kit",
    words: ["Lenses", "Tripod", "Filters", "Battery", "Strobe"],
    decoys: ["In a videographer's kit", "In a birdwatcher's pack", "In a reporter's bag"],
    tier: "standard",
    category: "business",
    tags: ["media"],
    season: 2026
  },
  {
    id: "biz-tow-truck",
    theme: "Gear on a tow truck",
    words: ["Winch", "Flatbed", "Beacon", "Chains", "Jumper"],
    decoys: ["Gear on a snowplow", "Gear on a farm tractor", "Gear on a rescue boat"],
    tier: "standard",
    category: "business",
    tags: ["auto"],
    season: 2026
  },
  {
    id: "biz-dentist-tray",
    theme: "On a dentist's tray",
    words: ["Mirror", "Probe", "Drill", "Suction", "Gauze"],
    decoys: ["On a surgeon's tray", "In a hygienist's drawer", "On a vet's tray"],
    tier: "standard",
    category: "business",
    tags: ["health"],
    season: 2026
  },
  {
    id: "biz-storage-facility",
    theme: "At a storage facility",
    words: ["Units", "Locks", "Gate", "Carts", "Auction"],
    decoys: ["At a parking garage", "At a marina", "At a campground office"],
    tier: "standard",
    category: "business",
    tags: ["rentals"],
    season: 2026
  },
  {
    id: "biz-dry-cleaner",
    theme: "In a dry cleaner's",
    words: ["Press", "Rack", "Tags", "Hangers", "Steamer"],
    decoys: ["In a hotel laundry", "In a costume rental", "In a bridal shop"],
    tier: "standard",
    category: "business",
    tags: ["laundry"],
    season: 2026
  },
  {
    id: "biz-charter-boat",
    theme: "On a charter fishing boat",
    words: ["Tackle", "Bait", "Nets", "License", "Captain"],
    decoys: ["On a ferry", "On a shrimp boat", "At a bait shop"],
    tier: "standard",
    category: "business",
    tags: ["outdoors", "boats"],
    season: 2026
  },
  {
    id: "biz-detail-cart",
    theme: "In a car detailer's cart",
    words: ["Polish", "Claybar", "Buffer", "Vacuum", "Dressing"],
    decoys: ["In a body shop", "In a tire shop", "At a car wash tunnel"],
    tier: "standard",
    category: "business",
    tags: ["auto"],
    season: 2026
  },
  {
    id: "biz-notary-desk",
    theme: "On a notary's desk",
    words: ["Stamp", "Seal", "Journal", "Embosser", "Oath"],
    decoys: ["On a clerk's desk", "On a registrar's desk", "In a law office"],
    tier: "standard",
    category: "business",
    tags: ["paperwork"],
    season: 2026
  },
  {
    id: "biz-pest-control",
    theme: "In a pest control kit",
    words: ["Sprayer", "Traps", "Granules", "Fogger", "Respirator"],
    decoys: ["In a lawn care kit", "In a pool service kit", "In a beekeeper's kit"],
    tier: "standard",
    category: "business",
    tags: ["trades"],
    season: 2026
  },
  {
    id: "biz-walk-in-cooler",
    theme: "In the walk-in cooler",
    words: ["Produce", "Dairy", "Seafood", "Poultry", "Leftovers"],
    decoys: ["In a grocery freezer", "In a home fridge", "In a deli cooler"],
    tier: "standard",
    category: "business",
    tags: ["food"],
    season: 2026
  },
  {
    id: "biz-mobile-mechanic",
    theme: "In a mobile mechanic's van",
    words: ["Scanner", "Jack", "Sockets", "Charger", "Fluids"],
    decoys: ["In a roadside assistance kit", "In a race pit cart", "In a fleet garage"],
    tier: "standard",
    category: "business",
    tags: ["auto", "repair"],
    season: 2026
  },
  {
    id: "biz-closing-folder",
    theme: "In a home closing folder",
    words: ["Deed", "Survey", "Appraisal", "Escrow", "Mortgage"],
    decoys: ["In a loan officer's folder", "In a will and estate file", "In a rental lease file"],
    tier: "standard",
    category: "business",
    tags: ["real estate", "paperwork"],
    season: 2026
  },
  {
    id: "biz-screen-printing",
    theme: "In a screen printing shop",
    words: ["Screens", "Squeegee", "Inks", "Dryer", "Platen"],
    decoys: ["In an embroidery shop", "In a sign shop", "In a print broker's office"],
    tier: "standard",
    category: "business",
    tags: ["printing"],
    season: 2026
  },
  {
    id: "biz-golf-shed",
    theme: "In the golf course shed",
    words: ["Aerator", "Trimmer", "Spreader", "Bunker", "Flags"],
    decoys: ["In a park maintenance shed", "In a stadium grounds closet", "In a cemetery shed"],
    tier: "standard",
    category: "business",
    tags: ["outdoors"],
    season: 2026
  },
  {
    id: "biz-vet-clinic",
    theme: "In a vet clinic",
    words: ["Kennels", "Scales", "Xray", "Microchip", "Leashes"],
    decoys: ["In an animal shelter", "In a pet boarding kennel", "In a wildlife rehab"],
    tier: "standard",
    category: "business",
    tags: ["pets", "health"],
    season: 2026
  },
  {
    id: "biz-color-bar",
    theme: "At the salon color bar",
    words: ["Developer", "Toner", "Foils", "Bowls", "Brushes"],
    decoys: ["At a paint store counter", "In a makeup studio", "At a wig shop"],
    tier: "standard",
    category: "business",
    tags: ["grooming"],
    season: 2026
  },
  {
    id: "biz-appliance-kit",
    theme: "In an appliance repair kit",
    words: ["Multimeter", "Thermostat", "Belts", "Valves", "Element"],
    decoys: ["In an HVAC repair kit", "In a vending machine kit", "In an elevator tech's bag"],
    tier: "standard",
    category: "business",
    tags: ["repair", "trades"],
    season: 2026
  },
  {
    id: "biz-night-cleaning",
    theme: "On a night cleaning route",
    words: ["Offices", "Banks", "Schools", "Clinics", "Gyms"],
    decoys: ["On a paper route", "On a security patrol", "On a snow route"],
    tier: "standard",
    category: "business",
    tags: ["cleaning"],
    season: 2026
  },
  {
    id: "biz-window-washer",
    theme: "On a window washer's belt",
    words: ["Pole", "Holster", "Scraper", "Harness", "Descender"],
    decoys: ["On a rock climber's belt", "On a roofer's belt", "On a lineman's belt"],
    tier: "standard",
    category: "business",
    tags: ["cleaning", "heights"],
    season: 2026
  },
  {
    id: "biz-security-shift",
    theme: "Carried on a security shift",
    words: ["Radio", "Badge", "Flashlight", "Keys", "Camera"],
    decoys: ["Carried on a police shift", "In a mall kiosk", "At a front gate"],
    tier: "standard",
    category: "business",
    tags: ["security"],
    season: 2026
  },
  {
    id: "biz-party-rental",
    theme: "In a party rental warehouse",
    words: ["Tables", "Chairs", "Linens", "Tents", "Heaters"],
    decoys: ["In a wedding barn", "In a banquet hall closet", "In a church hall"],
    tier: "standard",
    category: "business",
    tags: ["events"],
    season: 2026
  },
  // ── Business · Hard ─────────────────────────────────────────────
  {
    id: "biz-dry-storage",
    theme: "On the dry storage shelf",
    words: ["Saffron", "Arrowroot", "Couscous", "Quinoa", "Tahini"],
    decoys: ["In a spice merchant's bins", "In a health food store", "In a home pantry"],
    tier: "hard",
    category: "business",
    tags: ["food"],
    season: 2026
  },
  {
    id: "biz-customs-file",
    theme: "In a customs file",
    words: ["Tariff", "Manifest", "Harmonized", "Origin", "Brokerage"],
    decoys: ["In a freight quote", "In a shipping claim", "In a passport office file"],
    tier: "hard",
    category: "business",
    tags: ["trade", "paperwork"],
    season: 2026
  },
  {
    id: "biz-brewery-lab",
    theme: "In the brewery lab",
    words: ["Hydrometer", "Beaker", "Titration", "Culture", "Samples"],
    decoys: ["In a winery lab", "In a water testing lab", "In a dairy lab"],
    tier: "hard",
    category: "business",
    tags: ["drinks", "science"],
    season: 2026
  },
  {
    id: "biz-surveyor-kit",
    theme: "In a surveyor's kit",
    words: ["Theodolite", "Prism", "Stadia", "Plumb", "Benchmark"],
    decoys: ["In a geologist's kit", "In an astronomer's kit", "In a civil engineer's truck"],
    tier: "hard",
    category: "business",
    tags: ["trades", "land"],
    season: 2026
  },
  {
    id: "biz-blacksmith",
    theme: "In a blacksmith's shop",
    words: ["Anvil", "Quench", "Tongs", "Bellows", "Mandrel"],
    decoys: ["In a farrier's shop", "In a welder's shop", "In a knife maker's studio"],
    tier: "hard",
    category: "business",
    tags: ["craft", "metal"],
    season: 2026
  },
  {
    id: "biz-marina-dock",
    theme: "Around a marina dock",
    words: ["Diesel", "Octane", "Bilge", "Mooring", "Fender"],
    decoys: ["Around a truck stop", "Around a boatyard lift", "Around an RV park"],
    tier: "hard",
    category: "business",
    tags: ["boats"],
    season: 2026
  },
  {
    id: "biz-upholstery",
    theme: "In an upholstery shop",
    words: ["Webbing", "Tufting", "Piping", "Batting", "Tacks"],
    decoys: ["In a drapery workroom", "In a mattress factory", "In a furniture repair shop"],
    tier: "hard",
    category: "business",
    tags: ["craft"],
    season: 2026
  },
  {
    id: "biz-shop-lease",
    theme: "Written into a shop lease",
    words: ["Escalation", "Premises", "Tenant", "Renewal", "Deposit"],
    decoys: ["Clauses in a home lease", "Parts of a franchise agreement", "Sections of an insurance policy"],
    tier: "hard",
    category: "business",
    tags: ["paperwork", "rentals"],
    season: 2026
  },
  {
    id: "biz-compounding-pharmacy",
    theme: "In a compounding pharmacy",
    words: ["Mortar", "Pestle", "Capsules", "Ointment", "Balance"],
    decoys: ["In an apothecary museum", "In a herbalist shop", "In a hospital pharmacy"],
    tier: "hard",
    category: "business",
    tags: ["health"],
    season: 2026
  },
  {
    id: "biz-machinist-bench",
    theme: "On a machinist's bench",
    words: ["Micrometer", "Calipers", "Lathe", "Boring", "Coolant"],
    decoys: ["On a watchmaker's bench", "On a gunsmith's bench", "In a tool and die shop"],
    tier: "hard",
    category: "business",
    tags: ["metal", "precision"],
    season: 2026
  },
  {
    id: "biz-commercial-laundry",
    theme: "In a commercial laundry",
    words: ["Extractor", "Folder", "Mangle", "Tunnel", "Sorting"],
    decoys: ["In a hospital laundry", "In a uniform rental plant", "In a prison laundry"],
    tier: "hard",
    category: "business",
    tags: ["laundry"],
    season: 2026
  },
  {
    id: "biz-grain-elevator",
    theme: "At a grain elevator",
    words: ["Silo", "Auger", "Moisture", "Grading", "Elevator"],
    decoys: ["At a feed mill", "At a flour mill", "At a rail siding"],
    tier: "hard",
    category: "business",
    tags: ["farming"],
    season: 2026
  },
  {
    id: "biz-sign-shop",
    theme: "In a sign shop",
    words: ["Plotter", "Vinyl", "Transfer", "Weeding", "Laminate"],
    decoys: ["In a wrap shop", "In a sticker factory", "In a banner shop"],
    tier: "hard",
    category: "business",
    tags: ["printing"],
    season: 2026
  },
  {
    id: "biz-hvac-install",
    theme: "On an HVAC install sheet",
    words: ["Ductwork", "Plenum", "Condensate", "Damper", "Handler"],
    decoys: ["On a plumbing rough-in", "On a sheet metal order", "On a furnace tune-up list"],
    tier: "hard",
    category: "business",
    tags: ["trades"],
    season: 2026
  },
  {
    id: "biz-butcher-shop",
    theme: "In a butcher shop",
    words: ["Primals", "Marbling", "Aging", "Grinder", "Bandsaw"],
    decoys: ["In a steakhouse kitchen", "In a deli meat case", "In a smokehouse"],
    tier: "hard",
    category: "business",
    tags: ["food"],
    season: 2026
  },
  {
    id: "biz-estate-auction",
    theme: "At an estate auction",
    words: ["Gavel", "Paddle", "Reserve", "Catalog", "Preview"],
    decoys: ["At a livestock auction", "At a courtroom sale", "In an antique mall"],
    tier: "hard",
    category: "business",
    tags: ["sales"],
    season: 2026
  },
  {
    id: "biz-solar-install",
    theme: "On a solar install",
    words: ["Inverter", "Racking", "Conduit", "Panels", "Disconnect"],
    decoys: ["On an electrical service upgrade", "On a roof replacement", "On a generator install"],
    tier: "hard",
    category: "business",
    tags: ["trades", "energy"],
    season: 2026
  },
  {
    id: "biz-septic-call",
    theme: "On a septic service call",
    words: ["Riser", "Baffle", "Effluent", "Pumper", "Snake"],
    decoys: ["On a sewer line call", "On a well service call", "On a porta-potty route"],
    tier: "hard",
    category: "business",
    tags: ["trades"],
    season: 2026
  },
  {
    id: "biz-franchise-agreement",
    theme: "In a franchise agreement",
    words: ["Royalty", "Territory", "Franchisee", "Initial", "Training"],
    decoys: ["In a licensing deal", "In a distributorship", "In a partnership buyout"],
    tier: "hard",
    category: "business",
    tags: ["paperwork"],
    season: 2026
  },
  // ── General · Easy ──────────────────────────────────────────────
  {
    id: "gen-beach-bag",
    theme: "In a beach bag",
    words: ["Towel", "Umbrella", "Shades", "Sandals", "Snorkel"],
    decoys: ["In a pool locker", "In a picnic basket", "In a gym bag"],
    tier: "easy",
    category: "general",
    tags: ["summer", "outdoors"],
    season: 2026
  },
  {
    id: "gen-board-game-box",
    theme: "Inside a board game box",
    words: ["Dice", "Tokens", "Board", "Cards", "Timer"],
    decoys: ["Inside a card game tin", "In a casino drawer", "In a classroom game shelf"],
    tier: "easy",
    category: "general",
    tags: ["games"],
    season: 2026
  },
  {
    id: "gen-camping-trip",
    theme: "Packed for a camping trip",
    words: ["Lantern", "Tent", "Stakes", "Firewood", "Cooler"],
    decoys: ["Packed for a road trip", "Packed for a fishing trip", "In a scout's pack"],
    tier: "easy",
    category: "general",
    tags: ["outdoors"],
    season: 2026
  },
  {
    id: "gen-wedding",
    theme: "Seen at a wedding",
    words: ["Altar", "Vows", "Bouquet", "Aisle", "Usher"],
    decoys: ["Seen at a graduation", "Seen at a christening", "Seen at a reunion"],
    tier: "easy",
    category: "general",
    tags: ["celebration"],
    season: 2026
  },
  {
    id: "gen-gym-bag",
    theme: "In a gym bag",
    words: ["Shoes", "Bottle", "Lock", "Sneakers", "Shorts"],
    decoys: ["In a school locker", "In a swim bag", "In a dance bag"],
    tier: "easy",
    category: "general",
    tags: ["fitness"],
    season: 2026
  },
  {
    id: "gen-road-trip",
    theme: "On a long road trip",
    words: ["Playlist", "Snacks", "Atlas", "Coffee", "Pillow"],
    decoys: ["On a long flight", "On a train ride", "In a tour bus"],
    tier: "easy",
    category: "general",
    tags: ["travel"],
    season: 2026
  },
  {
    id: "gen-kindergarten",
    theme: "In a kindergarten room",
    words: ["Crayons", "Cubbies", "Naptime", "Glue", "Puzzles"],
    decoys: ["In a preschool room", "In a daycare", "In a Sunday school room"],
    tier: "easy",
    category: "general",
    tags: ["school"],
    season: 2026
  },
  {
    id: "gen-movie-theater",
    theme: "At a movie theater",
    words: ["Popcorn", "Tickets", "Previews", "Seats", "Soda"],
    decoys: ["At a drive-in", "At a film festival", "At a playhouse"],
    tier: "easy",
    category: "general",
    tags: ["entertainment"],
    season: 2026
  },
  {
    id: "gen-snow-day",
    theme: "For a snow day",
    words: ["Shovel", "Salt", "Mittens", "Cocoa", "Boots"],
    decoys: ["For a ski trip", "For a winter drive", "In a mudroom"],
    tier: "easy",
    category: "general",
    tags: ["winter"],
    season: 2026
  },
  // ── General · Standard ──────────────────────────────────────────
  {
    id: "gen-airport",
    theme: "In an airport",
    words: ["Gates", "Customs", "Carousel", "Lounge", "Boarding"],
    decoys: ["In a train station", "In a bus terminal", "On a cruise ship"],
    tier: "standard",
    category: "general",
    tags: ["travel"],
    season: 2026
  },
  {
    id: "gen-chessboard",
    theme: "On a chessboard",
    words: ["Knight", "Bishop", "Castle", "Check", "Gambit"],
    decoys: ["In a card game", "In a medieval fair", "In a strategy video game"],
    tier: "standard",
    category: "general",
    tags: ["games"],
    season: 2026
  },
  {
    id: "gen-sewing-basket",
    theme: "In a sewing basket",
    words: ["Bobbin", "Seam", "Spool", "Ripper", "Elastic"],
    decoys: ["In a knitting basket", "In a craft drawer", "In a costume trunk"],
    tier: "standard",
    category: "general",
    tags: ["craft"],
    season: 2026
  },
  {
    id: "gen-tackle-box",
    theme: "In a tackle box",
    words: ["Lures", "Hooks", "Sinkers", "Bobbers", "Line"],
    decoys: ["In a bait shop cooler", "In a fly fishing vest", "In a boat locker"],
    tier: "standard",
    category: "general",
    tags: ["outdoors", "fishing"],
    season: 2026
  },
  {
    id: "gen-garden-shed",
    theme: "In a garden shed",
    words: ["Hose", "Trowel", "Seeds", "Pots", "Fertilizer"],
    decoys: ["In a potting bench", "In a greenhouse", "In a garage corner"],
    tier: "standard",
    category: "general",
    tags: ["garden", "home"],
    season: 2026
  },
  {
    id: "gen-science-fair",
    theme: "At a science fair",
    words: ["Volcano", "Poster", "Judges", "Ribbons", "Display"],
    decoys: ["At a county fair", "At an art show", "In a school hallway"],
    tier: "standard",
    category: "general",
    tags: ["school"],
    season: 2026
  },
  {
    id: "gen-moving-day",
    theme: "On a home moving day",
    words: ["Marker", "Pizza", "Bubble", "Cartons", "Dolly"],
    decoys: ["On a spring cleaning day", "In a storage locker", "At a yard sale setup"],
    tier: "standard",
    category: "general",
    tags: ["home"],
    season: 2026
  },
  {
    id: "gen-hotel-lobby",
    theme: "In a hotel lobby",
    words: ["Doorman", "Luggage", "Valet", "Cart", "Bell"],
    decoys: ["In a train station lobby", "In an apartment lobby", "In a theater lobby"],
    tier: "standard",
    category: "general",
    tags: ["travel"],
    season: 2026
  },
  {
    id: "gen-ski-mountain",
    theme: "On the ski mountain",
    words: ["Lift", "Goggles", "Poles", "Bunny", "Lodge"],
    decoys: ["At a sledding hill", "At an ice rink", "On a snowboard trip"],
    tier: "standard",
    category: "general",
    tags: ["winter", "sports"],
    season: 2026
  },
  {
    id: "gen-treehouse",
    theme: "Up in a treehouse",
    words: ["Rope", "Hammock", "Ladder", "Plank", "Lookout"],
    decoys: ["In a backyard fort", "In a hunting blind", "At a playground"],
    tier: "standard",
    category: "general",
    tags: ["outdoors", "kids"],
    season: 2026
  },
  {
    id: "gen-book-club",
    theme: "At book club",
    words: ["Chapters", "Bookmark", "Sequel", "Author", "Wine"],
    decoys: ["At a library sale", "In a writing group", "At a poetry reading"],
    tier: "standard",
    category: "general",
    tags: ["reading"],
    season: 2026
  },
  {
    id: "gen-airplane-seat",
    theme: "In an airplane seat",
    words: ["Magazine", "Headset", "Blanket", "Window", "Tray"],
    decoys: ["In a train seat", "In a tour bus seat", "In a movie seat"],
    tier: "standard",
    category: "general",
    tags: ["travel"],
    season: 2026
  },
  {
    id: "gen-tailgate",
    theme: "At a tailgate party",
    words: ["Grill", "Canopy", "Cornhole", "Brats", "Cooler"],
    decoys: ["At a backyard barbecue", "At a block party", "At a campsite cookout"],
    tier: "standard",
    category: "general",
    tags: ["sports", "food"],
    season: 2026
  },
  {
    id: "gen-haunted-house",
    theme: "In a haunted house ride",
    words: ["Cobwebs", "Actors", "Fog", "Screams", "Props"],
    decoys: ["In an escape room", "In a corn maze", "In a horror movie set"],
    tier: "standard",
    category: "general",
    tags: ["entertainment"],
    season: 2026
  },
  {
    id: "gen-cruise",
    theme: "On a cruise",
    words: ["Deck", "Buffet", "Cabin", "Port", "Excursion"],
    decoys: ["On a ferry ride", "At a beach resort", "On a riverboat"],
    tier: "standard",
    category: "general",
    tags: ["travel"],
    season: 2026
  },
  {
    id: "gen-yoga-class",
    theme: "In a yoga class",
    words: ["Mats", "Blocks", "Straps", "Bolster", "Instructor"],
    decoys: ["In a pilates class", "In a meditation retreat", "In a dance class"],
    tier: "standard",
    category: "general",
    tags: ["fitness"],
    season: 2026
  },
  // ── General · Hard ──────────────────────────────────────────────
  {
    id: "gen-orchestra",
    theme: "In the orchestra",
    words: ["Oboe", "Cello", "Conductor", "Podium", "Scores"],
    decoys: ["In a jazz band", "In a marching band", "At a piano recital"],
    tier: "hard",
    category: "general",
    tags: ["music"],
    season: 2026
  },
  {
    id: "gen-vineyard",
    theme: "At a vineyard",
    words: ["Trellis", "Pruning", "Crush", "Barrels", "Harvest"],
    decoys: ["At an olive grove", "At an apple orchard", "At a hop farm"],
    tier: "hard",
    category: "general",
    tags: ["farming", "drinks"],
    season: 2026
  },
  {
    id: "gen-courtroom",
    theme: "In a courtroom",
    words: ["Gavel", "Jury", "Verdict", "Testimony", "Bailiff"],
    decoys: ["In a legislature", "In a town hall meeting", "In a mock trial class"],
    tier: "hard",
    category: "general",
    tags: ["civic"],
    season: 2026
  },
  {
    id: "gen-lighthouse",
    theme: "At a lighthouse",
    words: ["Beacon", "Fresnel", "Spiral", "Keeper", "Foghorn"],
    decoys: ["At a fire lookout", "On a buoy tender", "In a clock tower"],
    tier: "hard",
    category: "general",
    tags: ["coast"],
    season: 2026
  },
  {
    id: "gen-observatory",
    theme: "At an observatory",
    words: ["Telescope", "Dome", "Planets", "Meteor", "Eclipse"],
    decoys: ["At a planetarium", "In an astronomy club", "At a space museum"],
    tier: "hard",
    category: "general",
    tags: ["science", "space"],
    season: 2026
  },
  {
    id: "gen-apiary",
    theme: "At an apiary",
    words: ["Hives", "Smoker", "Frames", "Extractor", "Veil"],
    decoys: ["At a honey farm stand", "In an orchard at bloom", "At a maple sugar shack"],
    tier: "hard",
    category: "general",
    tags: ["farming", "bees"],
    season: 2026
  },
  {
    id: "gen-sailboat-race",
    theme: "In a sailboat race",
    words: ["Tack", "Regatta", "Buoy", "Spinnaker", "Crew"],
    decoys: ["In a rowing regatta", "In a kayak race", "In a yacht club dinner"],
    tier: "hard",
    category: "general",
    tags: ["boats", "sports"],
    season: 2026
  },
  // ── Seasonal · Easy (dealt in-window, ahead of the rotation) ────
  {
    id: "sea-christmas-tree",
    theme: "Under the Christmas tree",
    words: ["Presents", "Bicycle", "Train", "Puzzle", "Skates"],
    decoys: ["Under a birthday tree", "In Santa's workshop", "In a toy store window"],
    tier: "easy",
    category: "seasonal",
    tags: ["holiday", "christmas"],
    season: 2026,
    window: { start: "12-24", end: "12-26", label: "Christmas" }
  },
  {
    id: "sea-christmas-table",
    theme: "On the Christmas table",
    words: ["Turkey", "Gravy", "Rolls", "Pie", "Eggnog"],
    decoys: ["On a Sunday dinner table", "On a wedding buffet", "In a bakery window"],
    tier: "easy",
    category: "seasonal",
    tags: ["holiday", "christmas"],
    season: 2026,
    window: { start: "12-24", end: "12-26", label: "Christmas" }
  },
  {
    id: "sea-christmas-hanging",
    theme: "Hanging at Christmas",
    words: ["Stocking", "Wreath", "Lights", "Tinsel", "Garland"],
    decoys: ["Hanging at a birthday", "Hanging in a classroom", "Hanging at a wedding"],
    tier: "easy",
    category: "seasonal",
    tags: ["holiday", "christmas"],
    season: 2026,
    window: { start: "12-24", end: "12-26", label: "Christmas" }
  },
  {
    id: "sea-thanksgiving-table",
    theme: "On the Thanksgiving table",
    words: ["Stuffing", "Potatoes", "Pumpkin", "Gravy", "Turkey"],
    decoys: ["On a harvest table", "On a potluck table", "On a diner counter"],
    tier: "easy",
    category: "seasonal",
    tags: ["holiday", "thanksgiving"],
    season: 2026,
    window: { start: "11-25", end: "11-28", label: "Thanksgiving" }
  },
  {
    id: "sea-thanksgiving-day",
    theme: "Thanksgiving day at home",
    words: ["Parade", "Football", "Couch", "Nap", "Family"],
    decoys: ["A lazy Sunday at home", "A snow day at home", "A birthday at home"],
    tier: "easy",
    category: "seasonal",
    tags: ["holiday", "thanksgiving"],
    season: 2026,
    window: { start: "11-25", end: "11-28", label: "Thanksgiving" }
  },
  {
    id: "sea-july-fourth",
    theme: "On the Fourth of July",
    words: ["Parade", "Flags", "Picnic", "Cookout", "Anthem"],
    decoys: ["On New Year's Eve", "At a town fair", "At a stadium game"],
    tier: "easy",
    category: "seasonal",
    tags: ["holiday", "independence day"],
    season: 2026,
    window: { start: "07-03", end: "07-05", label: "Independence Day" }
  },
  {
    id: "sea-july-cookout",
    theme: "At a Fourth of July cookout",
    words: ["Burgers", "Peaches", "Lemonade", "Lanterns", "Corn"],
    decoys: ["At a Labor Day cookout", "At a pool party", "At a church picnic"],
    tier: "easy",
    category: "seasonal",
    tags: ["holiday", "independence day"],
    season: 2026,
    window: { start: "07-03", end: "07-05", label: "Independence Day" }
  },
  {
    id: "sea-halloween-night",
    theme: "On Halloween night",
    words: ["Costumes", "Candy", "Pumpkin", "Ghost", "Witch"],
    decoys: ["On a full moon night", "At a costume party", "At a school carnival"],
    tier: "easy",
    category: "seasonal",
    tags: ["holiday", "halloween"],
    season: 2026,
    window: { start: "10-30", end: "10-31", label: "Halloween" }
  },
  {
    id: "sea-halloween-yard",
    theme: "In a haunted yard display",
    words: ["Pumpkins", "Spiders", "Webs", "Skeleton", "Fog"],
    decoys: ["In a haunted corn maze", "In a horror movie set", "In an old cemetery"],
    tier: "easy",
    category: "seasonal",
    tags: ["holiday", "halloween"],
    season: 2026,
    window: { start: "10-30", end: "10-31", label: "Halloween" }
  },
  {
    id: "sea-valentines",
    theme: "On Valentine's Day",
    words: ["Roses", "Cards", "Candies", "Dinner", "Hearts"],
    decoys: ["On an anniversary", "On a first date", "On Mother's Day"],
    tier: "easy",
    category: "seasonal",
    tags: ["holiday", "valentines"],
    season: 2026,
    window: { start: "02-13", end: "02-14", label: "Valentine's Day" }
  },
  {
    id: "sea-new-year-eve",
    theme: "On New Year's Eve",
    words: ["Cheers", "Toast", "Confetti", "Balloons", "Midnight"],
    decoys: ["At a wedding reception", "At a birthday bash", "At a graduation party"],
    tier: "easy",
    category: "seasonal",
    tags: ["holiday", "new year"],
    season: 2026,
    window: { start: "01-01", end: "01-02", label: "New Year" }
  },
  {
    id: "sea-new-year-day",
    theme: "On New Year's Day",
    words: ["Calendar", "Brunch", "Parade", "Football", "Greens"],
    decoys: ["On a January Monday", "On a day off", "On a fresh start"],
    tier: "easy",
    category: "seasonal",
    tags: ["holiday", "new year"],
    season: 2026,
    window: { start: "01-01", end: "01-02", label: "New Year" }
  },
  {
    id: "sea-tax-time",
    theme: "At tax time",
    words: ["Refund", "Forms", "Receipts", "Deadline", "Filing"],
    decoys: ["At audit time", "At budget time", "At payroll time"],
    tier: "easy",
    category: "seasonal",
    tags: ["holiday", "tax day"],
    season: 2026,
    window: { start: "04-13", end: "04-15", label: "Tax Day" }
  },
  {
    id: "sea-mothers-day",
    theme: "For Mother's Day",
    words: ["Flowers", "Brunch", "Card", "Perfume", "Pancakes"],
    decoys: ["For a birthday", "For an anniversary", "For a thank you"],
    tier: "easy",
    category: "seasonal",
    tags: ["holiday", "mothers day"],
    season: 2026,
    window: { start: "05-09", end: "05-10", label: "Mother's Day" }
  },
  {
    id: "sea-fathers-day",
    theme: "For Father's Day",
    words: ["Tie", "Golf", "Tools", "Grill", "Fishing"],
    decoys: ["For a retirement", "For a promotion", "For a housewarming"],
    tier: "easy",
    category: "seasonal",
    tags: ["holiday", "fathers day"],
    season: 2026,
    window: { start: "06-20", end: "06-21", label: "Father's Day" }
  },
  {
    id: "sea-backpack",
    theme: "In a new backpack",
    words: ["Pencils", "Notebook", "Eraser", "Ruler", "Glue"],
    decoys: ["In a new tote bag", "In a new gym bag", "In a new briefcase"],
    tier: "easy",
    category: "seasonal",
    tags: ["holiday", "back to school"],
    season: 2026,
    window: { start: "08-24", end: "09-01", label: "Back to School" }
  },
  {
    id: "sea-first-day",
    theme: "On the first day of school",
    words: ["Teacher", "Desk", "Lunchbox", "Bus", "Schedule"],
    decoys: ["On the first day of camp", "On the first day of work", "On picture day"],
    tier: "easy",
    category: "seasonal",
    tags: ["holiday", "back to school"],
    season: 2026,
    window: { start: "08-24", end: "09-01", label: "Back to School" }
  },
  {
    id: "sea-labor-day",
    theme: "On Labor Day weekend",
    words: ["Cookout", "Beach", "Parade", "Sale", "Weekend"],
    decoys: ["On Memorial Day weekend", "On a summer weekend", "On a long weekend"],
    tier: "easy",
    category: "seasonal",
    tags: ["holiday", "labor day"],
    season: 2026,
    window: { start: "09-05", end: "09-07", label: "Labor Day" }
  }
];

// tests/.staging/lib/prng.ts
function hashString(input) {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = a + 1831565813 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function shuffled(rng, items) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// tests/.staging/lib/game.ts
var SCHEDULE_EPOCH = "2025-01-01";
var BLOCK_DAYS = 20;
var BLOCK_MIX = [
  ...Array(6).fill("easy"),
  ...Array(9).fill("standard"),
  ...Array(5).fill("hard")
];
var CANONICAL_BLOCK = [
  "easy",
  "standard",
  "hard",
  "standard",
  "easy",
  "standard",
  "hard",
  "standard",
  "standard",
  "easy",
  "hard",
  "standard",
  "easy",
  "standard",
  "hard",
  "standard",
  "easy",
  "standard",
  "easy",
  "hard"
];
function daysBetween(fromKey, toKey) {
  const parse = (key) => {
    const [y, m, d] = key.split("-").map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((parse(toKey) - parse(fromKey)) / 864e5);
}
function hardExcess(seq) {
  let excess = 0;
  let run = 0;
  for (const t of seq) {
    run = t === "hard" ? run + 1 : 0;
    if (run > 2) excess += 1;
  }
  return excess;
}
function repairBlock(block, context) {
  const ctx = context.slice(-2);
  const out = [...block];
  for (let step = 0; step < 100; step++) {
    const ext = [...ctx, ...out];
    if (hardExcess(ext) === 0) return out;
    const before = hardExcess(ext);
    let swapped = false;
    let runStart = -1;
    let run = 0;
    let runEnd = -1;
    for (let i = 0; i < ext.length; i++) {
      if (ext[i] === "hard") {
        if (run === 0) runStart = i;
        run++;
        if (run >= 3) {
          runEnd = i;
          break;
        }
      } else {
        run = 0;
      }
    }
    if (runEnd < ctx.length) return [...CANONICAL_BLOCK];
    for (let j = ctx.length; j < ext.length; j++) {
      if (ext[j] === "hard" || j >= runStart && j <= runEnd) continue;
      const trial = [...ext];
      trial[runEnd] = ext[j];
      trial[j] = "hard";
      if (hardExcess(trial) < before) {
        out[runEnd - ctx.length] = ext[j];
        out[j - ctx.length] = "hard";
        swapped = true;
        break;
      }
    }
    if (!swapped) return [...CANONICAL_BLOCK];
  }
  return [...CANONICAL_BLOCK];
}
var blockCache = [];
function blockSequence(blockIdx) {
  for (let b = blockCache.length; b <= blockIdx; b++) {
    const rng = mulberry32(hashString(`find-five:schedule:${b}`));
    const raw = shuffled(rng, BLOCK_MIX);
    const prev = b > 0 ? blockCache[b - 1] : [];
    blockCache.push(repairBlock(raw, prev.slice(-2)));
  }
  return blockCache[blockIdx];
}
function tierForDate(dateKey) {
  const idx = daysBetween(SCHEDULE_EPOCH, dateKey);
  if (idx < 0) return "standard";
  const block = Math.floor(idx / BLOCK_DAYS);
  return blockSequence(block)[idx - block * BLOCK_DAYS];
}
function tierWord(tier) {
  return tier === "easy" ? "Easy" : tier === "hard" ? "Hard" : "Standard";
}
var ACTIVE_BANK = WORD_BANK.filter(
  (s) => s.season === ACTIVE_SEASON
);
function activeBank() {
  return ACTIVE_BANK;
}
function monthDayOf(dateKey) {
  return dateKey.slice(5);
}
function inWindow(dateKey, set) {
  if (!set.window) return false;
  const md = monthDayOf(dateKey);
  return md >= set.window.start && md <= set.window.end;
}
function isSeasonalDay(dateKey) {
  return activeBank().some(
    (s) => s.category === "seasonal" && inWindow(dateKey, s)
  );
}
function seasonalSetForDate(dateKey) {
  const hits = activeBank().filter(
    (s) => s.category === "seasonal" && inWindow(dateKey, s)
  );
  if (hits.length === 0) return null;
  const labels = [...new Set(hits.map((s) => s.window.label))].sort();
  const label = labels.length === 1 ? labels[0] : labels[Math.floor(
    mulberry32(hashString(`find-five:seasonal:${dateKey}`))() * labels.length
  )];
  const group = hits.filter((s) => s.window.label === label).sort((a, b) => a.id < b.id ? -1 : 1);
  if (group.length === 1) return group[0];
  const year = dateKey.slice(0, 4);
  const offset = daysBetween(`${year}-${group[0].window.start}`, dateKey);
  return group[Math.abs(offset) % group.length];
}
var ROTATION_EPOCH = "2026-01-01";
function byId(a, b) {
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}
function tierPool(tier) {
  return activeBank().filter((s) => s.category !== "seasonal" && s.tier === tier).sort(byId);
}
function cyclePermutation(tier, cycle) {
  const pool = tierPool(tier);
  if (pool.length <= 1) return pool;
  const rng = mulberry32(
    hashString(`find-five:rotation:${ACTIVE_SEASON}:${tier}:${cycle}`)
  );
  const perm = shuffled(rng, pool);
  if (cycle > 0) {
    const prevLast = cyclePermutation(tier, cycle - 1)[pool.length - 1];
    if (perm[0].id === prevLast.id) {
      [perm[0], perm[1]] = [perm[1], perm[0]];
    }
  }
  return perm;
}
function tierDayIndex(dateKey, tier) {
  let count = 0;
  let cursor = ROTATION_EPOCH;
  while (cursor < dateKey) {
    if (!isSeasonalDay(cursor) && tierForDate(cursor) === tier) count++;
    cursor = addDays(cursor, 1);
  }
  return count;
}
function dealForDate(dateKey) {
  const seasonal = seasonalSetForDate(dateKey);
  if (seasonal) return { set: seasonal, tier: seasonal.tier, seasonal: true };
  const tier = tierForDate(dateKey);
  const pool = tierPool(tier);
  if (pool.length === 0) {
    const any = activeBank().filter((s) => s.category !== "seasonal").sort(byId);
    return { set: any[0], tier, seasonal: false };
  }
  const k = tierDayIndex(dateKey, tier);
  const cycle = Math.floor(k / pool.length);
  const set = cyclePermutation(tier, cycle)[k % pool.length];
  return { set, tier, seasonal: false };
}
function gridSize(tier) {
  return tier === "easy" ? 8 : tier === "hard" ? 12 : 10;
}
var PLACE_DIRS = {
  easy: [
    [0, 1],
    [1, 0]
  ],
  standard: [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1]
  ],
  hard: [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
    [0, -1],
    [-1, 0],
    [-1, -1],
    [-1, 1]
  ]
};
var SELECT_AXES = {
  easy: [
    [0, 1],
    [1, 0]
  ],
  standard: [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1]
  ],
  hard: [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1]
  ]
};
var FILLER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
function generateGrid(set, tier, seedKey) {
  const size = gridSize(tier);
  const words = set.words.map((w) => w.toUpperCase());
  const order = words.map((w, i) => ({ w, i })).sort((a, b) => b.w.length - a.w.length || a.i - b.i);
  const dirs = PLACE_DIRS[tier];
  for (let attempt = 0; attempt < 500; attempt++) {
    const rng = mulberry32(hashString(`find-five:grid:${seedKey}:${attempt}`));
    const cells = Array(size * size).fill(null);
    const placements = [];
    let ok = true;
    for (const { w, i } of order) {
      let placed = null;
      for (let t = 0; t < 300 && !placed; t++) {
        const [dr, dc] = dirs[Math.floor(rng() * dirs.length)];
        const r0 = Math.floor(rng() * size);
        const c0 = Math.floor(rng() * size);
        const rEnd = r0 + dr * (w.length - 1);
        const cEnd = c0 + dc * (w.length - 1);
        if (rEnd < 0 || rEnd >= size || cEnd < 0 || cEnd >= size) continue;
        const idxs = [];
        let fits = true;
        for (let k = 0; k < w.length; k++) {
          const idx = (r0 + dr * k) * size + (c0 + dc * k);
          const cur = cells[idx];
          if (cur !== null && cur !== w[k]) {
            fits = false;
            break;
          }
          idxs.push(idx);
        }
        if (!fits) continue;
        idxs.forEach((idx, k) => {
          cells[idx] = w[k];
        });
        placed = { word: i, cells: idxs };
      }
      if (!placed) {
        ok = false;
        break;
      }
      placements.push(placed);
    }
    if (!ok) continue;
    const letters = cells.map(
      (c) => c ?? FILLER[Math.floor(rng() * FILLER.length)]
    );
    placements.sort((a, b) => a.word - b.word);
    return { size, letters, placements };
  }
  throw new Error(`find-five: could not place set ${set.id} at ${tier}`);
}
function runCells(size, tier, a, b) {
  if (a === b) return null;
  const r1 = Math.floor(a / size);
  const c1 = a % size;
  const r2 = Math.floor(b / size);
  const c2 = b % size;
  const dr = Math.sign(r2 - r1);
  const dc = Math.sign(c2 - c1);
  const steps = Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1));
  if (r1 + dr * steps !== r2 || c1 + dc * steps !== c2) return null;
  const axisOk = SELECT_AXES[tier].some(
    ([ar, ac]) => ar === dr && ac === dc || ar === -dr && ac === -dc
  );
  if (!axisOk) return null;
  const out = [];
  for (let k = 0; k <= steps; k++) out.push((r1 + dr * k) * size + (c1 + dc * k));
  return out;
}
function startRound(dateKey) {
  const { set, tier, seasonal } = dealForDate(dateKey);
  const grid = generateGrid(set, tier, `${dateKey}:${set.id}`);
  const rng = mulberry32(hashString(`find-five:setup:${dateKey}:${set.id}`));
  return {
    dateKey,
    setId: set.id,
    theme: set.theme,
    tier,
    seasonal,
    words: set.words.map((w) => w.toUpperCase()),
    options: shuffled(rng, [set.theme, ...set.decoys]),
    size: grid.size,
    letters: grid.letters,
    placements: grid.placements,
    blankOrder: shuffled(rng, [0, 1, 2, 3, 4]),
    found: [],
    wrongPicks: [],
    themeTries: 0,
    status: "finding"
  };
}
function withFound(state, found) {
  const status = found.length >= 5 ? "naming" : "finding";
  return { ...state, found, status };
}
function applySelection(state, a, b) {
  if (state.status !== "finding") return state;
  const run = runCells(state.size, state.tier, a, b);
  if (!run) return state;
  const text = run.map((i) => state.letters[i]).join("");
  const reversed = [...text].reverse().join("");
  for (let w = 0; w < state.words.length; w++) {
    if (state.found.some((f) => f.word === w)) continue;
    if (text === state.words[w] || reversed === state.words[w]) {
      return withFound(state, [
        ...state.found,
        { word: w, cells: run, revealed: false }
      ]);
    }
  }
  return state;
}
function revealOneWord(state) {
  if (state.status !== "finding") return state;
  for (let w = 0; w < state.words.length; w++) {
    if (state.found.some((f) => f.word === w)) continue;
    const placement = state.placements.find((p) => p.word === w);
    if (!placement) return state;
    return withFound(state, [
      ...state.found,
      { word: w, cells: placement.cells, revealed: true }
    ]);
  }
  return state;
}
function guessTheme(state, pick) {
  if (state.status !== "naming") return state;
  if (!state.options.includes(pick)) return state;
  if (state.wrongPicks.includes(pick)) return state;
  const themeTries = state.themeTries + 1;
  if (pick === state.theme) {
    return { ...state, themeTries, status: "done" };
  }
  return { ...state, themeTries, wrongPicks: [...state.wrongPicks, pick] };
}

// tests/.staging/lib/streak.ts
var UNLOCK_DELAY_MS = 12 * 60 * 60 * 1e3;
function emptyStreakState() {
  return {
    lastPlayedDate: null,
    currentStreak: 0,
    bestStreak: 0,
    playedDate: null,
    lastFound: null,
    lastThemeTries: null,
    lastPlayAt: null,
    nextUnlockAt: null
  };
}
function computeUnlockAt(playedDateKey, playedAtMs) {
  const nextDayStart = startOfDayMs(addDays(playedDateKey, 1));
  if (playedAtMs == null) return nextDayStart;
  return Math.max(nextDayStart, playedAtMs + UNLOCK_DELAY_MS);
}
function normalizeStreakState(parsed) {
  const state = {
    lastPlayedDate: typeof parsed.lastPlayedDate === "string" ? parsed.lastPlayedDate : null,
    currentStreak: typeof parsed.currentStreak === "number" ? parsed.currentStreak : 0,
    bestStreak: typeof parsed.bestStreak === "number" ? parsed.bestStreak : 0,
    playedDate: typeof parsed.playedDate === "string" ? parsed.playedDate : null,
    lastFound: typeof parsed.lastFound === "boolean" ? parsed.lastFound : null,
    lastThemeTries: typeof parsed.lastThemeTries === "number" ? parsed.lastThemeTries : null,
    lastPlayAt: typeof parsed.lastPlayAt === "number" ? parsed.lastPlayAt : null,
    nextUnlockAt: typeof parsed.nextUnlockAt === "number" ? parsed.nextUnlockAt : null
  };
  if (state.nextUnlockAt == null && state.playedDate != null) {
    state.nextUnlockAt = computeUnlockAt(state.playedDate, state.lastPlayAt);
  }
  return state;
}
function recordPlay(state, dateKey, result, playedAtMs = Date.now()) {
  if (state.playedDate === dateKey) {
    return state;
  }
  const continues = state.lastPlayedDate === addDays(dateKey, -1);
  const currentStreak = continues ? state.currentStreak + 1 : 1;
  return {
    lastPlayedDate: dateKey,
    currentStreak,
    bestStreak: Math.max(state.bestStreak, currentStreak),
    playedDate: dateKey,
    lastFound: result.found,
    lastThemeTries: result.found ? result.themeTries : null,
    lastPlayAt: playedAtMs,
    nextUnlockAt: computeUnlockAt(dateKey, playedAtMs)
  };
}
function isPlayedToday(state, today) {
  return state.playedDate === today;
}
function isLockedOut(state, nowMs) {
  return state.nextUnlockAt != null && nowMs < state.nextUnlockAt;
}
function roundAvailability(state, dateKey, nowMs) {
  if (state.playedDate === dateKey) return "played";
  if (isLockedOut(state, nowMs)) return "locked";
  return "open";
}
function formatCountdown(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1e3));
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor(totalSeconds % 3600 / 60);
  const s = totalSeconds % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return `${h}:${mm}:${ss}`;
}
function streakForDisplay(state, today) {
  if (!state.lastPlayedDate) return 0;
  if (state.lastPlayedDate === today) return state.currentStreak;
  if (state.lastPlayedDate === addDays(today, -1)) return state.currentStreak;
  return 0;
}

// tests/.staging/lib/share.ts
var APP_URL = "https://powerties-find-five.vercel.app";
function buildShareText(args) {
  const { dateKey, themeTries, streak, tier } = args;
  const result = themeTries <= 1 ? "found all 5, theme first try" : `found all 5, theme in ${themeTries} tries`;
  return [
    `Find Five \xB7 ${shortDate(dateKey)} (${tierWord(tier)}) \u2014 ${result} \xB7 Streak: ${streak}`,
    `Play today's game: ${APP_URL}`
  ].join("\n");
}

// tests/.staging/lib/storage.ts
var STORAGE_KEY = "find-five:v1";
var ROUND_KEY = "find-five:round:v1";
var SHARED_STREAK_KEY = "powerties-games:streak:find-five";
function sharedStreakOf(state) {
  return {
    current: state.currentStreak,
    best: state.bestStreak,
    lastPlayed: state.lastPlayedDate ?? state.playedDate ?? null
  };
}
function loadStreakState() {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    if (!raw) return emptyStreakState();
    const parsed = JSON.parse(raw);
    return normalizeStreakState(parsed);
  } catch {
    return emptyStreakState();
  }
}
function saveStreakState(state) {
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
  }
  try {
    globalThis.localStorage?.setItem(
      SHARED_STREAK_KEY,
      JSON.stringify(sharedStreakOf(state))
    );
  } catch {
  }
}
function loadRound(dateKey) {
  try {
    const raw = globalThis.localStorage?.getItem(ROUND_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed.dateKey !== dateKey) return null;
    return parsed;
  } catch {
    return null;
  }
}
function saveRound(round) {
  try {
    globalThis.localStorage?.setItem(ROUND_KEY, JSON.stringify(round));
  } catch {
  }
}

// tests/.staging/driver.ts
var passed = 0;
var failures = [];
function check(name, fn) {
  try {
    fn();
    passed++;
    console.log("PASS", name);
  } catch (err) {
    failures.push(name);
    console.log("FAIL", name, String(err));
  }
}
var yearKeys = [];
for (let i = 0; i < 365; i++) yearKeys.push(addDays("2026-01-01", i));
check("bank: at least 110 sets (v1 ships 122)", () => {
  assert.ok(WORD_BANK.length >= 110, "only " + WORD_BANK.length);
  assert.equal(WORD_BANK.length, 122);
});
check("bank: ids are unique", () => {
  const ids = new Set(WORD_BANK.map((s) => s.id));
  assert.equal(ids.size, WORD_BANK.length);
});
check("bank: every set has five unique words and three unique decoys", () => {
  for (const s of WORD_BANK) {
    assert.equal(s.words.length, 5, s.id);
    assert.equal(new Set(s.words.map((w) => w.toUpperCase())).size, 5, s.id);
    assert.equal(s.decoys.length, 3, s.id);
    assert.equal(new Set(s.decoys).size, 3, s.id);
    assert.ok(!s.decoys.includes(s.theme), s.id);
  }
});
check("bank: THE SINGLE-WORD RULE \u2014 every word is one token, letters only, 3 to 10", () => {
  for (const s of WORD_BANK) {
    for (const w of s.words) {
      assert.ok(/^[A-Za-z]{3,10}$/.test(w), s.id + " has a bad word: " + JSON.stringify(w));
      assert.equal(w.toUpperCase().length >= 3 && w.toUpperCase().length <= 10, true, s.id);
    }
  }
});
check("bank: tiers, categories, tags and season are valid on every set", () => {
  for (const s of WORD_BANK) {
    assert.ok(["easy", "standard", "hard"].includes(s.tier), s.id);
    assert.ok(["business", "general", "seasonal"].includes(s.category), s.id);
    assert.ok(Array.isArray(s.tags) && s.tags.length > 0, s.id);
    assert.equal(s.season, ACTIVE_SEASON, s.id);
    assert.equal(typeof s.theme, "string", s.id);
    assert.ok(s.theme.length > 0, s.id);
  }
});
check("bank: business is the majority, near the 60/25/15 territory mix", () => {
  const biz = WORD_BANK.filter((s) => s.category === "business").length;
  const gen = WORD_BANK.filter((s) => s.category === "general").length;
  const sea = WORD_BANK.filter((s) => s.category === "seasonal").length;
  assert.equal(biz, 72);
  assert.equal(gen, 32);
  assert.equal(sea, 18);
  assert.ok(biz / WORD_BANK.length > 0.55, "business share too low");
});
check("bank: non-seasonal tier pools meet their floors (Easy 30+, Standard 45+, Hard 25+)", () => {
  assert.ok(tierPool("easy").length >= 30, "easy " + tierPool("easy").length);
  assert.ok(tierPool("standard").length >= 45, "standard " + tierPool("standard").length);
  assert.ok(tierPool("hard").length >= 25, "hard " + tierPool("hard").length);
  assert.equal(tierPool("easy").length, 33);
  assert.equal(tierPool("standard").length, 45);
  assert.equal(tierPool("hard").length, 26);
});
check("bank: seasonal sets are Easy, windowed, and cover all eleven holidays", () => {
  const labels = /* @__PURE__ */ new Set();
  for (const s of WORD_BANK.filter((x) => x.category === "seasonal")) {
    assert.equal(s.tier, "easy", s.id);
    assert.ok(s.window, s.id);
    assert.ok(/^\d{2}-\d{2}$/.test(s.window.start), s.id);
    assert.ok(/^\d{2}-\d{2}$/.test(s.window.end), s.id);
    assert.ok(s.window.start <= s.window.end, s.id);
    labels.add(s.window.label);
  }
  const want = [
    "Christmas",
    "Thanksgiving",
    "Independence Day",
    "Halloween",
    "Valentine's Day",
    "New Year",
    "Tax Day",
    "Mother's Day",
    "Father's Day",
    "Back to School",
    "Labor Day"
  ];
  for (const w of want) assert.ok(labels.has(w), "missing holiday " + w);
  assert.equal(labels.size, 11);
  for (const s of WORD_BANK.filter((x) => x.category !== "seasonal")) {
    assert.equal(s.window, void 0, s.id);
  }
});
check("bank: no em dashes or en dashes anywhere in bank copy", () => {
  for (const s of WORD_BANK) {
    const all = [s.theme, ...s.words, ...s.decoys, ...s.tags].join(" ");
    assert.ok(!all.includes("\u2014"), s.id);
    assert.ok(!all.includes("\u2013"), s.id);
  }
});
var ctFixture = JSON.parse(readFileSync(new URL("./common-thread-themes.json", import.meta.url), "utf8"));
var normalizeTheme = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
check("themes: the Common Thread fixture snapshot is complete (120 themes)", () => {
  assert.equal(ctFixture.themes.length, 120);
});
check("themes: no NON-seasonal Find Five theme duplicates a Common Thread theme (holidays exempt)", () => {
  const ct = new Set(ctFixture.themes.map(normalizeTheme));
  for (const s of WORD_BANK) {
    if (s.category === "seasonal") continue;
    assert.ok(!ct.has(normalizeTheme(s.theme)), "duplicated theme: " + s.theme);
  }
});
check("themes: Find Five's own themes are unique among themselves (normalized)", () => {
  const seen = /* @__PURE__ */ new Set();
  for (const s of WORD_BANK) {
    const n = normalizeTheme(s.theme);
    assert.ok(!seen.has(n), "self-duplicated theme: " + s.theme);
    seen.add(n);
  }
});
check("schedule: tierForDate is deterministic", () => {
  for (const k of yearKeys) assert.equal(tierForDate(k), tierForDate(k));
});
check("schedule: a year of tiers lands near the 30/45/25 mix", () => {
  const counts = { easy: 0, standard: 0, hard: 0 };
  for (const k of yearKeys) counts[tierForDate(k)]++;
  assert.ok(counts.easy >= 95 && counts.easy <= 125, "easy " + counts.easy);
  assert.ok(counts.standard >= 145 && counts.standard <= 185, "standard " + counts.standard);
  assert.ok(counts.hard >= 75 && counts.hard <= 105, "hard " + counts.hard);
});
check("schedule: never three Hard days in a row across two years", () => {
  let run = 0;
  for (let i = 0; i < 730; i++) {
    const t = tierForDate(addDays("2026-01-01", i));
    run = t === "hard" ? run + 1 : 0;
    assert.ok(run < 3, "three Hard in a row at offset " + i);
  }
});
check("dealing: dealForDate is deterministic", () => {
  for (const k of ["2026-01-01", "2026-03-15", "2026-07-04", "2026-11-28", "2026-12-25"]) {
    assert.equal(dealForDate(k).set.id, dealForDate(k).set.id);
  }
});
check("dealing: seasonal sets take priority inside their windows", () => {
  const xmas = dealForDate("2026-12-25");
  assert.equal(xmas.seasonal, true);
  assert.equal(xmas.set.window.label, "Christmas");
  const tax = dealForDate("2026-04-15");
  assert.equal(tax.seasonal, true);
  assert.equal(tax.set.window.label, "Tax Day");
  const july = dealForDate("2026-07-04");
  assert.equal(july.seasonal, true);
  assert.equal(july.set.window.label, "Independence Day");
  const ny = dealForDate("2026-01-01");
  assert.equal(ny.seasonal, true);
  assert.equal(ny.set.window.label, "New Year");
  assert.ok(isSeasonalDay("2026-10-31"));
  assert.ok(!isSeasonalDay("2026-03-15"));
  assert.equal(seasonalSetForDate("2026-03-15"), null);
});
check("dealing: outside windows, the dealt set matches the day's tier", () => {
  for (const k of yearKeys) {
    if (isSeasonalDay(k)) continue;
    const d = dealForDate(k);
    assert.equal(d.seasonal, false);
    assert.equal(d.set.tier, tierForDate(k), k);
    assert.equal(d.tier, tierForDate(k), k);
  }
});
check("dealing: the no-repeat rotation deals a tier's whole pool before any repeat", () => {
  for (const tier of ["easy", "standard", "hard"]) {
    const pool = tierPool(tier);
    const dealt = [];
    for (const k of yearKeys) {
      if (isSeasonalDay(k)) continue;
      if (tierForDate(k) !== tier) continue;
      dealt.push(dealForDate(k).set.id);
      if (dealt.length >= pool.length) break;
    }
    assert.equal(dealt.length, pool.length, tier + " did not deal a full cycle in a year");
    assert.equal(new Set(dealt).size, pool.length, tier + " repeated inside its first cycle");
  }
});
check("dealing: repeat horizon \u2014 at least 60 days of unique rotation play before any repeat", () => {
  const seen = /* @__PURE__ */ new Set();
  let horizon = Infinity;
  for (let i = 0; i < 365; i++) {
    const k = addDays("2026-01-01", i);
    const d = dealForDate(k);
    if (d.seasonal) continue;
    if (seen.has(d.set.id)) {
      horizon = i;
      break;
    }
    seen.add(d.set.id);
  }
  console.log("  repeat horizon (days of unique play before the first repeat):", horizon);
  assert.ok(horizon >= 60, "first rotation repeat came too soon: day " + horizon);
});
check("grid: sizes by tier are 8, 10, 12", () => {
  assert.equal(gridSize("easy"), 8);
  assert.equal(gridSize("standard"), 10);
  assert.equal(gridSize("hard"), 12);
});
check("grid: a full year of deals places cleanly", () => {
  for (const k of yearKeys) {
    const r = startRound(k);
    assert.equal(r.letters.length, r.size * r.size, k);
    assert.ok(r.letters.every((c) => /^[A-Z]$/.test(c)), k);
    assert.equal(r.placements.length, 5, k);
    for (const p of r.placements) {
      const spelled = p.cells.map((i) => r.letters[i]).join("");
      assert.equal(spelled, r.words[p.word], k + " set " + r.setId);
    }
  }
});
check("grid: every set in the bank places at its own tier", () => {
  for (const s of WORD_BANK) {
    const g = generateGrid(s, s.tier, "proof:" + s.id);
    assert.equal(g.placements.length, 5, s.id);
    for (const p of g.placements) {
      assert.equal(p.cells.map((i) => g.letters[i]).join(""), s.words[p.word].toUpperCase(), s.id);
    }
  }
});
check("grid: generation is deterministic for the same seed", () => {
  const s = WORD_BANK[10];
  const a = generateGrid(s, s.tier, "seed:x");
  const b = generateGrid(s, s.tier, "seed:x");
  assert.deepEqual(a.letters, b.letters);
  assert.deepEqual(a.placements, b.placements);
});
function findWord(state, w) {
  const p = state.placements.find((x) => x.word === w);
  return applySelection(state, p.cells[0], p.cells[p.cells.length - 1]);
}
check("selection: a placement's endpoints find its word, and fill its blank", () => {
  const r0 = startRound("2026-03-16");
  const r1 = findWord(r0, 2);
  assert.notEqual(r1, r0);
  assert.equal(r1.found.length, 1);
  assert.equal(r1.found[0].word, 2);
  assert.equal(r1.found[0].revealed, false);
  assert.equal(r1.status, "finding");
});
check("selection: reversed endpoints find the word too", () => {
  const r0 = startRound("2026-03-16");
  const p = r0.placements.find((x) => x.word === 0);
  const r1 = applySelection(r0, p.cells[p.cells.length - 1], p.cells[0]);
  assert.equal(r1.found.length, 1);
  assert.equal(r1.found[0].word, 0);
});
check("selection: diagonal runs are rejected on Easy, allowed on Standard", () => {
  const easyDay = yearKeys.find((k) => !isSeasonalDay(k) && tierForDate(k) === "easy");
  const er = startRound(easyDay);
  assert.equal(runCells(er.size, "easy", 0, er.size + 1), null, "easy diagonal should be invalid");
  const stdDay = yearKeys.find((k) => !isSeasonalDay(k) && tierForDate(k) === "standard");
  const sr = startRound(stdDay);
  assert.deepEqual(runCells(sr.size, "standard", 0, sr.size + 1), [0, sr.size + 1]);
});
check("selection: a non-word run and a bent run are no-ops", () => {
  const r0 = startRound("2026-03-16");
  assert.equal(applySelection(r0, 0, 1), r0, "two stray letters should not match");
  assert.equal(runCells(r0.size, r0.tier, 0, r0.size + 2), null, "bent run");
  const mid = Math.floor(r0.size / 2) * r0.size;
  assert.equal(applySelection(r0, mid, mid), r0, "single cell");
});
check("selection: a found word cannot be found twice", () => {
  const r0 = startRound("2026-03-16");
  const r1 = findWord(r0, 1);
  const p = r1.placements.find((x) => x.word === 1);
  const r2 = applySelection(r1, p.cells[0], p.cells[p.cells.length - 1]);
  assert.equal(r2, r1);
  assert.equal(r2.found.length, 1);
});
check("blanks: the blank order is a shuffled permutation of the five words", () => {
  for (const k of ["2026-01-05", "2026-03-16", "2026-06-20", "2026-11-28"]) {
    const r = startRound(k);
    assert.deepEqual([...r.blankOrder].sort((a, b) => a - b), [0, 1, 2, 3, 4], k);
    for (const w of r.blankOrder) {
      assert.equal(typeof r.words[w], "string");
    }
  }
});
check("reveal: the hatch marks one word found and revealed, on its placed cells", () => {
  const r0 = startRound("2026-03-16");
  const r1 = revealOneWord(r0);
  assert.equal(r1.found.length, 1);
  assert.equal(r1.found[0].revealed, true);
  const p = r0.placements.find((x) => x.word === r1.found[0].word);
  assert.deepEqual(r1.found[0].cells, p.cells);
});
check("reveal: five hatches carry the round to naming, then the hatch stops", () => {
  let r = startRound("2026-03-16");
  for (let i = 0; i < 5; i++) r = revealOneWord(r);
  assert.equal(r.found.length, 5);
  assert.ok(r.found.every((f) => f.revealed));
  assert.equal(r.status, "naming");
  assert.equal(revealOneWord(r), r);
});
function solvedRound(key) {
  let r = startRound(key);
  for (let w = 0; w < 5; w++) r = findWord(r, w);
  return r;
}
check("naming: theme picks are gated until all five words are found", () => {
  const r0 = startRound("2026-03-16");
  assert.equal(guessTheme(r0, r0.theme), r0, "picking during finding must be a no-op");
  const r1 = findWord(r0, 0);
  assert.equal(guessTheme(r1, r1.theme), r1);
});
check("naming: finding all five by selection opens naming with the options shuffled from the bank", () => {
  const r = solvedRound("2026-03-16");
  assert.equal(r.status, "naming");
  assert.equal(r.options.length, 4);
  assert.ok(r.options.includes(r.theme));
  const set = WORD_BANK.find((s) => s.id === r.setId);
  for (const d of set.decoys) assert.ok(r.options.includes(d));
});
check("naming: wrong picks are marked and counted, repeat picks are no-ops, the right pick completes", () => {
  const r = solvedRound("2026-03-16");
  const wrongs = r.options.filter((o) => o !== r.theme);
  const s1 = guessTheme(r, wrongs[0]);
  assert.equal(s1.status, "naming");
  assert.equal(s1.themeTries, 1);
  assert.deepEqual(s1.wrongPicks, [wrongs[0]]);
  assert.equal(guessTheme(s1, wrongs[0]), s1, "re-picking a marked option must be a no-op");
  const s2 = guessTheme(s1, wrongs[1]);
  assert.equal(s2.themeTries, 2);
  const s3 = guessTheme(s2, r.theme);
  assert.equal(s3.status, "done");
  assert.equal(s3.themeTries, 3);
  assert.equal(guessTheme(s3, wrongs[2]), s3, "picks after done are no-ops");
});
check("naming: a first-try theme records exactly one try; selections stop after finding", () => {
  const r = solvedRound("2026-03-17");
  const done = guessTheme(r, r.theme);
  assert.equal(done.themeTries, 1);
  const p = done.placements[0];
  assert.equal(applySelection(r, p.cells[0], p.cells[p.cells.length - 1]).found.length, 5);
});
var D = "2026-11-27";
check("streak: first completion starts at 1 and keeps the try count", () => {
  const s = recordPlay(emptyStreakState(), D, { found: true, themeTries: 1 });
  assert.equal(s.currentStreak, 1);
  assert.equal(s.bestStreak, 1);
  assert.ok(isPlayedToday(s, D));
  assert.equal(s.lastFound, true);
  assert.equal(s.lastThemeTries, 1);
});
check("streak: same-day re-play does not double count or rewrite the result", () => {
  const s1 = recordPlay(emptyStreakState(), D, { found: true, themeTries: 2 });
  const s2 = recordPlay(s1, D, { found: true, themeTries: 1 });
  assert.equal(s2, s1, "the day's first result stands");
});
check("streak: next-day play extends the streak; a missed day breaks it, best kept", () => {
  let s = recordPlay(emptyStreakState(), D, { found: true, themeTries: 1 });
  s = recordPlay(s, addDays(D, 1), { found: true, themeTries: 3 });
  assert.equal(s.currentStreak, 2);
  s = recordPlay(s, addDays(D, 2), { found: true, themeTries: 2 });
  assert.equal(s.currentStreak, 3);
  s = recordPlay(s, addDays(D, 4), { found: true, themeTries: 1 });
  assert.equal(s.currentStreak, 1, "streak restarts at 1");
  assert.equal(s.bestStreak, 3, "best survives the break");
});
check("streak: display is alive today and yesterday, dead after a missed day", () => {
  const s = recordPlay(emptyStreakState(), D, { found: true, themeTries: 1 });
  assert.equal(streakForDisplay(s, D), 1);
  assert.equal(streakForDisplay(s, addDays(D, 1)), 1);
  assert.equal(streakForDisplay(s, addDays(D, 2)), 0);
  assert.equal(streakForDisplay(emptyStreakState(), D), 0);
});
check("lockout: unlock is the later of next day's start and completion + 12h", () => {
  const dayStart = startOfDayMs(D);
  const early = computeUnlockAt(D, dayStart + 2 * 3600 * 1e3);
  assert.equal(early, startOfDayMs(addDays(D, 1)), "a 2 AM finish unlocks at next midnight");
  const late = computeUnlockAt(D, dayStart + 20 * 3600 * 1e3);
  assert.equal(late, dayStart + 32 * 3600 * 1e3, "an 8 PM finish unlocks 12h later, next morning");
  assert.equal(computeUnlockAt(D, null), startOfDayMs(addDays(D, 1)), "unknown finish time falls back to next midnight");
});
check("lockout: a counted play stamps lastPlayAt and nextUnlockAt", () => {
  const at = startOfDayMs(D) + 20 * 3600 * 1e3;
  const s = recordPlay(emptyStreakState(), D, { found: true, themeTries: 1 }, at);
  assert.equal(s.lastPlayAt, at);
  assert.equal(s.nextUnlockAt, at + 12 * 3600 * 1e3);
  assert.ok(isLockedOut(s, at + 1));
  assert.ok(!isLockedOut(s, s.nextUnlockAt));
});
check("lockout: availability is played for the counted day, locked during the window, open after", () => {
  const at = startOfDayMs(D) + 20 * 3600 * 1e3;
  const s = recordPlay(emptyStreakState(), D, { found: true, themeTries: 1 }, at);
  assert.equal(roundAvailability(s, D, at + 1), "played");
  assert.equal(roundAvailability(s, addDays(D, 1), at + 1), "locked");
  assert.equal(roundAvailability(s, addDays(D, 1), s.nextUnlockAt), "open");
  assert.equal(roundAvailability(emptyStreakState(), D, at), "open");
});
check("lockout: the lockout never breaks a streak by itself", () => {
  const at = startOfDayMs(D) + 23 * 3600 * 1e3;
  let s = recordPlay(emptyStreakState(), D, { found: true, themeTries: 1 }, at);
  const nextKey = addDays(D, 1);
  assert.equal(roundAvailability(s, nextKey, startOfDayMs(nextKey)), "locked");
  s = recordPlay(s, nextKey, { found: true, themeTries: 2 }, s.nextUnlockAt + 1e3);
  assert.equal(s.currentStreak, 2, "the delayed next-day play still extends the streak");
});
check("lockout: pre-rule saved states migrate with a derived unlock", () => {
  const s = normalizeStreakState({ playedDate: D, lastPlayedDate: D, currentStreak: 4, bestStreak: 4 });
  assert.equal(s.nextUnlockAt, startOfDayMs(addDays(D, 1)));
  const s2 = normalizeStreakState({ playedDate: D, lastPlayAt: startOfDayMs(D) + 20 * 3600 * 1e3 });
  assert.equal(s2.nextUnlockAt, startOfDayMs(D) + 32 * 3600 * 1e3);
  assert.deepEqual(normalizeStreakState({}), emptyStreakState());
});
check("lockout: countdown formatting", () => {
  assert.equal(formatCountdown(0), "0:00:00");
  assert.equal(formatCountdown(-5e3), "0:00:00");
  assert.equal(formatCountdown(3661e3), "1:01:01");
  assert.equal(formatCountdown(12 * 3600 * 1e3), "12:00:00");
});
function withStorage(fn) {
  const mem = /* @__PURE__ */ new Map();
  globalThis.localStorage = {
    getItem: (k) => mem.has(k) ? mem.get(k) : null,
    setItem: (k, v) => {
      mem.set(k, String(v));
    },
    removeItem: (k) => {
      mem.delete(k);
    }
  };
  try {
    fn(mem);
  } finally {
    delete globalThis.localStorage;
  }
}
check("storage: the shared hub streak key is written on every save, in the hub's shape", () => {
  assert.equal(SHARED_STREAK_KEY, "powerties-games:streak:find-five");
  withStorage((mem) => {
    const s = recordPlay(emptyStreakState(), D, { found: true, themeTries: 1 });
    saveStreakState(s);
    const shared = JSON.parse(mem.get(SHARED_STREAK_KEY));
    assert.deepEqual(shared, { current: 1, best: 1, lastPlayed: D });
    assert.deepEqual(loadStreakState(), s);
  });
});
check("storage: the round round-trips mid-play, found words included", () => {
  withStorage(() => {
    let r = startRound("2026-03-16");
    r = findWord(r, 0);
    r = revealOneWord(r);
    saveRound(r);
    const back = loadRound("2026-03-16");
    assert.deepEqual(back, r);
    assert.equal(back.found.length, 2);
  });
});
check("storage: yesterday's round never loads for today", () => {
  withStorage(() => {
    saveRound(startRound("2026-03-16"));
    assert.equal(loadRound("2026-03-17"), null);
    assert.ok(loadRound("2026-03-16"));
  });
});
check("share: the exact published formats, first try and N tries", () => {
  assert.equal(tierWord("easy"), "Easy");
  assert.equal(
    buildShareText({ dateKey: "2026-11-28", themeTries: 1, streak: 2, tier: "standard" }),
    "Find Five \xB7 Nov 28 (Standard) \u2014 found all 5, theme first try \xB7 Streak: 2\nPlay today's game: https://powerties-find-five.vercel.app"
  );
  assert.equal(
    buildShareText({ dateKey: "2026-12-25", themeTries: 3, streak: 5, tier: "easy" }),
    "Find Five \xB7 Dec 25 (Easy) \u2014 found all 5, theme in 3 tries \xB7 Streak: 5\nPlay today's game: https://powerties-find-five.vercel.app"
  );
});
console.log("\ndriver: " + passed + " passed, " + failures.length + " failed");
if (failures.length) {
  console.log("FAILURES:", failures.join(" | "));
  process.exit(1);
}
