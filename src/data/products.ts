import type { CategorySlug, Product, Variant } from "@/lib/types";
import { hash, pct } from "@/lib/utils";
import { photoUrl } from "./photos";

/** Option with an optional price difference, e.g. ["Queen", 80]. */
type Option = string | [label: string, delta: number];

interface Seed {
  name: string;
  cat: CategorySlug;
  /** Unsplash photo ids that really show this item. None = the store draws one. */
  photos?: string[];
  base: number;
  sale: number;
  desc: string;
  colors?: string[];
  sizes?: Option[];
  materials?: Option[];
  stock: number;
  sold: number;
  rating: number;
  reviews: number;
  dims: string;
  specs: Record<string, string>;
  /** Hours in the flash-sale window. */
  flash?: number;
  best?: boolean;
  freeShip?: boolean;
  /** Days since listing; under 30 earns a NEW badge. */
  age?: number;
}

const care: Record<CategorySlug, string> = {
  sofas: "Vacuum weekly with a soft brush. Blot spills right away and spot-clean with mild soap. Rotate cushions monthly.",
  beds: "Wipe the frame with a dry cloth. Check and re-tighten bolts after the first month, then twice a year.",
  chairs: "Wipe clean with a damp cloth. Use felt pads on hard floors.",
  tables: "Use coasters and wipe up spills promptly. Clean with a damp cloth and dry straight away.",
  storage: "Dust with a dry cloth. Always fix tall units to the wall with the included anchor kit.",
  lighting: "Switch off and let it cool before dusting. Do not use liquid cleaners on the fittings.",
  decor: "Dust gently. Keep out of long periods of direct sunlight to protect the colour.",
  outdoor: "Rinse with a hose and mild soap. Store cushions indoors when it rains and cover in winter.",
  kids: "Wipe clean with a damp cloth. Check fixings every few months.",
  office: "Wipe clean with a damp cloth. Check castors and bolts every six months.",
};

