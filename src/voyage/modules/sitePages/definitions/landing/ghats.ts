import { PHONE, type LandingSeed } from "./types";

interface GhatInput {
  key: string;
  slug: string;
  name: string;
  seo: LandingSeed["seo"];
  eyebrow: string;
  intro: string;
  shortAnswer: string;
  about: [title: string, text: string];
  reach: string;
  /** Extra section specific to the place */
  extra?: [title: string, text: string];
  faqs: LandingSeed["faqs"];
  related: LandingSeed["related"];
  areaServed: string[];
}

const ghat = (g: GhatInput): LandingSeed => ({
  key: g.key,
  path: `/cremation-ground/${g.slug}`,
  title: g.name,
  lang: "en",
  seo: g.seo,
  eyebrow: g.eyebrow,
  intro: g.intro,
  shortAnswer: g.shortAnswer,
  sections: [
    g.about,
    [
      `${g.name}: wood ya electric?`,
      [
        "Ghat par antim sanskar ke vikalp (lakdi ya electric), samay aur bheed badalte rehte hain.",
        `Isliye hum har baar ghat se taaza jaankari lekar aapko batate hain, aur aapki parampara ke hisaab se vikalp chunne me madad karte hain: ${PHONE}.`,
      ].join("\n"),
    ],
    [`${g.name} kaise pahunchein?`, g.reach],
    ...(g.extra ? [g.extra] : []),
    [
      "Antim sanskar ke din hum kya karte hain?",
      [
        "1. Hospital ya ghar se hearse ke saath parivaar ko ghat tak le jaate hain.",
        "2. Pandit ji aur samagri ghat par pahunchate hain.",
        "3. Ghat ki parchi aur kaagaz ki jaankari dete hain.",
        "4. Dahan ke baad asthi sanchayan aur visarjan ki planning me saath rehte hain.",
      ].join("\n"),
    ],
  ],
  place: true,
  faqs: g.faqs,
  related: g.related,
  areaServed: g.areaServed,
});

const RELATED: LandingSeed["related"] = [
  ["Antim Sanskar & Cremation Services", "/services/cremation-antim-sanskar"],
  ["Hearse Van & Shav Vahan", "/services/hearse-van-shav-vahan"],
  ["Asthi Visarjan", "/services/asthi-visarjan"],
];

