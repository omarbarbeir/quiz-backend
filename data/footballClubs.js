// server/data/footballClubs.js
const CLUBS = [
  // ═══ أوروبا ═══
  { id: 'real-madrid',   name: 'ريال مدريد',       nameEn: 'Real Madrid',      aliases: ['real', 'madrid', 'ريال', 'مدريد'], colors: { primary: '#FFFFFF', secondary: '#FEBE10' }, logo: '/Clubs/Europe/Real Madrid.png' },
  { id: 'barcelona',     name: 'برشلونة',          nameEn: 'Barcelona',        aliases: ['barca', 'fcb', 'برشلونة', 'بارسا'], colors: { primary: '#A50044', secondary: '#004D98' }, logo: '/Clubs/Europe/FC Barcelona.png' },
  { id: 'atletico',      name: 'أتلتيكو مدريد',    nameEn: 'Atletico Madrid',  aliases: ['atleti', 'أتلتيكو'], colors: { primary: '#CB3524', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/Atlético de Madrid.png' },
  { id: 'sevilla',       name: 'إشبيلية',          nameEn: 'Sevilla',          aliases: ['sevilla', 'إشبيلية'], colors: { primary: '#FFFFFF', secondary: '#D40000' }, logo: '/Clubs/Europe/Sevilla FC.png' },
  { id: 'real-sociedad', name: 'ريال سوسيداد',     nameEn: 'Real Sociedad',    aliases: ['sociedad', 'سوسيداد'], colors: { primary: '#0067B1', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/Real Sociedad.png' },
  { id: 'villarreal',    name: 'فياريال',          nameEn: 'Villarreal',       aliases: ['villarreal', 'فياريال'], colors: { primary: '#FFE667', secondary: '#005187' }, logo: '/Clubs/Europe/Villarreal CF.png' },
  // { id: 'mallorca',      name: 'مايوركا',          nameEn: 'Mallorca',         aliases: ['mallorca', 'مايوركا'], colors: { primary: '#E20613', secondary: '#000000' }, logo: '/Clubs/Europe/mallorca.png' },
  { id: 'deportivo',     name: 'ديبورتيفو',        nameEn: 'Deportivo',        aliases: ['deportivo', 'ديبورتيفو'], colors: { primary: '#0067B1', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/Deportivo A Coruña.png' },
  { id: 'man-city',      name: 'مانشستر سيتي',     nameEn: 'Manchester City',  aliases: ['man city', 'mancity', 'سيتي'], colors: { primary: '#6CABDD', secondary: '#1C2C5B' }, logo: '/Clubs/Europe/Manchester City.png' },
  { id: 'man-united',    name: 'مانشستر يونايتد',  nameEn: 'Manchester United',aliases: ['man utd', 'united', 'يونايتد'], colors: { primary: '#DA291C', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/Manchester United.png' },
  { id: 'liverpool',     name: 'ليفربول',          nameEn: 'Liverpool',        aliases: ['lfc', 'pool', 'ليفربول'], colors: { primary: '#C8102E', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/Liverpool FC.png' },
  { id: 'chelsea',       name: 'تشيلسي',           nameEn: 'Chelsea',          aliases: ['cfc', 'blues', 'تشيلسي'], colors: { primary: '#034694', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/Chelsea FC.png' },
  { id: 'arsenal',       name: 'أرسنال',           nameEn: 'Arsenal',          aliases: ['gunners', 'afc', 'أرسنال'], colors: { primary: '#EF0107', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/Arsenal FC.png' },
  { id: 'tottenham',     name: 'توتنهام',          nameEn: 'Tottenham',        aliases: ['spurs', 'توتنهام'], colors: { primary: '#FFFFFF', secondary: '#132257' }, logo: '/Clubs/Europe/Tottenham Hotspur.png' },
  // { id: 'west-ham',      name: 'وست هام',          nameEn: 'West Ham',         aliases: ['west ham', 'وست هام'], colors: { primary: '#7A263A', secondary: '#1BB1E7' }, logo: '/Clubs/Europe/west-ham.png' },
  // { id: 'stoke',         name: 'ستوك سيتي',        nameEn: 'Stoke City',       aliases: ['stoke', 'ستوك'], colors: { primary: '#E03A3E', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/stoke.png' },
  // { id: 'huddersfield',  name: 'هيدرسفيلد',        nameEn: 'Huddersfield',     aliases: ['huddersfield', 'هيدرسفيلد'], colors: { primary: '#0E63AD', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/huddersfield.png' },
  { id: 'aston-villa',   name: 'أستون فيلا',       nameEn: 'Aston Villa',      aliases: ['villa', 'فيلا'], colors: { primary: '#670E36', secondary: '#95BFE5' }, logo: '/Clubs/Europe/Aston Villa.png' },
  // { id: 'birmingham',    name: 'برمنجهام',         nameEn: 'Birmingham City',  aliases: ['birmingham', 'برمنجهام'], colors: { primary: '#0000FF', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/birmingham.png' },
  { id: 'everton',       name: 'إيفرتون',          nameEn: 'Everton',          aliases: ['everton', 'إيفرتون'], colors: { primary: '#003399', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/Everton FC.png' },
  // { id: 'leicester',     name: 'ليستر سيتي',       nameEn: 'Leicester City',   aliases: ['leicester', 'ليستر'], colors: { primary: '#003090', secondary: '#FDBE11' }, logo: '/Clubs/Europe/leicester.png' },

  { id: 'bayern',        name: 'بايرن ميونخ',      nameEn: 'Bayern Munich',    aliases: ['bayern', 'بايرن'], colors: { primary: '#DC052D', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/Bayern Munich.png' },
  { id: 'dortmund',      name: 'دورتموند',         nameEn: 'Borussia Dortmund',aliases: ['bvb', 'dortmund', 'دورتموند'], colors: { primary: '#FDE100', secondary: '#000000' }, logo: '/Clubs/Europe/Borussia Dortmund.png' },
  { id: 'leverkusen',    name: 'ليفركوزن',         nameEn: 'Bayer Leverkusen', aliases: ['leverkusen', 'ليفركوزن'], colors: { primary: '#E32221', secondary: '#000000' }, logo: '/Clubs/Europe/Bayer 04 Leverkusen.png' },
  // { id: 'wolfsburg',     name: 'فولفسبورج',        nameEn: 'Wolfsburg',        aliases: ['wolfsburg', 'فولفسبورج'], colors: { primary: '#65B32E', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/wolfsburg.png' },
  { id: 'eintracht',     name: 'آينتراخت فرانكفورت', nameEn: 'Eintracht Frankfurt', aliases: ['eintracht', 'فرانكفورت'], colors: { primary: '#E1000F', secondary: '#000000' }, logo: '/Clubs/Europe/Eintracht Frankfurt.png' },
  // { id: 'st-pauli',      name: 'سانت باولي',       nameEn: 'St. Pauli',        aliases: ['st pauli', 'باولي'], colors: { primary: '#624A2E', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/st-pauli.png' },
  // { id: 'kaiserslautern',name: 'كايزرسلاوترن',     nameEn: 'Kaiserslautern',   aliases: ['kaiserslautern', 'كايزرسلاوترن'], colors: { primary: '#DA291C', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/kaiserslautern.png' },
  { id: 'hamburg',       name: 'هامبورج',          nameEn: 'Hamburg',          aliases: ['hamburg', 'هامبورج'], colors: { primary: '#0065B7', secondary: '#000000' }, logo: '/Clubs/Europe/Hamburger SV.png' },
  { id: 'stuttgart',     name: 'شتوتجارت',         nameEn: 'Stuttgart',        aliases: ['stuttgart', 'شتوتجارت'], colors: { primary: '#FFFFFF', secondary: '#DA291C' }, logo: '/Clubs/Europe/VfB Stuttgart.png' },

  { id: 'psg',           name: 'باريس سان جيرمان', nameEn: 'PSG',              aliases: ['psg', 'paris', 'باريس'], colors: { primary: '#004170', secondary: '#DA291C' }, logo: '/Clubs/Europe/Paris Saint-Germain.png' },
  { id: 'monaco',        name: 'موناكو',           nameEn: 'Monaco',           aliases: ['monaco', 'موناكو'], colors: { primary: '#CE1126', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/AS Monaco.png' },
  { id: 'lyon',          name: 'ليون',             nameEn: 'Lyon',             aliases: ['lyon', 'ليون'], colors: { primary: '#FFFFFF', secondary: '#DA291C' }, logo: '/Clubs/Europe/Olympique Lyon.png' },
  { id: 'marseille',     name: 'مارسيليا',         nameEn: 'Marseille',        aliases: ['marseille', 'مارسيليا'], colors: { primary: '#2FAEE0', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/Olympique Marseille.png' },
  // { id: 'bordeaux',      name: 'بوردو',            nameEn: 'Bordeaux',         aliases: ['bordeaux', 'بوردو'], colors: { primary: '#003DA5', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/bordeaux.png' },
  { id: 'nice',        name: 'نيس',                nameEn: 'Nice',           aliases: ['Nice', 'نيس'], colors: { primary: '#DA291C', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/OGC Nice.png' },

  { id: 'juventus',      name: 'يوفنتوس',          nameEn: 'Juventus',         aliases: ['juve', 'يوفي', 'يوفنتوس'], colors: { primary: '#FFFFFF', secondary: '#000000' }, logo: '/Clubs/Europe/Juventus FC.png' },
  { id: 'inter',         name: 'إنتر ميلان',       nameEn: 'Inter Milan',      aliases: ['inter', 'إنتر'], colors: { primary: '#0068A8', secondary: '#000000' }, logo: '/Clubs/Europe/Inter Milan.png' },
  { id: 'ac-milan',      name: 'ميلان',            nameEn: 'AC Milan',         aliases: ['milan', 'ميلان'], colors: { primary: '#FB090B', secondary: '#000000' }, logo: '/Clubs/Europe/AC Milan.png' },
  { id: 'napoli',        name: 'نابولي',           nameEn: 'Napoli',           aliases: ['napoli', 'نابولي'], colors: { primary: '#12A0D7', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/SSC Napoli.png' },
  { id: 'roma',          name: 'روما',             nameEn: 'AS Roma',          aliases: ['roma', 'روما'], colors: { primary: '#8E1F2F', secondary: '#F0BC42' }, logo: '/Clubs/Europe/AS Roma.png' },
  { id: 'fiorentina',    name: 'فيورنتينا',        nameEn: 'Fiorentina',       aliases: ['fiorentina', 'فيورنتينا'], colors: { primary: '#582C83', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/ACF Fiorentina.png' },
  { id: 'lazio',         name: 'لاتسيو',           nameEn: 'Lazio',            aliases: ['lazio', 'لاتسيو'], colors: { primary: '#87D8F7', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/SS Lazio.png' },
  { id: 'atalanta',      name: 'أتالانتا',         nameEn: 'Atalanta',         aliases: ['atalanta', 'أتالانتا'], colors: { primary: '#1E71B8', secondary: '#000000' }, logo: '/Clubs/Europe/Atalanta BC.png' },
  // { id: 'sampdoria',     name: 'سامبدوريا',        nameEn: 'Sampdoria',        aliases: ['sampdoria', 'سامبدوريا'], colors: { primary: '#1B5AAB', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/sampdoria.png' },
  { id: 'bologna',       name: 'بولونيا',          nameEn: 'Bologna',          aliases: ['bologna', 'بولونيا'], colors: { primary: '#A21C25', secondary: '#1A2F48' }, logo: '/Clubs/Europe/Bologna FC 1909.png' },
  // { id: 'brescia',       name: 'بريشيا',           nameEn: 'Brescia',          aliases: ['brescia', 'بريشيا'], colors: { primary: '#1B3F94', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/brescia.png' },
  // { id: 'padova',        name: 'بادوفا',           nameEn: 'Padova',           aliases: ['padova', 'بادوفا'], colors: { primary: '#FFFFFF', secondary: '#DA291C' }, logo: '/Clubs/Europe/padova.png' },
  { id: 'venezia',       name: 'فينيسيا',          nameEn: 'Venezia',          aliases: ['Venezia', 'فينيسيا'], colors: { primary: '#DA291C', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/Venezia FC.png' },

  { id: 'porto',         name: 'بورتو',            nameEn: 'FC Porto',         aliases: ['porto', 'بورتو'], colors: { primary: '#00428C', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/FC Porto.png' },
  { id: 'benfica',       name: 'بنفيكا',           nameEn: 'Benfica',          aliases: ['benfica', 'بنفيكا'], colors: { primary: '#E83030', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/SL Benfica.png' },
  { id: 'sporting',      name: 'سبورتينج لشبونة',  nameEn: 'Sporting CP',      aliases: ['sporting', 'سبورتينج'], colors: { primary: '#008057', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/Sporting CP.png' },

  { id: 'ajax',          name: 'أياكس',            nameEn: 'Ajax',             aliases: ['ajax', 'أياكس'], colors: { primary: '#D2122E', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/Ajax Amsterdam.png' },
  { id: 'psv',           name: 'آيندهوفن',         nameEn: 'PSV',              aliases: ['psv', 'آيندهوفن'], colors: { primary: '#ED1C24', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/PSV Eindhoven.png' },
  { id: 'Feyenoord Rotterdam', name: 'فاينورد',    nameEn: 'Feyenoord Rotterdam',              aliases: ['fey', 'فاينورد'], colors: { primary: '#D8232A', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/Feyenoord Rotterdam.png' },

  { id: 'anderlecht',    name: 'أندرلخت',          nameEn: 'Anderlecht',       aliases: ['anderlecht', 'أندرلخت'], colors: { primary: '#7A00A0', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/RSC Anderlecht.png' },
  { id: 'genk',          name: 'جينك',             nameEn: 'Genk',             aliases: ['genk', 'جينك'], colors: { primary: '#0067B1', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/KRC Genk.png' },

  { id: 'galatasaray',   name: 'غلطة سراي',        nameEn: 'Galatasaray',      aliases: ['galatasaray', 'غلطة'], colors: { primary: '#A90432', secondary: '#FBB800' }, logo: '/Clubs/Europe/Galatasaray.png' },
  { id: 'kasimpasa',     name: 'قاسم باشا',        nameEn: 'Kasimpasa',        aliases: ['kasimpasa', 'قاسم باشا'], colors: { primary: '#0E2B5C', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/Kasimpasa.png' },
  { id: 'fenerbahce', name: 'فنربخشة', nameEn: 'Fenerbahce', aliases: ['fenerbahce', 'فنربخشة'], colors: { primary: '#FFED00', secondary: '#043673' }, logo: '/Clubs/Europe/Fenerbahce.png' },
  { id: 'trabzonspor',   name: 'طرابزون سبور',     nameEn: 'Trabzonspor',      aliases: ['trabzonspor', 'طرابزون'], colors: { primary: '#800000', secondary: '#2D67B2' }, logo: '/Clubs/Europe/Trabzonspor.png' },
  { id: 'besiktas',      name: 'بشكتاش',           nameEn: 'Besiktas',         aliases: ['besiktas', 'بشكتاش'], colors: { primary: '#000000', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/Besiktas JK.png' },

  { id: 'dinamo-zagreb', name: 'دينامو زغرب',      nameEn: 'Dinamo Zagreb',    aliases: ['dinamo zagreb', 'دينامو'], colors: { primary: '#0E4B9C', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/GNK Dinamo Zagreb.png' },
  { id: 'basel',         name: 'بازل',             nameEn: 'Basel',            aliases: ['basel', 'بازل'], colors: { primary: '#DA291C', secondary: '#003DA5' }, logo: '/Clubs/Europe/FC Basel 1893.png' },
  { id: 'olympiacos',    name: 'أولمبياكوس',       nameEn: 'Olympiacos',       aliases: ['olympiacos', 'أولمبياكوس'], colors: { primary: '#DA291C', secondary: '#FFFFFF' }, logo: '/Clubs/Europe/Olympiacos Piraeus.png' },

  // ═══ أمريكا الجنوبية ═══
  { id: 'santos',        name: 'سانتوس',           nameEn: 'Santos',           aliases: ['santos', 'سانتوس'], colors: { primary: '#FFFFFF', secondary: '#000000' }, logo: '/Clubs/Latin/santos.png' },
  { id: 'flamengo',      name: 'فلامينجو',         nameEn: 'Flamengo',         aliases: ['flamengo', 'فلامينجو'], colors: { primary: '#E30613', secondary: '#000000' }, logo: '/Clubs/Latin/flamengo.png' },
  { id: 'gremio',        name: 'جريميو',           nameEn: 'Gremio',           aliases: ['gremio', 'جريميو'], colors: { primary: '#0D80BF', secondary: '#000000' }, logo: '/Clubs/Latin/gremio.png' },
  { id: 'sao-paulo',     name: 'ساو باولو',        nameEn: 'Sao Paulo',        aliases: ['sao paulo', 'ساو باولو'], colors: { primary: '#FFFFFF', secondary: '#DA291C' }, logo: '/Clubs/Latin/saopaulo.png' },
  { id: 'botafogo',      name: 'بوتافوجو',         nameEn: 'Botafogo',         aliases: ['botafogo', 'بوتافوجو'], colors: { primary: '#000000', secondary: '#FFFFFF' }, logo: '/Clubs/Latin/botafogo.png' },
  { id: 'fluminense',    name: 'فلومنينسي',        nameEn: 'Fluminense',      aliases: ['fluminense', 'فلومنينسي'], colors: { primary: '#00613C', secondary: '#870A28' }, logo: '/Clubs/Latin/fluminense.png' },

  // ═══ أمريكا ═══
  { id: 'la-galaxy',     name: 'لوس أنجلوس جالاكسي', nameEn: 'LA Galaxy',      aliases: ['la galaxy', 'جالاكسي'], colors: { primary: '#00245D', secondary: '#FFD200' }, logo: '/Clubs/MLS/la-galaxy.png' },
  { id: 'inter-miami',   name: 'إنتر ميامي',       nameEn: 'Inter Miami',      aliases: ['inter miami', 'ميامي'], colors: { primary: '#F7B5CD', secondary: '#231F20' }, logo: '/Clubs/MLS/inter-miami-cf.png' },


  // ═══ مصر ═══
  { id: 'al-ahly',       name: 'الأهلي',           nameEn: 'Al Ahly',          aliases: ['ahly', 'الأهلي', 'الاهلي'], colors: { primary: '#D40000', secondary: '#FFFFFF' }, logo: '/Clubs/EGYPT/al-ahly.png' },
  { id: 'zamalek',       name: 'الزمالك',          nameEn: 'Zamalek',          aliases: ['zamalek', 'الزمالك'], colors: { primary: '#FFFFFF', secondary: '#D40000' }, logo: '/Clubs/EGYPT/zamalek.png' },
  { id: 'pyramids',      name: 'بيراميدز',         nameEn: 'Pyramids FC',      aliases: ['pyramids', 'بيراميدز'], colors: { primary: '#0066CC', secondary: '#FFFFFF' }, logo: '/Clubs/EGYPT/pyramids.png' },
  { id: 'ismaily',       name: 'الإسماعيلي',       nameEn: 'Ismaily SC',       aliases: ['ismaily', 'الإسماعيلي'], colors: { primary: '#FFD700', secondary: '#000000' }, logo: '/Clubs/EGYPT/ismaily.png' },
  { id: 'al-ittihad-alex',       name: 'الإتحاد السكندري',       nameEn: 'Al-ittihad-alexandria',       aliases: ['Al-ittihad', 'الإتحاد'], colors: { primary: '#037206', secondary: '#FEFEFE' }, logo: '/Clubs/EGYPT/al-ittihad-alexandria.png' },
  { id: 'ceramica',       name: 'سيراميكا كليوباترا',       nameEn: 'Ceramica-cleopatra',       aliases: ['Ceramica', 'سيراميكا'], colors: { primary: '#B41613', secondary: '#CC9C3D' }, logo: '/Clubs/EGYPT/ceramica-cleopatra.png' },
  { id: 'enppi',       name: 'إنبي',       nameEn: 'Enppi',       aliases: ['Enppi', 'إنبي'], colors: { primary: '#174976', secondary: '#FEFEFE' }, logo: '/Clubs/EGYPT/enppi.png' },

  // ═══ خليج ═══
  { id: 'al-hilal',      name: 'الهلال',           nameEn: 'Al Hilal',         aliases: ['hilal', 'الهلال'], colors: { primary: '#0066B2', secondary: '#FFFFFF' }, logo: '/Clubs/Saudi/al-hilal.png' },
  { id: 'al-nassr',      name: 'النصر',            nameEn: 'Al Nassr',         aliases: ['nassr', 'النصر'], colors: { primary: '#FFCC00', secondary: '#1B2C6E' }, logo: '/Clubs/Saudi/al-nassr.png' },
  { id: 'al-ittihad',    name: 'الاتحاد',          nameEn: 'Al Ittihad',       aliases: ['ittihad', 'الاتحاد'], colors: { primary: '#F9E814', secondary: '#000000' }, logo: '/Clubs/Saudi/al-ittihad.png' },
  { id: 'al-ahli-saudi', name: 'الأهلي السعودي',   nameEn: 'Al Ahli Saudi',    aliases: ['al ahli', 'الأهلي السعودي'], colors: { primary: '#00A859', secondary: '#FFFFFF' }, logo: '/Clubs/Saudi/al-ahli-saudi.png' },
];

function findClub(raw) {
  if (!raw) return null;
  const q = String(raw).trim().toLowerCase();
  if (!q) return null;
  for (const c of CLUBS) {
    if (c.name.toLowerCase() === q || c.nameEn.toLowerCase() === q) return c;
    if (c.aliases?.some(a => a.toLowerCase() === q)) return c;
  }
  for (const c of CLUBS) {
    if (c.name.toLowerCase().includes(q) || c.nameEn.toLowerCase().includes(q)) return c;
    if (c.aliases?.some(a => a.toLowerCase().includes(q))) return c;
  }
  return null;
}

module.exports = { CLUBS, findClub };