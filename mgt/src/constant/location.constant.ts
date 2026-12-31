// Approximate neighbourhood centres for aggregate reporting, never member coordinates.
type Region = { name: string; lat: number; lng: number; areas: string[] };

function region(name: string, lat: number, lng: number, areas: string): Region {
  return { name, lat, lng, areas: [name, ...areas.split("|")] };
}

export const locations: Record<string, Region[]> = {
  Mumbai: [
    region("Colaba", 18.914, 72.826, "Cuffe Parade|Navy Nagar|Apollo Bunder|Churchgate|Nariman Point"),
    region("Fort", 18.934, 72.835, "Kala Ghoda|Ballard Estate|Marine Lines|Marine Drive|Dhobi Talao|CST|Mantralaya"),
    region("Girgaon", 18.956, 72.817, "Charni Road|Chowpatty|Grant Road|Opera House|Khetwadi|Thakurdwar|Kalbadevi|Bhuleshwar"),
    region("Malabar Hill", 18.956, 72.799, "Walkeshwar|Nepean Sea Road|Kemps Corner|Breach Candy|Cumballa Hill|Peddar Road"),
    region("Byculla", 18.977, 72.834, "Mazgaon|Dockyard Road|Reay Road|Sandhurst Road|Nagpada|Madanpura|Chinchpokli|Agripada|Mahalaxmi|Mumbai Central"),
    region("Dongri", 18.957, 72.838, "Masjid Bunder|Mandvi|Umerkhadi|Pydhonie|Bhendi Bazaar|Crawford Market|Mohammed Ali Road"),
    region("Worli", 19.015, 72.817, "Worli Sea Face|Prabhadevi|Haji Ali|Mahalakshmi|Bharat Nagar|B D D Chawl"),
    region("Lower Parel", 18.998, 72.831, "Parel|Elphinstone Road|Lalbaug|Currey Road|Cotton Green|Sewri|Ghodapdeo|Jacob Circle"),
    region("Dadar", 19.018, 72.843, "Dadar East|Dadar West|Shivaji Park|Hindu Colony|Bhoiwada|Naigaon Dadar|Five Gardens"),
    region("Matunga", 19.027, 72.855, "Matunga East|Matunga West|Mahim|Mahim West|Mahim East|King's Circle|Wadala|Wadala East|Wadala West|Antop Hill"),
    region("Sion", 19.042, 72.862, "Dharavi|Sion East|Sion West|Chunabhatti|Koliwada|Pratiksha Nagar|GTB Nagar"),
    region("Bandra", 19.06, 72.836, "Bandra East|Bandra West|Pali Hill|Bandra Kurla Complex|BKC|Kalanagar|Bandra Reclamation|Carter Road|Bandra Bandstand"),
    region("Khar", 19.073, 72.838, "Khar East|Khar West|Khar Danda|Santacruz|Santacruz East|Santacruz West|Vakola|Kalina|Kole Kalyan"),
    region("Vile Parle", 19.1, 72.847, "Vile Parle East|Vile Parle West|Juhu|JVPD|Juhu Tara|Irla|Sahar"),
    region("Andheri East", 19.117, 72.865, "Andheri|Chakala|Marol|MIDC|SEEPZ|Saki Naka|Sakinaka|JB Nagar|Sher-e-Punjab|Gundavali|Kondivita"),
    region("Andheri West", 19.13, 72.827, "Versova|Lokhandwala|Oshiwara|Four Bungalows|Seven Bungalows|DN Nagar|Azad Nagar|Veera Desai Road"),
    region("Jogeshwari", 19.139, 72.85, "Jogeshwari East|Jogeshwari West|Behram Baug|Majas|Shyam Nagar|Ram Mandir"),
    region("Goregaon", 19.165, 72.849, "Goregaon East|Goregaon West|Aarey Colony|Film City|Motilal Nagar|Bangur Nagar|Gokuldham|Dindoshi|Yashodham"),
    region("Malad", 19.187, 72.849, "Malad East|Malad West|Mindspace|Evershine Nagar|Malvani|Madh Island|Marve|Aksa|Kurar Village|Chincholi Bunder"),
    region("Kandivali", 19.205, 72.851, "Kandivali East|Kandivali West|Thakur Village|Thakur Complex|Lokhandwala Township|Mahavir Nagar|Charkop|Dahanukar Wadi|Samata Nagar"),
    region("Borivali", 19.231, 72.857, "Borivali East|Borivali West|Gorai|IC Colony|Eksar|Shimpoli|Magathane|Mandapeshwar|Yogi Nagar|Gorai Village"),
    region("Dahisar", 19.25, 72.859, "Dahisar East|Dahisar West|Kandarpada|Rawalpada|Anand Nagar|Ketkipada"),
    region("Kurla", 19.066, 72.88, "Kurla East|Kurla West|Nehru Nagar|Kamani|Bail Bazar|Vidyavihar|Vidyavihar East|Vidyavihar West|Kohinoor City"),
    region("Chembur", 19.052, 72.899, "Chembur East|Chembur West|Tilak Nagar|Shell Colony|Diamond Garden|Chembur Camp|Sindhi Society|Mysore Colony|RCF|Mahul"),
    region("Govandi", 19.055, 72.915, "Mankhurd|Deonar|Trombay|Cheeta Camp|Anushakti Nagar|Shivaji Nagar|Mandala"),
    region("Ghatkopar", 19.086, 72.909, "Ghatkopar East|Ghatkopar West|Pant Nagar|Garodia Nagar|Rajawadi|Asalpha|Jagruti Nagar|Amrut Nagar|Gaurishankar Wadi"),
    region("Powai", 19.119, 72.906, "Hiranandani Gardens|IIT Bombay|Chandivali|Tunga Village|Raheja Vihar"),
    region("Vikhroli", 19.111, 72.928, "Vikhroli East|Vikhroli West|Kannamwar Nagar|Tagore Nagar|Parksite|Godrej Colony"),
    region("Bhandup", 19.144, 72.938, "Bhandup East|Bhandup West|Kanjurmarg|Kanjurmarg East|Kanjurmarg West|Nahur|Tembhipada|Sonapur"),
    region("Mulund", 19.172, 72.956, "Mulund East|Mulund West|Mulund Colony|Airoli Bridge Road|Veena Nagar|Sambhaji Nagar"),
  ],
  Thane: [
    region("Thane West", 19.196, 72.975, "Naupada|Panchpakhadi|Tembhi Naka|Talao Pali|Khopat|Uthalsar|Charai|Jambli Naka|Teen Hath Naka|Louis Wadi"),
    region("Thane East", 19.184, 72.977, "Kopri|Koliwada|Anand Nagar East|Bara Bungalow"),
    region("Wagle Estate", 19.196, 72.95, "Vartak Nagar|Lokmanya Nagar|Kisan Nagar|Savarkar Nagar|Rayla Devi|Upvan|Shastri Nagar"),
    region("Majiwada", 19.216, 72.98, "Balkum|Kapurbawdi|Kolshet|Kolshet Road|Manpada|Dhokali|Brahmand|Vasant Vihar|Pokhran Road|Patlipada"),
    region("Ghodbunder Road", 19.256, 72.968, "Waghbil|Hiranandani Estate|Kasarvadavali|Owale|Gaimukh|Bhayandarpada|Anand Nagar|Kavesar|Kolshet Creek"),
    region("Kalwa", 19.2, 73.003, "Kalwa East|Kalwa West|Kharegaon|Parsik Nagar|Vitawa|Kharigaon"),
    region("Mumbra", 19.176, 73.023, "Kausa|Amrut Nagar|Dargah Road|Shilphata|Daighar|Reti Bunder"),
    region("Diva", 19.189, 73.042, "Diva East|Diva West|Dativali|Agasan|Bharat Gear|Khardi|Sabegaon"),
  ],
  "Navi Mumbai": [
    region("Airoli", 19.157, 72.999, "Digha|Dighe|Rabale|Gothivali|Airoli Sector 8"),
    region("Ghansoli", 19.126, 73.002, "Kopar Khairane|Koparkhairane|Mahape|Talavali|Bonkode"),
    region("Vashi", 19.077, 72.998, "Sanpada|Turbhe|Juinagar|APMC|Palm Beach Road|Sector 17"),
    region("Nerul", 19.033, 73.019, "Seawoods|Nerul East|Nerul West|Shiravane|Darave|Karave|NRI Colony"),
    region("CBD Belapur", 19.021, 73.039, "Belapur|Belapur Village|Shahbaz|Parsik Hill"),
    region("Kharghar", 19.05, 73.07, "Kharghar Sector 35|Owe|Taloja|Taloja Phase 1|Taloja Phase 2|Ranjanpada"),
    region("Ulwe", 18.975, 73.027, "Bamandongri|Kharkopar|Belpada|Wahal"),
    region("Kamothe", 19.016, 73.096, "Kalamboli|Khandeshwar|Mansarovar|Roadpali"),
  ],
  Panvel: [
    region("New Panvel", 18.995, 73.122, "Old Panvel|Panvel East|Panvel West|Khanda Colony|Adai|Sukapur|Palaspe|Karanjade|Vichumbe|Usarli"),
    region("Kalamboli", 19.034, 73.106, "Taloja|Kamothe|Kharghar|Roadpali|Khandeshwar|Mansarovar|Nere|Navade|Kalundre"),
    region("Ulwe", 18.975, 73.027, "Pushpak Nagar|Bamandongri|Kharkopar|Dapoli|Wahal"),
  ],
  Kalyan: [
    region("Kalyan West", 19.244, 73.13, "Khadakpada|Gandhare|Adharwadi|Rambaug|Chikan Ghar|Wayle Nagar|Shahad|Godrej Hill|Gauripada|Gandhari"),
    region("Kalyan East", 19.224, 73.143, "Kolsewadi|Katemanivali|Chakki Naka|Tisgaon|Lokgram|Nandivali|Malang Road|Vitthalwadi"),
    region("Titwala", 19.296, 73.207, "Ambivli|Mohane|Manda|Atali|Khadavali"),
  ],
  Dombivli: [
    region("Dombivli East", 19.214, 73.092, "Phadke Road|MIDC|Tilak Nagar|Pendse Nagar|Manpada|Gograswadi|Tukaram Nagar|Thakurli|Patharli"),
    region("Dombivli West", 19.222, 73.079, "Vishnu Nagar|Umesh Nagar|Kopar|Mothagaon|Garibachawada|Devi Chowk"),
    region("Palava", 19.16, 73.078, "Lodha Palava|Nilje|Dombivli MIDC|Dawdi|Katai|Dombivli Shil Road"),
  ],
  "Mira-Bhayandar": [
    region("Mira Road", 19.282, 72.865, "Mira Road East|Mira Road West|Mira Village|Kashimira|Shanti Nagar|Beverly Park|Kanakia|GCC Club|Hatkesh"),
    region("Bhayandar", 19.31, 72.855, "Bhayandar East|Bhayandar West|Uttan|Navghar|Rai|Murdha|Bhayandar Phatak"),
  ],
  Vasai: [region("Vasai West", 19.37, 72.82, "Vasai East|Vasai Road|Vasai Gaon|Vasant Nagari|Manickpur|Evershine City|Naigaon|Naigaon East|Naigaon West|Sativali|Waliv|Papdy")],
  "Nala Sopara": [region("Nalasopara East", 19.417, 72.82, "Nalasopara West|Nala Sopara East|Nala Sopara West|Tulinj|Achole|Moregaon|Sopara Village")],
  Virar: [region("Virar West", 19.457, 72.804, "Virar East|Agashi|Arnala|Bolinj|Global City|Chikhal Dongari|Chandansar|Vaitarna")],
  Bhiwandi: [region("Bhiwandi City", 19.3, 73.06, "Nizampur|Kamatghar|Kalher|Anjurphata|Dapode|Mankoli|Kongaon|Padgha|Dhamankar Naka|Kasheli|Purna|Temghar")],
  Ulhasnagar: [region("Ulhasnagar Camp 1", 19.222, 73.164, "Camp 2|Camp 3|Camp 4|Camp 5|Shanti Nagar|Bhatia Chowk|Gol Maidan|Shahad|Vitthalwadi")],
  Ambernath: [region("Ambernath East", 19.205, 73.19, "Ambernath West|Ambarnath East|Ambarnath West|Chikhloli|Shivaji Nagar|Anand Nagar MIDC|Pale Gaon")],
  Badlapur: [region("Badlapur East", 19.166, 73.238, "Badlapur West|Kulgaon|Kharvai|Katrap|Belavali|Manjarli|Shirgaon|Barrage Road")],
  Uran: [region("Uran Town", 18.878, 72.94, "Dronagiri|Bokadvira|JNPT|Nhava Sheva|Chirner|Jasai|Jaskhar|Karanja")],
  Karjat: [region("Karjat Town", 18.91, 73.323, "Neral|Bhivpuri|Kadav|Shelu|Vangani|Chowk|Mudre")],
  Khopoli: [region("Khopoli Town", 18.786, 73.345, "Khalapur|Khandala Ghat|Shilphata|Khopoli MIDC|Lohop")],
  Matheran: [region("Matheran Market", 18.986, 73.27, "Dasturi Naka|Aman Lodge|Charlotte Lake")],
  Pen: [region("Pen Town", 18.737, 73.096, "Wadkhal|Hamrapur|Vashi|Shirki")],
  Alibaug: [region("Alibaug Town", 18.642, 72.873, "Kihim|Nagaon|Revdanda|Mandwa|Awas|Akshi|Varsoli|Chaul")],
  Palghar: [region("Palghar East", 19.696, 72.77, "Palghar West|Boisar|Satpati|Kelva|Manor|Saphale|Mahim|Shirgaon")],
};

export const cities = Object.keys(locations);
const normalize = (value: string) => value.trim().replace(/[\s-]+/g, " ").toLowerCase();
const aliases = new Map([
  ["dombivali", "Dombivli"], ["ambarnath", "Ambernath"], ["nallasopara", "Nala Sopara"],
  ["nalasopara", "Nala Sopara"], ["bombay", "Mumbai"], ["alibag", "Alibaug"],
]);
export const cityName = (value: string) => aliases.get(normalize(value)) ?? cities.find(city => normalize(city) === normalize(value));
export const regionsFor = (city: string) => locations[cityName(city) ?? ""] ?? [];
export const areasFor = (city: string) => regionsFor(city).flatMap(r => r.areas).sort();
export const regionFor = (city: string, area: string) => regionsFor(city).find(r =>
  r.areas.some(name => normalize(name) === normalize(area)));