export const GHAT_PAGES: LandingSeed[] = [
  ghat({
    key: "ghatHindon",
    slug: "hindon-ghat-ghaziabad",
    name: "Hindon Ghat, Ghaziabad",
    seo: {
      metaTitle: "Hindon Ghat Cremation in Ghaziabad | Moksha Voyage",
      metaDescription: `Hindon Ghat cremation in Ghaziabad: wood or electric options, how to reach and our antim sanskar service with pandit and hearse. ${PHONE}.`,
      metaKeywords: "Hindon ghat cremation Ghaziabad, Hindon ghat Ghaziabad, Hindon shamshan ghat, cremation ground Ghaziabad, antim sanskar Hindon ghat, Ghaziabad shamshan ghat",
      h1Tag: "Hindon Ghat Cremation Ground, Ghaziabad",
    },
    eyebrow: "Cremation ground in Ghaziabad",
    intro: "Hindon ghat Ghaziabad ke pramukh shamshan ghat me se ek hai, jo Hindon nadi ke kinare hai. Is page par aapko ghat ke baare me jaankari aur hamari service ke baare me batate hain.",
    shortAnswer: `Hindon ghat Ghaziabad ka ek pramukh shamshan ghat hai. Wahan antim sanskar ke liye hearse, pandit, samagri aur ghat ki vyavastha Moksha Voyage ek hi call par karta hai: ${PHONE}.`,
    about: ["Hindon ghat ke baare me", "Hindon ghat par Ghaziabad aur aas paas ke parivaar antim sanskar karte hain. Yahan lakdi se antim sanskar ki parampara hai, aur kuch parivaar dusre vikalp bhi poochte hain. Samay aur suvidhayein badal sakti hain, isliye jaane se pehle confirm karein."],
    reach: "Aap Google Maps par 'Hindon ghat Ghaziabad' search kar sakte hain. Agar aap hamari hearse ke saath ja rahe hain to hum seedha ghat tak le jaate hain, aur raasta batane ki zarurat nahi padti.",
    faqs: [
      ["Hindon ghat par antim sanskar kaise hota hai?", "Ghat par pandit ji ke saath vidhi, chita ya electric vikalp aur mukhagni hoti hai. Hum hearse, pandit aur samagri ke saath poori vyavastha karte hain."],
      ["Hindon ghat ka timing kya hai?", "Samay badal sakta hai, isliye hum call par taaza jaankari dete hain: +91 9220147229."],
      ["Kya Hindon ghat par electric cremation hota hai?", "Vikalp aur uplabdhta ghat par nirbhar karte hain. Hum ghat se confirm karke batate hain."],
      ["Kya aap Hindon ghat tak hearse bhejte hain?", "Haan, ghar ya hospital se seedha ghat tak."],
    ],
    related: [...RELATED, ["Funeral Services Ghaziabad", "/funeral-services-ghaziabad"]],
    areaServed: ["Ghaziabad", "Indirapuram", "Vaishali"],
  }),
  ghat({
    key: "ghatNoidaSector94",
    slug: "noida-sector-94",
    name: "Noida Sector 94 Cremation Ground",
    seo: {
      metaTitle: "Noida Sector 94 Cremation Ground | Moksha Voyage",
      metaDescription: `Noida Sector 94 cremation ground (Antim Niwas): how to reach, options and our antim sanskar service with pandit and hearse. ${PHONE}.`,
      metaKeywords: "Noida Sector 94 cremation ground, Sector 94 Noida shamshan ghat, Antim Niwas Noida, cremation Noida, antim sanskar Noida, Noida shamshan ghat",
      h1Tag: "Noida Sector 94 Cremation Ground (Antim Niwas)",
    },
    eyebrow: "Cremation ground in Noida",
    intro: "Noida me Sector 94 ka shamshan ghat, jise Antim Niwas ke naam se bhi jaana jaata hai, Noida ke parivaar ke liye ek pramukh sthan hai. Yahan antim sanskar ke liye hum poori vyavastha me madad karte hain.",
    shortAnswer: `Noida Sector 94 ka shamshan ghat (Antim Niwas) Noida ka ek pramukh antim sanskar sthal hai. Hearse, pandit, samagri aur ghat ki vyavastha Moksha Voyage ek hi call par karta hai: ${PHONE}.`,
    about: ["Sector 94 ke ghat ke baare me", "Noida ke kai parivaar antim sanskar ke liye Sector 94 ke ghat ka chunav karte hain. Yahan ke vikalp, samay aur niyam badal sakte hain, isliye jaane se pehle confirm karna zaroori hai."],
    reach: "Google Maps par 'Noida Sector 94 cremation ground' ya 'Antim Niwas Noida' search karein. Hamari hearse ke saath aap seedha ghat tak pahunch sakte hain.",
    faqs: [
      ["Noida Sector 94 ka shamshan ghat kahan hai?", "Noida ke Sector 94 me. Aap Google Maps par search kar sakte hain, ya hamari hearse ke saath seedha ja sakte hain."],
      ["Kya Sector 94 me antim sanskar ki booking karni padti hai?", "Samay aur niyam ghat par nirbhar karte hain. Hum call par confirm karke aapko batate hain."],
      ["Kya Noida ke hospital se seedha Sector 94 le ja sakte hain?", "Haan, hum Jaypee, Felix, Fortis ya kisi bhi hospital se hearse arrange karte hain."],
      ["Kya yahan pandit aur samagri mil jaati hai?", "Hum pandit aur samagri arrange karte hain, taaki aapko kuch alag se na dhundhna pade."],
    ],
    related: [...RELATED, ["Funeral Services Noida", "/funeral-services-noida"]],
    areaServed: ["Noida", "Greater Noida"],
  }),
  ghat({
    key: "ghatGarhmukteshwar",
    slug: "garhmukteshwar",
    name: "Garhmukteshwar",
    seo: {
      metaTitle: "Garhmukteshwar Asthi Visarjan & Cremation | Moksha Voyage",
      metaDescription: `Garhmukteshwar asthi visarjan and cremation on the Ganga: vidhi, route from Delhi NCR and pandit arrangement. Call ${PHONE}.`,
      metaKeywords: "Garhmukteshwar asthi visarjan, Garhmukteshwar cremation, Garhmukteshwar ghat, asthi visarjan Ganga Delhi NCR, Garhmukteshwar pandit, Garhmukteshwar route from Delhi",
      h1Tag: "Garhmukteshwar: Asthi Visarjan & Cremation on the Ganga",
    },
    eyebrow: "Ganga ghat near Delhi NCR",
    intro: "Garhmukteshwar, Hapur zile me Ganga ke kinare, Delhi NCR ka sabse nazdeeki prasiddh tirth hai jahan asthi visarjan aur kai parivaar antim sanskar bhi karte hain.",
    shortAnswer: `Garhmukteshwar Delhi NCR ke nazdeek Ganga ka ek pramukh ghat hai jahan pandit ji ke saath asthi visarjan hota hai. Pandit, kalash, samagri aur vahan hum arrange karte hain: ${PHONE}.`,
    about: ["Garhmukteshwar kyun chuna jaata hai?", "Delhi NCR ke parivaar ke liye ye Haridwar se kaafi nazdeek hai. Isliye yahan asthi visarjan ke liye bahut parivaar aate hain. Kuch parivaar yahin Ganga ke tat par antim sanskar bhi karte hain."],
    reach: "Delhi NCR se Garhmukteshwar road se kuch ghanton ka raasta hai. Traffic aur mausam ke hisaab se samay badal sakta hai. Hum aapke liye vahan, pandit aur samay ki planning karte hain, taaki aapko raaste ki chinta na ho.",
    extra: ["Asthi visarjan ki vidhi yahan", "Pandit ji sankalp aur mantr ke saath asthi ko Ganga me pravah karwate hain. Iske baad snan aur tarpan hota hai. Poori vidhi ke liye asthi visarjan ka guide dekhein."],
    faqs: [
      ["Garhmukteshwar me asthi visarjan kaise hota hai?", "Pandit ji sankalp aur mantr ke saath asthi Ganga me pravah karwate hain, phir snan aur tarpan hota hai."],
      ["Delhi NCR se Garhmukteshwar kaise jaayein?", "Road se, kuch ghanton ka raasta. Hum vahan arrange karte hain. Samay traffic par nirbhar karta hai."],
      ["Kya Garhmukteshwar me pandit pehle se book karna padta hai?", "Behtar hai karna. Hum pandit arrange karte hain."],
      ["Kya yahan antim sanskar bhi hota hai?", "Kuch parivaar Ganga ke tat par antim sanskar karte hain. Ghat ki vyavastha hum call par confirm karte hain."],
    ],
    related: [["Asthi Visarjan", "/services/asthi-visarjan"], ["Garhmukteshwar Me Asthi Visarjan: Guide", "/blog/garhmukteshwar-me-asthi-visarjan"], ["Brajghat", "/cremation-ground/brajghat"], ["Funeral Services Loni & Hapur", "/funeral-services-loni-hapur"]],
    areaServed: ["Garhmukteshwar", "Hapur", "Delhi NCR"],
  }),
  ghat({
    key: "ghatBrajghat",
    slug: "brajghat",
    name: "Brajghat",
    seo: {
      metaTitle: "Brajghat Cremation Ground & Ganga Ghat | Moksha Voyage",
      metaDescription: `Brajghat on the Ganga near Garhmukteshwar: cremation ground, asthi visarjan, route from Delhi NCR and our arrangement. Call ${PHONE}.`,
      metaKeywords: "Brajghat cremation ground, Brajghat Ganga ghat, Brijghat Garhmukteshwar, Brajghat asthi visarjan, Brajghat route from Delhi, Brajghat pandit",
      h1Tag: "Brajghat Cremation Ground & Ganga Ghat",
    },
    eyebrow: "Ganga ghat near Garhmukteshwar",
    intro: "Brajghat (Brijghat) Ganga ke kinare Garhmukteshwar kshetra ke paas ek jaana-maana ghat hai, jahan antim sanskar aur asthi visarjan dono kiye jaate hain.",
    shortAnswer: `Brajghat Ganga ke kinare ek ghat hai jahan antim sanskar aur asthi visarjan kiye jaate hain. Vahan pandit, samagri aur vahan ki vyavastha Moksha Voyage karta hai: ${PHONE}.`,
    about: ["Brajghat ke baare me", "Brajghat par Delhi NCR aur uske aas paas ke parivaar aate hain. Yahan ke vikalp, samay aur suvidhayein mausam aur mele ke din ke hisaab se badal sakti hain, isliye jaane se pehle confirm karein."],
    reach: "Brajghat Delhi NCR se road ke raaste kuch ghanton ki doori par hai. Hum aapke liye vahan, pandit aur samay ki planning karte hain. Sahi route aur samay jaane se pehle hum aapko batate hain.",
    faqs: [
      ["Brajghat kahan hai?", "Ganga ke kinare, Garhmukteshwar kshetra ke paas (Hapur zila). Sahi pata aur route hum call par batate hain."],
      ["Kya Brajghat par asthi visarjan hota hai?", "Haan, pandit ji ke saath. Hum pandit aur samagri arrange karte hain."],
      ["Kya Brajghat par antim sanskar hota hai?", "Kuch parivaar yahan antim sanskar karte hain. Ghat ki vyavastha aur vikalp hum call par confirm karte hain."],
      ["Delhi NCR se Brajghat kaise jaayein?", "Road se. Hum vahan arrange karte hain."],
    ],
    related: [...RELATED, ["Garhmukteshwar", "/cremation-ground/garhmukteshwar"]],
    areaServed: ["Garhmukteshwar", "Hapur", "Delhi NCR"],
  }),
  ghat({
    key: "ghatGhazipur",
    slug: "ghazipur-delhi",
    name: "Ghazipur Cremation Ground, Delhi",
    seo: {
      metaTitle: "Ghazipur Cremation Ground, Delhi | Moksha Voyage",
      metaDescription: `Ghazipur cremation ground in East Delhi: how to reach, options and our antim sanskar arrangement with hearse and pandit. Call ${PHONE}.`,
      metaKeywords: "Ghazipur cremation ground, Ghazipur shamshan ghat Delhi, Ghazipur crematorium, East Delhi cremation ground, antim sanskar Ghazipur, cremation Delhi",
      h1Tag: "Ghazipur Cremation Ground, East Delhi",
    },
    eyebrow: "Cremation ground in East Delhi",
    intro: "Ghazipur ka shamshan ghat East Delhi me hai, aur Ghaziabad tatha Noida se lage Delhi ke parivaar ke liye ek aam vikalp hai.",
    shortAnswer: `Ghazipur ka shamshan ghat East Delhi me hai. Wahan antim sanskar ke liye hearse, pandit aur samagri ki vyavastha hum aapke ilaake ke hisaab se call par confirm karte hain: ${PHONE}.`,
    about: ["Ghazipur ghat ke baare me", "Ghazipur ghat par East Delhi ke parivaar antim sanskar karte hain. Yahan ke vikalp, samay aur bheed badal sakti hain, isliye jaane se pehle confirm karna zaroori hai."],
    reach: "Google Maps par 'Ghazipur cremation ground' search karein. Ghaziabad aur Noida se ye Delhi ke raaste kaafi nazdeek hai. Hum hearse ke saath aapko seedha ghat tak le jaate hain.",
    faqs: [
      ["Ghazipur shamshan ghat kahan hai?", "East Delhi me Ghazipur ilaake me. Aap Google Maps par search kar sakte hain."],
      ["Kya Ghaziabad se Ghazipur ghat tak hearse jaati hai?", "Haan, Ghaziabad aur Noida se bhi. Availability call par confirm hoti hai."],
      ["Ghazipur ghat par kaun se vikalp hain?", "Vikalp aur samay ghat par nirbhar karte hain. Hum confirm karke batate hain."],
      ["Kya pandit aur samagri ka intezaam hota hai?", "Haan, hum arrange karte hain."],
    ],
    related: [...RELATED, ["Funeral Services Delhi", "/funeral-services-delhi"]],
    areaServed: ["East Delhi", "Delhi", "Ghaziabad"],
  }),
  ghat({
    key: "ghatNigambodh",
    slug: "nigambodh-ghat",
    name: "Nigambodh Ghat, Delhi",
    seo: {
      metaTitle: "Nigambodh Ghat Cremation, Delhi | Moksha Voyage",
      metaDescription: `Nigambodh Ghat cremation in Old Delhi on the Yamuna: options, how to reach and our antim sanskar arrangement with pandit. Call ${PHONE}.`,
      metaKeywords: "Nigambodh Ghat cremation, Nigambodh Ghat Delhi, Nigambodh Ghat timing, Delhi cremation ground, antim sanskar Nigambodh Ghat, Nigambodh Ghat pandit",
      h1Tag: "Nigambodh Ghat Cremation, Old Delhi",
    },
    eyebrow: "Cremation ground in Delhi",
    intro: "Nigambodh Ghat Purani Dilli me Yamuna ke kinare Delhi ke sabse jaane-maane shamshan ghat me se ek hai. Yahan antim sanskar ke liye hum aapki poori vyavastha me madad karte hain.",
    shortAnswer: `Nigambodh Ghat Old Delhi me Yamuna ke kinare ka ek pramukh shamshan ghat hai. Hearse, pandit aur samagri ki vyavastha hum aapke ilaake ke hisaab se call par confirm karte hain: ${PHONE}.`,
    about: ["Nigambodh Ghat ke baare me", "Nigambodh Ghat par Delhi ke kai parivaar antim sanskar karte hain. Yahan lakdi ke saath dusre vikalp bhi poochhe ja sakte hain, par samay aur bheed badalti rehti hai, isliye jaane se pehle confirm karein."],
    reach: "Google Maps par 'Nigambodh Ghat' search karein. Bheed ke samay raaste me traffic zyada ho sakta hai. Hearse ke saath hum samay ka dhyan rakhte hain.",
    faqs: [
      ["Nigambodh Ghat kahan hai?", "Purani Dilli me Yamuna ke kinare. Aap Google Maps par search kar sakte hain."],
      ["Nigambodh Ghat ka timing kya hai?", "Samay badal sakta hai, isliye hum call par taaza jaankari dete hain."],
      ["Kya Nigambodh Ghat par electric cremation hota hai?", "Vikalp ghat par nirbhar karte hain. Hum confirm karke batate hain."],
      ["Kya aap Nigambodh Ghat tak hearse bhejte hain?", "Availability aapke ilaake ke hisaab se call par confirm hoti hai."],
    ],
    related: [...RELATED, ["Funeral Services Delhi", "/funeral-services-delhi"]],
    areaServed: ["Delhi", "Old Delhi"],
  }),
];
