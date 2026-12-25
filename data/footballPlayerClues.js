// server/data/footballPlayerClues.js
// zones: y من 8 (حراسة) لـ 84 (هجوم) — x من 18 (يسار) لـ 82 (يمين)
const footballPlayerClues = [
  {
    id: 'messi', name: 'ليونيل ميسي', image: '/Clues/Players/messi.png',
    position: 'RW', zone: { x: 78, y: 72 }, club: 'Inter Miami', clubLogo: '/images/clubs/inter_miami.png', isRetired: false,
    aliases: ['ميسي', 'ليو ميسي', 'ليونيل', 'messi', 'lionel messi'],
    clues: [
      'وُلد في مدينة صغيرة على ضفاف نهر بارانا في الأرجنتين',
      'عانى من نقص هرمون النمو في طفولته وسافرت أسرته لأوروبا للعلاج',
      'بدأ مسيرته مع أكاديمية لا ماسيا في برشلونة',
      'فاز بالكرة الذهبية 8 مرات كأكثر لاعب في التاريخ',
      'سجل 91 هدفاً في عام تقويمي واحد مع برشلونة',
      'قاد منتخب الأرجنتين للتتويج بكأس العالم 2022'
    ]
  },
  // {
  //   id: 'ronaldo', name: 'كريستيانو رونالدو', image: '/images/players/ronaldo.png',
  //   position: 'ST', zone: { x: 50, y: 82 }, club: 'Al Nassr', clubLogo: '/images/clubs/al_nassr.png', isRetired: false,
  //   aliases: ['رونالدو', 'كريستيانو', 'ronaldo', 'cristiano ronaldo', 'cristiano'],
  //   clues: [
  //     'وُلد في جزيرة ماديرا البرتغالية عام 1985',
  //     'بدأ مسيرته الاحترافية مع سبورتينغ لشبونة',
  //     'انتقل إلى مانشستر يونايتد صغيراً وتألق هناك',
  //     'فاز بالكرة الذهبية 5 مرات',
  //     'الهداف التاريخي لدوري أبطال أوروبا',
  //     'يلعب حالياً في نادي النصر السعودي'
  //   ]
  // },
  // {
  //   id: 'neymar', name: 'نيمار', image: '/images/players/neymar.png',
  //   position: 'LW', zone: { x: 22, y: 72 }, club: 'Al Hilal', clubLogo: '/images/clubs/al_hilal.png', isRetired: false,
  //   aliases: ['نيمار جونيور', 'neymar', 'neymar jr'],
  //   clues: [
  //     'وُلد في ساو باولو بالبرازيل عام 1992',
  //     'بدأ مسيرته مع نادي سانتوس البرازيلي',
  //     'انتقل إلى برشلونة ثم باريس سان جيرمان',
  //     'أغلى صفقة انتقال في التاريخ عام 2017',
  //     'يُعرف بمهاراته العالية وقدرته على المراوغة',
  //     'يلعب حالياً في نادي الهلال السعودي'
  //   ]
  // },
  // {
  //   id: 'mbappe', name: 'كيليان مبابي', image: '/images/players/mbappe.png',
  //   position: 'ST', zone: { x: 50, y: 82 }, club: 'Real Madrid', clubLogo: '/images/clubs/real_madrid.png', isRetired: false,
  //   aliases: ['مبابي', 'كيليان', 'mbappe', 'kylian mbappe', 'kylian'],
  //   clues: [
  //     'وُلد في بوندي بضواحي باريس عام 1998',
  //     'بدأ مسيرته مع نادي موناكو الفرنسي',
  //     'انتقل إلى باريس سان جيرمان مقابل 180 مليون يورو',
  //     'سجل ثلاثية في نهائي كأس العالم 2022',
  //     'فاز بكأس العالم 2018 مع فرنسا',
  //     'انتقل إلى ريال مدريد في 2024'
  //   ]
  // },
  // {
  //   id: 'haaland', name: 'إيرلينج هالاند', image: '/images/players/haaland.png',
  //   position: 'ST', zone: { x: 50, y: 82 }, club: 'Manchester City', clubLogo: '/images/clubs/man_city.png', isRetired: false,
  //   aliases: ['هالاند', 'إيرلينج', 'ايرلينج', 'haaland', 'erling haaland', 'erling'],
  //   clues: [
  //     'وُلد في ليدز بإنجلترا لكنه يحمل الجنسية النرويجية',
  //     'بدأ مسيرته مع نادي مولده النرويجي',
  //     'انتقل إلى سالزبورغ النمساوي ثم دورتموند',
  //     'سجل 52 هدفاً في أول موسم له مع مانشستر سيتي',
  //     'فاز بالثلاثية التاريخية مع مانشستر سيتي 2023',
  //     'يُلقب بـ "الآلة" لسرعته وقوته التهديفية'
  //   ]
  // },
  // {
  //   id: 'salah', name: 'محمد صلاح', image: '/images/players/salah.png',
  //   position: 'RW', zone: { x: 78, y: 72 }, club: 'Liverpool', clubLogo: '/images/clubs/liverpool.png', isRetired: false,
  //   aliases: ['صلاح', 'مو صلاح', 'salah', 'mohamed salah', 'mo salah'],
  //   clues: [
  //     'وُلد في قرية نجريج بمحافظة الغربية في مصر',
  //     'بدأ مسيرته مع نادي المقاولون العرب',
  //     'انتقل إلى بازل السويسري ثم تشيلسي',
  //     'تألق مع روما قبل انتقاله لليفربول',
  //     'الهداف التاريخي لليفربول في الدوري الإنجليزي',
  //     'يُلقب بـ "الملك المصري"'
  //   ]
  // },
  // {
  //   id: 'benzema', name: 'كريم بنزيما', image: '/images/players/benzema.png',
  //   position: 'ST', zone: { x: 50, y: 82 }, club: 'Al Ittihad', clubLogo: '/images/clubs/al_ittihad.png', isRetired: false,
  //   aliases: ['بنزيما', 'benzema', 'karim benzema', 'karim'],
  //   clues: [
  //     'وُلد في ليون بفرنسا عام 1987',
  //     'بدأ مسيرته مع نادي ليون الفرنسي',
  //     'انتقل إلى ريال مدريد عام 2009',
  //     'فاز بالكرة الذهبية عام 2022',
  //     'سجل 354 هدفاً مع ريال مدريد',
  //     'انتقل إلى نادي الاتحاد السعودي في 2023'
  //   ]
  // },
  // {
  //   id: 'lewandowski', name: 'روبرت ليفاندوفسكي', image: '/images/players/lewandowski.png',
  //   position: 'ST', zone: { x: 50, y: 82 }, club: 'Barcelona', clubLogo: '/images/clubs/barcelona.png', isRetired: false,
  //   aliases: ['ليفاندوفسكي', 'ليفا', 'lewandowski', 'robert lewandowski', 'lewa'],
  //   clues: [
  //     'وُلد في وارسو ببولندا عام 1988',
  //     'بدأ مسيرته مع نادي ليخ بوزنان البولندي',
  //     'انتقل إلى بوروسيا دورتموند ثم بايرن ميونخ',
  //     'سجل 5 أهداف في 9 دقائق كأسرع هاتريك في التاريخ',
  //     'فاز بجائزة أفضل لاعب في العالم 2020 و2021',
  //     'انتقل إلى برشلونة في 2022'
  //   ]
  // },
  // {
  //   id: 'modric', name: 'لوكا مودريتش', image: '/images/players/modric.png',
  //   position: 'CM', zone: { x: 50, y: 52 }, club: 'Real Madrid', clubLogo: '/images/clubs/real_madrid.png', isRetired: false,
  //   aliases: ['مودريتش', 'modric', 'luka modric', 'luka'],
  //   clues: [
  //     'وُلد في زادار بكرواتيا عام 1985',
  //     'بدأ مسيرته مع دينامو زغرب الكرواتي',
  //     'انتقل إلى توتنهام ثم ريال مدريد',
  //     'فاز بالكرة الذهبية عام 2018 كأول كرواتي',
  //     'قاد كرواتيا لنهائي كأس العالم 2018',
  //     'يُعرف بدقته في التمرير وقدرته على التحكم بالإيقاع'
  //   ]
  // },
  // {
  //   id: 'debruyne', name: 'كيفن دي بروين', image: '/images/players/debruyne.png',
  //   position: 'CAM', zone: { x: 50, y: 64 }, club: 'Manchester City', clubLogo: '/images/clubs/man_city.png', isRetired: false,
  //   aliases: ['دي بروين', 'ديبروين', 'كيفن', 'de bruyne', 'kevin de bruyne', 'kdb'],
  //   clues: [
  //     'وُلد في درونجن ببلجيكا عام 1991',
  //     'بدأ مسيرته مع نادي جينك البلجيكي',
  //     'انتقل إلى تشيلسي ثم فولفسبورغ',
  //     'تألق مع مانشستر سيتي منذ 2015',
  //     'يُعتبر أفضل صانع ألعاب في جيله',
  //     'فاز بالثلاثية مع مانشستر سيتي 2023'
  //   ]
  // },
  // {
  //   id: 'vinicius', name: 'فينيسيوس جونيور', image: '/images/players/vinicius.png',
  //   position: 'LW', zone: { x: 22, y: 72 }, club: 'Real Madrid', clubLogo: '/images/clubs/real_madrid.png', isRetired: false,
  //   aliases: ['فينيسيوس', 'فيني', 'vinicius', 'vinicius junior', 'vini'],
  //   clues: [
  //     'وُلد في ساو غونسالو بالبرازيل عام 2000',
  //     'بدأ مسيرته مع نادي فلامينغو البرازيلي',
  //     'انتقل إلى ريال مدريد مقابل 45 مليون يورو',
  //     'سجل هدف الفوز في نهائي دوري أبطال أوروبا 2022',
  //     'يُعرف بسرعته الكبيرة ومهارته على الجناح الأيسر',
  //     'يرتدي القميص رقم 7 مع ريال مدريد'
  //   ]
  // },
  // {
  //   id: 'bellingham', name: 'جود بيلينجهام', image: '/images/players/bellingham.png',
  //   position: 'CAM', zone: { x: 50, y: 64 }, club: 'Real Madrid', clubLogo: '/images/clubs/real_madrid.png', isRetired: false,
  //   aliases: ['بيلينجهام', 'جود', 'bellingham', 'jude bellingham', 'jude'],
  //   clues: [
  //     'وُلد في ستوربريدج بإنجلترا عام 2003',
  //     'بدأ مسيرته مع بيرمنغهام سيتي',
  //     'انتقل إلى بوروسيا دورتموند عام 2020',
  //     'انتقل إلى ريال مدريد عام 2023',
  //     'سجل أكثر من 20 هدفاً في أول موسم له مع ريال مدريد',
  //     'يُعتبر من أفضل لاعبي خط الوسط في العالم'
  //   ]
  // },
  // {
  //   id: 'kane', name: 'هاري كين', image: '/images/players/kane.png',
  //   position: 'ST', zone: { x: 50, y: 82 }, club: 'Bayern Munich', clubLogo: '/images/clubs/bayern.png', isRetired: false,
  //   aliases: ['كين', 'هاري', 'kane', 'harry kane'],
  //   clues: [
  //     'وُلد في لندن بإنجلترا عام 1993',
  //     'بدأ مسيرته مع توتنهام هوتسبير',
  //     'الهداف التاريخي لمنتخب إنجلترا',
  //     'فاز بالحذاء الذهبي في كأس العالم 2018',
  //     'انتقل إلى بايرن ميونخ في 2023',
  //     'يُعرف بقدرته على التسجيل بالرأس والقدمين'
  //   ]
  // },
  // {
  //   id: 'suarez', name: 'لويس سواريز', image: '/images/players/suarez.png',
  //   position: 'ST', zone: { x: 50, y: 82 }, club: 'Inter Miami', clubLogo: '/images/clubs/inter_miami.png', isRetired: false,
  //   aliases: ['سواريز', 'suarez', 'luis suarez'],
  //   clues: [
  //     'وُلد في سالتو بأوروغواي عام 1987',
  //     'بدأ مسيرته مع نادي ناسيونال الأوروغواياني',
  //     'انتقل إلى أياكس ثم ليفربول',
  //     'تألق مع برشلونة في الثلاثية التاريخية 2015',
  //     'فاز بالحذاء الذهبي الأوروبي مرتين',
  //     'يُعرف بشراسته في الهجوم وقدرته على المراوغة'
  //   ]
  // },
  // {
  //   id: 'iniesta', name: 'أندريس إنييستا', image: '/images/players/iniesta.png',
  //   position: 'CM', zone: { x: 44, y: 52 }, club: 'Vissel Kobe', clubLogo: '/images/clubs/vissel_kobe.png', isRetired: true,
  //   aliases: ['إنييستا', 'انييستا', 'iniesta', 'andres iniesta', 'andrés iniesta'],
  //   clues: [
  //     'وُلد في فوينتيالبيا بإسبانيا عام 1984',
  //     'قضى معظم مسيرته مع برشلونة',
  //     'سجل هدف الفوز في نهائي كأس العالم 2010',
  //     'فاز بدوري أبطال أوروبا 4 مرات',
  //     'يُعتبر من أفضل لاعبي خط الوسط في التاريخ',
  //     'انتقل إلى فيسيل كوبي الياباني في 2018'
  //   ]
  // },
  // {
  //   id: 'xavi', name: 'تشافي هيرنانديز', image: '/images/players/xavi.png',
  //   position: 'CM', zone: { x: 56, y: 52 }, club: 'Barcelona', clubLogo: '/images/clubs/barcelona.png', isRetired: true,
  //   aliases: ['تشافي', 'xavi', 'xavi hernandez', 'xavi hernández'],
  //   clues: [
  //     'وُلد في تيراسا بإسبانيا عام 1980',
  //     'قضى 17 موسماً مع برشلونة',
  //     'فاز بدوري أبطال أوروبا 4 مرات',
  //     'قاد إسبانيا للتتويج بكأس العالم 2010',
  //     'يُعتبر أفضل صانع ألعاب في جيله',
  //     'درب برشلونة من 2021 إلى 2024'
  //   ]
  // },
  // {
  //   id: 'zidane', name: 'زين الدين زيدان', image: '/images/players/zidane.png',
  //   position: 'CAM', zone: { x: 50, y: 64 }, club: 'Real Madrid', clubLogo: '/images/clubs/real_madrid.png', isRetired: true,
  //   aliases: ['زيدان', 'زين الدين', 'zidane', 'zinedine zidane', 'zizou'],
  //   clues: [
  //     'وُلد في مرسيليا بفرنسا عام 1972',
  //     'بدأ مسيرته مع نادي كان الفرنسي',
  //     'انتقل إلى يوفنتوس ثم ريال مدريد',
  //     'سجل هدفين في نهائي كأس العالم 1998',
  //     'فاز بالكرة الذهبية 3 مرات',
  //     'درب ريال مدريد وفاز بدوري أبطال أوروبا 3 مرات متتالية'
  //   ]
  // },
  // {
  //   id: 'ronaldinho', name: 'رونالدينيو', image: '/images/players/ronaldinho.png',
  //   position: 'LW', zone: { x: 24, y: 72 }, club: 'Barcelona', clubLogo: '/images/clubs/barcelona.png', isRetired: true,
  //   aliases: ['ronaldinho', 'رونالدينهو'],
  //   clues: [
  //     'وُلد في بورتو أليغري بالبرازيل عام 1980',
  //     'بدأ مسيرته مع غريميو البرازيلي',
  //     'انتقل إلى باريس سان جيرمان ثم برشلونة',
  //     'فاز بالكرة الذهبية عام 2005',
  //     'يُعرف بابتسامته الدائمة ومهاراته الساحرة',
  //     'قاد برشلونة للفوز بدوري أبطال أوروبا 2006'
  //   ]
  // },
  // {
  //   id: 'ronaldo_nazario', name: 'رونالدو الظاهرة', image: '/images/players/ronaldo_nazario.png',
  //   position: 'ST', zone: { x: 50, y: 82 }, club: 'Real Madrid', clubLogo: '/images/clubs/real_madrid.png', isRetired: true,
  //   aliases: ['الظاهرة', 'رونالدو الظاهرة', 'رونالدو نازاريو', 'رونالدو البرازيلي', 'ronaldo nazario', 'ronaldo fenomeno', 'ronaldo r9', 'r9'],
  //   clues: [
  //     'وُلد في ريو دي جانيرو بالبرازيل عام 1976',
  //     'بدأ مسيرته مع كروزيرو البرازيلي',
  //     'انتقل إلى أيندهوفن ثم برشلونة',
  //     'فاز بالكرة الذهبية مرتين (1997 و2002)',
  //     'سجل هدفين في نهائي كأس العالم 2002',
  //     'يُلقب بـ "الظاهرة" لسرعته وقدرته التهديفية'
  //   ]
  // },
  // {
  //   id: 'maradona', name: 'دييغو مارادونا', image: '/images/players/maradona.png',
  //   position: 'CAM', zone: { x: 50, y: 66 }, club: 'Napoli', clubLogo: '/images/clubs/napoli.png', isRetired: true,
  //   aliases: ['مارادونا', 'ديجو مارادونا', 'دييغو أرماندو مارادونا', 'maradona', 'diego maradona', 'diego armando maradona'],
  //   clues: [
  //     'وُلد في لانوس بالأرجنتين عام 1960',
  //     'بدأ مسيرته مع أرجنتينوس جونيورز',
  //     'انتقل إلى بوكا جونيورز ثم برشلونة',
  //     'سجل "هدف القرن" ضد إنجلترا في كأس العالم 1986',
  //     'قاد الأرجنتين للتتويج بكأس العالم 1986',
  //     'يُعتبر من أعظم لاعبي كرة القدم في التاريخ'
  //   ]
  // },
  // {
  //   id: 'pele', name: 'بيليه', image: '/images/players/pele.png',
  //   position: 'ST', zone: { x: 50, y: 82 }, club: 'Santos', clubLogo: '/images/clubs/santos.png', isRetired: true,
  //   aliases: ['pele', 'pelé'],
  //   clues: [
  //     'وُلد في تريس كوراسويس بالبرازيل عام 1940',
  //     'بدأ مسيرته مع نادي سانتوس البرازيلي',
  //     'فاز بكأس العالم 3 مرات (1958، 1962، 1970)',
  //     'سجل أكثر من 1000 هدف في مسيرته',
  //     'يُعتبر أعظم لاعب في تاريخ كرة القدم',
  //     'توفي عام 2022 عن عمر 82 عاماً'
  //   ]
  // },
  // {
  //   id: 'beckham', name: 'ديفيد بيكهام', image: '/images/players/beckham.png',
  //   position: 'RM', zone: { x: 78, y: 52 }, club: 'Real Madrid', clubLogo: '/images/clubs/real_madrid.png', isRetired: true,
  //   aliases: ['بيكهام', 'beckham', 'david beckham'],
  //   clues: [
  //     'وُلد في لندن بإنجلترا عام 1975',
  //     'بدأ مسيرته مع مانشستر يونايتد',
  //     'يُعرف بدقته العالية في الركلات الحرة',
  //     'انتقل إلى ريال مدريد ثم لوس أنجلوس غالاكسي',
  //     'قاد إنجلترا في كأس العالم 2002 و2006',
  //     'يُعتبر أيقونة الموضة والشهرة العالمية'
  //   ]
  // },
  // {
  //   id: 'ibrahimovic', name: 'زلاتان إبراهيموفيتش', image: '/images/players/ibrahimovic.png',
  //   position: 'ST', zone: { x: 50, y: 82 }, club: 'AC Milan', clubLogo: '/images/clubs/ac_milan.png', isRetired: true,
  //   aliases: ['إبراهيموفيتش', 'ابراهيموفيتش', 'زلاتان', 'ibrahimovic', 'zlatan ibrahimovic', 'zlatan', 'ibra'],
  //   clues: [
  //     'وُلد في مالمو بالسويد عام 1981',
  //     'بدأ مسيرته مع نادي مالمو السويدي',
  //     'لعب لأندية كبرى: أياكس، يوفنتوس، إنتر، برشلونة، ميلان، باريس',
  //     'فاز بالدوري في 4 دول مختلفة',
  //     'يُعرف بغروره وثقته بنفسه وتصريحاته الجريئة',
  //     'اعتزل كرة القدم عام 2023'
  //   ]
  // },
  // {
  //   id: 'drogba', name: 'ديدييه دروغبا', image: '/images/players/drogba.png',
  //   position: 'ST', zone: { x: 50, y: 82 }, club: 'Chelsea', clubLogo: '/images/clubs/chelsea.png', isRetired: true,
  //   aliases: ['دروغبا', 'drogba', 'didier drogba'],
  //   clues: [
  //     'وُلد في أبيدجان بساحل العاج عام 1978',
  //     'بدأ مسيرته مع نادي لومان الفرنسي',
  //     'تألق مع تشيلسي منذ 2004',
  //     'سجل هدف التعادل في نهائي دوري أبطال أوروبا 2012',
  //     'قاد ساحل العاج لنهائي كأس الأمم الأفريقية 2006 و2012',
  //     'يُعتبر من أفضل المهاجمين الأفارقة في التاريخ'
  //   ]
  // },
  // {
  //   id: 'etoo', name: 'صامويل إيتو', image: '/images/players/etoo.png',
  //   position: 'ST', zone: { x: 50, y: 82 }, club: 'Barcelona', clubLogo: '/images/clubs/barcelona.png', isRetired: true,
  //   aliases: ['إيتو', 'ايتو', 'etoo', 'samuel etoo', "samuel eto'o", "eto'o"],
  //   clues: [
  //     'وُلد في دوالا بالكاميرون عام 1981',
  //     'بدأ مسيرته مع ريال مدريد ثم مايوركا',
  //     'تألق مع برشلونة في الثلاثية التاريخية 2009',
  //     'فاز بدوري أبطال أوروبا 3 مرات مع 3 أندية مختلفة',
  //     'قاد الكاميرون للتتويج بكأس الأمم الأفريقية 2000 و2002',
  //     'يُعتبر من أفضل المهاجمين الأفارقة في التاريخ'
  //   ]
  // }
];

module.exports = footballPlayerClues;