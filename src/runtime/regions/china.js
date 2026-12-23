/*! Open Historia — China's provinces in January 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Real figures, each looked up (Claude A, 23 December 2026; the shape is britain.js's):
//   people  the middle of 2015, the National Bureau of Statistics, by "List of Chinese administrative divisions by GDP per capita"
//           (Wikipedia, as it stood in 2016); Hong Kong and Macau, their own census offices, end of 2015
//   made    what each made a head in 2015, yuan, the same table; in pounds so that all of them come to what the World Bank has for China
//           (countryFacts.js). Hong Kong and Macau, the World Bank's in dollars
//   out     nobody publishes a figure by province that can be believed (the "registered" one leaves out most of those out of work), so
//           it is the country's own for all. Hong Kong's and Macau's are theirs
// One party, so nobody is said to back another.
export const CHINA = Object.freeze({
  country: "China", capital: "Beijing",
  provinces: {
    Guangdong: { people: 107.86e6, out: 4.6, made: 7796, towns: "Guangzhou, Shenzhen, Dongguan" },
    Shandong: { people: 98.18e6, out: 4.6, made: 7411, towns: "Jinan, Qingdao, Yantai" },
    Henan: { people: 94.58e6, out: 4.6, made: 4519, towns: "Zhengzhou, Luoyang" },
    Sichuan: { people: 81.72e6, out: 4.6, made: 4254, towns: "Chengdu, Mianyang" },
    Jiangsu: { people: 79.68e6, out: 4.6, made: 10162, towns: "Nanjing, Suzhou, Xuzhou" },
    Hebei: { people: 74.04e6, out: 4.6, made: 4649, towns: "Shijiazhuang, Tangshan, Baoding" },
    Hunan: { people: 67.6e6, out: 4.6, made: 4962, towns: "Changsha, Hengyang" },
    Anhui: { people: 61.13e6, out: 4.6, made: 4157, towns: "Hefei, Huainan" },
    Hubei: { people: 58.34e6, out: 4.6, made: 5850, towns: "Wuhan, Yichang" },
    Zhejiang: { people: 55.23e6, out: 4.6, made: 8967, towns: "Hangzhou, Ningbo, Wenzhou" },
    Guangxi: { people: 47.75e6, out: 4.6, made: 4064, towns: "Nanning, Guilin, Liuzhou" },
    Yunnan: { people: 47.28e6, out: 4.6, made: 3351, towns: "Kunming, Lijiang" },
    Jiangxi: { people: 45.54e6, out: 4.6, made: 4241, towns: "Nanchang, Ganzhou" },
    Liaoning: { people: 43.87e6, out: 4.6, made: 7567, towns: "Shenyang, Dalian" },
    Heilongjiang: { people: 38.33e6, out: 4.6, made: 4545, towns: "Harbin, Daqing, Qiqihar" },
    Fujian: { people: 38.23e6, out: 4.6, made: 7849, towns: "Fuzhou, Xiamen, Quanzhou" },
    Shaanxi: { people: 37.84e6, out: 4.6, made: 5546, towns: "Xi'an, Baoji" },
    Shanxi: { people: 36.56e6, out: 4.6, made: 4044, towns: "Taiyuan, Datong" },
    Guizhou: { people: 35.19e6, out: 4.6, made: 3447, towns: "Guiyang, Zunyi" },
    Chongqing: { people: 30.04e6, out: 4.6, made: 6043, towns: "A city of thirty million, and its hills" },
    Jilin: { people: 27.53e6, out: 4.6, made: 5988, towns: "Changchun, Jilin City" },
    Gansu: { people: 25.95e6, out: 4.6, made: 3022, towns: "Lanzhou, Jiuquan" },
    "Inner Mongolia": { people: 25.08e6, out: 4.6, made: 8304, towns: "Hohhot, Baotou" },
    Shanghai: { people: 24.2e6, out: 4.6, made: 11911, towns: "The biggest city" },
    Xinjiang: { people: 23.29e6, out: 4.6, made: 4623, towns: "Urumqi, Kashgar" },
    Beijing: { people: 21.61e6, out: 4.6, made: 12274, towns: "The capital" },
    Tianjin: { people: 15.32e6, out: 4.6, made: 12468, towns: "The port of Beijing" },
    Hainan: { people: 9.07e6, out: 4.6, made: 4714, towns: "Haikou, Sanya, and the islands to the south" },
    "Hong Kong": { people: 7.29e6, out: 3.3, made: 31424, towns: "Its own laws, money and border" },
    Ningxia: { people: 6.65e6, out: 4.6, made: 5059, towns: "Yinchuan, Wuzhong" },
    Qinghai: { people: 5.86e6, out: 4.6, made: 4764, towns: "Xining, and the high plateau" },
    Tibet: { people: 3.21e6, out: 4.6, made: 3695, towns: "Lhasa" },
    Macau: { people: 0.64e6, out: 1.8, made: 53311, towns: "Its own laws, and forty casinos" },
  },
  // Other names a place in it goes by, and cities the map has not drawn.
  names: {
    Tibet: ["Xizang", "Lhasa"], Xinjiang: ["Urumqi", "Kashgar", "Hotan"], Guangdong: ["Canton", "Shenzhen", "Pearl River Delta"], "Inner Mongolia": ["Nei Mongol", "Hohhot", "Ordos"],
    "Hong Kong": ["Victoria", "New Territories"], Macau: ["Macao"], Hainan: ["Sansha", "Spratly Islands", "Paracel Islands"], Shandong: ["Jinan"], Fujian: ["Xiamen"], Hunan: ["Changsha"],
    Shaanxi: ["Xian"], Guangxi: ["Nanning"], Henan: ["Luoyang", "Kaifeng"], Shanxi: ["Datong"], Anhui: ["Hefei"], Ningxia: ["Yinchuan"],
  },
  votes: {},
});
