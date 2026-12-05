import type {AppRoute} from '../components/AppShell.tsx';
import type {LanguageCode} from '../types/agri.ts';

export interface PageGuideEntry {
  title: string;
  summary: string;
  steps: string[];
  tip: string;
}

export interface WelcomeModalCopy {
  eyebrow: string;
  greetingNamed: (name: string) => string;
  greetingGuest: string;
  headline: string;
  subtitle: string;
  pillars: Array<{index: string; title: string; desc: string}>;
  chooseLanguageLabel: string;
  continueBtn: string;
  openGuideBtn: string;
  spokenText: (name?: string) => string;
}

export const WELCOME_COPY: Record<LanguageCode, WelcomeModalCopy> = {
  en: {
    eyebrow: 'RootTech · Bihar AgriTech',
    greetingNamed: () => 'Welcome!',
    greetingGuest: 'Welcome!',
    headline: 'Your intelligent farming companion for Bihar',
    subtitle:
      'Grow Smarter. Farm Better. Manage irrigation, track sowing-to-harvest care tasks, check leaf health by photo, and ask questions in your language — even offline.',
    pillars: [
      {
        index: '01',
        title: 'Smart Irrigation',
        desc: '7-day Open-Meteo rainfall + your plot soil moisture guidance.',
      },
      {
        index: '02',
        title: 'Crop Care Calendar',
        desc: 'Stage-by-stage tasks saved safely on your phone offline.',
      },
      {
        index: '03',
        title: 'AI Leaf Check & Voice',
        desc: 'Speak into the mic or listen to guided help on every screen.',
      },
    ],
    chooseLanguageLabel: 'Preferred Language',
    continueBtn: 'Enter RootTech',
    openGuideBtn: 'Open Page Guide',
    spokenText: () =>
      `Welcome! RootTech is your Bihar agricultural companion. Here you can plan irrigation using live weather, follow your crop care schedule offline, check crop leaf photos, and talk to the AI advisor using your microphone. Use the Guide button anytime to hear instructions for any page.`,
  },
  hi: {
    eyebrow: 'रूटटेक (RootTech) · बिहार एग्रीटेक',
    greetingNamed: () => 'स्वागत है!',
    greetingGuest: 'स्वागत है!',
    headline: 'बिहार के किसानों के लिए आपका स्मार्ट खेती साथी',
    subtitle:
      'समझदारी से उगाएं। बेहतर खेती करें। मौसम आधारित सिंचाई की योजना बनाएं, फसल देखभाल कैलेंडर का पालन करें, पत्ती की फोटो से रोग जांचें और अपनी भाषा में सलाह लें।',
    pillars: [
      {
        index: '01',
        title: 'स्मार्ट सिंचाई सलाह',
        desc: '7-दिन के मौसम पूर्वानुमान और मिट्टी के अनुसार सटीक पानी मार्गदर्शन।',
      },
      {
        index: '02',
        title: 'फसल देखभाल कैलेंडर',
        desc: 'बुवाई से कटाई तक के कार्य जो बिना इंटरनेट के भी सुरक्षित रहते हैं।',
      },
      {
        index: '03',
        title: 'फोटो जांच व आवाज़ सहायता',
        desc: 'हर पेज पर गाइड सुनें और सलाहकार से माइक द्वारा बोलकर पूछें।',
      },
    ],
    chooseLanguageLabel: 'अपनी भाषा चुनें',
    continueBtn: 'रूटटेक शुरू करें',
    openGuideBtn: 'पेज गाइड देखें',
    spokenText: () =>
      `स्वागत है! रूटटेक में आपका स्वागत है। यहाँ आप ताज़ा मौसम के अनुसार सिंचाई सलाह, फसल देखभाल कैलेंडर, पत्ती की फोटो से रोग जांच और माइक से बोलकर कृषि सलाहकार की मदद पा सकते हैं। किसी भी पेज को समझने के लिए ऊपर गाइड बटन दबाकर सुनें।`,
  },
  bho: {
    eyebrow: 'रूटटेक (RootTech) · बिहार कृषि',
    greetingNamed: () => 'स्वागत बा!',
    greetingGuest: 'स्वागत बा!',
    headline: 'बिहार के किसान भाई लोग खातिर स्मार्ट खेती साथी',
    subtitle:
      'समझदारी से उपजाईं। बढ़िया खेती करीं। मौसम देख के पटवन करीं, बोआई से कटनी तक फसल के काम संभारीं आ बिना नेट के भी जानकारी पाईं।',
    pillars: [
      {
        index: '01',
        title: 'स्मार्ट पटवन सलाह',
        desc: 'ताज़ा बारिश आ माटी के नमी के हिसाब से सिंचाई के सही समय।',
      },
      {
        index: '02',
        title: 'फसल देखभाल कैलेंडर',
        desc: 'हर अवस्था के जरूरी काम जे बिना इंटरनेट के भी फोन में रहे।',
      },
      {
        index: '03',
        title: 'फोटो जाँच आ माइक मदद',
        desc: 'हर पन्ना पर गाइड सुनीं आ माइक से बोल के सवाल पूछीं।',
      },
    ],
    chooseLanguageLabel: 'आपन भाषा चुनीं',
    continueBtn: 'रूटटेक में आगे बढ़ीं',
    openGuideBtn: 'पन्ना गाइड खोलीं',
    spokenText: () =>
      `स्वागत बा! रूटटेक में राउर स्वागत बा। एह ऐप से आप मौसम के अनुसार पटवन, फसल देखभाल के काम, पत्ता के फोटो से जाँच आ माइक से बोल के कृषि सलाह ले सकेनी। हर पन्ना पर गाइड बटन दबा के सुन सकेनी।`,
  },
  mai: {
    eyebrow: 'रूटटेक (RootTech) · बिहार कृषि',
    greetingNamed: () => 'स्वागत अछि!',
    greetingGuest: 'स्वागत अछि!',
    headline: 'मिथिला आ बिहारक किसानक लेल स्मार्ट खेती साथी',
    subtitle:
      'सुझबुझ सँ उपजाउ। नीक खेती करू। मौसमक अनुसार पटौनी, फसिल देखभाल कैलेंडर, पातक फोटो जाँच आ अपन भाषा में सलाह प्राप्त करू।',
    pillars: [
      {
        index: '01',
        title: 'स्मार्ट पटौनी सलाह',
        desc: 'मौसम आ खेतक माटि अनुसार पटौनी के सही मार्गदर्शन।',
      },
      {
        index: '02',
        title: 'फसिल देखभाल कैलेंडर',
        desc: 'रोपनी सँ कटनी धरि काजक समय-सारणी ऑफ़लाइन सेहो उपलब्ध।',
      },
      {
        index: '03',
        title: 'फोटो जाँच आ आवाज गाइड',
        desc: 'हर पृष्ठ पर गाइड सुनू आ माइक सँ बोलि के प्रश्न पूछू।',
      },
    ],
    chooseLanguageLabel: 'अपन भाषा चुनू',
    continueBtn: 'रूटटेक आरंभ करू',
    openGuideBtn: 'पृष्ठ गाइड देखू',
    spokenText: () =>
      `स्वागत अछि! रूटटेक में अहाँक स्वागत अछि। अहाँ एतय मौसम अनुसार पटौनी सलाह, फसिल देखभाल कैलेंडर, पातक जाँच आ माइक सँ बोलि कए कृषि सलाह लए सकैत छी।`,
  },
  mag: {
    eyebrow: 'रूटटेक (RootTech) · बिहार कृषि',
    greetingNamed: () => 'स्वागत हे!',
    greetingGuest: 'स्वागत हे!',
    headline: 'मगध आ बिहार के किसान ला स्मार्ट खेती साथी',
    subtitle:
      'समझदारी से उपजावा। बढ़िया खेती करा। मौसम देख के पटवन, फसल देखभाल कैलेंडर आ पत्ता के फोटो से जाँच अब अपन भाषा में।',
    pillars: [
      {
        index: '01',
        title: 'स्मार्ट पटवन सलाह',
        desc: 'बारिश के अंदाजा आ माटी के हिसाब से पटवन के सही समय।',
      },
      {
        index: '02',
        title: 'फसल देखभाल कैलेंडर',
        desc: 'बोआई से कटनी तक हर काम बिना इंटरनेट के भी सुरक्षित।',
      },
      {
        index: '03',
        title: 'फोटो जाँच आ बोल के सवाल',
        desc: 'हर पन्ना पर गाइड सुना आ माइक से बोल के सलाह ला।',
      },
    ],
    chooseLanguageLabel: 'अपन भाषा चुना',
    continueBtn: 'रूटटेक खोला',
    openGuideBtn: 'पन्ना गाइड देखा',
    spokenText: () =>
      `स्वागत हे! रूटटेक में तोहर स्वागत हे। ई ऐप से मौसम देख के पटवन, फसल देखभाल कैलेंडर, पत्ता जाँच आ माइक से बोल के सलाह मिलत। हर पन्ना पर गाइड बटन से सुन सका ही।`,
  },
  anp: {
    eyebrow: 'रूटटेक (RootTech) · बिहार कृषि',
    greetingNamed: () => 'स्वागत छै!',
    greetingGuest: 'स्वागत छै!',
    headline: 'अंग प्रदेश आरू बिहार के किसान लेली स्मार्ट खेती साथी',
    subtitle:
      'समझदारी सँ उपजाबो। बढ़िया खेती करो। मौसम के हिसाब सँ पटवन, फसल देखभाल कैलेंडर आरू पत्ता के फोटो जाँच अब अपन भाषा में।',
    pillars: [
      {
        index: '01',
        title: 'स्मार्ट पटवन सलाह',
        desc: 'ताज़ा मौसम आरू माटी के नमी के अनुसार पटवन के सही समय।',
      },
      {
        index: '02',
        title: 'फसल देखभाल कैलेंडर',
        desc: 'बोआई सँ कटनी तक के काम ऑफ़लाइन भी फोन में सुरक्षित।',
      },
      {
        index: '03',
        title: 'फोटो जाँच आरू आवाज गाइड',
        desc: 'हर पन्ना पर गाइड सुनो आरू माइक सँ बोली क सवाल पूछो।',
      },
    ],
    chooseLanguageLabel: 'अपनो भाषा चुनो',
    continueBtn: 'रूटटेक शुरू करो',
    openGuideBtn: 'पन्ना गाइड देखो',
    spokenText: () =>
      `स्वागत छै! रूटटेक में स्वागत छै। यहाँ तोंय मौसम देख के पटवन सलाह, फसल देखभाल कैलेंडर, पत्ता जाँच आरू माइक सँ बोली क सलाह ल सकै छौ।`,
  },
};

