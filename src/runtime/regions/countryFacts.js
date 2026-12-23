/*! Open Historia — what is known of every country in 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Real figures, for the map (docs/integration/the-map/README.md): how fast each country's people grow a year, %, what each person makes
// a year, US dollars, and how many are out of work, %. What isn't known is left out. The World Bank, CC BY 4.0: SP.POP.TOTL, the
// average of 2016 to 2024 (Ukraine: to 2021, before the war of 2022), NY.GDP.PCAP.CD and SL.UEM.TOTL.ZS for 2016. How many people
// there are is warForces.js's, from the same table.
const TABLE = [
  "Afghanistan|2.61|522|10.1;Albania|-1.53|4458|15.4;Algeria|1.72|4425|10.2;Andorra|1.63|40130|;Angola|3.32|2082|16.6;Antigua and Barbuda|0.51|16557|;Argentina|0.5|12700|8.1;Armenia|0.17|3524|17.6;",
  "Australia|1.47|50084|5.7;Austria|0.62|45061|6.1;Azerbaijan|0.56|3881|5.0;Bahamas|0.42|30617|12.7;Bahrain|1.38|23800|1.2;Bangladesh|0.96|1649|4.4;Barbados|0.11|20311|8.2;Belarus|-0.45|5040|5.8;",
  "Belgium|0.57|41855|7.8;Belize|1.68|6141|7.0;Benin|2.69|1011|1.8;Bhutan|0.71|3152|2.7;Bolivia|1.32|3036|3.5;Bosnia and Herzegovina|-1.16|4929|25.4;Botswana|1.52|6749|19.3;Brazil|0.53|8836|11.6;",
  "Brunei|0.98|26663|8.5;Bulgaria|-0.85|7823|7.6;Burkina Faso|2.5|664|4.6;Burundi|2.83|233|1.4;Cambodia|1.34|1675|0.7;Cameroon|2.74|1442|3.5;Canada|1.68|42314|7.0;Cape Verde|0.29|3609|12.1;",
  "Central African Republic|1.55|387|5.8;Chad|3.75|862|1.1;Chile|0.99|13650|6.9;China|0.19|8255|4.6;Colombia|1.37|5960|8.9;Comoros|1.96|1365|4.1;Costa Rica|0.66|12091|8.1;Croatia|-0.75|12820|13.0;",
  "Cuba|-0.32|8111|2.0;Cyprus|1.18|24280|13.0;Czech Republic|0.4|18754|4.0;DR Congo|3.35|460|4.5;Denmark|0.53|54501|6.0;Djibouti|1.49|2510|26.0;Dominica|-0.69|8803|;Dominican Republic|1.0|7160|7.3;",
  "East Timor|1.66|1336|4.7;Ecuador|1.18|5918|4.6;Egypt|1.72|3271|12.5;El Salvador|0.27|3901|4.4;Equatorial Guinea|2.88|7453|7.8;Eritrea|1.56||5.8;Estonia|0.53|18666|6.9;Ethiopia|2.7|642|2.6;",
  "Fiji|0.13|5364|4.3;Finland|0.28|43451|8.8;France|0.34|37024|10.1;Gabon|2.4|6677|20.1;Gambia|2.39|650|6.2;Georgia|0.28|4143|16.6;Germany|0.18|42949|4.1;Ghana|2.01|1912|5.3;Greece|-0.44|17919|23.5;",
  "Grenada|0.24|9221|;Guatemala|1.55|4060|2.6;Guinea|2.54|712|5.0;Guinea-Bissau|2.32|680|3.1;Guyana|1.06|5871|13.3;Haiti|1.24|1318|13.9;Honduras|1.76|2307|6.7;Hungary|-0.26|13216|5.1;",
  "Iceland|1.8|62854|3.0;India|0.96|1708|7.6;Indonesia|0.86|3521|4.3;Iran|1.11|5711|12.6;Iraq|2.27|4334|10.8;Ireland|1.57|64130|8.4;Israel|1.99|37571|4.7;Italy|-0.24|31392|11.7;Ivory Coast|2.61|1863|1.9;",
  "Jamaica|0.13|5302|8.6;Japan|-0.31|40215|3.1;Jordan|1.81|4366|15.3;Kazakhstan|1.44|7476|5.0;Kenya|2.01|1554|2.8;Kiribati|1.65|1743|;Kosovo|-1.35|3759|;Kuwait|2.55|27324|2.2;Kyrgyzstan|1.98|1103|4.3;",
  "Laos|1.48|2303|2.6;Latvia|-0.61|13839|9.6;Lebanon|-1.06|8089|9.8;Lesotho|1.17|992|16.1;Liberia|2.09|715|3.1;Libya|1.35|7526|19.6;Liechtenstein|0.78|165375|;Lithuania|0.05|14934|7.9;",
  "Luxembourg|1.91|106899|6.7;Macedonia|-0.55|5598|24.3;Madagascar|2.57|454|1.9;Malawi|2.66|451|5.0;Malaysia|1.41|9477|3.4;Maldives|2.21|9948|5.8;Mali|3.09|872|1.4;Malta|2.83|26459|4.7;",
  "Marshall Islands|-3.02|4230|;Mauritania|2.98|1568|10.3;Mauritius|-0.18|10095|6.8;Mexico|0.85|9098|3.9;Micronesia|0.47|2998|;Moldova|-1.91|2847|1.6;Mongolia|1.66|3620|7.2;Montenegro|-0.03|6968|17.7;",
  "Morocco|1.05|3141|9.3;Mozambique|3.0|441|3.7;Myanmar|0.71|1229|1.1;Namibia|2.75|4396|23.4;Nauru|1.04|8748|;Nepal|0.74|877|10.7;Netherlands|0.69|46809|6.0;New Zealand|1.45|40088|5.1;",
  "Nicaragua|1.31|2132|3.9;Niger|3.4|500|0.6;Nigeria|2.2|2070|4.5;North Korea|0.38||3.6;Norway|0.78|73222|4.7;Oman|2.34|17110|3.3;Pakistan|1.67|1425|2.3;Palau|-0.21|17044|;Palestine|2.42|3528|23.9;",
  "Panama|1.44|14832|4.7;Papua New Guinea|2.09|2316|2.5;Paraguay|1.3|5775|5.3;Peru|1.3|6217|3.7;Philippines|1.03|2985|2.7;Poland|-0.47|12464|6.1;Portugal|0.44|19980|11.1;Qatar|1.8|61254|0.2;",
  "Republic of the Congo|2.44|2093|20.3;Romania|-0.42|9405|5.9;Russia|-0.12|8663|5.6;Rwanda|2.26|721|11.8;Saint Kitts and Nevis|-0.04|21388|;Saint Lucia|0.26|10638|19.9;",
  "Saint Vincent and the Grenadines|-0.65|7657|19.0;Samoa|0.9|4147|9.1;San Marino|0.37|44359|;Saudi Arabia|1.66|22268|5.6;Senegal|2.63|1266|4.5;Serbia|-0.86|5982|15.3;Seychelles|3.11|16567|;",
  "Sierra Leone|2.3|844|4.2;Singapore|0.93|57204|4.1;Slovakia|-0.02|16636|9.7;Slovenia|0.37|21448|8.0;Solomon Islands|2.7|2083|0.7;Somalia|3.58|461|18.6;South Africa|1.4|5651|26.5;",
  "South Korea|0.13|30832|3.7;South Sudan|1.23||12.9;Spain|0.63|26756|19.6;Sri Lanka|0.41|4149|4.2;Sudan|2.55|1033|13.7;Suriname|0.95|5644|7.9;Swaziland|0.98|3238|22.7;Sweden|0.79|51704|7.0;",
  "Switzerland|0.91|83432|4.9;Syria|3.19|656|13.8;São Tomé and Príncipe|1.81|1435|9.7;Tajikistan|2.25|789|7.0;Tanzania|3.07|953|1.9;Thailand|0.14|5834|0.7;Togo|1.95|843|3.0;Tonga|-0.22|3988|2.0;",
  "Trinidad and Tobago|0.13|17449|3.2;Tunisia|0.79|3848|15.6;Turkey|0.95|10984|10.9;Turkmenistan|2.07|5238|4.0;Uganda|3.23|753|3.0;Ukraine|-0.58|2158|9.4;United Arab Emirates|2.62|42721|1.6;",
  "United Kingdom|0.68|41259|4.9;United States|0.59|57977|4.9;Uruguay|0.03|17010|7.8;Uzbekistan|1.9|3128|5.2;Vanuatu|2.36|3340|5.2;Venezuela|-0.99|3671|5.3;Vietnam|0.9|2735|1.8;Yemen|2.97|975|18.4;",
  "Zambia|2.93|1239|5.2;Zimbabwe|1.64|1408|5.9;",
].join("");
const num = (text) => (text === "" || text === undefined ? null : Number(text));
export const COUNTRY_FACTS = Object.freeze(Object.fromEntries(TABLE.split(";").filter(Boolean).map((row) => { const [name, growth, made, out] = row.split("|"); return [name, Object.freeze({ growth: num(growth), made: num(made), out: num(out) })]; })));
