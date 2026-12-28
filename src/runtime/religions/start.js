/*! Open Historia — how many followed what in January 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Of a hundred people. Most countries: the CIA's World Factbook, an edition with figures up to 2017; about 40 where it has no numbers or leaves many people
// out: Pew's of 2020, by Wikipedia's "Religions by country". Those who gave no answer are shared out over the rest (religions.js adds each row up to a hundred).
// Six small places have the country they broke from or stand closest to (LIKE).
//   Shinto, Jains, Zoroastrians: Pew, "The Global Religious Landscape" (2012) · Bahá'ís: the World Religion Database's numbers for 2010, for the twenty
//   countries with the most · Cao Dai and Hoa Hao: Vietnam's census of 2009
// REGIONS, for countries that differ much inside: the United States, Pew's Religious Landscape Study of 2014 · India, its census of 2011, the states of each
// region by their people · Nigeria, the north and the south of it apart, the World Bank's "Regional Imbalances" (2015): no state's own figure could be found.
//   C Christianity, M Islam, N no religion, H Hinduism, B Buddhism, F traditional and folk, J Judaism, S Sikhism, T Taoism, X Shinto, Y Jainism, A Bahá'í,
//   D Druze, Z Zoroastrianism, P Spiritism, V Vodou, R Rastafari, K Cao Dai, G Hoa Hao, O others together
export const START = `Afghanistan|M99.7 O.3
Albania|C16.8 M58.8 N2.5 O5.7
Algeria|M99 O1
Andorra|C89.5 M.8 N8.8 H.5 O.1 J.3
Angola|C79.2 N12.3 O8.6
Antigua and Barbuda|C76.5 N5.9 O12.2
Argentina|C94 J2 O4
Armenia|C93.6 N1.1 O2.4
Australia|C52.2 M2.6 B2.4 H1.9 O1.3 N30.1
Austria|C80.9 M4.2 O.8 N12
Azerbaijan|M96.9 C3 O.1
Bahamas|C94.9 O.6 N1.9
Bahrain|M70.3 C14.5 H9.8 B2.5 J.6 N1.9 O.2
Bangladesh|M89.1 H10 O.9
Barbados|C75.6 O2.5 N20.6
Belarus|C55.4 O3.5 N41.1
Belgium|C52.5 M5 J.4 B.3 N41.8
Belize|C73.3 O10.5 N15.5
Benin|M27.7 C48.5 F14.2 O2.6 N5.8
Bhutan|B75.3 H22.1 O2.6
Bolivia|C92.8 N5.5 A2
Bosnia and Herzegovina|M50.7 C45.9 N1.1 O1.2
Botswana|C79.1 F4.1 O1.4 N15.2
Brazil|C87.9 P2.2 O1.4 N8
Brunei|M78.8 C8.7 B7.8 O4.7
Bulgaria|C64.71 M9.8 N4.68 O.1
Burkina Faso|M61.6 C29.9 F7.3 O.2 N.9
Burundi|C86 M2.5 O3.6
Cambodia|B96.9 M1.9 C.4 O.8
Cameroon|C69.2 M20.9 F5.6 O0.8 N3.2 A0.2
Canada|C67.2 M3.2 H1.5 S1.4 B1.1 J1 O.6 N23.9
Cape Verde|C85.3 M1.8 O1.3 N10.8
Central African Republic|F35 C50 M15
Chad|M52.1 C44.1 F.3 N2.8 A0.63
Chile|C84.1 O3.4 N11.5
China|B18.2 C5.1 M1.8 F21.9 O.7 N52.2
Colombia|C93 O1.86 A0.14
Comoros|M98 O2
Cook Islands|C84.2 O8 N5.6
Costa Rica|C92 O4.8 N3.2
Croatia|C90.7 M1.5 O1.5 N3.8
Cuba|C59.2 N23 F17.4 H.2
Cyprus|C94 M1.8 B1 O1.4 N.6
Czech Republic|C11.7 N47.8 O10.7
DR Congo|C80 M10 O9.66 A0.34
Denmark|C75.8 M4.4 N19.1 O.7
Djibouti|M94 C6
Dominica|C91.2 R1.3 O.3 N6.1
Dominican Republic|C88 N10.9 F.9 O.1
East Timor|C99.6 M.2 O.2
Ecuador|C85.6 O6.4 N8
Egypt|M90 C10
El Salvador|C86 O2 N12
Equatorial Guinea|C88.37 M4.07 N5.23 O2.33
Eritrea|C46.81 M51.67 N.91 O.61
Estonia|C26.8 M.5 N58.4 B.2 F.5 O.9
Ethiopia|C62.7 M33.9 F2.7 O.6
Fiji|C64.5 H27.9 M6.3 S.3 O.3 N.8
Finland|C68.6 N30.6 O.8
France|C64.5 M8 B.6 J.6 O.75 N25.5
Gabon|C88 M6.4 F.3 O.3 N5
Gambia|M95.7 C4.2 N.1
Georgia|C86.3 M10.7 O1.2 N.5
Germany|C57.9 M4.4 O1.7 N36
Ghana|C71.2 M17.6 F5.2 O.8 N5.2
Greece|C98 M1.3 O.7
Grenada|C86.4 R1.2 O5.5 N5.7
Guatemala|C95.2 N4.1 F.6 O.1
Guinea|M86.7 C8.9 F4.4
Guinea-Bissau|M45.1 C22.1 F14.9 N2
Guyana|C64 H24.8 M6.8 F.5 O.9 N3.1
Haiti|C83.2 V2.1 O4.6 N10.2
Honduras|C87 O2 N10
Hungary|C42.5 M.1 N16.1 B.1 O.9 J.1
Iceland|C79.6 F1.1 O4 N6.1
India|H79.8 M14.2 C2.3 S1.7 B.7 Y.4 Z.005 O0.75 A0.15
Indonesia|M87.2 C9.9 H1.7 O.9
Iran|M99.4 J.01 Z.03 A0.32
Iraq|M99 C.8 N.1
Ireland|C83.9 M1.3 O2.4 N9.8
Israel|J74.8 M17.6 C2 D1.6 O4
Italy|C83.3 M3.7 N12.4 H.1 B.2 F.1 O.1 J.1
Ivory Coast|M42.9 C33.9 F3.6 O.5 N19.1
Jamaica|C68.9 R1.1 O6.5 N21.3
Japan|C1.6 M.2 N57 H.1 B36.2 F.4 X2.3 O2.4
Jordan|M97.2 C2.2 B.4 H.1
Kazakhstan|M70.2 C26.2 O.2 N2.8
Kenya|C83 M11.2 F1.7 O0.7 N2.4 A0.9
Kiribati|C95.8 O4.2
Kosovo|M95.6 C3.7 N.1 O.1
Kuwait|M76.7 C17.3 O5.9
Kyrgyzstan|M75 C20 O5
Laos|B64.7 C1.7 N31.4 O2.1
Latvia|C66 M.1 N29 O.2
Lebanon|M54 C40.5 D5.6
Lesotho|C80 F20
Liberia|C85.6 M12.2 F.6 O.2 N1.4
Libya|M96.6 C2.7 B.3 N.2
Liechtenstein|C83.7 M5.4 O2.9 N5.4
Lithuania|C82.9 O.8 N6.1
Luxembourg|C70.4 M2.3 N26.8 O.3 J.1
Macedonia|C65.2 M33.3 O1.5
Madagascar|C74.23 M1.17 N22.31 F2.25
Malawi|C86.9 M12.5 O.1 N.5
Malaysia|M61.3 B19.8 C9.2 H6.3 F1.3 O.4 N.8
Maldives|M97.92 H2.08
Mali|M94.8 C2.4 F2 N.5
Malta|C97 O3
Marshall Islands|C97.5 O1 N1.5
Mauritania|M100
Mauritius|H48.5 C32.7 M17.3 O.6 N.7
Mexico|C90.7 O1.9 N4.7
Micronesia|C97.3 O1.9 N.7
Moldova|C92.7 O.1 N.3
Mongolia|B53 M3 F2.9 C2.2 O.4 N38.6
Montenegro|C75.5 M19.1 N1.2 O1.5
Morocco|M99 O1
Mozambique|C56.1 M17.9 O6.7 N18.7
Myanmar|B87.9 C6.2 M4.3 F.8 H.5 O0.05 N.1 A0.15
Namibia|C90.48 M.25 N5.49 O3.66
Nauru|C93.4 O3.7 N1.8
Nepal|H81.3 B9 M4.4 F3.1 C1.4 O.5
Netherlands|C35.8 M4.6 N57.5 O2.1
New Zealand|C45.6 H2.1 B1.4 M1.1 O1.4 N38.5
Nicaragua|C85.8 N12.5 F1.4 O.1
Niger|C.55 M98.1 N1.22 O.08
Nigeria|M50 C40 F10
North Korea|C2 N71.3 B1.5 F12.3 O12.9
Norway|C87.8 M2.3 O2.4 N7.5
Oman|M85.9 C6.5 H5.5 B.8 O1 N.2
Pakistan|M96.4 C1.6 H1.6 O0.36 A0.04
Palau|C81.7 F5.7 M3 O9.7
Palestine|C2.4 M97.6
Panama|C93 M.7 N4.8 B.2 F.4 O.4 J.4
Papua New Guinea|C96.4 F3.3 A0.67
Paraguay|C96.9 O1.9 N1.1
Peru|C93.8 O3.3 N2.9
Philippines|C92.5 M5 O1.53 N.1 A0.27
Poland|C88.9 O.4 N10.8
Portugal|C84.3 O.6 N6.8
Qatar|M67.7 C13.8 H13.8 B3.1 O.7 N.9
Republic of the Congo|C79 M1.6 O8.1 N11.3
Romania|C92.6 O.9 N.2
Russia|C73.3 M10 N16.2 B.1 F.2 J.2
Rwanda|C94.5 M2 O.9 N2.5
Saint Kitts and Nevis|C94.6 M.3 N1.6 H1.5 F1.3 O.8
Saint Lucia|C90.4 R1.9 O.4 N5.9
Saint Vincent and the Grenadines|C88.7 M1.5 N2.5 H3.4 F2 O2
Samoa|C99.2 O.7 N.1
San Marino|C91.6 N7.2 O.9 J.3
Saudi Arabia|C4.4 M93 N.7 H1.1 B.3 F.3 O.3
Senegal|M95.4 C4.2 F.4
Serbia|C90.6 M3.1 N1.1 O.8
Seychelles|C89.1 H2.4 M1.6 O1.1 N.9
Sierra Leone|M60 F30 C10
Singapore|B33.9 M14.3 T11.3 C18.1 H5.2 O.7 N16.4
Slovakia|C74 O12.5 N13.4
Slovenia|C65.71 M1.43 N32.38 O.48
Solomon Islands|C95.9 O4
Somalia|M99.82 O.06
South Africa|C79.7 M1.5 O1.87 N15.1 A0.43
South Korea|C27.6 B15.5 N56.9
South Sudan|C60.47 M6.26 N.47 F32.8
Spain|C67.8 O2.2 N27.5
Sri Lanka|B70.2 H12.6 M9.7 C7.4 O.05
Sudan|C.49 M98.87 N.56 O.09
Suriname|C49.6 H22.3 M13.8 F1.8 O1.7 N7.5
Swaziland|C90 M2 O8
Sweden|C61.3 M2.3 N36 B.1 O.1 J.1
Switzerland|C68 M5.1 J.2 O1.4 N23.9
Syria|M87 C10 D3
São Tomé and Príncipe|C71.6 O6.2 N21.2
Taiwan|B35.3 T33.2 F10 C3.9 N18.2
Tajikistan|M90 O10
Tanzania|C61.4 M35.2 F1.8 N1.4 A0.35
Thailand|B94.6 M4.3 C1 A0.09
Togo|C29 M20 F51
Tonga|C97.3 O1.1
Trinidad and Tobago|C55.2 H18.2 M5 O8.4 N2.2
Tunisia|M99.1 O.9
Turkey|M99.8 O.2
Turkmenistan|M89 C9
Uganda|C84.4 M13.7 O1.35 N.2 A0.25
Ukraine|C83.8 M1.2 N14.7 J.1
United Arab Emirates|M76 C9 O15
United Kingdom|C59.5 M4.4 H1.3 O2 N25.7
United States|C70.6 J1.9 M.9 B.7 H.7 O1.64 N22.8 A0.16
Uruguay|C58.2 J.3 O1.1 N40.4
Uzbekistan|M88 C9 O3
Vanuatu|C82.4 F3.7 O12.6 N1.1
Venezuela|C88.15 N9.74 O1.54 A0.54
Vietnam|C8.2 M.2 N29.6 H.2 B14.7 G1.7 K.9 F44.8 A0.42
Western Sahara|M100
Yemen|M99.1 O.9
Zambia|C95.5 O1.2 N1.8 A1.5
Zimbabwe|C94 F.6 M.4 O.1 N4.9`;
export const LIKE = Object.freeze({ Abkhazia: "Georgia", "South Ossetia": "Georgia", "Nagorno-Karabakh": "Armenia", "Northern Cyprus": "Turkey", Somaliland: "Somalia", Transnistria: "Moldova" });
export const REGIONS = `United States~Alabama|C86 O1 N12
United States~Alaska|C63 B1 O5 N31
United States~Arizona|C66 J2 M1 B1 H1 O2 N27
United States~Arkansas|C79 M2 O1 N18
United States~California|C64 J2 M1 B2 H2 O3 N27
United States~Colorado|C63 J1 B1 O2 N29
United States~Connecticut|C71 J3 M1 B1 H1 O2 N23
United States~Delaware|C69 J3 M1 H2 O1 N23
United States~Washington DC|C64 J5 M2 H1 O1 N25
United States~Florida|C70 J3 O2 N24
United States~Georgia|C79 J1 O2 N18
United States~Hawaii|C63 B8 O1 N26
United States~Idaho|C67 M1 O2 N27
United States~Illinois|C73 J2 M1 B1 H1 O1 N22
United States~Indiana|C71 J1 O1 N26
United States~Iowa|C78 M1 N21
United States~Kansas|C77 M1 B1 O2 N20
United States~Kentucky|C75 O2 N22
United States~Louisiana|C85 B1 O1 N13
United States~Maine|C61 J2 B1 O5 N31
United States~Maryland|C70 J3 M1 B1 H1 O2 N23
United States~Massachusetts|C57 J3 M1 B1 H1 O2 N32
United States~Michigan|C71 J1 M1 B1 O1 N24
United States~Minnesota|C73 J1 M1 O2 N20
United States~Mississippi|C82 O1 N14
United States~Missouri|C75 B1 O1 N20
United States~Montana|C65 B1 O4 N30
United States~Nebraska|C75 B1 H1 O1 N20
United States~Nevada|C66 J2 O3 N28
United States~New Hampshire|C59 J2 O3 N36
United States~New Jersey|C68 J6 M3 H3 O2 N18
United States~New Mexico|C75 B1 O2 N21
United States~New York|C59 J7 M2 B1 H1 O2 N27
United States~North Carolina|C78 J1 O1 N20
United States~North Dakota|C77 M1 O2 N20
United States~Ohio|C73 J1 M1 B1 O2 N22
United States~Oklahoma|C78 O1 N18
United States~Oregon|C61 J2 M1 O4 N31
United States~Pennsylvania|C72 J1 M1 H1 O2 N21
United States~Rhode Island|C75 J1 H1 O2 N20
United States~South Carolina|C79 J1 O1 N19
United States~South Dakota|C79 B1 O2 N18
United States~Tennessee|C81 J1 M1 B1 O1 N14
United States~Texas|C76 J1 M1 B1 O1 N18
United States~Utah|C73 M1 B1 O2 N22
United States~Vermont|C53 J2 B1 H1 O4 N37
United States~Virginia|C73 J1 M1 B1 O1 N20
United States~Washington State|C63 J1 B1 H1 O3 N32
United States~West Virginia|C78 J1 M1 O1 N18
United States~Wisconsin|C71 J1 M1 O1 N25
United States~Wyoming|C70 B1 O3 N26
United States~Puerto Rico|C88.9 M.1 N10.3 B.3 H.1 O.2
United States~Guam|C94.2 N1.6 B1.1 O3.1
India~Kolkata|H65.5 M20.4 C8.7 B1.1 O0.9 F3.5
India~Allahabad|H80 M19 O1
India~Madurai|H80.5 M10.8 C8.7
India~Bengaluru|H85 M12.2 C1.7 O1
India~Mumbai|H80 M12 B6 Y1 O1
India~Visakhapatnam|H90.3 M7 C1.8 O1
India~Bhopal|H91 M7 O2
India~New Delhi|H67.8 M9.6 C0.3 S20.8 O1.5
India~Jaipur|H88 M9 S1 O2
India~Ahmedabad|H89 M10 O1
India~Srinagar|H55.8 M33.6 C0.1 S8.6 B0.4 O1.5
India~Bhilai|H93 M2 C2 O3
Nigeria~Kano|M75.2 C24 O.8
Nigeria~Maiduguri|M75.2 C24 O.8
Nigeria~Sokoto|M75.2 C24 O.8
Nigeria~Yola|M75.2 C24 O.8
Nigeria~Jos|M75.2 C24 O.8
Nigeria~Kaduna|M75.2 C24 O.8
Nigeria~Minna|M75.2 C24 O.8
Nigeria~Abuja|M75.2 C24 O.8
Nigeria~Port Harcourt|C86.3 M12.5 O1.2
Nigeria~Ibadan|C86.3 M12.5 O1.2
Nigeria~Benin City|C86.3 M12.5 O1.2
Nigeria~Lagos|C86.3 M12.5 O1.2`;