const EN_GUIDES: Record<AppRoute, PageGuideEntry> = {
  '/': {
    title: 'RootTech Overview & Entry',
    summary: 'This home page introduces RootTech. Click Dashboard to create an account, log in to your saved farm, or work in demo mode.',
    steps: [
      'Choose your preferred Bihar language (English, Hindi, Bhojpuri, Maithili, Magahi, or Angika) from the top-right selector.',
      'Click "Dashboard" or "Create Account" to set up your farmer login, sign in to an existing farm, or enter Demo Mode.',
      'Scroll down to inspect the three connected systems: Smart Irrigation, Crop Care Calendar, and AI Leaf Health Checkups.',
    ],
    tip: 'You can install RootTech on your phone from the bottom offline section so saved schedules open without internet.',
  },
  '/onboarding': {
    title: 'Farmer Account & Farm Registration',
    summary: 'Create your farmer account with mobile number or ID and PIN, then register your Bihar plot and crop in three quick steps.',
    steps: [
      'Step 1: Enter your mobile number/login ID, create a 4+ character PIN, enter your name, and detect GPS or pick your Bihar district and block.',
      'Step 2: Choose your plot size, Bihar soil type (Alluvial, Kewal, Balsundari, or Tal), irrigation method, and optional moisture estimate.',
      'Step 3: Pick your current crop, sowing date, and growth stage, then click Complete Setup to build your personalized calendar.',
    ],
    tip: 'Already registered? Click "Log In" in the top bar, or click "Work in Demo" to preview features immediately.',
  },
  '/dashboard': {
    title: 'Farmer Dashboard',
    summary: 'Your daily field view showing live weather, today’s crop tasks, irrigation guidance, latest health check, and quick notes.',
    steps: [
      'Check Today’s Priorities and tap "Mark Done" whenever you finish watering, weeding, or fertilizer tasks.',
      'Use "Use Current Location" or Refresh in the weather box to keep rainfall forecasts matched to your field.',
      'Use the top buttons to open Leaf Checkup or Smart Irrigation, or save a quick offline field note.',
    ],
    tip: 'Use the Active Plot and Active Crop dropdowns in the left menu to switch between multiple plots.',
  },
  '/irrigation': {
    title: 'Smart Irrigation Intelligence',
    summary: 'Shows current weather, expected rainfall, suggested next watering window, explanation of why to water or delay, and irrigation history.',
    steps: [
      'Tap "Generate Live AI Advice" online (or "Calculate Offline Estimate" offline) to see your suggested next irrigation window and clear reasoning.',
      'Check Current Weather & Expected Rainfall, or tap "Use Current Location" for live GPS forecasts.',
      'Record your last irrigation date and water details below so future watering recommendations stay accurate.',
    ],
    tip: 'Badges clearly distinguish Saved Farm Info, Live Weather, and AI-Generated Recommendations.',
  },
  '/crop-care': {
    title: 'Crop Care & Maintenance',
    summary: 'Calculates your crop’s current growth stage from sowing date and surfaces today’s tasks, stage alerts, fertilizer, and weed/inspection reminders.',
    steps: [
      'Review the Stage Maintenance Alert and Today’s Important Tasks at the top, and tap "Mark Done" as you finish work.',
      'Read the tailored Fertilizer & Nutrient Guidance and Weed & Field Inspection Reminders for your crop stage and soil.',
      'Filter Upcoming, Overdue, or Completed activities below, add custom tasks, or expand with an AI Care Plan.',
    ],
    tip: 'Every task completion and rescheduled date saves offline on your phone and syncs once internet returns.',
  },
  '/crop-health': {
    title: 'AI Crop Health Checkup',
    summary: 'Analyzes crop leaf or plant photographs to screen for nutrient stress, pests, or leaf diseases with honest uncertainty notes.',
    steps: [
      'Select which active crop you are checking, then tap "Capture or Upload Leaf Photo" in clear daylight.',
      'Add brief observations such as yellowing lower leaves, brown spots, or recent rainfall.',
      'Tap "Run AI Health Checkup" to receive structured screening results, immediate next steps, and local KVK escalation guidance.',
    ],
    tip: 'If you are in the field without network, your compressed photo is safely queued and analyzed as soon as connectivity resumes.',
  },
  '/my-farm': {
    title: 'My Farms & Active Crops',
    summary: 'Manage multiple Bihar farm plots, soil details, water sources, and seasonal crops under one farmer profile.',
    steps: [
      'Tap "Add Farm Plot" to register a second plot in another block or soil type.',
      'Tap "Add Crop" to assign a new Rabi, Kharif, or Zaid crop with its sowing date and variety.',
      'Click any plot or crop card to make it active across your Dashboard, Irrigation, and Care Calendar.',
    ],
    tip: 'Keeping each plot’s soil type accurate improves irrigation timing for clay versus sandy loam fields.',
  },
  '/assistant': {
    title: 'AI Agricultural Assistant',
    summary: 'Ask farming questions by typing or speaking with your microphone, and receive answers in your chosen Bihar language.',
    steps: [
      'Tap one of the suggested field questions, type your own question, or tap the "Voice Mic" button to speak directly.',
      'When using the microphone, speak clearly in English or Hindi/regional terms and tap again to stop recording.',
      'Tap "Ask Advisor" to send, and use the Listen button beside any reply to hear the answer spoken aloud.',
    ],
    tip: 'Questions asked offline are stored safely in the queue and answered automatically once you reconnect.',
  },
  '/history': {
    title: 'Farm Management History',
    summary: 'A unified chronological ledger of all completed crop-care tasks, irrigation logs, leaf checkups, and field notes.',
    steps: [
      'Use the category tabs (Irrigation, Crop Care, Health Checkups, AI Advice, Notes) to filter past farm records.',
      'Review timestamps and notes before meeting local Krishi Vigyan Kendra (KVK) specialists or purchasing inputs.',
    ],
    tip: 'History entries remain available offline directly from your browser storage.',
  },
  '/settings': {
    title: 'Settings & Language Preferences',
    summary: 'Switch languages across Bihar dialects, edit your farmer profile, manage offline sync, and check AI service readiness.',
    steps: [
      'Select English, Hindi, Bhojpuri, Maithili, Magahi, or Angika to update both screen labels and future AI advice.',
      'Update your name or village in Farmer Profile and click "Save Profile".',
      'Check Pending Sync counts and click "Sync Now" whenever you reach stronger mobile signal.',
    ],
    tip: 'Enable Browser Reminders to receive local alerts for overdue crop-care tasks.',
  },
};