const seeds: Seed[] = [
  // ---- Sofas ----
  { name: "Milo Velvet 3-Seater Sofa", cat: "sofas", photos: ["1555041469-a586c61ea9bc"], base: 16199, sale: 6499, desc: "Deep, squishy seats wrapped in stain-resistant velvet on tapered beech legs. Arrives in two boxes and goes together in about 20 minutes, no tools needed.", colors: ["Forest Green", "Navy", "Blush"], sizes: [["Loveseat", -1100], "3-Seater"], stock: 41, sold: 12400, rating: 4.7, reviews: 3182, dims: "82\" W x 34\" D x 33\" H", specs: { Frame: "Kiln-dried pine", Fill: "High-density foam", "Max load": "750 lb", Assembly: "20 min" }, flash: 6, best: true, freeShip: true },
  { name: "Cloud Nine Modular Sectional", cat: "sofas", photos: ["1600607687939-ce8a6c25118c", "1600210491892-03d54c0aaf87"], base: 23399, sale: 10799, desc: "Five modules you can rearrange any time: L-shape, U-shape or one giant movie pit. Covers zip off for the washing machine.", colors: ["Cream", "Stone Grey"], stock: 7, sold: 3100, rating: 4.8, reviews: 942, dims: "118\" W x 62\" D x 30\" H", specs: { Modules: "5", Covers: "Machine washable", Fill: "Foam + fibre", Assembly: "35 min" }, flash: 12, best: true, freeShip: true },
  { name: "Saddle Faux Leather Sofa", cat: "sofas", photos: ["1540574163026-643ea20ade25"], base: 5899, sale: 2699, desc: "Three deep cushions in warm, wipe-clean faux leather on a slim wood base. Spills and paws are no problem.", colors: ["Cognac", "Black"], stock: 63, sold: 18700, rating: 4.4, reviews: 5210, dims: "78\" W x 33\" D x 32\" H", specs: { "Cover": "Faux leather", "Frame": "Hardwood", "Max load": "600 lb" }, best: true, freeShip: true },
  { name: "Harper Mid-Century Loveseat", cat: "sofas", photos: ["1493663284031-b7e3aefcae8e", "1558211583-d26f610c1eb1"], base: 8299, sale: 4099, desc: "Button-tufted back, slim arms and walnut-stained legs. Sized for apartments and awkward corners.", colors: ["Mustard", "Teal", "Light Grey"], stock: 22, sold: 4300, rating: 4.5, reviews: 1120, dims: "56\" W x 30\" D x 32\" H", specs: { Legs: "Solid rubberwood", Seat: "Pocket springs", "Max load": "500 lb" } },
  { name: "Snug Corner Chaise Sofa", cat: "sofas", photos: ["1550581190-9c1c48d21d6c"], base: 13499, sale: 7499, desc: "A reversible chaise that fits left or right, with hidden storage under the lid for blankets.", colors: ["Stone Grey", "Navy"], stock: 11, sold: 1900, rating: 4.6, reviews: 488, dims: "89\" W x 58\" D x 34\" H", specs: { Storage: "Under chaise", Fabric: "Performance weave", "Max load": "800 lb" }, age: 12, freeShip: true },

  // ---- Beds ----
  { name: "Oslo Platform Bed Frame", cat: "beds", photos: ["1617325247661-675ab4b64ae2"], base: 7699, sale: 3399, desc: "Low Scandinavian lines in solid pine with closely spaced slats, so you can skip the box spring.", colors: ["Natural", "Walnut"], sizes: [["Twin", -700], ["Full", -350], "Queen", ["King", 900]], stock: 58, sold: 9800, rating: 4.7, reviews: 2741, dims: "Queen: 83\" L x 63\" W x 14\" H", specs: { Material: "Solid pine", Slats: "14, 2.5\" gap", "Max load": "900 lb" }, best: true, freeShip: true },
  { name: "Luna Upholstered Wingback Bed", cat: "beds", photos: ["1505693416388-ac5ce068fe85", "1616594039964-ae9021a400a0"], base: 10799, sale: 4999, desc: "A tall, padded headboard with soft wings for late-night reading. Upholstered side rails save your shins.", colors: ["Light Grey", "Blush", "Navy"], sizes: ["Queen", ["King", 1100]], stock: 9, sold: 5200, rating: 4.6, reviews: 1433, dims: "Queen: 86\" L x 66\" W x 48\" H", specs: { Headboard: "48\" tall, padded", Fabric: "Linen blend", "Max load": "800 lb" }, flash: 6, freeShip: true },
  { name: "Midnight Low-Profile Bed", cat: "beds", photos: ["1586105251261-72a756497a11"], base: 12399, sale: 6999, desc: "A wide, dark padded headboard and a low frame give any bedroom that hotel feel. Slats included.", colors: ["Black", "Charcoal"], sizes: [["Full", -550], "Queen", ["King", 1250]], stock: 26, sold: 2700, rating: 4.5, reviews: 684, dims: "Queen: 84\" L x 64\" W x 40\" H", specs: { "Headboard": "Padded panel", "Slats": "Included", "Max load": "850 lb" }, freeShip: true },
  { name: "Haven Panel Bed Frame", cat: "beds", photos: ["1588046130717-0eb0c9a3ba15"], base: 2999, sale: 1199, desc: "A clean white panel headboard on a sturdy frame. Easy to match, easy to build and very easy on the wallet.", colors: ["White", "Cream"], sizes: ["Twin", ["Full", 200], ["Queen", 400], ["King", 700]], stock: 140, sold: 27600, rating: 4.4, reviews: 8120, dims: "Twin: 78\" L x 41\" W x 44\" H", specs: { "Headboard": "Upholstered panel", "Slats": "Included", "Max load": "600 lb" }, best: true },
  { name: "Drift Solid Wood Bed", cat: "beds", photos: ["1616627561950-9f746e330187"], base: 13499, sale: 8299, desc: "A chunky, natural wood headboard with rounded edges and a visible grain. No two look quite the same.", colors: ["Natural"], sizes: ["Queen", ["King", 1450]], stock: 14, sold: 860, rating: 4.8, reviews: 201, dims: "Queen: 85\" L x 64\" W x 44\" H", specs: { "Material": "Solid ash", "Slats": "Included", "Max load": "800 lb" }, age: 8, freeShip: true },

  // ---- Chairs ----
  { name: "Bouclé Swivel Accent Chair", cat: "chairs", photos: ["1611967164521-abae8fba4668"], base: 5699, sale: 2299, desc: "A cozy barrel shape that spins a full 360 degrees. The nubby bouclé hides pet hair better than you'd expect.", colors: ["Cream", "Light Grey", "Forest Green"], stock: 34, sold: 15300, rating: 4.7, reviews: 4022, dims: "30\" W x 30\" D x 28\" H", specs: { Base: "360 degree swivel", Fabric: "Bouclé", "Max load": "330 lb" }, flash: 3, best: true, freeShip: true },
  { name: "Nordic Dining Chairs, Set of 4", cat: "chairs", photos: ["1592078615290-033ee584e267", "1519643381401-22c77e60520e"], base: 4299, sale: 1799, desc: "Moulded seats on solid beech legs. Wipe-clean, light to move and comfortable through dessert.", colors: ["White", "Black", "Sage"], stock: 88, sold: 22100, rating: 4.5, reviews: 6340, dims: "18\" W x 21\" D x 32\" H", specs: { Legs: "Solid beech", "Set of": "4", "Max load": "300 lb each" }, best: true, freeShip: true },
  { name: "Fireside Wood-Frame Armchair", cat: "chairs", photos: ["1579656592043-a20e25a4aa4b"], base: 12399, sale: 5899, desc: "A sculpted wood frame with thick button-back cushions. Made for long evenings and good books.", colors: ["Forest Green", "Charcoal"], stock: 5, sold: 1450, rating: 4.8, reviews: 377, dims: "28\" W x 33\" D x 31\" H", specs: { "Frame": "Solid wood", "Cushions": "Removable", "Max load": "350 lb" }, flash: 12, freeShip: true },
  { name: "Perch Counter Stools, Set of 2", cat: "chairs", photos: ["1581539250439-c96689b516dd", "1503602642458-232111445657"], base: 3399, sale: 1599, desc: "Woven seats with a curved low back and a foot rail exactly where you want one.", colors: ["Natural", "Black"], sizes: ["Counter 26\"", ["Bar 30\"", 200]], stock: 47, sold: 6900, rating: 4.4, reviews: 1789, dims: "19\" W x 20\" D x 34\" H", specs: { Seat: "Paper cord", "Set of": "2", "Max load": "275 lb each" }, freeShip: true },
  { name: "Willow Shell Lounge Chair", cat: "chairs", photos: ["1519947486511-46149fa0a254"], base: 4999, sale: 2899, desc: "A curved white shell on bent-wood legs. Sits low, looks light and holds its own beside a big plant.", colors: ["White", "Black"], stock: 19, sold: 2300, rating: 4.6, reviews: 612, dims: "36\" W x 33\" D x 30\" H", specs: { "Shell": "Moulded plywood", "Legs": "Bent wood", "Max load": "300 lb" }, age: 20, freeShip: true },

  // ---- Tables ----
  { name: "Orbit Round Dining Table", cat: "tables", photos: ["1533090481720-856c6e3c1fdc"], base: 6799, sale: 2999, desc: "Seats four without bumping elbows. The pedestal base means no table legs in anyone's way.", colors: ["Walnut", "White"], sizes: [["36\"", -350], "42\""], stock: 29, sold: 7400, rating: 4.6, reviews: 2015, dims: "42\" diameter x 30\" H", specs: { Seats: "4", Top: "Oak veneer", Base: "Steel pedestal" }, flash: 6, best: true, freeShip: true },
  { name: "Halo Round Coffee Table", cat: "tables", photos: ["1616486338812-3dadae4b4ace"], base: 3899, sale: 1699, desc: "A big round wood top with a shelf underneath for books and remotes. No corners for shins to find.", colors: ["Rustic Oak", "Walnut"], stock: 72, sold: 19400, rating: 4.6, reviews: 5533, dims: "36\" diameter x 17\" H", specs: { "Top": "Oak veneer", "Storage": "Lower shelf", "Max load": "110 lb" }, best: true, freeShip: true },
  { name: "Pebble Nesting Tables, Set of 2", cat: "tables", photos: ["1583847268964-b28dc8f51f92"], base: 2699, sale: 1199, desc: "Two organic-shaped tables that overlap when space is tight and spread out when friends turn up.", colors: ["Natural", "Walnut"], stock: 12, sold: 3800, rating: 4.5, reviews: 903, dims: "31\" + 22\" W x 17\" H", specs: { Top: "Ash veneer", "Set of": "2", Assembly: "10 min" }, age: 15 },
  { name: "Gather Extendable Dining Table", cat: "tables", photos: ["1617806118233-18e1de247200", "1577140917170-285929fb55b7", "1604578762246-41134e37f9cc"], base: 14399, sale: 8099, desc: "Everyday table for six that stretches to host ten. The leaf stores inside so you never lose it.", colors: ["Rustic Oak", "Walnut"], stock: 8, sold: 1200, rating: 4.7, reviews: 318, dims: "63\" to 87\" W x 35\" D x 30\" H", specs: { Seats: "6 to 10", Material: "Solid acacia", "Max load": "330 lb" }, freeShip: true },
  { name: "Slim Entryway Console", cat: "tables", photos: ["1530018607912-eff2daa1bac4"], base: 2299, sale: 1099, desc: "Just 10 inches deep, so it fits the narrowest hallway. Two shelves for shoes, baskets and the mail pile.", colors: ["Rustic Oak", "Black"], stock: 95, sold: 11200, rating: 4.3, reviews: 2944, dims: "39\" W x 10\" D x 32\" H", specs: { Frame: "Steel", Shelves: "2", "Max load": "150 lb" } },

  // ---- Storage ----
  { name: "Library Cube Bookcase", cat: "storage", photos: ["1594620302200-9a762244a156"], base: 2499, sale: 879, desc: "Tall, open cubes for every book you own. Stand two or three side by side for a whole library wall. Wall anchor included.", colors: ["Natural", "White"], stock: 120, sold: 31200, rating: 4.5, reviews: 9022, dims: "32\" W x 11\" D x 71\" H", specs: { "Shelves": "5", "Joins": "Side by side", "Per shelf": "44 lb" }, flash: 3, best: true },
  { name: "Float Wall Media Unit", cat: "storage", photos: ["1594026112284-02bb6f3352fe"], base: 8299, sale: 3899, desc: "Wall-hung boxes and a long, low bench. Hides the cables and shows off the good stuff.", colors: ["Natural", "White"], stock: 16, sold: 4100, rating: 4.7, reviews: 1088, dims: "Bench 71\" W x 14\" D x 12\" H", specs: { "Pieces": "4", "Mount": "Wall-fixed", "Max load": "88 lb" }, best: true, freeShip: true },
  { name: "Retro Two-Door Wardrobe", cat: "storage", photos: ["1558997519-83ea9252edf8"], base: 6999, sale: 3599, desc: "A warm wood-grain wardrobe with a hanging rail and two shelves inside. Anti-tip hardware comes in the box.", colors: ["Walnut", "Natural"], stock: 33, sold: 6700, rating: 4.4, reviews: 1902, dims: "35\" W x 21\" D x 69\" H", specs: { "Doors": "2, soft-close", "Inside": "Rail + 2 shelves", "Anti-tip": "Included" }, freeShip: true },
  { name: "Slim Tall Linen Cabinet", cat: "storage", photos: ["1595428774223-ef52624120d2"], base: 3199, sale: 1399, desc: "A wall-hung cabinet with open cubbies down the middle. Turns a sliver of bathroom wall into real storage.", colors: ["Natural"], stock: 6, sold: 8800, rating: 4.3, reviews: 2307, dims: "16\" W x 10\" D x 55\" H", specs: { "Shelves": "10", "Mount": "Wall-fixed", "Max load": "66 lb" }, flash: 12, freeShip: true },
  { name: "Cube Open Nightstand", cat: "storage", photos: ["1532372320572-cda25653a26d"], base: 879, sale: 399, desc: "A little rounded cube for your book, your lamp and your glass of water. Stack two for a side table.", colors: ["Natural", "White"], stock: 210, sold: 24500, rating: 4.6, reviews: 7140, dims: "16\" W x 12\" D x 14\" H", specs: { "Material": "Wood veneer", "Stackable": "Yes", "Max load": "44 lb" } },

  // ---- Lighting ----
  { name: "Copper Reading Floor Lamp", cat: "lighting", photos: ["1542728928-1413d1894ed1"], base: 3399, sale: 1399, desc: "A slim floor lamp with an adjustable copper-tone head that puts light right on the page.", colors: ["Copper"], stock: 38, sold: 9100, rating: 4.6, reviews: 2488, dims: "11\" W x 59\" H", specs: { "Bulb": "E26, max 40W", "Head": "Tilts and turns", "Switch": "Foot pedal" }, flash: 6, best: true, freeShip: true },
  { name: "Tripod Table Lamp", cat: "lighting", photos: ["1517991104123-1d56a6e81ed9"], base: 1099, sale: 429, desc: "A soft drum shade on three wooden legs. Warm, cozy light for a bedside or a dark corner.", colors: ["Natural"], stock: 4, sold: 28900, rating: 4.7, reviews: 8411, dims: "12\" W x 21\" H", specs: { "Bulb": "E26, included", "Shade": "Fabric", "Legs": "Solid wood" }, flash: 3, best: true },
  { name: "Dome Metal Pendant Light", cat: "lighting", photos: ["1513506003901-1e6a229e2d15", "1524484485831-a92ffc0de03f"], base: 1799, sale: 809, desc: "A classic workshop dome that throws a wide pool of light over a table or island. Adjustable cord.", colors: ["White"], sizes: ["16\"", ["22\"", 300]], stock: 54, sold: 5600, rating: 4.5, reviews: 1302, dims: "16\" diameter x 12\" H", specs: { "Bulb": "E26, max 60W", "Cord": "Up to 59\"", "Install": "Hardwired" } },
  { name: "Golden Bell Pendant Cluster", cat: "lighting", photos: ["1540932239986-30128078f3c5"], base: 5399, sale: 2499, desc: "Five brushed-gold bells hung at different heights. A proper centrepiece for a stairwell or dining table.", colors: ["Brass"], stock: 17, sold: 2100, rating: 4.4, reviews: 540, dims: "24\" W, drop up to 60\"", specs: { "Lights": "5", "Bulb": "E12, max 40W", "Install": "Hardwired" }, age: 10, freeShip: true },
  { name: "Studio Task Lamp", cat: "lighting", photos: ["1507473885765-e6ed057f782c"], base: 579, sale: 269, desc: "A big metal shade on a bendy joint. Points light exactly where you're working and nowhere else.", colors: ["Charcoal", "White"], stock: 260, sold: 33400, rating: 4.4, reviews: 9877, dims: "7\" W x 17\" H", specs: { "Bulb": "E26, max 40W", "Head": "Tilts 90 degrees", "Power": "Plug-in" } },

  // ---- Decor ----
  { name: "Woven Round Mirrors, Set of 2", cat: "decor", photos: ["1631679706909-1844bbd07221"], base: 3599, sale: 1399, desc: "Two hand-woven frames in different sizes. Hang them overlapping for an easy focal point.", colors: ["Natural"], stock: 45, sold: 21800, rating: 4.7, reviews: 6120, dims: "24\" and 18\" diameter", specs: { "Frame": "Natural fibre", "Hanging": "Hooks included", "Set of": "2" }, flash: 6, best: true, freeShip: true },
  { name: "Abstract Canvas Prints, Set of 3", cat: "decor", photos: ["1513519245088-0e12902e5a38"], base: 1599, sale: 629, desc: "Gallery-wrapped and ready to hang. Three calm shapes that make a blank wall look intentional.", colors: ["Neutral", "Terracotta"], sizes: ["12\" x 16\"", ["16\" x 24\"", 350]], stock: 130, sold: 14200, rating: 4.5, reviews: 3890, dims: "Each 12\" x 16\" x 1\"", specs: { Material: "Cotton canvas", Hanging: "Hooks included", "Set of": "3" }, best: true },
  { name: "Chunky Knit Throw Blanket", cat: "decor", photos: ["1578500494198-246f612d3b3d"], base: 1399, sale: 579, desc: "Hand-knitted chenille that doesn't shed. Looks heavy, feels like a hug.", colors: ["Cream", "Sage", "Stone Grey"], sizes: ["50\" x 60\"", ["60\" x 80\"", 300]], stock: 10, sold: 17600, rating: 4.8, reviews: 5024, dims: "50\" x 60\"", specs: { Material: "Chenille", Washable: "Cold, gentle", Weight: "4.4 lb" } },
  { name: "Boho Area Rug", cat: "decor", photos: ["1600166898405-da9535204843"], base: 4499, sale: 1799, desc: "Low pile and vintage-washed, with a non-slip backing. It forgives red wine and muddy paws.", colors: ["Terracotta", "Navy", "Neutral"], sizes: [["5' x 7'", -350], "8' x 10'", ["9' x 12'", 1000]], stock: 66, sold: 13100, rating: 4.5, reviews: 3642, dims: "8' x 10'", specs: { Pile: "0.2\"", Backing: "Non-slip", Washable: "Machine" }, freeShip: true },
  { name: "Ceramic Vase Trio", cat: "decor", photos: ["1612196808214-b8e1d6145a8c"], base: 809, sale: 339, desc: "Matte donut, bottle and bud vases. Lovely with dried stems and just as good empty.", colors: ["White", "Terracotta"], stock: 150, sold: 8200, rating: 4.6, reviews: 2177, dims: "5\" to 9\" H", specs: { Material: "Ceramic", "Set of": "3", Watertight: "Yes" }, age: 6 },

  // ---- Outdoor ----
  { name: "Bistro 3-Piece Patio Set", cat: "outdoor", photos: ["1519710164239-da123dc03ef4"], base: 4499, sale: 1999, desc: "Two folding chairs and a round table for balcony coffees. Rustproof and light enough to carry in one hand.", colors: ["Sage", "Black", "White"], stock: 52, sold: 10300, rating: 4.6, reviews: 2801, dims: "Table 24\" diameter x 28\" H", specs: { Material: "Powder-coated steel", Pieces: "3", Folding: "Yes" }, flash: 12, best: true, freeShip: true },
  { name: "Lanai Rattan Lounge Set", cat: "outdoor", photos: ["1560750588-73207b1ef5b8"], base: 17999, sale: 8999, desc: "A high-back rattan chair, a footstool and a side table. Your new spot for slow mornings outside.", colors: ["Natural"], stock: 9, sold: 1700, rating: 4.5, reviews: 455, dims: "Chair 28\" W x 34\" D x 40\" H", specs: { "Material": "Rattan", "Pieces": "3", "Cushion": "Washable" }, freeShip: true },
  { name: "Pop Stacking Patio Chairs, Set of 4", cat: "outdoor", photos: ["1561677978-583a8c7a4b43"], base: 8599, sale: 3899, desc: "Bright one-piece chairs that shrug off rain and stack away when summer's over.", colors: ["Orange", "White"], stock: 13, sold: 5900, rating: 4.7, reviews: 1544, dims: "22\" W x 21\" D x 32\" H", specs: { "Material": "Weatherproof resin", "Set of": "4", "Max load": "300 lb each" }, best: true, freeShip: true },
  { name: "Solar Lantern Path Lights, 8-Pack", cat: "outdoor", base: 1199, sale: 519, desc: "No wires and no bills. They charge all day and switch themselves on at dusk.", colors: ["Black"], stock: 180, sold: 16400, rating: 4.3, reviews: 4410, dims: "5\" W x 17\" H", specs: { Power: "Solar", Runtime: "Up to 10 h", Rating: "IP65" } },
  { name: "Orchard Wooden Garden Chair", cat: "outdoor", photos: ["1506439773649-6e0eb8cfb237"], base: 3399, sale: 1799, desc: "A traditional ladder-back chair with turned legs. As happy on the lawn as it is at the table.", colors: ["Natural"], stock: 28, sold: 2600, rating: 4.6, reviews: 702, dims: "18\" W x 19\" D x 36\" H", specs: { "Material": "Solid wood", "Finish": "Outdoor oil", "Max load": "260 lb" }, age: 18, freeShip: true },

  // ---- Kids ----
  { name: "Treehouse Bunk Bed", cat: "kids", base: 12599, sale: 6299, desc: "Twin over twin with a little roof on top. Full-length guard rails and a ladder with grippy steps.", colors: ["White", "Natural"], stock: 11, sold: 1800, rating: 4.7, reviews: 502, dims: "79\" L x 42\" W x 86\" H", specs: { Beds: "Twin over twin", Rails: "Full length", "Top bunk": "Ages 6 and up" }, freeShip: true },
  { name: "Montessori Toy Shelf", cat: "kids", base: 2099, sale: 989, desc: "Low open shelves so small hands can reach and, on a good day, put things back.", colors: ["White", "Natural", "Sage"], stock: 77, sold: 9400, rating: 4.6, reviews: 2530, dims: "34\" W x 12\" D x 24\" H", specs: { Bins: "6 included", Corners: "Rounded", "Anti-tip": "Included" }, flash: 6, best: true },
  { name: "Little Learner Table & 2 Chairs", cat: "kids", base: 1799, sale: 809, desc: "The perfect height for crayons, snacks and tea parties. The top flips to a building-brick board.", colors: ["White", "Blush", "Sage"], stock: 84, sold: 12700, rating: 4.5, reviews: 3388, dims: "Table 24\" W x 24\" D x 18\" H", specs: { Ages: "2 to 6", Top: "Reversible", "Max load": "110 lb" }, best: true },
  { name: "Cuddle Cub Kids Armchair", cat: "kids", base: 1499, sale: 699, desc: "A mini sherpa armchair with bear ears. Expect to be told it's not for grown-ups.", colors: ["Cream", "Blush"], stock: 3, sold: 7300, rating: 4.8, reviews: 1995, dims: "20\" W x 18\" D x 19\" H", specs: { Ages: "1 to 5", Cover: "Removable", "Max load": "80 lb" }, flash: 12 },
  { name: "Race Car Toddler Bed", cat: "kids", base: 4699, sale: 2699, desc: "Bedtime, but fast. Low sides for easy in and out, sized for a standard crib mattress.", colors: ["Red", "Navy"], stock: 20, sold: 2200, rating: 4.4, reviews: 590, dims: "57\" L x 30\" W x 20\" H", specs: { Ages: "18 months to 5", Mattress: "Crib size, not included", "Max load": "110 lb" }, age: 25, freeShip: true },

  // ---- Office ----
  { name: "Studio Trestle Desk", cat: "office", photos: ["1518455027359-f3f8164ba6bd"], base: 8999, sale: 3599, desc: "A wide, tidy top on white trestle legs. Room for a big screen, a notebook and a plant you'll remember to water.", colors: ["Light Grey", "White"], sizes: [["48\" x 24\"", -350], "55\" x 28\"", ["63\" x 30\"", 700]], stock: 44, sold: 16900, rating: 4.7, reviews: 4720, dims: "55\" W x 28\" D x 29\" H", specs: { "Top": "Scratch-resistant", "Legs": "Trestle with shelf", "Max load": "176 lb" }, flash: 3, best: true, freeShip: true },
  { name: "Pivot Fabric Office Chair", cat: "office", photos: ["1580480055273-228ff5388ef8"], base: 5199, sale: 2099, desc: "A softly curved seat on a swivel base. Comfortable enough for work, good-looking enough for the living room.", colors: ["Taupe", "Charcoal"], stock: 60, sold: 23800, rating: 4.5, reviews: 7015, dims: "25\" W x 26\" D x 33\" H", specs: { "Base": "Swivel", "Fabric": "Woven", "Max load": "300 lb" }, best: true, freeShip: true },
  { name: "Writer's Wood Desk", cat: "office", photos: ["1611269154421-4e27233ac5c7"], base: 2899, sale: 1299, desc: "Slim walnut-tone top on angled legs. Just enough desk for a laptop, a lamp and a good idea.", colors: ["Walnut", "Rustic Oak"], stock: 36, sold: 6100, rating: 4.3, reviews: 1620, dims: "51\" W x 24\" D x 30\" H", specs: { "Top": "Wood veneer", "Legs": "Solid wood", "Max load": "120 lb" }, freeShip: true },
  { name: "Boardroom Ribbed Desk Chair", cat: "office", photos: ["1505797149-43b0069ec26b"], base: 2699, sale: 1199, desc: "Slim ribbed cushioning and polished arms. Looks like the corner office, costs like the intern's.", colors: ["Cognac", "Black"], stock: 12, sold: 4800, rating: 4.4, reviews: 1244, dims: "22\" W x 24\" D x 36\" H", specs: { "Cover": "Faux leather", "Arms": "Polished metal", "Max load": "275 lb" } },
  { name: "Bamboo Monitor Riser", cat: "office", base: 809, sale: 379, desc: "Lifts your screen to eye level and hides the keyboard underneath. Your neck will notice.", colors: ["Natural", "Black"], stock: 175, sold: 14900, rating: 4.7, reviews: 4180, dims: "24\" W x 9\" D x 5\" H", specs: { Material: "Bamboo", Slots: "Phone + tablet", "Max load": "50 lb" } },
];

