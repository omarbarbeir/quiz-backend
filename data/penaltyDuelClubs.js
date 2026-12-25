// server/data/penaltyDuelClubs.js
const CLUBS = [
  // ═══════ أوروبا ═══════
  {
    id: 'real-madrid', name: 'ريال مدريد', nameEn: 'Real Madrid',
    aliases: ['real', 'madrid', 'rm', 'ريال', 'مدريد'],
    colors: { primary: '#FFFFFF', secondary: '#FEBE10', accent: '#00529F', text: '#00529F' },
    pattern: 'plain', logo: '/logos/real-madrid.png',
    players: ['كورتوا', 'كارفاخال', 'ميليتاو', 'ألابا', 'ميندي', 'تشواميني', 'فالفيردي', 'بيلينجهام', 'فينيسيوس', 'مبابي', 'رودريجو'],
  },
  {
    id: 'barcelona', name: 'برشلونة', nameEn: 'Barcelona',
    aliases: ['barca', 'fcb', 'barça', 'برشلونة', 'بارسا'],
    colors: { primary: '#A50044', secondary: '#004D98', accent: '#EDBB00', text: '#EDBB00' },
    pattern: 'stripes', logo: '/logos/barcelona.png',
    players: ['تير شتيجن', 'كوندي', 'كوبارسي', 'بالدي', 'دي يونج', 'بيدري', 'جافي', 'لامين يامال', 'رافينيا', 'ليفاندوفسكي', 'فيران توريس'],
  },
  {
    id: 'man-city', name: 'مانشستر سيتي', nameEn: 'Manchester City',
    aliases: ['man city', 'mancity', 'city', 'سيتي'],
    colors: { primary: '#6CABDD', secondary: '#1C2C5B', accent: '#FFFFFF', text: '#1C2C5B' },
    pattern: 'plain', logo: '/logos/man-city.png',
    players: ['إيدرسون', 'والكر', 'دياس', 'أكانجي', 'جفارديول', 'رودري', 'دي بروين', 'فودين', 'برناردو سيلفا', 'هالاند', 'دوكو'],
  },
  {
    id: 'man-united', name: 'مانشستر يونايتد', nameEn: 'Manchester United',
    aliases: ['man utd', 'united', 'يونايتد', 'mun'],
    colors: { primary: '#DA291C', secondary: '#FFFFFF', accent: '#000000', text: '#000000' },
    pattern: 'plain', logo: '/logos/man-united.png',
    players: ['أونانا', 'مزراوي', 'فاران', 'مارتينيز', 'دالوت', 'كاسيميرو', 'برونو فرنانديز', 'مينو', 'غارناتشو', 'هويلوند', 'راشفورد'],
  },
  {
    id: 'liverpool', name: 'ليفربول', nameEn: 'Liverpool',
    aliases: ['lfc', 'pool', 'ليفربول'],
    colors: { primary: '#C8102E', secondary: '#FFFFFF', accent: '#00B2A9', text: '#FFFFFF' },
    pattern: 'plain', logo: '/logos/liverpool.png',
    players: ['أليسون', 'أرنولد', 'فان دايك', 'كوناتي', 'روبرتسون', 'ماك أليستر', 'جرافينبيرخ', 'صلاح', 'لويس دياز', 'جوتا', 'نونيز'],
  },
  {
    id: 'chelsea', name: 'تشيلسي', nameEn: 'Chelsea',
    aliases: ['cfc', 'blues', 'تشيلسي'],
    colors: { primary: '#034694', secondary: '#FFFFFF', accent: '#DBA111', text: '#FFFFFF' },
    pattern: 'plain', logo: '/logos/chelsea.png',
    players: ['سانشيز', 'جيمس', 'كولويل', 'تياجو سيلفا', 'كوكوريلا', 'كايسيدو', 'إنزو', 'بالمر', 'مادويكي', 'جاكسون', 'نيتو'],
  },
  {
    id: 'arsenal', name: 'أرسنال', nameEn: 'Arsenal',
    aliases: ['gunners', 'afc', 'أرسنال'],
    colors: { primary: '#EF0107', secondary: '#FFFFFF', accent: '#023474', text: '#FFFFFF' },
    pattern: 'sleeves', logo: '/logos/arsenal.png',
    players: ['رايا', 'وايت', 'صاليبا', 'غابرييل', 'زينتشينكو', 'رايس', 'أوديجارد', 'ساكا', 'مارتينيلي', 'جيسوس', 'هافيرتز'],
  },
  {
    id: 'tottenham', name: 'توتنهام', nameEn: 'Tottenham',
    aliases: ['spurs', 'توتنهام'],
    colors: { primary: '#FFFFFF', secondary: '#132257', accent: '#132257', text: '#132257' },
    pattern: 'plain', logo: '/logos/tottenham.png',
    players: ['فيكاريو', 'بورو', 'روميرو', 'فان دي فين', 'أودوجي', 'بيسوما', 'ماديسون', 'سون', 'كولوسيفسكي', 'سولانكي', 'جونسون'],
  },
  {
    id: 'psg', name: 'باريس سان جيرمان', nameEn: 'Paris Saint-Germain',
    aliases: ['psg', 'paris', 'باريس'],
    colors: { primary: '#004170', secondary: '#DA291C', accent: '#FFFFFF', text: '#FFFFFF' },
    pattern: 'stripes', logo: '/logos/psg.png',
    players: ['دوناروما', 'حكيمي', 'ماركينيوس', 'بيرالدو', 'نونو مينديز', 'فيتينيا', 'زايير إيمري', 'ديمبيلي', 'باركولا', 'راموس', 'كولو مواني'],
  },
  {
    id: 'bayern', name: 'بايرن ميونخ', nameEn: 'Bayern Munich',
    aliases: ['bayern', 'fcb', 'بايرن'],
    colors: { primary: '#DC052D', secondary: '#FFFFFF', accent: '#0066B2', text: '#FFFFFF' },
    pattern: 'plain', logo: '/logos/bayern.png',
    players: ['نوير', 'كيميش', 'أوباميكانو', 'كيم', 'ديفيز', 'غوريتسكا', 'بافلوفيتش', 'موسيالا', 'ساني', 'كين', 'كومان'],
  },
  {
    id: 'dortmund', name: 'دورتموند', nameEn: 'Borussia Dortmund',
    aliases: ['bvb', 'dortmund', 'دورتموند'],
    colors: { primary: '#FDE100', secondary: '#000000', accent: '#000000', text: '#000000' },
    pattern: 'plain', logo: '/logos/dortmund.png',
    players: ['كوبيل', 'رييرسون', 'هوملز', 'شلوتربيك', 'بينسيباييني', 'إيمري تشان', 'زابيتزر', 'برانت', 'أديمي', 'غيريرو', 'رينا'],
  },
  {
    id: 'juventus', name: 'يوفنتوس', nameEn: 'Juventus',
    aliases: ['juve', 'يوفي', 'يوفنتوس'],
    colors: { primary: '#FFFFFF', secondary: '#000000', accent: '#000000', text: '#000000' },
    pattern: 'stripes', logo: '/logos/juventus.png',
    players: ['تشيزني', 'دانيلو', 'بريمر', 'غاتي', 'كامبياسو', 'لوكاتيلي', 'فاجيولي', 'كييزا', 'فلاهوفيتش', 'ميلك', 'يلديز'],
  },
  {
    id: 'inter', name: 'إنتر ميلان', nameEn: 'Inter Milan',
    aliases: ['inter', 'إنتر', 'نيراتزوري'],
    colors: { primary: '#0068A8', secondary: '#000000', accent: '#FFFFFF', text: '#FFFFFF' },
    pattern: 'stripes', logo: '/logos/inter.png',
    players: ['سومر', 'باستوني', 'أتشرابي', 'دي فري', 'دامفريس', 'باريلا', 'تشالهان أوغلو', 'مخيتاريان', 'لاوتارو', 'تورام', 'أرمات'],
  },
  {
    id: 'ac-milan', name: 'ميلان', nameEn: 'AC Milan',
    aliases: ['milan', 'ميلان'],
    colors: { primary: '#FB090B', secondary: '#000000', accent: '#FFFFFF', text: '#FFFFFF' },
    pattern: 'stripes', logo: '/logos/ac-milan.png',
    players: ['ماينان', 'هيرنانديز', 'توموري', 'كايير', 'كالابريا', 'ريندرز', 'بين ناصر', 'بويليس', 'لياو', 'جيرو', 'بوليسيتش'],
  },
  {
    id: 'napoli', name: 'نابولي', nameEn: 'Napoli',
    aliases: ['napoli', 'نابولي'],
    colors: { primary: '#12A0D7', secondary: '#FFFFFF', accent: '#FFFFFF', text: '#FFFFFF' },
    pattern: 'plain', logo: '/logos/napoli.png',
    players: ['ميريت', 'دي لورينزو', 'رحماني', 'خوان جيسوس', 'أوليفيرا', 'لوبوتكا', 'أنغويسا', 'كفاراتسخيليا', 'بوليتانو', 'لوكاكو', 'راسبادوري'],
  },
  {
    id: 'atletico', name: 'أتلتيكو مدريد', nameEn: 'Atletico Madrid',
    aliases: ['atleti', 'أتلتيكو', 'atletico'],
    colors: { primary: '#CB3524', secondary: '#FFFFFF', accent: '#262E62', text: '#FFFFFF' },
    pattern: 'stripes', logo: '/logos/atletico.png',
    players: ['أوبلاك', 'مولينا', 'خيمينيز', 'فيتسل', 'هيرموسو', 'دي بول', 'كوكي', 'جريزمان', 'ليينو', 'موراتا', 'كوريا'],
  },
  {
    id: 'roma', name: 'روما', nameEn: 'AS Roma',
    aliases: ['roma', 'روما'],
    colors: { primary: '#8E1F2F', secondary: '#F0BC42', accent: '#F0BC42', text: '#F0BC42' },
    pattern: 'plain', logo: '/logos/roma.png',
    players: ['سفيلار', 'مانشيني', 'نديكا', 'أنجيليينو', 'كريستانتي', 'باريديس', 'بيليجريني', 'ديبالا', 'لوكاكو', 'إلكان', 'سولي'],
  },

  // ═══════ مصر ═══════
  {
    id: 'al-ahly', name: 'الأهلي', nameEn: 'Al Ahly',
    aliases: ['ahly', 'الأهلي', 'الاهلي', 'ahly sc'],
    colors: { primary: '#D40000', secondary: '#FFFFFF', accent: '#000000', text: '#FFFFFF' },
    pattern: 'plain', logo: '/logos/al-ahly.png',
    players: ['الشناوي', 'علي معلول', 'ياسر إبراهيم', 'محمد هاني', 'مروان عطية', 'إمام عاشور', 'أفشة', 'حسين الشحات', 'بيرسي تاو', 'وسام أبو علي', 'كهربا'],
  },
  {
    id: 'zamalek', name: 'الزمالك', nameEn: 'Zamalek',
    aliases: ['zamalek', 'الزمالك', 'zsc'],
    colors: { primary: '#FFFFFF', secondary: '#D40000', accent: '#000000', text: '#D40000' },
    pattern: 'stripes', logo: '/logos/zamalek.png',
    players: ['عواد', 'عبد الشافي', 'الونش', 'حمزة المثلوثي', 'دونجا', 'روقا', 'شيكابالا', 'زيزو', 'مصطفى شلبي', 'ناصر منسي', 'الجزيري'],
  },
  {
    id: 'pyramids', name: 'بيراميدز', nameEn: 'Pyramids FC',
    aliases: ['pyramids', 'بيراميدز'],
    colors: { primary: '#0066CC', secondary: '#FFFFFF', accent: '#000000', text: '#FFFFFF' },
    pattern: 'plain', logo: '/logos/pyramids.png',
    players: ['أحمد الشناوي', 'علي جبر', 'أحمد سامي', 'محمد حمدي', 'بلاتي توريه', 'إبراهيم عادل', 'وليد الكرتي', 'مصطفى فتحي', 'فيستون ماييلي', 'كريم حافظ', 'أحمد عاطف'],
  },

  // ═══════ خليج ═══════
  {
    id: 'al-hilal', name: 'الهلال', nameEn: 'Al Hilal',
    aliases: ['hilal', 'الهلال'],
    colors: { primary: '#0066B2', secondary: '#FFFFFF', accent: '#FFFFFF', text: '#FFFFFF' },
    pattern: 'stripes', logo: '/logos/al-hilal.png',
    players: ['العويس', 'الشهراني', 'كوليبالي', 'توسار', 'ياسر الشهراني', 'نيفيز', 'ميشيل', 'ميتروفيتش', 'سالم الدوسري', 'مالكوم', 'ليوناردو'],
  },
  {
    id: 'al-nassr', name: 'النصر', nameEn: 'Al Nassr',
    aliases: ['nassr', 'النصر'],
    colors: { primary: '#FFCC00', secondary: '#1B2C6E', accent: '#1B2C6E', text: '#1B2C6E' },
    pattern: 'stripes', logo: '/logos/al-nassr.png',
    players: ['أوسبينا', 'الغنام', 'لاجامي', 'لابورت', 'تيليس', 'بروزوفيتش', 'الخيبري', 'رونالدو', 'مانيه', 'طلال حاج', 'أنجيلو'],
  },
  {
    id: 'al-ittihad', name: 'الاتحاد', nameEn: 'Al Ittihad',
    aliases: ['ittihad', 'الاتحاد'],
    colors: { primary: '#F9E814', secondary: '#000000', accent: '#000000', text: '#000000' },
    pattern: 'stripes', logo: '/logos/al-ittihad.png',
    players: ['الرشيدي', 'الشنقيطي', 'حجازي', 'فيليبي', 'بامسعود', 'فابينيو', 'كانتي', 'بنزيما', 'ديابي', 'حمدالله', 'رومارينيو'],
  },
];

function findClub(raw) {
  if (!raw) return null;
  const q = String(raw).trim().toLowerCase();
  if (!q) return null;
  for (const c of CLUBS) {
    if (c.name.toLowerCase() === q || c.nameEn.toLowerCase() === q) return c;
    if (c.aliases.some(a => a.toLowerCase() === q)) return c;
  }
  for (const c of CLUBS) {
    if (c.name.toLowerCase().includes(q) || c.nameEn.toLowerCase().includes(q)) return c;
    if (c.aliases.some(a => a.toLowerCase().includes(q))) return c;
  }
  return null;
}

function customClub(rawName, fallbackName) {
  const name = String(rawName || '').trim() || `${fallbackName || 'Player'} FC`;
  return {
    id: 'custom',
    name, nameEn: name,
    colors: { primary: '#3b82f6', secondary: '#ffffff', accent: '#ffffff', text: '#ffffff' },
    pattern: 'plain', logo: null,
    players: ['مسدد 1', 'مسدد 2', 'مسدد 3', 'مسدد 4', 'مسدد 5', 'مسدد 6', 'مسدد 7', 'مسدد 8'],
  };
}

module.exports = { CLUBS, findClub, customClub };