const HI_GUIDES: Record<AppRoute, PageGuideEntry> = {
  '/': {
    title: 'रूटटेक मुख्य परिचय पृष्ठ',
    summary: 'यह होम पेज रूटटेक का परिचय देता है। डैशबोर्ड पर जाने पर आप नया खाता बना सकते हैं, लॉग इन कर सकते हैं या डेमो मोड चुन सकते हैं।',
    steps: [
      'ऊपर दाईं ओर भाषा सूची से अपनी पसंद की भाषा (अंग्रेज़ी, हिन्दी, भोजपुरी, मैथिली, मगही या अंगिका) चुनें।',
      'नया किसान खाता बनाने, पहले से बने खाते में लॉग इन करने या डेमो देखने के लिए "डैशबोर्ड" या "खाता बनाएं" दबाएं।',
      'नीचे स्क्रॉल करके स्मार्ट सिंचाई, फसल देखभाल और फोटो से फसल जांच की जानकारी पढ़ें।',
    ],
    tip: 'ऑफ़लाइन उपयोग के लिए आप नीचे दिए विकल्प से रूटटेक को फोन पर इंस्टॉल कर सकते हैं।',
  },
  '/onboarding': {
    title: 'किसान खाता और खेत पंजीकरण',
    summary: 'अपना मोबाइल नंबर/आईडी और पिन बनाकर तीन आसान चरणों में अपने बिहार के खेत और फसल की जानकारी दर्ज करें।',
    steps: [
      'चरण 1: अपना मोबाइल नंबर या आईडी, पिन (4+ अक्षर) और नाम भरें, फिर GPS या सूची से अपना बिहार का जिला व प्रखंड चुनें।',
      'चरण 2: खेत का रकबा (एकड़), मिट्टी का प्रकार (दोमट, केवल, बलसुंदरी या ताल) और सिंचाई साधन चुनें।',
      'चरण 3: अपनी सक्रिय फसल, बुवाई की तारीख और अवस्था चुनकर सेटअप पूरा करें।',
    ],
    tip: 'यदि पहले से खाता बना है तो ऊपर "लॉग इन" दबाएं, या देखने के लिए "डेमो" चुनें।',
  },
  '/dashboard': {
    title: 'किसान डैशबोर्ड',
    summary: 'यहाँ एक नज़र में आज के मुख्य खेती कार्य, ब्लॉक का ताज़ा मौसम, फसल विकास चरण और त्वरित खेत नोट्स दिखते हैं।',
    steps: [
      'आज के मुख्य कार्यों को देखें और खेत में काम पूरा होते ही "पूर्ण करें" बटन दबाएं।',
      'ताज़ा मौसम और फसल के दिन गिनकर सिंचाई या खाद की योजना बनाएं।',
      'नीचे दिए गए फॉर्म में खेत के किसी भी अवलोकन को ऑफ़लाइन नोट के रूप में सहेजें।',
    ],
    tip: 'बाईं ओर के मेनू से आप एक से अधिक खेतों या फसलों के बीच आसानी से बदल सकते हैं।',
  },
  '/irrigation': {
    title: 'स्मार्ट सिंचाई मार्गदर्शन',
    summary: 'ताज़ा मौसम, संभावित बारिश, अगली सिंचाई का समय, सिंचाई करने या रोकने का कारण और पिछली सिंचाई का रिकॉर्ड दिखाता है।',
    steps: [
      'ऑनलाइन होने पर "लाइव AI सलाह प्राप्त करें" दबाएं ताकि अगली सिंचाई का समय और कारण देख सकें।',
      'ताज़ा मौसम और संभावित बारिश तालिका देखें या "वर्तमान स्थान उपयोग करें" दबाएं।',
      'नीचे अपनी पिछली सिंचाई की तारीख और विवरण दर्ज करें ताकि इतिहास सुरक्षित रहे।',
    ],
    tip: 'ऐप सहेजी गई खेत जानकारी, ताज़ा मौसम और AI सलाह को अलग-अलग स्पष्ट रूप से दिखाता है।',
  },
  '/crop-care': {
    title: 'फसल देखभाल व रखरखाव',
    summary: 'बुवाई की तारीख से वर्तमान फसल अवस्था की गणना करता है और आज के कार्य, खाद सलाह, खरपतवार निगरानी और चरण अलर्ट दिखाता है।',
    steps: [
      'ऊपर फसल अवस्था अलर्ट और आज के जरूरी काम देखें और पूरा होते ही "पूर्ण करें" दबाएं।',
      'अपनी फसल और मिट्टी के अनुसार खाद व पोषण सलाह और खरपतवार निरीक्षण बिंदु पढ़ें।',
      'नीचे आगामी, बकाया या पूर्ण कार्य फ़िल्टर करें, नया काम जोड़ें या AI योजना जोड़ें।',
    ],
    tip: 'आपका पूरा कैलेंडर फोन में ऑफ़लाइन सुरक्षित रहता है और नेटवर्क आते ही सिंक हो जाता है।',
  },
  '/crop-health': {
    title: 'AI फसल स्वास्थ्य जांच',
    summary: 'फसल की पत्ती की फोटो का विश्लेषण करके रोग, कीट या पोषक तत्वों की कमी की प्राथमिक जांच करता है।',
    steps: [
      'जांच के लिए अपनी फसल चुनें और दिन की रोशनी में पत्ती की साफ फोटो लें या अपलोड करें।',
      'पीलापन, धब्बे या कीट जैसे लक्षण नीचे लिखें।',
      '"AI से फसल जांच करें" दबाएं ताकि कारण, सावधानियाँ और कृषि विज्ञान केंद्र (KVK) सलाह मिल सके।',
    ],
    tip: 'नेटवर्क न होने पर फोटो फोन में संपीड़ित होकर कतार में सुरक्षित रहेगी और ऑनलाइन होते ही जांच होगी।',
  },
  '/my-farm': {
    title: 'मेरे खेत और सक्रिय फसलें',
    summary: 'एक ही किसान प्रोफ़ाइल में अपने कई खेतों, मिट्टी विवरण और मौसमी फसलों का प्रबंधन करें।',
    steps: [
      'दूसरा खेत जोड़ने के लिए "नया खेत जोड़ें" बटन दबाएं और जिला, प्रखंड व मिट्टी चुनें।',
      'किसी भी खेत में नई रबी, खरीफ या जायद फसल जोड़ने के लिए "फसल जोड़ें" उपयोग करें।',
      'डैशबोर्ड और सिंचाई में दिखाने के लिए किसी भी खेत या फसल कार्ड को सक्रिय चुनें।',
    ],
    tip: 'हर खेत की सही मिट्टी दर्ज करने से केवल और दोमट मिट्टी के लिए अलग-अलग सिंचाई सलाह मिलती है।',
  },
  '/assistant': {
    title: 'AI कृषि सलाहकार (चैट व माइक)',
    summary: 'लिखकर या माइक से बोलकर खेती से जुड़े सवाल पूछें और अपनी चुनी हुई बिहार भाषा में उत्तर पाएं।',
    steps: [
      'दिए गए सुझाव प्रश्नों को चुनें, अपना सवाल लिखें या "माइक से बोलें" बटन दबाकर आवाज में पूछें।',
      'बोलते समय अपनी भाषा में स्पष्ट बोलें और समाप्त होने पर फिर से दबाकर रोकें।',
      '"सलाह पूछें" दबाएं, और उत्तर आने पर सुनने के लिए उत्तर के पास दिए "सुनें" बटन का उपयोग करें।',
    ],
    tip: 'ऑफ़लाइन पूछे गए प्रश्न कतार में सहेजे जाते हैं और इंटरनेट आते ही स्वतः उत्तर मिल जाता है।',
  },
  '/history': {
    title: 'खेत प्रबंधन इतिहास',
    summary: 'सभी पूर्ण कृषि कार्यों, सिंचाई लॉग, पत्ती जांच रिपोर्ट और किसान नोट्स का पूरा लेखा-जोखा।',
    steps: [
      'ऊपर के फ़िल्टर बटन से सिंचाई, फसल देखभाल, जांच रिपोर्ट या नोट्स को अलग-अलग देखें।',
      'कृषि विशेषज्ञ या KVK से सलाह लेते समय अपने पुराने रिकॉर्ड तारीख सहित दिखाएं।',
    ],
    tip: 'आपका सारा इतिहास बिना इंटरनेट के भी सुरक्षित दिखाई देता है।',
  },
  '/settings': {
    title: 'सेटिंग्स और भाषा चयन',
    summary: 'अपनी पसंदीदा बिहार भाषा बदलें, किसान विवरण सुधारें और ऑफ़लाइन डेटा सिंक स्थिति देखें।',
    steps: [
      'अंग्रेज़ी, हिन्दी, भोजपुरी, मैथिली, मगही या अंगिका चुनें — इससे पूरा ऐप और AI उत्तर बदल जाएंगे।',
      'किसान प्रोफ़ाइल में अपना नाम या गाँव सुधारकर "प्रोफ़ाइल सहेजें" दबाएं।',
      'यदि कोई डेटा सिंक बाकी हो तो अच्छा नेटवर्क मिलने पर "अभी सिंक करें" दबाएं।',
    ],
    tip: 'बकाया कार्यों की सूचना पाने के लिए आप ब्राउज़र रिमाइंडर भी चालू कर सकते हैं।',
  },
};