const slugify = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const option = (o: Option): [string, number] => (typeof o === "string" ? [o, 0] : o);

/** Splits product stock across variants so the parts always add up to the whole. */
function buildVariants(productId: string, s: Seed): Variant[] {
  const combos: Omit<Variant, "stock">[] = [];
  for (const color of s.colors ?? [null]) {
    for (const size of s.sizes ?? [null]) {
      for (const material of s.materials ?? [null]) {
        const [sizeLabel, sizeDelta] = size === null ? [null, 0] : option(size);
        const [matLabel, matDelta] = material === null ? [null, 0] : option(material);
        const n = combos.length + 1;
        combos.push({
          id: `${productId}_v${n}`,
          product_id: productId,
          color,
          size: sizeLabel,
          material: matLabel,
          price_delta: sizeDelta + matDelta,
          sku: `${s.cat.slice(0, 3).toUpperCase()}-${productId.slice(-3)}-${String(n).padStart(2, "0")}`,
        });
      }
    }
  }
  const each = Math.floor(s.stock / combos.length);
  const extra = s.stock % combos.length;
  return combos.map((c, i) => ({ ...c, stock: each + (i < extra ? 1 : 0) }));
}

/**
 * End of the current flash window. In the demo, windows roll over on fixed
 * 3/6/12-hour boundaries so there is always a sale to look at.
 * TODO(production): `flash_ends_at` comes from the database as one fixed
 * moment. When it passes, the price really does go back up (see lib/catalog).
 */
const flashEnd = (hours: number, now: number) => {
  const span = hours * 3_600_000;
  return new Date((Math.floor(now / span) + 1) * span).toISOString();
};

export function buildProducts(now = Date.now()): Product[] {
  return seeds.map((s, i) => {
    const id = `p_${String(i + 1).padStart(3, "0")}`;
    const images = (s.photos ?? []).map(photoUrl);
    const age = s.age ?? 60 + (hash(id) % 300);
    return {
      id,
      name: s.name,
      slug: slugify(s.name),
      description: s.desc,
      category_id: `cat_${s.cat}`,
      images,
      base_price: s.base,
      sale_price: s.sale,
      discount_pct: pct(s.base, s.sale),
      stock: s.stock,
      sold_count: s.sold,
      rating: s.rating,
      review_count: s.reviews,
      is_flash_sale: Boolean(s.flash),
      flash_ends_at: s.flash ? flashEnd(s.flash, now) : null,
      is_best_seller: Boolean(s.best),
      free_shipping: Boolean(s.freeShip),
      specs: s.specs,
      dimensions: s.dims,
      care: care[s.cat],
      created_at: new Date(now - age * 86_400_000).toISOString(),
      variants: buildVariants(id, s),
    };
  });
}
