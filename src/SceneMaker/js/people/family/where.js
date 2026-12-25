// How likely each family of faces is for somebody whose family is from a country (its three letters): never certain, and nothing where the country
// isn't known. Rough shares of the people who live there, for looks alone; nothing else in the game reads them. No AI.
const rows = [
  // [white, mideast (Middle Eastern, North African, South Asian), eastasian, african], and who
  [[90, 6, 2, 2], "GBR IRL FRA DEU AUT CHE BEL NLD LUX DNK NOR SWE FIN ISL ESP PRT ITA GRC MLT CYP POL CZE SVK HUN SVN HRV BIH SRB MNE MKD ALB XKO ROU BGR MDA UKR BLR RUS EST LVA LTU AND MCO SMR LIE VAT GEO ARM AUS NZL CAN"],
  [[70, 8, 6, 16], "USA"], [[55, 20, 0, 25], "BRA CUB DOM VEN COL PAN"], [[50, 45, 3, 2], "MEX ARG CHL URY PRY PER BOL ECU GTM HND SLV NIC CRI PRI"],
  [[8, 88, 1, 3], "TUR AZE IRN IRQ SYR LBN JOR PSE ISR KWT SAU YEM OMN ARE QAT BHR EGY LBY TUN DZA MAR ESH AFG PAK TJK UZB TKM"], [[1, 97, 1, 1], "IND BGD LKA MDV"], [[1, 60, 38, 1], "NPL BTN"],
  [[2, 2, 95, 1], "CHN TWN HKG MAC JPN KOR PRK MNG VNM KHM LAO THA MMR PHL IDN BRN TLS"], [[2, 14, 83, 1], "MYS SGP"], [[25, 15, 60, 0], "KAZ KGZ"],
  [[1, 3, 0, 96], "NGA GHA CIV SEN MLI BFA NER TCD CMR CAF GAB COG COD GNQ STP BEN TGO SLE LBR GIN GNB GMB CPV AGO ZMB ZWE MOZ MWI BWA LSO SWZ UGA RWA BDI KEN TZA SSD JAM HTI BRB BHS GRD LCA VCT ATG DMA KNA"], [[1, 25, 0, 74], "ETH ERI SOM DJI SDN MRT COM MDG"], [[9, 8, 1, 82], "ZAF NAM"], [[2, 45, 3, 50], "TTO GUY SUR MUS FJI"],
];
const FAMILIES = ["white", "mideast", "eastasian", "african"], table = new Map(rows.flatMap(([shares, codes]) => codes.split(" ").map((code) => [code, shares])));
/** { family: share } for a country's three letters, or null. */
export const chancesIn = (code) => { const l = table.get(code); return l ? Object.fromEntries(FAMILIES.map((f, i) => [f, l[i]])) : null; };