const BHO_GUIDES: Record<AppRoute, PageGuideEntry> = {
  '/': {
    title: 'रूटटेक मुख्य पन्ना परिचय',
    summary: 'ई मुख्य पन्ना रूटटेक के परिचय देला। डैशबोर्ड खोल के नया खाता बनाईं, लॉग इन करीं भा डेमो मोड देखीं।',
    steps: [
      'ऊपर दाहिना ओर भाषा वाला बटन से हिन्दी, भोजपुरी, मैथिली, मगही, अंगिका भा अंग्रेज़ी चुनीं।',
      'नया खाता बनावे, लॉग इन करे भा डेमो में काम करे खातिर "डैशबोर्ड" दबाईं।',
      'नीचे जा के पटवन सलाह, फसल देखभाल आ पत्ता जाँच के जानकारी देखीं।',
    ],
    tip: 'बिना नेट के चलावे खातिर नीचे से ऐप फोन में इंस्टॉल क सकेनी।',
  },
  '/onboarding': {
    title: 'किसान खाता आ खेत पंजीकरण',
    summary: 'मोबाइल नंबर/आईडी आ पिन बना के तीन आसान कदम में आपन बिहार के खेत आ फसल दर्ज करीं।',
    steps: [
      'कदम 1: आपन मोबाइल नंबर/आईडी, पिन, नाम भर के GPS भा सूची से जिला-प्रखंड चुनीं।',
      'कदम 2: खेत के रकबा, माटी के किसिम (दोमट, केवल, बलसुंदरी भा ताल) आ पटवन के साधन भरीं।',
      'कदम 3: अभी लागल फसल आ बोआई के तारीख चुन के सेटअप पूरा करीं।',
    ],
    tip: 'पहिलहीं से खाता बा त ऊपर "लॉग इन" दबाईं, भा देखे ला "डेमो" चुनीं।',
  },
  '/dashboard': {
    title: 'किसान डैशबोर्ड',
    summary: 'एह पन्ना पर आज के जरूरी काम, ब्लॉक के मौसम, फसल के बढ़वार आ खेत नोट एक साथ दिखेला।',
    steps: [
      'आज के जरूरी काम देखीं आ काम पूरा होते "पूरा भइल" बटन दबाईं।',
      'मौसम आ फसल के दिन देख के पटवन भा खाद के योजना बनाईं।',
      'नीचे खेत नोट में आपन बात लिख के ऑफ़लाइन सेव करीं।',
    ],
    tip: 'बायाँ ओर से आप एक से बेसी खेत आ फसल चुन सकेनी।',
  },
  '/irrigation': {
    title: 'स्मार्ट पटवन (सिंचाई) सलाह',
    summary: 'ताज़ा मौसम, बारिश के अंदाजा, अगिला पटवन समय, कारण आ पिछला पटवन के तारीख देखावेला।',
    steps: [
      'नेट रहे पर "लाइव AI सलाह लीं" दबा के अगिला पटवन के समय आ कारण जानीं।',
      'ताज़ा मौसम आ संभावित बारिश देखीं, भा लाइव स्थान ला "वर्तमान स्थान" दबाईं।',
      'पिछला पटवन के तारीख आ पानी के विवरण नीचे दर्ज करीं ताकि इतिहास सुरक्षित रहे।',
    ],
    tip: 'ई ऐप सहेजल खेत जानकारी, ताज़ा मौसम आ AI सलाह के फर्क साफ़ देखावेला।',
  },
  '/crop-care': {
    title: 'फसल देखभाल आ निगरानी',
    summary: 'बोआई के तारीख से फसल के अवस्था बतावेला आ आज के काम, खाद सलाह, घास-पात सफाई आ चेतावनी देखावेला।',
    steps: [
      'ऊपर फसल अवस्था चेतावनी आ आज के जरूरी काम देखीं आ पूरा भइले पर "पूरा भइल" दबाईं।',
      'माटी आ फसल के हिसाब से खाद आ घास-पात जांच के सलाह पढ़ीं।',
      'नीचे आवे वाला, बाकी भा पूरा भइल काम देखीं भा नया काम जोड़ीं।',
    ],
    tip: 'ई सारा काम फोन में बिना नेट के भी सेव रहेला।',
  },
  '/crop-health': {
    title: 'AI पत्ता स्वास्थ्य जाँच',
    summary: 'फसल के पत्ता के फोटो देख के रोग, कीड़ा भा खाद के कमी के प्राथमिक जाँच करेला।',
    steps: [
      'जाँच ला फसल चुनीं आ दिन के अंजोर में पत्ता के साफ फोटो खींचीं भा चुनीं।',
      'पत्ता में दिखत दाग भा पियरपन के बारे में नीचे लिखीं।',
      '"AI जाँच करीं" दबाईं आ उपाय तथा KVK सलाह जानीं।',
    ],
    tip: 'बिना नेट के फोटो कतार में सुरक्षित रहेला आ नेट आवते जाँच हो जाला।',
  },
  '/my-farm': {
    title: 'हमार खेत आ फसल',
    summary: 'एके खाता में आपन कई गो खेत, माटी आ मौसमी फसल संभारीं।',
    steps: [
      '"नया खेत जोड़ीं" दबा के दूसर खेत के जिला आ माटी जोड़ीं।',
      '"नया फसल जोड़ीं" से नया फसल आ बोआई तारीख दर्ज करीं।',
      'जे खेत भा फसल के जानकारी देखल बा ओकरा सक्रिय चुनीं।',
    ],
    tip: 'सही माटी चुने से पटवन के सलाह अउरी सटीक मिलेला।',
  },
  '/assistant': {
    title: 'AI कृषि सलाहकार (बोल के पूछीं)',
    summary: 'लिख के भा माइक से बोल के खेती के सवाल पूछीं आ भोजपुरी भा दोसर भाषा में जवाब पाईं।',
    steps: [
      'नीचे लिखल सवाल चुनीं, टाइप करीं भा "माइक से बोलीं" बटन दबा के सीधे बोलीं।',
      'बोलला के बाद फिर से दबा के रोकीं आ "सलाह पूछीं" दबाईं।',
      'जवाब आवे पर ओकरा पासे "सुनीं" बटन से आवाज में सुन भी सकेनी।',
    ],
    tip: 'बिना नेट के पूछल सवाल कतार में रहेला आ नेट आवते जवाब मिल जाला।',
  },
  '/history': {
    title: 'खेती काम के इतिहास',
    summary: 'अब तक के सभ पटवन, देखभाल, पत्ता जाँच आ खेत नोट के पूरा बहीखाता।',
    steps: [
      'ऊपर के बटन से पटवन, देखभाल, जाँच भा नोट्स के अलग-अलग देखीं।',
      'खाद भा दवाई लेबे से पहिले पुरान तारीख आ रिपोर्ट इहाँ देख लीं।',
    ],
    tip: 'पुरान सारा रिकॉर्ड ऑफ़लाइन में भी दिखेला।',
  },
  '/settings': {
    title: 'सेटिंग आ बिहार भाषा',
    summary: 'भोजपुरी भा दोसर बिहार के भाषा बदलीं, नाम-गाँव सुधारें आ सिंक देखीं।',
    steps: [
      'अंग्रेज़ी, हिन्दी, भोजपुरी, मैथिली, मगही भा अंगिका चुनीं।',
      'नाम भा गाँव बदल के "प्रोफ़ाइल सेव करीं" दबाईं।',
      'नेट रहे पर "अभी सिंक करीं" से बाकी डेटा सुरक्षित करीं।',
    ],
    tip: 'जरूरी काम के सूचना पावे ला रिमाइंडर चालू क सकेनी।',
  },
};

