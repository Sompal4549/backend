import { OFFICE, PHONE, type LandingSeed } from "./types";

interface AreaInput {
  key: string;
  slug: string;
  city: string;
  /** "Ghaziabad", "Noida & Greater Noida" … as used in titles */
  label: string;
  seo: LandingSeed["seo"];
  intro: string;
  shortAnswer: string;
  places: string[];
  placesText: string;
  ghatsTitle: string;
  ghats: string;
  local: [title: string, text: string];
  faqs: LandingSeed["faqs"];
  related: LandingSeed["related"];
  areaServed: string[];
  /** Service not started in this area yet: the page says availability is confirmed on call */
  confirm?: boolean;
}

/** One area page: the parts every area shares (what we arrange, how it works) around what is specific to the place */
const area = (a: AreaInput): LandingSeed => ({
  key: a.key,
  path: `/funeral-services-${a.slug}`,
  title: `Funeral Services ${a.label}`,
  lang: "en",
  seo: a.seo,
  eyebrow: `Funeral & antim sanskar services in ${a.label}`,
  intro: a.intro,
  shortAnswer: a.shortAnswer,
  sections: [
    [
      `${a.label} me hum kya arrange karte hain?`,
      [
        "Ek hi phone call par antim sanskar ki poori taiyari:",
        "- Hearse van (shav vahan) aur ambulance, ghar ya hospital se ghat tak",
        "- Freezer box, jab rishtedaron ke aane ya raat ki wajah se der ho",
        "- Pandit ji, samagri aur vastra, aapki parampara ke hisaab se",
        "- Shamshan ghat ki coordination (lakdi ya electric)",
        "- Death certificate ke kaagaz me guidance",
        "- Asthi visarjan, terahvi, brahmin bhoj aur barsi ki planning",
      ].join("\n"),
    ],
    [`${a.label} ke kin ilaakon me service milti hai?`, `${a.placesText}\n${a.places.map((p) => `- ${p}`).join("\n")}`],
    [a.ghatsTitle, a.ghats],
    [
      "Hospital ya ghar se antim sanskar tak: kaise kaam hota hai?",
      [
        `1. Aap ${PHONE} par call karte hain aur apna pata aur zaroorat batate hain.`,
        "2. Hamari team turant hearse, freezer box ya pandit ji ki vyavastha shuru karti hai.",
        "3. Hum ghat ka samay aur kaagaz ki list aapke saath tay karte hain.",
        "4. Antim sanskar ke din sab kuch samay par aur sammaan ke saath hota hai.",
        "5. Uske baad asthi visarjan aur terahvi ki planning me bhi hum saath rehte hain.",
      ].join("\n"),
    ],
    a.local,
  ],
  place: false,
  faqs: a.faqs,
  related: a.related,
  areaServed: a.areaServed,
});

const COMMON_RELATED: LandingSeed["related"] = [
  ["Antim Sanskar & Cremation Services", "/services/cremation-antim-sanskar"],
  ["Freezer Box on Rent", "/services/freezer-box-on-rent"],
  ["Hearse Van & Shav Vahan", "/services/hearse-van-shav-vahan"],
  ["Cost Guide", "/cost-guide"],
];

const call = `Humse 24x7 sampark karein: ${PHONE}.`;

