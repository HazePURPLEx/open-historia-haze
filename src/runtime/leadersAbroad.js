/*! Open Historia — who takes over abroad, on the day they did © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// France, Germany, America and Britain change hands on the real day by themselves (votesLater.js, laterBritain.js). The rest of the world waited
// for the AI to remember: left alone, Renzi, Rajoy and Davutoğlu led their countries in 2021, and an election nobody told of was asked for at
// every skip after it (BUGS.md B-81; HazePURPLEx, 2026-12-24, "Do you think you can split the fixes with B").
//
// An office passes to whoever really took it, on that day, only while somebody who really held it before them still does: the one the record
// began with, or anybody since. With anybody else in it (him, one he put there, one the story made up or chose) nothing of this happens there
// again. A country he took is left alone, and nobody dead or gone takes over. An election's day is settled the same way, unless it is one the
// game counts itself.
//
// Nothing is told of any of it: no event, and not a letter to the AI. A day of the loop (countryDays.js), only where the calendar goes on after
// 2016 (votesLater.js goesOn). Pure.
//
// Dates: the REIGN list of leaders (to August 2021) and Wikipedia's lists of current leaders and of the transfers of power in 2022, rulers.org
// and governments' own pages for the rest, looked up on 24 December 2026. A leader none of those gave a day for is left out; whoever came next
// follows the one before.
import { addGameDays, compareGameDates, isGameDate } from "./gameDates.js";
import { electionObligationOf } from "./electionSchedule.js";
import { isKept } from "./leadersKept.js";
import { frontedFor, samePerson } from "./leadersChanged.js";
import { applyPoliticalActorOperation } from "./politicalActorOps.js";
import { getPoliticalProfile } from "./politicalActors.js";
import { officeChangeOps } from "./officeChanges.js";
import { countryNow, votedHere } from "./votes.js";
import { goesOn, isAbout, isGone, LATER_COUNTRIES } from "./votesLater.js";
import { takenByHim } from "./wars.js";

const list = (value) => (Array.isArray(value) ? value : []);
const nameOf = (holder) => String(holder?.name ?? holder ?? "").trim();
const STATE = "headOfState", HEAD = "headOfGovernment";

// [country, office, who had it on 1 January 2016, [day, who, their party's id on the record (where it has one)], …]. A President who is head of
// both has both (officeChanges.js). No party, in a line that has some, is one the record hasn't: then none is said to govern. "-" says so for a
// line that would have none; a president or monarch who doesn't govern has none at all, and changes nothing.
const ROWS = [
  ["Taiwan", STATE, "Ma Ying-jeou", ["2016-05-20", "Tsai Ing-wen", "democratic-progressive-party"], ["2024-05-20", "Lai Ching-te", "democratic-progressive-party"]],
  ["Taiwan", HEAD, "Mao Chi-kuo", ["2016-01-18", "Simon Chang", "kuomintang"], ["2016-05-20", "Lin Chuan", "democratic-progressive-party"], ["2017-09-08", "Lai Ching-te", "democratic-progressive-party"], ["2019-01-14", "Su Tseng-chang", "democratic-progressive-party"], ["2023-01-31", "Chen Chien-jen", "democratic-progressive-party"], ["2024-05-20", "Cho Jung-tai", "democratic-progressive-party"]],
  ["Portugal", STATE, "Aníbal Cavaco Silva", ["2016-03-09", "Marcelo Rebelo de Sousa"], ["2026-03-09", "António José Seguro"]],
  ["Portugal", HEAD, "António Costa", ["2024-04-02", "Luís Montenegro", "psd"]],
  ["Ireland", HEAD, "Enda Kenny", ["2017-06-14", "Leo Varadkar", "fine-gael"], ["2020-06-27", "Micheál Martin", "fianna-fail"], ["2022-12-17", "Leo Varadkar", "fine-gael"], ["2024-04-09", "Simon Harris", "fine-gael"], ["2025-01-23", "Micheál Martin", "fianna-fail"]],
  ["Ireland", STATE, "Michael D. Higgins", ["2025-11-11", "Catherine Connolly"]],
  ["Italy", HEAD, "Matteo Renzi", ["2016-12-12", "Paolo Gentiloni", "democratic-party"], ["2018-06-01", "Giuseppe Conte", "five-star-movement"], ["2021-02-13", "Mario Draghi"], ["2022-10-22", "Giorgia Meloni"]],
  ["Spain", HEAD, "Mariano Rajoy", ["2018-06-02", "Pedro Sánchez", "psoe"]],
  ["Austria", HEAD, "Werner Faymann", ["2016-05-17", "Christian Kern", "social-democratic-party"], ["2017-12-18", "Sebastian Kurz", "austrian-peoples-party"], ["2019-06-03", "Brigitte Bierlein"], ["2020-01-07", "Sebastian Kurz", "austrian-peoples-party"], ["2021-12-06", "Karl Nehammer", "austrian-peoples-party"], ["2025-03-03", "Christian Stocker", "austrian-peoples-party"]],
  ["Austria", STATE, "Heinz Fischer", ["2017-01-26", "Alexander Van der Bellen"]],
  ["Belgium", HEAD, "Charles Michel", ["2019-10-27", "Sophie Wilmès", "reform-movement"], ["2020-10-01", "Alexander De Croo", "open-vld"], ["2025-02-03", "Bart De Wever", "new-flemish-alliance"]],
  ["Netherlands", HEAD, "Mark Rutte", ["2024-07-02", "Dick Schoof", "pvv"], ["2026-02-23", "Rob Jetten", "d66"]],
  ["Luxembourg", HEAD, "Xavier Bettel", ["2023-11-17", "Luc Frieden", "christian-social-peoples-party"]],
  ["Denmark", HEAD, "Lars Løkke Rasmussen", ["2019-06-27", "Mette Frederiksen", "social-democrats"]],
  ["Denmark", STATE, "Margrethe II", ["2024-01-14", "Frederik X"]],
  ["Sweden", HEAD, "Stefan Löfven", ["2021-11-30", "Magdalena Andersson", "social-democrats"], ["2022-10-18", "Ulf Kristersson", "moderate-party"]],
  ["Norway", HEAD, "Erna Solberg", ["2021-10-14", "Jonas Gahr Støre", "labour-party-norway"]],
  ["Finland", HEAD, "Juha Sipilä", ["2019-06-06", "Antti Rinne", "social-democratic-party"], ["2019-12-10", "Sanna Marin", "social-democratic-party"], ["2023-06-20", "Petteri Orpo", "national-coalition-party"]],
  ["Finland", STATE, "Sauli Niinistö", ["2024-03-01", "Alexander Stubb"]],
  ["Iceland", HEAD, "Sigmundur Davíð Gunnlaugsson", ["2016-04-07", "Sigurður Ingi Jóhannsson", "progress"], ["2017-01-11", "Bjarni Benediktsson", "independence"], ["2017-11-30", "Katrín Jakobsdóttir", "left_green"], ["2024-12-21", "Kristrún Frostadóttir", "social_democratic"]],
  ["Estonia", HEAD, "Taavi Rõivas", ["2016-11-23", "Jüri Ratas", "kesk"], ["2021-01-26", "Kaja Kallas", "reform"], ["2024-07-23", "Kristen Michal", "reform"]],
  ["Latvia", HEAD, "Laimdota Straujuma", ["2016-02-11", "Māris Kučinskis", "greens-and-farmers"], ["2019-01-23", "Krišjānis Kariņš", "unity"], ["2026-05-28", "Andris Kulbergs"]],
  ["Lithuania", STATE, "Dalia Grybauskaitė", ["2019-07-12", "Gitanas Nausėda"]],
  ["Poland", HEAD, "Beata Szydło", ["2017-12-11", "Mateusz Morawiecki", "pis"], ["2023-12-13", "Donald Tusk", "po"]],
  ["Poland", STATE, "Andrzej Duda", ["2025-08-06", "Karol Nawrocki"]],
  ["Czech Republic", HEAD, "Bohuslav Sobotka", ["2017-12-06", "Andrej Babiš", "ano"], ["2021-12-17", "Petr Fiala", "ods"], ["2025-12-09", "Andrej Babiš", "ano"]],
  ["Czech Republic", STATE, "Miloš Zeman", ["2023-03-09", "Petr Pavel"]],
  ["Slovakia", HEAD, "Robert Fico", ["2018-03-22", "Peter Pellegrini", "smersd"], ["2020-03-21", "Igor Matovič", "olano"], ["2021-04-01", "Eduard Heger", "olano"], ["2023-05-15", "Ľudovít Ódor"], ["2023-10-25", "Robert Fico", "smersd"]],
  ["Slovenia", HEAD, "Miro Cerar", ["2018-09-13", "Marjan Šarec"], ["2020-03-13", "Janez Janša", "sds"], ["2022-05-26", "Robert Golob"], ["2026-06-04", "Janez Janša", "sds"]],
  ["Slovenia", STATE, "Borut Pahor", ["2022-12-22", "Nataša Pirc Musar"]],
  ["Croatia", HEAD, "Zoran Milanović", ["2016-01-22", "Tihomir Orešković", "hdz"], ["2016-10-19", "Andrej Plenković", "hdz"]],
  ["Croatia", STATE, "Kolinda Grabar-Kitarović", ["2020-02-18", "Zoran Milanović"]],
  ["Hungary", HEAD, "Viktor Orbán", ["2026-05-09", "Péter Magyar", "-"]],
  ["Greece", HEAD, "Alexis Tsipras", ["2019-07-08", "Kyriakos Mitsotakis", "nd"]],
  ["Cyprus", STATE, "Nicos Anastasiades", ["2023-02-28", "Nikos Christodoulides", "-"]],
  ["Malta", HEAD, "Joseph Muscat", ["2020-01-13", "Robert Abela", "pl"]],
  ["Montenegro", HEAD, "Milo Đukanović", ["2016-11-28", "Duško Marković", "dps"], ["2020-12-04", "Zdravko Krivokapić"], ["2022-04-28", "Dritan Abazović"], ["2023-10-31", "Milojko Spajić"]],
  ["Serbia", STATE, "Tomislav Nikolić", ["2017-05-31", "Aleksandar Vučić"]],
  ["Serbia", HEAD, "Aleksandar Vučić", ["2017-06-29", "Ana Brnabić", "sns"], ["2025-04-16", "Đuro Macut", "sns"]],
  ["Ukraine", STATE, "Petro Poroshenko", ["2019-05-20", "Volodymyr Zelenskyy"]],
  ["Moldova", STATE, "Nicolae Timofti", ["2020-12-24", "Maia Sandu"]],
  ["Georgia", STATE, "Giorgi Margvelashvili", ["2018-12-16", "Salome Zourabichvili"], ["2024-12-29", "Mikheil Kavelashvili"]],
  ["Armenia", HEAD, "Hovik Abrahamyan", ["2018-05-08", "Nikol Pashinyan", "-"]],
  ["Russia", HEAD, "Dmitry Medvedev", ["2020-01-16", "Mikhail Mishustin", "united-russia"]],
  ["Kazakhstan", STATE, "Nursultan Nazarbayev", ["2019-03-20", "Kassym-Jomart Tokayev"]],
  ["Uzbekistan", STATE, "Islam Karimov", ["2016-09-08", "Shavkat Mirziyoyev"]],
  ["Uzbekistan", HEAD, "Shavkat Mirziyoyev", ["2016-12-14", "Abdulla Aripov", "liberal-democratic-party"]],
  ["Kyrgyzstan", STATE, "Almazbek Atambayev", ["2017-11-24", "Sooronbay Jeenbekov"], ["2021-01-28", "Sadyr Japarov"]],
  ["Mongolia", STATE, "Tsakhiagiin Elbegdorj", ["2017-07-10", "Khaltmaagiin Battulga"], ["2021-06-25", "Ukhnaagiin Khürelsükh"]],
  ["Turkey", HEAD, "Ahmet Davutoğlu", ["2016-05-24", "Binali Yıldırım", "akp"], ["2018-07-09", "Recep Tayyip Erdoğan", "akp"]],
  ["Israel", HEAD, "Benjamin Netanyahu", ["2021-06-13", "Naftali Bennett"], ["2022-07-01", "Yair Lapid", "yesh-atid"], ["2022-12-29", "Benjamin Netanyahu", "likud"]],
  ["Israel", STATE, "Reuven Rivlin", ["2021-07-07", "Isaac Herzog"]],
  ["Iran", HEAD, "Hassan Rouhani", ["2021-08-03", "Ebrahim Raisi"], ["2024-07-28", "Masoud Pezeshkian"]],
  ["Iran", STATE, "Ali Khamenei", ["2026-03-08", "Mojtaba Khamenei"]],
  ["Iraq", HEAD, "Haider al-Abadi", ["2018-10-25", "Adil Abdul-Mahdi"], ["2020-05-07", "Mustafa al-Kadhimi"], ["2022-10-27", "Mohammed Shia' al-Sudani"], ["2026-05-14", "Ali al-Zaidi"]],
  ["Oman", STATE, "Sultan Qaboos bin Said", ["2020-01-11", "Haitham bin Tariq"]],
  ["Pakistan", HEAD, "Nawaz Sharif", ["2017-08-01", "Shahid Khaqan Abbasi", "pml-n"], ["2018-06-01", "Nasirul Mulk"], ["2018-08-18", "Imran Khan", "pti"], ["2022-04-11", "Shehbaz Sharif", "pml-n"], ["2023-08-14", "Anwaar-ul-Haq Kakar"], ["2024-03-04", "Shehbaz Sharif", "pml-n"]],
  ["India", STATE, "Pranab Mukherjee", ["2022-07-25", "Droupadi Murmu"]],
  ["Bangladesh", HEAD, "Sheikh Hasina", ["2024-08-08", "Muhammad Yunus"], ["2026-02-17", "Tarique Rahman", "bangladesh-nationalist-party"]],
  ["Sri Lanka", STATE, "Maithripala Sirisena", ["2019-11-18", "Gotabaya Rajapaksa"], ["2022-07-15", "Ranil Wickremesinghe"], ["2024-09-23", "Anura Kumara Dissanayake"]],
  ["Nepal", HEAD, "Khadga Prasad Sharma Oli", ["2017-06-07", "Sher Bahadur Deuba", "nc"], ["2018-02-15", "Khadga Prasad Sharma Oli", "cpn-uml"], ["2021-07-13", "Sher Bahadur Deuba", "nc"], ["2022-12-25", "Pushpa Kamal Dahal", "cpn-mc"], ["2026-03-27", "Balen Shah"]],
  ["China", HEAD, "Li Keqiang", ["2023-03-11", "Li Qiang", "ccp"]],
  ["Japan", HEAD, "Shinzo Abe", ["2020-09-16", "Yoshihide Suga", "jpl-ldp"], ["2021-10-04", "Fumio Kishida", "jpl-ldp"], ["2024-10-01", "Shigeru Ishiba", "jpl-ldp"], ["2025-10-21", "Sanae Takaichi", "jpl-ldp"]],
  ["Japan", STATE, "Akihito", ["2019-05-01", "Naruhito"]],
  ["South Korea", STATE, "Park Geun-hye", ["2017-05-10", "Moon Jae-in", "minjoo"], ["2022-05-10", "Yoon Suk Yeol", "saenuri"], ["2025-06-04", "Lee Jae-myung", "minjoo"]],
  ["Philippines", STATE, "Benigno Aquino III", ["2016-06-30", "Rodrigo Duterte", "-"], ["2022-06-30", "Bongbong Marcos", "-"]],
  ["Indonesia", STATE, "Joko Widodo", ["2024-10-20", "Prabowo Subianto", "gerindra"]],
  ["Malaysia", HEAD, "Najib Razak", ["2018-05-10", "Mahathir Mohamad", "pkr"], ["2020-03-01", "Muhyiddin Yassin"], ["2022-11-24", "Anwar Ibrahim", "pkr"]],
  ["Singapore", HEAD, "Lee Hsien Loong", ["2024-05-15", "Lawrence Wong", "pap"]],
  ["Thailand", STATE, "King Bhumibol Adulyadej", ["2016-10-13", "King Vajiralongkorn"]],
  ["Thailand", HEAD, "Prayut Chan-o-cha", ["2023-08-22", "Srettha Thavisin"], ["2024-08-16", "Paetongtarn Shinawatra"], ["2025-09-07", "Anutin Charnvirakul"]],
  ["Cambodia", HEAD, "Hun Sen", ["2023-08-22", "Hun Manet", "cpp"]],
  ["Australia", HEAD, "Malcolm Turnbull", ["2018-08-24", "Scott Morrison", "liberal-party-of-australia"], ["2022-05-23", "Anthony Albanese", "australian-labor-party"]],
  ["New Zealand", HEAD, "John Key", ["2016-12-12", "Bill English", "national-party"], ["2017-10-26", "Jacinda Ardern", "labour-party"], ["2023-11-27", "Christopher Luxon", "national-party"]],
  ["Canada", HEAD, "Justin Trudeau", ["2025-03-14", "Mark Carney", "liberal-party"]],
  ["Mexico", STATE, "Enrique Peña Nieto", ["2018-12-01", "Andrés Manuel López Obrador", "morena"], ["2024-10-01", "Claudia Sheinbaum", "morena"]],
  ["Brazil", STATE, "Dilma Rousseff", ["2016-08-31", "Michel Temer", "pmdb"], ["2019-01-01", "Jair Bolsonaro"], ["2023-01-01", "Luiz Inácio Lula da Silva", "pt"]],
  ["Argentina", STATE, "Mauricio Macri", ["2019-12-10", "Alberto Fernández", "frente-para-la-victoria"], ["2023-12-10", "Javier Milei"]],
  ["Chile", STATE, "Michelle Bachelet", ["2018-03-11", "Sebastián Piñera", "-"], ["2022-03-11", "Gabriel Boric", "-"], ["2026-03-11", "José Antonio Kast", "-"]],
  ["Peru", STATE, "Ollanta Humala", ["2016-07-28", "Pedro Pablo Kuczynski"], ["2018-03-23", "Martín Vizcarra"], ["2020-11-10", "Manuel Merino", "popular-action"], ["2020-11-17", "Francisco Sagasti"], ["2021-07-28", "Pedro Castillo"], ["2022-12-07", "Dina Boluarte"], ["2026-07-28", "Keiko Fujimori", "fuerza-popular"]],
  ["Colombia", STATE, "Juan Manuel Santos", ["2018-08-07", "Iván Duque", "democratic-center"], ["2022-08-07", "Gustavo Petro"], ["2026-08-07", "Abelardo de la Espriella"]],
  ["Ecuador", STATE, "Rafael Correa", ["2017-05-24", "Lenín Moreno", "alianza-pais"], ["2021-05-24", "Guillermo Lasso", "creo"], ["2023-11-23", "Daniel Noboa"]],
  ["Bolivia", STATE, "Evo Morales", ["2019-11-12", "Jeanine Áñez", "ud"], ["2020-11-08", "Luis Arce", "mas"], ["2025-11-08", "Rodrigo Paz", "pdc"]],
  ["Paraguay", STATE, "Horacio Cartes", ["2018-08-15", "Mario Abdo Benítez", "colorado-party"], ["2023-08-15", "Santiago Peña", "colorado-party"]],
  ["Uruguay", STATE, "Tabaré Vázquez", ["2020-03-01", "Luis Lacalle Pou", "national-party"], ["2025-03-01", "Yamandú Orsi", "broad-front"]],
  ["Venezuela", STATE, "Nicolás Maduro", ["2026-01-03", "Delcy Rodríguez", "united_socialist_party_of_venezuela"]],
  ["Cuba", STATE, "Raúl Castro", ["2018-04-19", "Miguel Díaz-Canel", "pcc"]],
  ["Guatemala", STATE, "Alejandro Maldonado Aguirre", ["2016-01-14", "Jimmy Morales", "fcn"], ["2020-01-14", "Alejandro Giammattei"], ["2024-01-15", "Bernardo Arévalo"]],
  ["Honduras", STATE, "Juan Orlando Hernández", ["2022-01-27", "Xiomara Castro", "libre"], ["2026-01-27", "Nasry Asfura", "pnh"]],
  ["El Salvador", STATE, "Salvador Sánchez Cerén", ["2019-06-01", "Nayib Bukele", "gana"]],
  ["Costa Rica", STATE, "Luis Guillermo Solís", ["2018-05-08", "Carlos Alvarado Quesada", "citizen-action-party"], ["2022-05-08", "Rodrigo Chaves Robles"], ["2026-05-08", "Laura Fernández"]],
  ["Panama", STATE, "Juan Carlos Varela", ["2019-07-01", "Laurentino Cortizo", "prd"], ["2024-07-01", "José Raúl Mulino"]],
  ["Dominican Republic", STATE, "Danilo Medina", ["2020-08-16", "Luis Abinader", "prm"]],
  ["Jamaica", HEAD, "Portia Simpson-Miller", ["2016-03-03", "Andrew Holness", "jamaica-labour-party"]],
  ["South Africa", STATE, "Jacob Zuma", ["2018-02-15", "Cyril Ramaphosa", "anc"]],
  ["Zimbabwe", STATE, "Robert Mugabe", ["2017-11-24", "Emmerson Mnangagwa", "zanu_pf"]],
  ["Nigeria", STATE, "Muhammadu Buhari", ["2023-05-29", "Bola Tinubu", "apc"]],
  ["Kenya", STATE, "Uhuru Kenyatta", ["2022-09-13", "William Ruto", "-"]],
  ["Ghana", STATE, "John Dramani Mahama", ["2017-01-07", "Nana Akufo-Addo", "npp"], ["2025-01-07", "John Dramani Mahama", "ndc"]],
  ["Ethiopia", HEAD, "Hailemariam Desalegn", ["2018-04-02", "Abiy Ahmed", "eprdf"]],
  ["Tanzania", STATE, "John Magufuli", ["2021-03-19", "Samia Suluhu Hassan", "chama-cha-mapinduzi"]],
  ["Zambia", STATE, "Edgar Lungu", ["2021-08-24", "Hakainde Hichilema", "united_party_for_national_development"]],
  ["Angola", STATE, "José Eduardo dos Santos", ["2017-09-26", "João Lourenço", "mpla"]],
  ["DR Congo", STATE, "Joseph Kabila", ["2019-01-24", "Félix Tshisekedi"]],
  ["Senegal", STATE, "Macky Sall", ["2024-04-02", "Bassirou Diomaye Faye"]],
  ["Sierra Leone", STATE, "Ernest Bai Koroma", ["2018-04-04", "Julius Maada Bio", "slpp"]],
  ["Liberia", STATE, "Ellen Johnson Sirleaf", ["2018-01-22", "George Weah", "congress-for-democratic-change"], ["2024-01-22", "Joseph Boakai", "unity-party"]],
  ["Gambia", STATE, "Yahya Jammeh", ["2017-01-19", "Adama Barrow", "udp"]],
  ["Botswana", STATE, "Ian Khama", ["2018-04-01", "Mokgweetsi Masisi", "bdp"], ["2024-11-01", "Duma Boko", "udc"]],
  ["Algeria", STATE, "Abdelaziz Bouteflika", ["2019-12-19", "Abdelmadjid Tebboune"]],
  ["Tunisia", STATE, "Beji Caid Essebsi", ["2019-10-23", "Kais Saied"]],
  ["Sudan", STATE, "Omar al-Bashir", ["2019-04-12", "Abdel Fattah al-Burhan", "-"]],
  // Who runs the government under them, or beside a president in the lists above (BUGS.md B-180). Dates: Wikipedia's lists of state leaders and rulers.org,
  // looked up on 25 December 2026. A few months of somebody acting are left out.
  ["Algeria", HEAD, "Abdelmalek Sellal", ["2019-12-28", "Abdelaziz Djerad"], ["2021-06-30", "Aymen Benabderrahmane"], ["2023-11-11", "Nadir Larbaoui"], ["2025-08-28", "Sifi Ghrieb"]],
  ["Andorra", HEAD, "Antoni Martí", ["2019-05-16", "Xavier Espot Zamora"]],
  ["Bahamas", HEAD, "Perry Christie", ["2017-05-11", "Hubert Minnis", "free-national-movement"], ["2021-09-17", "Philip Davis", "progressive-liberal-party"]],
  ["Barbados", HEAD, "Freundel Stuart", ["2018-05-25", "Mia Mottley", "barbados-labour-party"]],
  ["Belize", HEAD, "Dean Barrow", ["2020-11-12", "Johnny Briceño", "pup"]],
  ["Bulgaria", HEAD, "Boyko Borisov", ["2017-01-27", "Ognyan Gerdzhikov"], ["2017-05-04", "Boyko Borisov", "gerb"], ["2021-05-12", "Stefan Yanev"], ["2021-12-13", "Kiril Petkov"], ["2022-08-02", "Galab Donev"], ["2023-06-06", "Nikolai Denkov"], ["2024-04-09", "Dimitar Glavchev"], ["2025-01-16", "Rosen Zhelyazkov", "gerb"], ["2026-02-19", "Andrey Gyurov"], ["2026-05-08", "Rumen Radev"]],
  ["Burkina Faso", HEAD, "Paul Kaba Thieba", ["2019-01-24", "Christophe Dabiré", "mpp"], ["2021-12-10", "Lassina Zerbo", "mpp"], ["2022-03-03", "Albert Ouédraogo"], ["2022-10-21", "Apollinaire Joachim Kyélem de Tambèla"], ["2024-12-09", "Rimtalba Jean Emmanuel Ouédraogo"]],
  ["Cameroon", HEAD, "Philemon Yang", ["2019-01-04", "Joseph Ngute"]],
  ["Central African Republic", HEAD, "Mahamat Kamoun", ["2019-02-25", "Firmin Ngrébada"], ["2021-06-15", "Henri-Marie Dondra"], ["2022-02-07", "Félix Moloua"]],
  ["Chad", HEAD, "Kalzeubet Pahimi Deubet", ["2021-04-26", "Albert Pahimi Padacké"], ["2022-10-12", "Saleh Kebzabo"], ["2024-01-01", "Succès Masra"], ["2024-05-23", "Allamaye Halina"]],
  ["Cook Islands", HEAD, "Henry Puna", ["2020-10-01", "Mark Brown"]],
  ["DR Congo", HEAD, "Augustin Matata Ponyo", ["2019-09-07", "Sylvestre Ilunga"], ["2021-04-26", "Sama Lukonde"], ["2024-06-12", "Judith Suminwa"]],
  ["East Timor", HEAD, "Rui Maria de Araújo", ["2023-07-01", "Xanana Gusmão", "cnrt"]],
  ["Egypt", HEAD, "Sherif Ismail", ["2018-06-14", "Mostafa Madbouly"]],
  ["Equatorial Guinea", HEAD, "Vicente Ehate Tomi", ["2016-06-23", "Francisco Pascual Obama Asue"], ["2023-02-01", "Manuela Roka Botey"], ["2024-08-17", "Manuel Osa Nsue Nsua"]],
  ["Fiji", HEAD, "Frank Bainimarama", ["2022-12-24", "Sitiveni Rabuka", "-"]],
  ["France", HEAD, "Manuel Valls", ["2016-12-06", "Bernard Cazeneuve"], ["2017-05-15", "Édouard Philippe"], ["2020-07-03", "Jean Castex"], ["2022-05-16", "Élisabeth Borne"], ["2024-01-09", "Gabriel Attal"], ["2024-09-05", "Michel Barnier"], ["2024-12-13", "François Bayrou"], ["2025-09-09", "Sébastien Lecornu"]],
  ["Gabon", HEAD, "Daniel Ona Ondo", ["2016-09-29", "Emmanuel Issoze-Ngondet", "pdg"], ["2019-01-15", "Julien Nkoghe Bekale", "pdg"], ["2020-07-16", "Rose Christiane Raponda", "pdg"], ["2023-01-09", "Alain Claude Bilie-By-Nze", "pdg"], ["2023-09-07", "Raymond Ndong Sima"]],
  ["Georgia", HEAD, "Giorgi Kvirikashvili", ["2019-09-08", "Giorgi Gakharia"], ["2021-02-22", "Irakli Garibashvili"], ["2024-02-08", "Irakli Kobakhidze"]],
  ["Grenada", HEAD, "Keith Mitchell", ["2022-06-24", "Dickon Mitchell", "ndc"]],
  ["Guyana", HEAD, "Moses Nagamootoo", ["2020-08-02", "Mark Phillips", "ppp"]],
  ["Haiti", HEAD, "Evans Paul", ["2016-02-26", "Fritz Jean"], ["2016-03-28", "Enex Jean-Charles"], ["2017-03-21", "Jack Guy Lafontant", "phtk"], ["2018-09-17", "Jean-Henry Céant"], ["2019-03-21", "Jean-Michel Lapin", "phtk"], ["2020-03-04", "Joseph Jouthe", "phtk"], ["2021-04-14", "Claude Joseph", "phtk"], ["2021-07-20", "Ariel Henry"], ["2024-06-03", "Garry Conille"], ["2024-11-10", "Alix Didier Fils-Aimé"]],
  ["Ivory Coast", HEAD, "Daniel Kablan Duncan", ["2017-01-10", "Amadou Gon Coulibaly"], ["2020-07-08", "Hamed Bakayoko"], ["2021-03-08", "Patrick Achi"], ["2023-10-17", "Robert Beugré Mambé"]],
  ["Jordan", HEAD, "Abdullah Ensour", ["2016-06-01", "Hani Mulki"], ["2018-06-14", "Omar Razzaz"], ["2020-10-12", "Bisher Khasawneh"], ["2024-09-18", "Jafar Hassan"]],
  ["Kazakhstan", HEAD, "Karim Massimov", ["2016-09-08", "Bakhytzhan Sagintayev"], ["2019-02-21", "Askar Mamin"], ["2022-01-05", "Alikhan Smailov"], ["2024-02-06", "Olzhas Bektenov"]],
  ["Kosovo", HEAD, "Isa Mustafa", ["2017-09-09", "Ramush Haradinaj"], ["2020-02-03", "Albin Kurti", "kos-vv"], ["2020-06-03", "Avdullah Hoti", "kos-ldk"], ["2021-03-22", "Albin Kurti", "kos-vv"]],
  ["Kuwait", HEAD, "Jaber Al-Mubarak Al-Hamad Al-Sabah", ["2019-11-19", "Sabah Al-Khalid Al-Sabah"], ["2022-07-24", "Ahmad Nawaf Al-Ahmad Al-Sabah"], ["2024-01-04", "Mohammad Sabah Al-Salem Al-Sabah"], ["2024-04-15", "Ahmad Al-Abdullah Al-Sabah"]],
  ["Kyrgyzstan", HEAD, "Temir Sariyev", ["2016-04-13", "Sooronbay Jeenbekov", "sdpk"], ["2017-08-26", "Sapar Isakov", "sdpk"], ["2018-04-20", "Mukhammedkalyi Abylgaziev", "sdpk"], ["2020-06-16", "Kubatbek Boronov"], ["2020-10-14", "Sadyr Japarov"], ["2021-02-03", "Ulukbek Maripov"], ["2021-10-12", "Akylbek Japarov"], ["2024-12-16", "Adylbek Kasymaliev"]],
  ["Laos", HEAD, "Thongsing Thammavong", ["2016-04-19", "Thongloun Sisoulith"], ["2021-03-22", "Phankham Viphavanh"], ["2022-12-30", "Sonexay Siphandone"], ["2026-10-05", "Saleumxay Kommasith"]],
  ["Lebanon", HEAD, "Tammam Salam", ["2016-12-20", "Saad Hariri", "future-movement"], ["2020-01-21", "Hassan Diab"], ["2021-09-10", "Najib Mikati"], ["2025-02-08", "Nawaf Salam"]],
  ["Lesotho", HEAD, "Pakalitha Mosisili", ["2017-06-16", "Tom Thabane", "all-basotho-convention"], ["2020-05-20", "Moeketsi Majoro", "all-basotho-convention"], ["2022-10-28", "Sam Matekane"]],
  ["Libya", HEAD, "Fayez al-Sarraj (GNA PM designate) / Abdullah al-Thinni (Tobruk)", ["2021-03-15", "Abdul Hamid Dbeibeh"]],
  ["Liechtenstein", HEAD, "Adrian Hasler", ["2021-03-25", "Daniel Risch", "patriotic-union"], ["2025-04-10", "Brigitte Haas", "patriotic-union"]],
  ["Lithuania", HEAD, "Algirdas Butkevičius", ["2016-12-13", "Saulius Skvernelis"], ["2020-12-11", "Ingrida Šimonytė", "homeland-union"], ["2024-12-12", "Gintautas Paluckas", "social-democratic-party"], ["2025-09-25", "Inga Ruginienė", "social-democratic-party"], ["2026-07-14", "Mindaugas Sinkevičius", "social-democratic-party"]],
  ["Macedonia", HEAD, "Nikola Gruevski", ["2017-05-31", "Zoran Zaev", "sdsm"], ["2020-01-03", "Oliver Spasovski", "sdsm"], ["2020-08-30", "Zoran Zaev", "sdsm"], ["2022-01-16", "Dimitar Kovačevski", "sdsm"], ["2024-01-28", "Talat Xhaferi", "dui"], ["2024-06-23", "Hristijan Mickoski", "vmro-dpmne"]],
  ["Madagascar", HEAD, "Jean Ravelonarivo", ["2016-04-13", "Olivier Mahafaly Solonandrasana"], ["2018-06-06", "Christian Ntsay"], ["2025-10-20", "Herintsalama Rajaonarivelo"], ["2026-03-16", "Mamitiana Rajaonarison"]],
  ["Mali", HEAD, "Modibo Keita", ["2017-04-10", "Abdoulaye Idrissa Maïga", "rally-for-mali"], ["2017-12-30", "Soumeylou Boubèye Maïga", "rally-for-mali"], ["2019-04-23", "Boubou Cissé", "rally-for-mali"], ["2020-09-27", "Moctar Ouane"], ["2021-06-07", "Choguel Kokalla Maïga"], ["2024-11-22", "Abdoulaye Maïga"]],
  ["Mauritania", HEAD, "Yahya Ould Hademine", ["2019-08-05", "Ismail Ould Bedde Ould Cheikh Sidiya"], ["2020-08-06", "Mohamed Ould Bilal"], ["2024-08-02", "Mokhtar Ould Djay"]],
  ["Mauritius", HEAD, "Anerood Jugnauth", ["2017-01-23", "Pravind Jugnauth", "msm"], ["2024-11-13", "Navin Ramgoolam"]],
  ["Moldova", HEAD, "Pavel Filip", ["2019-06-08", "Maia Sandu", "-"], ["2019-11-14", "Ion Chicu", "-"], ["2021-08-06", "Natalia Gavrilița", "-"], ["2023-02-16", "Dorin Recean", "-"], ["2025-11-01", "Alexandru Munteanu", "-"], ["2026-07-22", "Vasile Tofan", "-"]],
  ["Mongolia", HEAD, "Chimediin Saikhanbileg", ["2016-07-07", "Jargaltulgyn Erdenebat", "mpp"], ["2017-10-04", "Ukhnaagiin Khürelsükh", "mpp"], ["2021-01-27", "Luvsannamsrain Oyun-Erdene", "mpp"], ["2025-06-13", "Gombojavyn Zandanshatar", "mpp"], ["2026-04-04", "Nyam-Osoryn Uchral", "mpp"]],
  ["Morocco", HEAD, "Abdelilah Benkirane", ["2017-04-05", "Saadeddine Othmani", "pjd"], ["2021-10-07", "Aziz Akhannouch", "rni"], ["2026-10-16", "Fatima Ezzahra El Mansouri", "pam"]],
  ["Niger", HEAD, "Brigi Rafini", ["2021-04-03", "Ouhoumoudou Mahamadou", "pnds"], ["2023-08-08", "Ali Lamine Zeine"]],
  ["North Korea", HEAD, "Pak Pong-ju", ["2019-04-11", "Kim Jae-ryong"], ["2020-08-13", "Kim Tok-hun"], ["2024-12-29", "Pak Thae-song"]],
  ["Papua New Guinea", HEAD, "Peter O'Neill", ["2019-05-30", "James Marape", "-"]],
  ["Qatar", HEAD, "Abdullah bin Nasser bin Khalifa Al Thani", ["2020-01-28", "Khalid bin Khalifa bin Abdul Aziz Al Thani"], ["2023-03-07", "Mohammed bin Abdulrahman bin Jassim Al Thani"]],
  ["Romania", HEAD, "Dacian Cioloș", ["2017-01-04", "Sorin Grindeanu", "psd"], ["2017-06-29", "Mihai Tudose", "psd"], ["2018-01-29", "Viorica Dăncilă", "psd"], ["2019-11-04", "Ludovic Orban", "pnl"], ["2020-12-23", "Florin Cîțu", "pnl"], ["2021-11-25", "Nicolae Ciucă", "pnl"], ["2023-06-15", "Marcel Ciolacu", "psd"], ["2025-06-23", "Ilie Bolojan", "pnl"], ["2026-10-20", "Luca Niculescu"]],
  ["Rwanda", HEAD, "Anastase Murekezi", ["2017-08-30", "Édouard Ngirente"], ["2025-07-25", "Justin Nsengiyumva"]],
  ["Saint Kitts and Nevis", HEAD, "Timothy Harris", ["2022-08-06", "Terrance Drew", "sknpapers"]],
  ["Saint Lucia", HEAD, "Kenny Anthony", ["2016-06-07", "Allen Chastanet", "uwp"], ["2021-07-28", "Philip J. Pierre", "slp"]],
  ["Saint Vincent and the Grenadines", HEAD, "Ralph Gonsalves", ["2025-11-28", "Godwin Friday", "new-democratic-party"]],
  ["Samoa", HEAD, "Tuilaepa Sailele Malielegaoi", ["2021-07-27", "Fiamē Naomi Mataʻafa", "-"], ["2025-09-16", "Laʻauli Leuatea Schmidt", "-"]],
  ["São Tomé and Príncipe", HEAD, "Patrice Trovoada", ["2018-12-03", "Jorge Bom Jesus", "movement-for-the-liberation-of-sao-tome-and-principe"], ["2022-11-11", "Patrice Trovoada", "independent-democratic-action"], ["2025-01-12", "Américo Ramos", "independent-democratic-action"]],
  ["Senegal", HEAD, "Mahammed Dionne", ["2022-09-17", "Amadou Ba", "alliance-for-the-republic"], ["2024-03-06", "Sidiki Kaba", "alliance-for-the-republic"], ["2024-04-03", "Ousmane Sonko"]],
  ["Solomon Islands", HEAD, "Manasseh Sogavare", ["2024-05-02", "Jeremiah Manele", "-"]],
  ["Somalia", HEAD, "Omar Abdirashid Ali Sharmarke", ["2017-03-01", "Hassan Ali Khaire"], ["2020-09-23", "Mohamed Hussein Roble"], ["2022-06-26", "Hamza Abdi Barre"]],
  ["South Korea", HEAD, "Hwang Kyo-ahn", ["2017-05-31", "Lee Nak-yeon"], ["2020-01-14", "Chung Sye-kyun"], ["2021-05-14", "Kim Boo-kyum"], ["2022-05-21", "Han Duck-soo"], ["2025-07-07", "Kim Min-seok"], ["2026-07-01", "Han Seong-sook"]],
  ["Sri Lanka", HEAD, "Ranil Wickremesinghe", ["2019-11-21", "Mahinda Rajapaksa"], ["2022-05-12", "Ranil Wickremesinghe", "unp"], ["2022-07-22", "Dinesh Gunawardena"], ["2024-09-24", "Harini Amarasuriya"]],
  ["Swaziland", HEAD, "Barnabas Sibusiso Dlamini", ["2018-10-27", "Ambrose Mandvulo Dlamini"], ["2021-07-19", "Cleopas Dlamini"], ["2023-11-04", "Russell Dlamini"]],
  ["Togo", HEAD, "Komi Selom Klassou", ["2020-09-28", "Victoire Tomegah Dogbé"], ["2025-05-03", "Faure Gnassingbé"]],
  ["Tonga", HEAD, "Akilisi Pohiva", ["2019-10-08", "Pōhiva Tuʻiʻonetoa", "-"], ["2021-12-27", "Siaosi Sovaleni", "-"], ["2025-01-22", "ʻAisake Eke", "-"], ["2025-12-18", "Fatafehi Fakafānua", "-"]],
  ["Trinidad and Tobago", HEAD, "Keith Rowley", ["2025-03-17", "Stuart Young", "pnm"], ["2025-05-01", "Kamla Persad-Bissessar", "unc"]],
  ["Tunisia", HEAD, "Habib Essid", ["2016-08-27", "Youssef Chahed", "nidaa-tounes"], ["2020-02-27", "Elyes Fakhfakh"], ["2020-09-02", "Hichem Mechichi"], ["2021-10-11", "Najla Bouden"], ["2023-08-01", "Ahmed Hachani"], ["2024-08-07", "Kamel Madouri"], ["2025-03-21", "Sara Zaafarani"]],
  ["Uganda", HEAD, "Ruhakana Rugunda", ["2021-06-21", "Robinah Nabbanja"]],
  ["Ukraine", HEAD, "Arseniy Yatsenyuk", ["2016-04-14", "Volodymyr Groysman", "petro-poroshenko-bloc"], ["2019-08-29", "Oleksiy Honcharuk"], ["2020-03-04", "Denys Shmyhal"], ["2025-07-17", "Yuliia Svyrydenko"], ["2026-07-16", "Serhii Koretskyi"]],
  ["Vanuatu", HEAD, "Joe Natuman", ["2016-02-11", "Charlot Salwai", "-"], ["2020-04-20", "Bob Loughman", "-"], ["2022-11-04", "Ishmael Kalsakau", "-"], ["2023-09-04", "Sato Kilman", "-"], ["2023-10-06", "Charlot Salwai", "-"], ["2025-02-11", "Jotham Napat", "-"]],
  ["Vietnam", HEAD, "Nguyen Tan Dung", ["2016-04-07", "Nguyen Xuan Phuc"], ["2021-04-05", "Pham Minh Chinh"], ["2026-04-07", "Le Minh Hung"]],
  ["Abkhazia", HEAD, "Beslan Butba", ["2016-08-05", "Beslan Bartsits"], ["2018-04-24", "Gennady Gagulia"], ["2018-09-18", "Valery Bganba"], ["2020-04-24", "Aleksandr Ankvab"], ["2025-03-03", "Vladimir Delba"]],
  ["South Ossetia", HEAD, "Domenti Kulumbegov", ["2017-05-16", "Erik Pukhayev"], ["2022-06-20", "Konstantin Dzhussoev"], ["2026-10-22", "Soslan Margiyev"]],
  ["Transnistria", HEAD, "Pavel Prokudin", ["2016-12-17", "Aleksandr Martynov"], ["2022-05-30", "Aleksandr Rozenberg"]],
  // The heads of state, and the last of the heads of government (BUGS.md B-182). Looked up the same day, in the same lists.
  ["Albania", STATE, "Bujar Nishani", ["2017-07-24", "Ilir Meta"], ["2022-07-24", "Bajram Begaj"]],
  ["Armenia", STATE, "Serzh Sargsyan", ["2018-04-09", "Armen Sarkissian"], ["2022-03-13", "Vahagn Khachaturyan"]],
  ["Bangladesh", STATE, "Abdul Hamid", ["2023-04-24", "Mohammed Shahabuddin"], ["2026-08-21", "Mirza Fakhrul Islam Alamgir"]],
  ["Barbados", STATE, "Queen Elizabeth II (Represented by Sir Elliott Belgrave)", ["2021-11-30", "Sandra Mason"], ["2025-11-30", "Jeffrey Bostic"]],
  ["Benin", STATE, "Thomas Boni Yayi", ["2016-04-06", "Patrice Talon", "-"]],
  ["Bulgaria", STATE, "Rosen Plevneliev", ["2017-01-22", "Rumen Radev"], ["2026-01-23", "Iliana Iotova"]],
  ["Burkina Faso", STATE, "Roch Marc Christian Kaboré", ["2022-01-24", "Paul-Henri Sandaogo Damiba"], ["2022-09-30", "Ibrahim Traoré"]],
  ["Burundi", STATE, "Pierre Nkurunziza", ["2020-06-18", "Évariste Ndayishimiye", "cndd-fdd"]],
  ["Cape Verde", STATE, "Jorge Carlos Fonseca", ["2021-11-09", "José Maria Neves"]],
  ["Central African Republic", STATE, "Catherine Samba-Panza", ["2016-03-30", "Faustin-Archange Touadéra"]],
  ["Chad", STATE, "Idriss Déby", ["2021-04-20", "Mahamat Déby"]],
  ["Comoros", STATE, "Ikililou Dhoinine", ["2016-05-26", "Azali Assoumani", "convention-for-the-renewal-of-the-comoros"]],
  ["Dominica", STATE, "Charles Savarin", ["2023-10-02", "Sylvanie Burton"]],
  ["East Timor", STATE, "Taur Matan Ruak", ["2022-05-20", "José Ramos-Horta"]],
  ["Estonia", STATE, "Toomas Hendrik Ilves", ["2016-10-10", "Kersti Kaljulaid"], ["2021-10-11", "Alar Karis"]],
  ["Ethiopia", STATE, "Mulatu Teshome", ["2018-10-25", "Sahle-Work Zewde"], ["2024-10-07", "Taye Atske Selassie"]],
  ["Fiji", STATE, "Joji Konrote", ["2021-11-12", "Wiliame Katonivere"], ["2024-11-12", "Naiqama Lalabalavu"]],
  ["Gabon", STATE, "Ali Bongo Ondimba", ["2023-08-30", "Brice Oligui Nguema"]],
  ["Germany", STATE, "Joachim Gauck", ["2017-03-19", "Frank-Walter Steinmeier"]],
  ["Greece", STATE, "Prokopis Pavlopoulos", ["2020-03-13", "Katerina Sakellaropoulou"], ["2025-03-13", "Konstantinos Tasoulas"]],
  ["Guinea", STATE, "Alpha Condé", ["2021-09-05", "Mamady Doumbouya", "-"]],
  ["Guinea-Bissau", STATE, "José Mário Vaz", ["2020-02-27", "Umaro Sissoco Embaló"], ["2025-11-27", "Horta Inta-A Na Man"]],
  ["Guyana", STATE, "David Granger", ["2020-08-02", "Irfaan Ali"]],
  ["Haiti", STATE, "Michel Martelly", ["2016-02-14", "Jocelerme Privert"], ["2017-02-07", "Jovenel Moïse"], ["2021-07-20", "Ariel Henry"], ["2024-04-25", "Edgard Leblanc Fils"], ["2024-10-07", "Leslie Voltaire"], ["2025-03-07", "Fritz Jean"], ["2025-08-07", "Laurent Saint-Cyr"], ["2026-02-07", "Alix Didier Fils-Aimé"]],
  ["Hungary", STATE, "János Áder", ["2022-05-10", "Katalin Novák"], ["2024-03-05", "Tamás Sulyok"], ["2026-08-19", "András Baka"]],
  ["Iceland", STATE, "Ólafur Ragnar Grímsson", ["2016-08-01", "Guðni Th. Jóhannesson"], ["2024-08-01", "Halla Tómasdóttir"]],
  ["Iraq", STATE, "Fuad Masum", ["2022-10-17", "Abdul Latif Rashid"]],
  ["Kiribati", STATE, "Anote Tong", ["2016-03-11", "Taneti Maamau", "-"]],
  ["Kosovo", STATE, "Atifete Jahjaga", ["2016-04-07", "Hashim Thaçi"], ["2021-04-04", "Vjosa Osmani"], ["2026-10-07", "Justina Shiroka Pula"]],
  ["Kuwait", STATE, "Emir Sabah al-Ahmad al-Jaber al-Sabah", ["2020-09-29", "Sheikh Nawaf Al-Ahmad Al-Sabah"], ["2023-12-16", "Sheikh Mishal Al-Ahmad Al-Sabah"]],
  ["Laos", STATE, "Choummaly Sayasone", ["2016-04-19", "Bounnhang Vorachith"], ["2021-03-22", "Thongloun Sisoulith"]],
  ["Latvia", STATE, "Raimonds Vējonis", ["2019-07-08", "Egils Levits"], ["2023-07-08", "Edgars Rinkēvičs"]],
  ["Lebanon", STATE, "Vacant (Presidential Vacuum)", ["2016-10-31", "Michel Aoun"], ["2025-01-09", "Joseph Aoun"]],
  ["Libya", STATE, "Aguila Saleh Issa (House of Representatives)", ["2021-03-15", "Mohamed al-Menfi"]],
  ["Luxembourg", STATE, "Grand Duke Henri", ["2025-10-03", "Grand Duke Guillaume V"]],
  ["Macedonia", STATE, "Gjorge Ivanov", ["2019-05-12", "Stevo Pendarovski"], ["2024-05-12", "Gordana Siljanovska-Davkova"]],
  ["Madagascar", STATE, "Hery Rajaonarimampianina", ["2019-01-19", "Andry Rajoelina"], ["2025-10-14", "Michael Randrianirina"]],
  ["Malawi", STATE, "Arthur Peter Mutharika", ["2020-06-28", "Lazarus Chakwera", "mcp"], ["2025-10-04", "Peter Mutharika", "dpp"]],
  ["Malaysia", STATE, "Abdul Halim of Kedah", ["2016-12-13", "Muhammad V of Kelantan"], ["2019-01-31", "Abdullah of Pahang"], ["2024-01-31", "Ibrahim Iskandar of Johor"]],
  ["Maldives", STATE, "Abdulla Yameen", ["2018-11-17", "Ibrahim Mohamed Solih", "mdp"], ["2023-11-17", "Mohamed Muizzu"]],
  ["Mali", STATE, "Ibrahim Boubacar Keïta", ["2020-08-18", "Assimi Goïta"], ["2020-09-25", "Bah Ndaw"], ["2021-05-26", "Assimi Goïta"]],
  ["Malta", STATE, "Marie-Louise Coleiro Preca", ["2019-04-04", "George Vella"], ["2024-04-04", "Myriam Spiteri Debono"]],
  ["Marshall Islands", STATE, "Casten Nemra", ["2016-01-28", "Hilda Heine", "-"], ["2020-01-13", "David Kabua", "-"], ["2024-01-03", "Hilda Heine", "-"]],
  ["Mauritania", STATE, "Mohamed Ould Abdel Aziz", ["2019-08-01", "Mohamed Ould Ghazouani"]],
  ["Mauritius", STATE, "Ameenah Gurib-Fakim", ["2019-12-02", "Prithvirajsing Roopun"], ["2024-12-06", "Dharam Gokhool"]],
  ["Micronesia", STATE, "Peter M. Christian", ["2019-05-11", "David Panuelo", "-"], ["2023-05-11", "Wesley Simina", "-"]],
  ["Montenegro", STATE, "Filip Vujanović", ["2018-05-20", "Milo Đukanović"], ["2023-05-20", "Jakov Milatović"]],
  ["Mozambique", STATE, "Filipe Nyusi", ["2025-01-15", "Daniel Chapo", "frelimo"]],
  ["Myanmar", STATE, "Thein Sein", ["2016-03-30", "Htin Kyaw", "nld"], ["2018-03-30", "Win Myint", "nld"], ["2021-02-01", "Min Aung Hlaing"]],
  ["Namibia", STATE, "Hage Geingob", ["2024-02-04", "Nangolo Mbumba", "swapo"], ["2025-03-21", "Netumbo Nandi-Ndaitwah", "swapo"]],
  ["Nauru", STATE, "Baron Waqa", ["2019-08-27", "Lionel Aingimea"], ["2022-09-29", "Russ Kun"], ["2023-10-30", "David Adeang"]],
  ["Nepal", STATE, "Bidhya Devi Bhandari", ["2023-03-13", "Ram Chandra Poudel"]],
  ["Niger", STATE, "Mahamadou Issoufou", ["2021-04-02", "Mohamed Bazoum"], ["2023-07-28", "Abdourahamane Tchiani"]],
  ["North Korea", STATE, "Kim Yong-nam", ["2019-04-11", "Choe Ryong-hae"], ["2026-03-23", "Kim Jong Un"]],
  ["Northern Cyprus", STATE, "Mustafa Akıncı", ["2020-10-23", "Ersin Tatar"], ["2025-10-23", "Tufan Erhürman"]],
  ["Pakistan", STATE, "Mamnoon Hussain", ["2018-09-09", "Arif Alvi"], ["2024-03-10", "Asif Ali Zardari"]],
  ["Palau", STATE, "Tommy Remengesau Jr.", ["2021-01-21", "Surangel Whipps Jr.", "-"]],
  ["Romania", STATE, "Klaus Iohannis", ["2025-05-26", "Nicușor Dan"]],
  ["Samoa", STATE, "Tui Atua Tupua Tamasese Efi", ["2017-07-21", "Tuimalealiʻifano Vaʻaletoʻa Sualauvi II"]],
  ["São Tomé and Príncipe", STATE, "Evaristo Carvalho", ["2021-10-02", "Carlos Vila Nova"]],
  ["Seychelles", STATE, "James Michel", ["2016-10-16", "Danny Faure", "parti-lepep"], ["2020-10-26", "Wavel Ramkalawan", "seychelles-national-party"], ["2025-10-26", "Patrick Herminie", "parti-lepep"]],
  ["Singapore", STATE, "Tony Tan", ["2017-09-14", "Halimah Yacob"], ["2023-09-14", "Tharman Shanmugaratnam"]],
  ["Slovakia", STATE, "Andrej Kiska", ["2019-06-15", "Zuzana Čaputová"], ["2024-06-15", "Peter Pellegrini"]],
  ["Solomon Islands", STATE, "Sir Frank Ofagioro Kabui", ["2019-07-07", "Sir David Vunagi"], ["2024-07-07", "Sir David Tiva Kapu"]],
  ["Somalia", STATE, "Hassan Sheikh Mohamud", ["2017-02-16", "Mohamed Abdullahi Mohamed"], ["2022-05-23", "Hassan Sheikh Mohamud"]],
  ["South Ossetia", STATE, "Leonid Tibilov", ["2022-05-24", "Alan Gagloev"]],
  ["Suriname", STATE, "Dési Bouterse", ["2020-07-16", "Chan Santokhi", "vhp"], ["2025-07-16", "Jennifer Geerlings-Simons", "ndp"]],
  ["Switzerland", STATE, "Johann Schneider-Ammann", ["2017-01-01", "Doris Leuthard"], ["2018-01-01", "Alain Berset"], ["2019-01-01", "Ueli Maurer"], ["2020-01-01", "Simonetta Sommaruga"], ["2021-01-01", "Guy Parmelin"], ["2022-01-01", "Ignazio Cassis"], ["2023-01-01", "Alain Berset"], ["2024-01-01", "Viola Amherd"], ["2025-01-01", "Karin Keller-Sutter"], ["2026-01-01", "Guy Parmelin"]],
  ["Syria", STATE, "Bashar al-Assad", ["2024-12-08", "Ahmed al-Sharaa"]],
  ["Togo", STATE, "Faure Gnassingbé", ["2025-05-03", "Jean-Lucien Savi de Tové"]],
  ["Transnistria", STATE, "Yevgeny Shevchuk", ["2016-12-16", "Vadim Krasnoselsky"]],
  ["Trinidad and Tobago", STATE, "Anthony Carmona", ["2018-03-19", "Paula-Mae Weekes"], ["2023-03-20", "Christine Kangaloo"]],
  ["Turkmenistan", STATE, "Gurbanguly Berdimuhamedow", ["2022-03-19", "Serdar Berdimuhamedow", "dpt"]],
  ["United Arab Emirates", STATE, "Khalifa bin Zayed Al Nahyan", ["2022-05-14", "Mohamed bin Zayed Al Nahyan"]],
  ["Vanuatu", STATE, "Baldwin Lonsdale", ["2017-07-06", "Tallis Obed Moses"], ["2022-07-23", "Nikenike Vurobaravu"]],
  ["Vietnam", STATE, "Truong Tan Sang", ["2016-04-02", "Tran Dai Quang"], ["2018-10-23", "Nguyen Phu Trong"], ["2021-04-05", "Nguyen Xuan Phuc"], ["2023-03-02", "Vo Van Thuong"], ["2024-05-22", "To Lam"], ["2024-10-21", "Luong Cuong"], ["2026-04-07", "To Lam"]],
  ["Western Sahara", STATE, "Mohamed Abdelaziz", ["2016-07-12", "Brahim Ghali"]],
  ["Yemen", STATE, "Abdrabbuh Mansur Hadi", ["2022-04-07", "Rashad al-Alimi"]],
  ["Abkhazia", STATE, "Raul Khajimba", ["2025-04-02", "Badra Gunba"]],
  ["United Kingdom", STATE, "Queen Elizabeth II", ["2022-09-08", "King Charles III"]],
  ["Antigua and Barbuda", STATE, "Queen Elizabeth II", ["2022-09-08", "King Charles III"]],
  ["Australia", STATE, "Queen Elizabeth II", ["2022-09-08", "King Charles III"]],
  ["Bahamas", STATE, "Queen Elizabeth II (Represented by Dame Marguerite Pindling)", ["2022-09-08", "King Charles III"]],
  ["Belize", STATE, "Queen Elizabeth II (represented by Governor-General Colville Young)", ["2022-09-08", "King Charles III"]],
  ["Canada", STATE, "Queen Elizabeth II", ["2022-09-08", "King Charles III"]],
  ["Grenada", STATE, "Queen Elizabeth II (Governor-General Dame Cecile La Grenade)", ["2022-09-08", "King Charles III"]],
  ["Jamaica", STATE, "Queen Elizabeth II", ["2022-09-08", "King Charles III"]],
  ["New Zealand", STATE, "Queen Elizabeth II", ["2022-09-08", "King Charles III"]],
  ["Papua New Guinea", STATE, "Queen Elizabeth II", ["2022-09-08", "King Charles III"]],
  ["Saint Kitts and Nevis", STATE, "Queen Elizabeth II", ["2022-09-08", "King Charles III"]],
  ["Saint Lucia", STATE, "Queen Elizabeth II", ["2022-09-08", "King Charles III"]],
  ["Saint Vincent and the Grenadines", STATE, "Queen Elizabeth II", ["2022-09-08", "King Charles III"]],
  ["Azerbaijan", HEAD, "Artur Rasizade", ["2019-10-08", "Ali Asadov"]],
  ["Bahrain", HEAD, "Prince Khalifa bin Salman Al Khalifa", ["2020-11-11", "Crown Prince Salman bin Hamad"]],
  ["Belarus", HEAD, "Andrei Kobyakov", ["2018-08-18", "Sergei Rumas"], ["2020-06-04", "Roman Golovchenko"], ["2025-03-10", "Alexander Turchin"]],
  ["Bhutan", HEAD, "Tshering Tobgay", ["2018-11-07", "Lotay Tshering"], ["2024-01-28", "Tshering Tobgay", "pdp"]],
  ["Bosnia and Herzegovina", HEAD, "Denis Zvizdić", ["2019-12-23", "Zoran Tegeltija"], ["2023-01-25", "Borjana Krišto"]],
  ["Northern Cyprus", HEAD, "Ömer Kalyoncu", ["2022-05-12", "Ünal Üstel"]],
  ["Palestine", HEAD, "Rami Hamdallah", ["2019-04-13", "Mohammad Shtayyeh"], ["2024-03-31", "Mohammad Mustafa"]],
  ["Syria", HEAD, "Wael Nader al-Halqi", ["2016-07-03", "Imad Khamis", "arab-socialist-baath-party"], ["2020-06-11", "Hussein Arnous", "arab-socialist-baath-party"], ["2024-09-23", "Mohammad Ghazi al-Jalali", "arab-socialist-baath-party"], ["2024-12-10", "Mohammed al-Bashir"]],
  ["Yemen", HEAD, "Khaled Bahah", ["2026-01-15", "Shaea al-Zindani"]],
];
export const ABROAD = Object.freeze(ROWS.map(([country, office, was, ...rows]) => ({ country, office, was, rows: rows.map(([date, name, party = ""]) => ({ date, name, party })) })));

// The elections the record has a day for: the day each was held, and the next one's where that is known. (The rest have no day in the record, so
// nobody is asked for them.) `beat`: the calendar's own event of it. `held` by whoever really led there, in either office.
export const VOTES_ABROAD = Object.freeze([
  { country: "Taiwan", date: "2016-01-16", beat: "cal-2016-01-16-tsai-ing-wen-wins-taiwan-s-presidency" },
  { country: "Portugal", date: "2016-01-24", next: "2021-01-24" }, { country: "Portugal", date: "2021-01-24" },
  { country: "Iran", date: "2016-02-26" }, { country: "Ireland", date: "2016-02-26", next: "2020-02-08" }, { country: "Ireland", date: "2020-02-08" },
  { country: "Peru", date: "2016-04-10", next: "2021-04-11" }, { country: "Peru", date: "2021-04-11" }, { country: "South Korea", date: "2016-04-13" },
  { country: "Austria", date: "2016-04-24" }, { country: "Philippines", date: "2016-05-09" }, { country: "Vietnam", date: "2016-05-22", next: "2021-05-23", held: ["Truong Tan Sang", "Tran Dai Quang", "Trần Đại Quang"] },
  { country: "Vietnam", date: "2021-05-23", held: ["Truong Tan Sang", "Tran Dai Quang", "Trần Đại Quang", "Nguyen Phu Trong", "Nguyễn Phú Trọng", "Nguyen Xuan Phuc", "Nguyễn Xuân Phúc"] },
  { country: "Australia", date: "2016-07-02", next: "2019-05-18" }, { country: "Australia", date: "2019-05-18" }, { country: "Japan", date: "2016-07-10" },
  { country: "Russia", date: "2016-09-18" }, { country: "Netherlands", date: "2017-03-15" }, { country: "Kenya", date: "2017-08-08" },
  { country: "Argentina", date: "2017-10-22" }, { country: "Italy", date: "2018-03-04" }, { country: "Colombia", date: "2018-03-11" },
  { country: "Egypt", date: "2018-03-28", held: ["Abdel Fattah el-Sisi"] }, { country: "Mexico", date: "2018-07-01" }, { country: "Pakistan", date: "2018-07-25" },
  { country: "Brazil", date: "2018-10-07" }, { country: "India", date: "2019-05-19", held: ["Narendra Modi"] }, { country: "Canada", date: "2019-10-21" },
]);
// (Australia went to the polls five weeks before the first day its record has.)
const EARLY_DAYS = 60;

const until = (date, to) => compareGameDates(date, to) <= 0;
const lost = (world, country) => !country || isGone(world, country) || takenByHim(world, country) || frontedFor(world).some((one) => one.country === country);
const left = (world, country) => LATER_COUNTRIES.includes(country) || lost(world, country);
const holderIn = (world, country, office) => nameOf(getPoliticalProfile(world, country)?.government?.[office]);
// Whether somebody who really held an office by then (`before` the row it is about to pass on) is still in it.
const really = (line, holder, before) => Boolean(holder) && [line.was, ...line.rows.slice(0, before).map((row) => row.name)].some((name) => samePerson(name, holder) || samePerson(holder, name));

// Who elects France's President is counted by the game (votesLater.js), so its Prime Ministers come only under the one who really named them.
// (Nor do the votes counted in Germany and Britain change who is their President, or who wears the Crown: the calendar has the Queen die, laterYears.js.)
const FRANCE = "France", BESIDE_THE_VOTE = Object.freeze({ France: HEAD, Germany: STATE, "United Kingdom": STATE }), namedBy = (row) => (compareGameDates(row.date, "2017-05-14") < 0 ? "François Hollande" : "Emmanuel Macron");

const withRow = (world, line, at) => {
  const row = line.rows[at], country = countryNow(world, line.country);
  // (Nor to anybody while one he kept in, or put up, has it: leadersKept.js.)
  if ((BESIDE_THE_VOTE[line.country] === line.office ? lost : left)(world, country) || isKept(world, country, line.office)) return world;
  if (line.country === FRANCE && !samePerson(holderIn(world, country, "headOfState"), namedBy(row))) return world;
  const holder = holderIn(world, country, line.office);
  if (samePerson(holder, row.name) || !really(line, holder, at) || !isAbout(world, country, row.name)) return world;
  const actor = getPoliticalProfile(world, country), government = actor.government || {}, next = { ...world, politicalActors: { ...world.politicalActors, byPolity: { ...world.politicalActors.byPolity } } };
  // (Where the other office goes its own way here, it stays with whoever has it: Vučić had both of Serbia's for a month.)
  const alone = ABROAD.some((other) => other.country === line.country && other.office !== line.office);
  const ops = officeChangeOps(world, [{ polityKey: country, office: line.office, name: row.name }]).ops.filter((packed) => !alone || JSON.parse(packed.argsJson).office === line.office);
  for (const packed of ops) if (!applyPoliticalActorOperation(next, { ...JSON.parse(packed.argsJson), op: packed.op, polityKey: packed.polityKey }).applied) return world;
  // (Their party governs, where it didn't lead the government before; none does where they are of no party the record has. Who sits beside it
  // isn't known here, so nobody is said to. A president or a monarch who doesn't govern changes none of it: a line with no party in it.)
  const governs = list(actor.parties).some((party) => party.id === row.party) ? row.party : "";
  if (line.rows.some((one) => one.party) && list(actor.parties).length && (list(government.rulingPartyIds)[0] || "") !== governs) applyPoliticalActorOperation(next, { op: "set-government", polityKey: country, patch: { rulingPartyIds: governs ? [governs] : [], coalitionPartyIds: [], coalitionName: null } });
  return next;
};
const withVote = (world, row, { beats, fired, date }) => {
  const country = countryNow(world, row.country);
  if (left(world, country) || fired?.[row.beat]?.outcome === "skipped") return world;
  const due = electionObligationOf(getPoliticalProfile(world, country)?.government);
  if (!due || compareGameDates(row.date, due.latestDate) > 0 || (Date.parse(due.earliestDate) - Date.parse(row.date)) / 86400000 > EARLY_DAYS || votedHere(world, country, due, beats, date)) return world;
  // (With somebody else leading there it is another country's election, and the story's to tell.)
  const lines = ABROAD.filter((line) => line.country === row.country), holders = ["headOfState", "headOfGovernment"].map((office) => holderIn(world, country, office));
  const same = row.held ? row.held.some((name) => holders.some((holder) => samePerson(name, holder) || samePerson(holder, name))) : lines.length > 0 && lines.every((line) => really(line, holderIn(world, country, line.office), line.rows.length));
  if (!same) return world;
  const nextElection = row.next ? { status: "scheduled", kind: due.kind, earliestDate: row.next, latestDate: row.next } : { status: "unknown", kind: "unspecified", reason: "Next election schedule was not established by this result." };
  const next = { ...world, politicalActors: { ...world.politicalActors, byPolity: { ...world.politicalActors.byPolity } } };
  return applyPoliticalActorOperation(next, { op: "set-government", polityKey: country, patch: { nextElection }, electionResolution: { id: due.id, kind: due.kind, outcome: "held", reason: "Held on its day." } }).applied ? next : world;
};

// Whoever is to take over in a country within `days` of `date`, as things stand: [{ date, name, office }]. Only what the days would do (withRow).
export const takeOverSoon = (world, country, { date, beats, days }) => {
  if (!goesOn(beats) || !isGameDate(date) || !world?.politicalActors?.byPolity) return [];
  const to = addGameDays(date, days);
  return ABROAD.filter((line) => countryNow(world, line.country) === country).flatMap((line) => line.rows.map((row, at) => ({ row, at })).filter(({ row }) => compareGameDates(row.date, date) > 0 && until(row.date, to)).slice(0, 1)
    .filter(({ at }) => withRow(world, line, at) !== world).map(({ row }) => ({ date: row.date, name: row.name, office: line.office })));
};

// One day of the loop: the votes held on it, then whoever takes over on it. (What was done on the first day was done by the skip that ended on
// it. A game begun before this was here has what is behind it gone through once, `leadersAbroad` in the save.)
export const abroadDay = (state, { date, from, beats, fired = null }) => {
  if (!goesOn(beats) || !isGameDate(date) || !state.world?.politicalActors?.byPolity) return state;
  const first = compareGameDates(date, from) <= 0;
  if (first && state.world.leadersAbroad === true) return state;
  const falls = (row) => (first ? until(row.date, date) : row.date === date);
  let world = state.world;
  for (const row of VOTES_ABROAD) if (falls(row)) world = withVote(world, row, { beats, fired, date });
  for (const line of ABROAD) line.rows.forEach((row, at) => { if (falls(row)) world = withRow(world, line, at); });
  if (first) world = { ...world, leadersAbroad: true };
  return world === state.world ? state : { ...state, world };
};