function buildRegionalGuideVariant(
  lang: 'mai' | 'mag' | 'anp'
): Record<AppRoute, PageGuideEntry> {
  // Rich localized guides sharing clean structural coverage tailored to Maithili, Magahi, and Angika
  if (lang === 'mai') {
    return {
      ...BHO_GUIDES,
      '/': {
        title: 'रूटटेक मुख्य पृष्ठ परिचय',
        summary: 'ई मुख्य पृष्ठ रूटटेकक परिचय दैत अछि आ अपन खेत जोड़बा वा समस्तीपुर डेमो देखबाक सुविधा दैत अछि।',
        steps: [
          'ऊपर दहिन दिस भाषा सूची सँ मैथिली, हिन्दी, भोजपुरी, मगही, अंगिका वा अंग्रेज़ी चुनू।',
          'अपन खेत जोड़बाक लेल "अपन खेत जोड़ू" दबाउ वा तुरंत देखबाक लेल "समस्तीपुर डेमो देखू" चुनू।',
          'नीचाँ स्क्रॉल कए पटौनी सलाह, फसिल कैलेंडर आ पात जाँच देखू।',
        ],
        tip: 'बिना इंटरनेट काज करबाक लेल नीचे सँ ऐप मोबाइल में इंस्टॉल कए सकैत छी।',
      },
      '/dashboard': {
        title: 'किसान डैशबोर्ड',
        summary: 'एतय आइक मुख्य खेती काज, ताज़ा मौसम, फसिलक बढ़वार आ खेत नोट एक संग देखाइत अछि।',
        steps: [
          'आइक काज देखू आ खेत में काज पूरा भेला पर "पूर्ण करू" दबाउ।',
          'मौसम आ फसिलक दिन देखिकए पटौनी वा खादक निर्णय लिअ।',
          'नीचाँ खेत नोट में अपन टिप्पणी लिखिकए ऑफ़लाइन सहेजू।',
        ],
        tip: 'बामाँ मेनू सँ अहाँ एक सँ बेसी खेत आ फसिलक बीच बदलि सकैत छी।',
      },
      '/assistant': {
        title: 'AI कृषि सलाहकार (माइक आ आवाज)',
        summary: 'लिखिकए वा माइक सँ बोलिकए खेतीक प्रश्न पूछू आ मैथिली वा अपन भाषा में उत्तर पाउ।',
        steps: [
          'सुझावल प्रश्न चुनू, टाइप करू वा "माइक सँ बाजू" दबाकए सीधे बोलू।',
          'बोलबाक बाद रोकि कए "सलाह पूछू" दबाउ।',
          'उत्तर आएल पर पासक "सुनू" बटन दबाकए आवाज में सुनू।',
        ],
        tip: 'ऑफ़लाइन पूछल प्रश्न कतार में सुरक्षित रहैत अछि आ नेटवर्क अबैत उत्तर आबि जाइत अछि।',
      },
    };
  }
  if (lang === 'mag') {
    return {
      ...BHO_GUIDES,
      '/': {
        title: 'रूटटेक मुख्य पन्ना परिचय',
        summary: 'ई पन्ना रूटटेक के जानकारी दे हे आ अपन खेत जोड़े या समस्तीपुर डेमो देखे के सुविधा दे हे।',
        steps: [
          'ऊपर दहिना ओर भाषा सूची से मगही, हिन्दी, भोजपुरी, मैथिली, अंगिका या अंग्रेज़ी चुना।',
          'अपन खेत जोड़े ला "अपन खेत जोड़ा" दबावा या तुरंत देखे ला "समस्तीपुर डेमो देखा" चुना।',
          'नीचे पटवन सलाह, फसल कैलेंडर आ पत्ता जाँच के जानकारी देखा।',
        ],
        tip: 'बिना इंटरनेट के चलावे ला ऐप फोन में इंस्टॉल कर सका ही।',
      },
      '/assistant': {
        title: 'AI कृषि सलाहकार (माइक आ आवाज)',
        summary: 'लिख के या माइक से बोल के खेती के सवाल पूछा आ मगही में जवाब पावा।',
        steps: [
          'सुझाव सवाल चुना, लिखा या "माइक से बोला" दबा के बोला।',
          'बोलला के बाद रोका आ "सलाह पूछा" दबावा।',
          'जवाब आवे पर पास के "सुना" बटन से आवाज में सुना।',
        ],
        tip: 'ऑफ़लाइन पूछल सवाल कतार में रहे हे आ नेटवर्क आवते जवाब मिल जा हे।',
      },
    };
  }
  return {
    ...BHO_GUIDES,
    '/': {
      title: 'रूटटेक मुख्य पन्ना परिचय',
      summary: 'ई पन्ना रूटटेक के परिचय दै छै आरू अपनो खेत जोड़ै या समस्तीपुर डेमो देखै के सुविधा दै छै।',
      steps: [
        'ऊपर दहिना ओर भाषा सूची सँ अंगिका, हिन्दी, भोजपुरी, मैथिली, मगही या अंग्रेज़ी चुनो।',
        'अपनो खेत जोड़ै लेली "अपनो खेत जोड़ो" दबाओ या तुरंत देखै लेली "समस्तीपुर डेमो देखो" चुनो।',
        'नीचे पटवन सलाह, फसल कैलेंडर आरू पत्ता जाँच के जानकारी देखो।',
      ],
      tip: 'बिना इंटरनेट के उपयोग लेली ऐप फोन में इंस्टॉल करै सकै छौ।',
    },
    '/assistant': {
      title: 'AI कृषि सलाहकार (माइक आरू आवाज)',
      summary: 'लिखी क या माइक सँ बोली क खेती के सवाल पूछो आरू अंगिका में जवाब पाओ।',
      steps: [
        'सुझाव सवाल चुनो, लिखो या "माइक सँ बोलो" दबा के बोलो।',
        'बोलला के बाद रोको आरू "सलाह पूछो" दबाओ।',
        'जवाब आबै पर पास के "सुनो" बटन सँ आवाज में सुनो।',
      ],
      tip: 'ऑफ़लाइन पूछल सवाल कतार में रहै छै आरू नेटवर्क आबैत उत्तर मिलि जाय छै।',
    },
  };
}

export const PAGE_GUIDES: Record<LanguageCode, Record<AppRoute, PageGuideEntry>> = {
  en: EN_GUIDES,
  hi: HI_GUIDES,
  bho: BHO_GUIDES,
  mai: buildRegionalGuideVariant('mai'),
  mag: buildRegionalGuideVariant('mag'),
  anp: buildRegionalGuideVariant('anp'),
};

export function getGuideSpeechText(entry: PageGuideEntry, listenPrefix: string): string {
  const numbered = entry.steps.map((s, idx) => `${idx + 1}. ${s}`).join(' ');
  return `${entry.title}. ${entry.summary} ${numbered} ${listenPrefix}: ${entry.tip}`;
}