export const AREA_PAGES: LandingSeed[] = [
  area({
    key: "areaGhaziabad",
    slug: "ghaziabad",
    city: "Ghaziabad",
    label: "Ghaziabad",
    seo: {
      metaTitle: "Funeral Services in Ghaziabad, 24x7 | Moksha Voyage",
      metaDescription: `24x7 funeral services in Ghaziabad: hearse, freezer box, pandit, samagri and ghat arrangement as per Hindu tradition. Call ${PHONE}.`,
      metaKeywords: "funeral services Ghaziabad, antim sanskar services Ghaziabad, hearse van Ghaziabad, freezer box Ghaziabad, pandit for last rites Ghaziabad, shamshan ghat Ghaziabad, antim sanskar seva Ghaziabad",
      h1Tag: "Funeral & Antim Sanskar Services in Ghaziabad",
    },
    intro: "Moksha Voyage ka office Ghaziabad me hai, isliye yahan ke parivaar tak hum sabse jaldi pahunchte hain. Hospital ho ya ghar, hum hearse, freezer box, pandit aur ghat ki vyavastha ek hi call par karte hain.",
    shortAnswer: `Ghaziabad me antim sanskar ke liye ${PHONE} par call karein. Hum 24x7 hearse, freezer box, pandit, samagri aur shamshan ghat (jaise Hindon ghat) ek hi jagah se arrange karte hain.`,
    places: ["Indirapuram, Vaishali, Vasundhara aur Kaushambi", "Raj Nagar, Raj Nagar Extension aur Crossings Republik", "Mohan Nagar, Sahibabad, Kavi Nagar aur Nehru Nagar", "Loni, Muradnagar aur Modinagar ki taraf bhi, call par confirm karke"],
    placesText: "Ghaziabad ke zyadatar ilaakon me hum pahunchte hain, jaise:",
    ghatsTitle: "Ghaziabad me antim sanskar ke liye ghat",
    ghats: "Ghaziabad ka ek pramukh shamshan ghat Hindon ghat hai. Hindon ghat ki jaankari ke liye alag page dekhein. Kaun sa ghat aapke ilaake se nazdeek hai aur wahan kab antim sanskar ho sakta hai, ye hum call par aapke saath tay karte hain.",
    local: ["Ghaziabad me kya dhyan rakhein?", `Death certificate Ghaziabad nagar nigam se banta hai. Antim sanskar ke baad ghat ki parchi sambhaal ke rakhein. Hamara office: ${OFFICE}.`],
    faqs: [
      ["Ghaziabad me antim sanskar ke liye kya karna hota hai?", `Pehle death certificate ya hospital ki parchi lein, phir hearse, pandit, samagri aur shamshan ghat (jaise Hindon ghat) tay karein. Moksha Voyage ye sab ek hi phone call par 24x7 arrange karta hai: ${PHONE}.`],
      ["Kya Ghaziabad me freezer box milta hai?", "Haan, freezer box ghar ya hall tak pahunchaya jaata hai, 24x7. Rate call par saaf bataya jaata hai."],
      ["Kya aap hospital se seedha body le jaate hain?", "Haan, hum hospital se hearse arrange karte hain aur ghat tak le jaate hain."],
      ["Kya raat me antim sanskar ho sakta hai?", "Zyadatar ghat ka samay alag hota hai. Hum ghat se samay confirm karke raat ke liye freezer box aur subah ke liye hearse arrange karte hain."],
      ["Ghaziabad me terahvi aur asthi visarjan bhi arrange hota hai?", "Haan, pandit, samagri, brahmin bhoj aur Garhmukteshwar ya Haridwar me asthi visarjan."],
    ],
    related: [...COMMON_RELATED, ["Hindon Ghat, Ghaziabad", "/cremation-ground/hindon-ghat-ghaziabad"], ["Funeral Services Indirapuram", "/funeral-services-indirapuram"]],
    areaServed: ["Ghaziabad", "Indirapuram", "Vaishali", "Vasundhara", "Raj Nagar"],
  }),
  area({
    key: "areaNoida",
    slug: "noida",
    city: "Noida",
    label: "Noida",
    seo: {
      metaTitle: "Funeral Services in Noida, 24x7 | Moksha Voyage",
      metaDescription: `24x7 antim sanskar and funeral services in Noida: hearse, freezer box, pandit and Sector 94 cremation ground arrangement. Call ${PHONE}.`,
      metaKeywords: "funeral services Noida, antim sanskar services Noida, hearse van Noida, freezer box Noida, last rites services Noida, Noida Sector 94 cremation, pandit for last rites Noida",
      h1Tag: "Funeral & Antim Sanskar Services in Noida",
    },
    intro: "Noida me kisi apne ki mrityu hone par hum hospital ya ghar se hearse, freezer box, pandit aur ghat tak ki poori vyavastha karte hain. Noida ke bade hospitals aur sectors me hamari team pahunchti hai.",
    shortAnswer: `Noida me antim sanskar ke liye ${PHONE} par call karein. Hum hospital ya ghar se hearse, freezer box, pandit aur Sector 94 jaise ghat ki vyavastha 24x7 karte hain.`,
    places: ["Noida ke sabhi sector, jaise Sector 18, 62, 76, 93, 94, 135 aur 137", "Noida ke bade hospital, jaise Jaypee, Felix aur Fortis", "Noida Expressway aur Greater Noida ki taraf, call par confirm karke"],
    placesText: "Noida ke zyadatar sector aur hospitals me hum pahunchte hain:",
    ghatsTitle: "Noida me antim sanskar ke liye ghat",
    ghats: "Noida me Sector 94 ka shamshan ghat (Antim Niwas) ek pramukh sthan hai. Uski jaankari ke liye alag page dekhein. Ghat ka samay aur uplabdh vikalp (lakdi ya electric) hum call par confirm karte hain.",
    local: ["Noida me kya dhyan rakhein?", `Hospital se body ka hand-over aur death summary pehle le lein. Noida me death certificate Noida Authority ke records se banta hai; sahi prakriya ke liye sthaniya karyalay se confirm karein. ${call}`],
    faqs: [
      ["Noida me antim sanskar kahan hota hai?", "Noida me Sector 94 ka shamshan ghat (Antim Niwas) ek pramukh sthan hai. Hum aapke ilaake ke hisaab se ghat chunne me madad karte hain."],
      ["Kya Noida ke hospital se seedha hearse mil jaati hai?", "Haan, Jaypee, Felix, Fortis ya kisi bhi hospital se hum hearse arrange karte hain."],
      ["Noida me freezer box kitni der me pahunchta hai?", "Hum 24x7 freezer box bhejte hain. Pahunchne ka samay aapke sector aur traffic par nirbhar karta hai; call par aapko anuman bataya jaata hai."],
      ["Kya Noida me pandit ji milte hain?", "Haan, hum anubhavi pandit arrange karte hain, antim sanskar se terahvi tak."],
      ["Kya Noida se asthi visarjan arrange hota hai?", "Haan, Garhmukteshwar, Haridwar ya anya tirth par."],
    ],
    related: [...COMMON_RELATED, ["Noida Sector 94 Cremation Ground", "/cremation-ground/noida-sector-94"], ["Funeral Services Greater Noida", "/funeral-services-greater-noida"]],
    areaServed: ["Noida", "Greater Noida"],
  }),
  area({
    key: "areaGreaterNoida",
    slug: "greater-noida",
    city: "Greater Noida",
    label: "Greater Noida",
    seo: {
      metaTitle: "Funeral Services in Greater Noida | Moksha Voyage",
      metaDescription: `Funeral and antim sanskar services in Greater Noida and Greater Noida West: hearse, freezer box, pandit and ghat arrangement. Call ${PHONE}.`,
      metaKeywords: "funeral services Greater Noida, antim sanskar Greater Noida, hearse van Greater Noida, freezer box Greater Noida, funeral services Noida Extension, Dadri antim sanskar",
      h1Tag: "Funeral & Antim Sanskar Services in Greater Noida",
    },
    intro: "Greater Noida aur Greater Noida West me hum hearse, freezer box, pandit aur ghat ki vyavastha karte hain. Yahan doori zyada hoti hai, isliye pehle call karke apna pata batayein, hum aapko sahi samay batate hain.",
    shortAnswer: `Greater Noida me antim sanskar ke liye ${PHONE} par call karein. Hum Greater Noida, Greater Noida West aur Dadri tak hearse, freezer box, pandit aur ghat ki vyavastha 24x7 karte hain.`,
    places: ["Pari Chowk, Alpha, Beta, Gamma aur Knowledge Park", "Greater Noida West (Noida Extension) aur Gaur City", "Surajpur aur Dadri ki taraf"],
    placesText: "Greater Noida ke in ilaakon me hum service dete hain:",
    ghatsTitle: "Greater Noida me antim sanskar ke liye ghat",
    ghats: "Greater Noida aur uske aas paas ke ghat ka chunav aapke ilaake, samay aur parivaar ki parampara par nirbhar karta hai. Hum aapke saath nazdeeki shamshan ghat chunte hain aur call par uska samay confirm karte hain.",
    local: ["Greater Noida me kya dhyan rakhein?", `Distance zyada hone se freezer box ya hearse ke pahunchne ka samay badal sakta hai, isliye pehle call karke pata aur hospital ka naam batayein. ${call}`],
    faqs: [
      ["Greater Noida me antim sanskar kaise arrange karein?", `${PHONE} par call karein. Hum hearse, pandit, samagri aur ghat ek hi call par arrange karte hain.`],
      ["Kya Greater Noida West me bhi service milti hai?", "Haan, Greater Noida West aur Noida Extension ke ilaakon me hum call par confirm karke service dete hain."],
      ["Kya Dadri tak hearse jaati hai?", "Haan, Dadri aur aas paas ke gaon tak. Detail ke liye Dadri page dekhein."],
      ["Greater Noida me freezer box kab zaroori hota hai?", "Jab rishtedaar door se aa rahe ho, raat ho gayi ho ya ghat me der ho, tab freezer box lena sahi rehta hai."],
    ],
    related: [...COMMON_RELATED, ["Funeral Services Dadri", "/funeral-services-dadri"], ["Funeral Services Noida", "/funeral-services-noida"]],
    areaServed: ["Greater Noida", "Greater Noida West", "Dadri"],
  }),
  area({
    key: "areaDadri",
    slug: "dadri",
    city: "Dadri",
    label: "Dadri",
    seo: {
      metaTitle: "Antim Sanskar Services in Dadri | Moksha Voyage",
      metaDescription: `Antim sanskar services in Dadri and nearby villages: hearse, pandit, samagri and ghat arrangement as per Hindu tradition. 24x7: ${PHONE}.`,
      metaKeywords: "antim sanskar Dadri, funeral services Dadri, shav vahan Dadri, pandit Dadri, antim sanskar Greater Noida, Dadri shamshan ghat",
      h1Tag: "Antim Sanskar Services in Dadri & Nearby Villages",
    },
    intro: "Dadri aur uske aas paas ke gaon me antim sanskar ke liye hum hearse, pandit aur samagri ki vyavastha karte hain. Gaon se sheher ke ghat tak ka raasta aur samay hum pehle se tay karte hain.",
    shortAnswer: `Dadri aur aas paas ke gaon me antim sanskar ke liye ${PHONE} par call karein. Hum 24x7 hearse, pandit, samagri aur ghat ki vyavastha karte hain.`,
    places: ["Dadri aur Dadri tehsil ke gaon", "Surajpur, Bisrakh aur Jarcha ki taraf", "Greater Noida aur Ghaziabad ki seema ke gaon"],
    placesText: "Dadri aur uske aas paas me hum in ilaakon me pahunchte hain:",
    ghatsTitle: "Dadri me antim sanskar ke liye ghat",
    ghats: "Kai gaon me apna shamshan ghat hota hai. Hum parivaar ki parampara aur nazdeeki ghat ke hisaab se tay karte hain ki antim sanskar gaon me ho ya sheher ke ghat par, aur uski taiyari me madad karte hain.",
    local: ["Dadri me kya dhyan rakhein?", `Gaon ke rasto aur mausam ke hisaab se hearse ke pahunchne ka samay badal sakta hai. Isliye pehle call karke gaon ka naam aur landmark batayein. ${call}`],
    faqs: [
      ["Kya Dadri ke gaon me bhi hearse aati hai?", "Haan, hum Dadri aur aas paas ke gaon tak hearse bhejte hain. Pehle call par pata aur landmark batayein."],
      ["Dadri me antim sanskar ke liye pandit mil jaate hain?", "Haan, hum pandit aur samagri arrange karte hain."],
      ["Gaon me antim sanskar ho ya sheher ke ghat par?", "Ye parivaar ki parampara aur suvidha par nirbhar karta hai. Hum dono me madad karte hain."],
      ["Kya Dadri se asthi visarjan arrange hota hai?", "Haan, Garhmukteshwar ya Haridwar ke liye."],
    ],
    related: [...COMMON_RELATED, ["Funeral Services Greater Noida", "/funeral-services-greater-noida"], ["Asthi Visarjan", "/services/asthi-visarjan"]],
    areaServed: ["Dadri", "Greater Noida", "Surajpur"],
  }),
  area({
    key: "areaIndirapuram",
    slug: "indirapuram",
    city: "Indirapuram",
    label: "Indirapuram",
    seo: {
      metaTitle: "Funeral Services in Indirapuram | Moksha Voyage",
      metaDescription: `Funeral and antim sanskar services in Indirapuram, Vaishali and Vasundhara: hearse, freezer box, pandit and ghat. 24x7: ${PHONE}.`,
      metaKeywords: "funeral services Indirapuram, antim sanskar Indirapuram, hearse van Indirapuram, freezer box Indirapuram, funeral services Vaishali, funeral services Vasundhara",
      h1Tag: "Funeral & Antim Sanskar Services in Indirapuram",
    },
    intro: "Indirapuram, Vaishali aur Vasundhara hamare office se nazdeek hain. Society ya hospital se hum jaldi hearse, freezer box aur pandit ji ki vyavastha karte hain.",
    shortAnswer: `Indirapuram, Vaishali aur Vasundhara me antim sanskar ke liye ${PHONE} par call karein. Hum 24x7 hearse, freezer box, pandit aur ghat ek hi call par arrange karte hain.`,
    places: ["Indirapuram ke sabhi khand, jaise Gyan Khand, Shakti Khand, Niti Khand aur Ahinsa Khand", "Vaishali, Vasundhara aur Kaushambi", "Society aur apartment complex, jahan guard ko pehle batana hota hai"],
    placesText: "Indirapuram aur uske aas paas ke ilaakon me hum pahunchte hain:",
    ghatsTitle: "Indirapuram ke liye antim sanskar ke ghat",
    ghats: "Indirapuram aur Vaishali ke parivaar aam taur par Ghaziabad ke ghat chunte hain, jaise Hindon ghat. Hum nazdeeki ghat ka samay confirm karke aapko batate hain.",
    local: ["Society me kya dhyan rakhein?", `Society me hearse ya freezer box lane ke liye guard ya RWA ko pehle bata dein, taaki entry me der na ho. ${call}`],
    faqs: [
      ["Indirapuram me antim sanskar ke liye kise call karein?", `${PHONE} par Moksha Voyage ko call karein. Hum society ya hospital se hearse aur pandit ek hi call par arrange karte hain.`],
      ["Kya society me freezer box rakh sakte hain?", "Haan, ghar ya hall me rakh sakte hain. Society ki anumati ke liye guard ya RWA ko pehle bata dein."],
      ["Indirapuram ke liye nazdeeki ghat kaun sa hai?", "Zyadatar parivaar Ghaziabad ke Hindon ghat jaise ghat chunte hain. Hum samay confirm karte hain."],
      ["Kya Vaishali aur Vasundhara me bhi service hai?", "Haan, dono ilaakon me."],
    ],
    related: [...COMMON_RELATED, ["Funeral Services Ghaziabad", "/funeral-services-ghaziabad"], ["Hindon Ghat, Ghaziabad", "/cremation-ground/hindon-ghat-ghaziabad"]],
    areaServed: ["Indirapuram", "Vaishali", "Vasundhara", "Kaushambi", "Ghaziabad"],
  }),
  area({
    key: "areaDelhi",
    slug: "delhi",
    city: "Delhi",
    label: "Delhi",
    confirm: true,
    seo: {
      metaTitle: "Funeral & Antim Sanskar Services in Delhi | Moksha Voyage",
      metaDescription: `Funeral and antim sanskar services in Delhi: hearse, freezer box, pandit and ghat arrangement (Nigambodh, Lodhi Road, Punjabi Bagh). ${PHONE}.`,
      metaKeywords: "funeral services Delhi, antim sanskar services Delhi, hearse van Delhi, freezer box Delhi, Nigambodh Ghat, Lodhi Road crematorium, Punjabi Bagh crematorium, pandit for last rites Delhi",
      h1Tag: "Funeral & Antim Sanskar Services in Delhi",
    },
    intro: "Delhi me antim sanskar ke liye hum hearse, freezer box, pandit aur Nigambodh, Lodhi Road ya Punjabi Bagh jaise ghat ki vyavastha me madad karte hain. Delhi ke kis ilaake me aur kab service milegi, ye hum call par confirm karte hain.",
    shortAnswer: `Delhi me antim sanskar ke liye ${PHONE} par call karein. Hum aapke ilaake ke hisaab se hearse, freezer box, pandit aur ghat (jaise Nigambodh, Lodhi Road, Punjabi Bagh) ki availability call par confirm karte hain.`,
    places: ["East Delhi, jaise Shahdara, Preet Vihar aur Laxmi Nagar", "Central aur South Delhi ke ilaake", "West Delhi, jaise Punjabi Bagh ke aas paas", "Noida aur Ghaziabad se lagte Delhi ke ilaake"],
    placesText: "Delhi ke kai ilaakon me hum madad karte hain. Kisi bhi ilaake me availability call par confirm hoti hai:",
    ghatsTitle: "Delhi me antim sanskar ke liye ghat",
    ghats: "Delhi ke pramukh ghat me Nigambodh Ghat, Lodhi Road, Punjabi Bagh aur Ghazipur shaamil hain. Har ghat ka samay, vikalp (lakdi ya electric) aur bheed alag hoti hai. Hum aapke ilaake ke hisaab se sahi ghat chunne me madad karte hain.",
    local: ["Delhi me kya dhyan rakhein?", `Delhi me death certificate MCD, NDMC ya cantonment board se banta hai, ilaake ke hisaab se. Ghat me bheed hone par samay badal sakta hai. ${call}`],
    faqs: [
      ["Delhi me antim sanskar kahan hota hai?", "Nigambodh Ghat, Lodhi Road, Punjabi Bagh, Ghazipur jaise ghat me. Aapke ilaake ke hisaab se hum sahi ghat chunne me madad karte hain."],
      ["Kya Moksha Voyage Delhi me service deta hai?", `Delhi me service ki availability aapke ilaake aur samay ke hisaab se call par confirm hoti hai: ${PHONE}.`],
      ["Delhi me freezer box aur hearse milti hai?", "Haan, Delhi ke kai ilaakon me. Pata batakar availability confirm karein."],
      ["Delhi ke ghat me electric cremation hota hai?", "Kuch ghat me electric ka vikalp hota hai. Samay aur uplabdhta ghat par nirbhar karte hain."],
    ],
    related: [...COMMON_RELATED, ["Nigambodh Ghat", "/cremation-ground/nigambodh-ghat"], ["Ghazipur Cremation Ground", "/cremation-ground/ghazipur-delhi"]],
    areaServed: ["Delhi", "East Delhi", "Noida", "Ghaziabad"],
  }),
  area({
    key: "areaGurugram",
    slug: "gurugram",
    city: "Gurugram",
    label: "Gurugram",
    confirm: true,
    seo: {
      metaTitle: "Funeral & Antim Sanskar Services in Gurugram | Moksha Voyage",
      metaDescription: `Antim sanskar and funeral services for families in Gurugram: hearse, freezer box, pandit and ghat arrangement. Availability on call: ${PHONE}.`,
      metaKeywords: "funeral services Gurugram, antim sanskar Gurugram, hearse van Gurugram, freezer box Gurugram, pandit for last rites Gurugram, funeral services Gurgaon",
      h1Tag: "Funeral & Antim Sanskar Services in Gurugram",
    },
    intro: "Gurugram ke parivaar ke liye hum antim sanskar ki vyavastha me madad karte hain: hearse, freezer box, pandit aur ghat. Gurugram me service ki availability aapke ilaake aur samay par nirbhar karti hai, jo hum call par confirm karte hain.",
    shortAnswer: `Gurugram me antim sanskar ke liye ${PHONE} par call karein. Hum availability call par confirm karke hearse, freezer box, pandit aur ghat ki vyavastha me madad karte hain.`,
    places: ["Gurugram ke sector aur DLF ke ilaake", "Sohna Road aur Golf Course Road", "Manesar aur Delhi se lagte ilaake"],
    placesText: "Gurugram ke in ilaakon ke liye availability call par confirm hoti hai:",
    ghatsTitle: "Gurugram me antim sanskar ke liye ghat",
    ghats: "Gurugram aur uske aas paas ke shamshan ghat, ya Delhi ke ghat me se chunav aapke ilaake aur parampara par nirbhar karta hai. Hum ghat ka samay aur vikalp aapke saath tay karte hain.",
    local: ["Gurugram me kya dhyan rakhein?", `Gurugram me hospital aur ghat ki doori zyada ho sakti hai. Pehle call karke pata aur hospital ka naam batayein. ${call}`],
    faqs: [
      ["Kya Moksha Voyage Gurugram me service deta hai?", `Gurugram me availability aapke ilaake aur samay par nirbhar karti hai, jo hum call par confirm karte hain: ${PHONE}.`],
      ["Gurugram me antim sanskar kahan hota hai?", "Gurugram ke shamshan ghat ya Delhi ke ghat me. Hum aapke ilaake ke hisaab se madad karte hain."],
      ["Kya Gurugram me freezer box milta hai?", "Availability call par confirm hoti hai."],
      ["Kya Gurugram se asthi visarjan arrange hota hai?", "Haan, Garhmukteshwar ya Haridwar ke liye pandit aur vahan ki vyavastha me madad."],
    ],
    related: [...COMMON_RELATED, ["Funeral Services Delhi", "/funeral-services-delhi"], ["Asthi Visarjan", "/services/asthi-visarjan"]],
    areaServed: ["Gurugram", "Delhi NCR"],
  }),
  area({
    key: "areaLoniHapur",
    slug: "loni-hapur",
    city: "Loni, Muradnagar & Hapur",
    label: "Loni & Hapur",
    seo: {
      metaTitle: "Antim Sanskar Services in Loni & Hapur | Moksha Voyage",
      metaDescription: `Antim sanskar services in Loni, Muradnagar and Hapur: hearse, pandit, samagri and ghat arrangement as per Hindu tradition. 24x7: ${PHONE}.`,
      metaKeywords: "antim sanskar Loni, antim sanskar Hapur, funeral services Hapur, funeral services Loni, shav vahan Hapur, Muradnagar antim sanskar, Garhmukteshwar asthi visarjan",
      h1Tag: "Antim Sanskar Services in Loni, Muradnagar & Hapur",
    },
    intro: "Loni, Muradnagar, Modinagar aur Hapur ke parivaar ke liye hum hearse, pandit, samagri aur ghat ki vyavastha karte hain. Hapur ke paas Garhmukteshwar hone se asthi visarjan ki planning bhi yahan se aasaan hoti hai.",
    shortAnswer: `Loni, Muradnagar aur Hapur me antim sanskar ke liye ${PHONE} par call karein. Hum 24x7 hearse, pandit, samagri aur ghat ki vyavastha karte hain, aur Garhmukteshwar me asthi visarjan me bhi madad karte hain.`,
    places: ["Loni aur Loni Border", "Muradnagar aur Modinagar", "Hapur aur Pilkhuwa", "Garhmukteshwar ki taraf"],
    placesText: "In ilaakon me hum service dete hain (door ke gaon ke liye pehle call par confirm karein):",
    ghatsTitle: "Loni aur Hapur me antim sanskar ke liye ghat",
    ghats: "In ilaakon me kai sthaniya shamshan ghat hain, aur kuch parivaar Hindon ghat (Ghaziabad) ya Ganga ke tat par jana chunte hain. Hum nazdeeki ghat ka samay confirm karke aapko batate hain.",
    local: ["Loni aur Hapur me kya dhyan rakhein?", `Loni Ghaziabad nagar nigam ke ilaake me hai, jabki Hapur ka alag prashasan hai; death certificate ki prakriya isi hisaab se alag ho sakti hai. ${call}`],
    faqs: [
      ["Loni aur Hapur me antim sanskar kaise arrange karein?", `${PHONE} par call karein. Hum hearse, pandit, samagri aur ghat ki vyavastha karte hain.`],
      ["Kya Muradnagar aur Modinagar me bhi service milti hai?", "Haan, call par pata batakar availability confirm karein."],
      ["Hapur se Garhmukteshwar kitni door hai?", "Garhmukteshwar Hapur ke paas hi hai. Exact raasta aur samay traffic par nirbhar karta hai."],
      ["Kya Hapur me asthi visarjan arrange hota hai?", "Haan, Garhmukteshwar ya Haridwar me pandit aur vahan ke saath."],
    ],
    related: [...COMMON_RELATED, ["Garhmukteshwar Asthi Visarjan", "/cremation-ground/garhmukteshwar"], ["Funeral Services Ghaziabad", "/funeral-services-ghaziabad"]],
    areaServed: ["Loni", "Muradnagar", "Hapur", "Modinagar", "Garhmukteshwar"],
  }),
];
