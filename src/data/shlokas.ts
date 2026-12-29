import type { Shloka, Situation } from "../lib/api/types.ts";

/** `notes` is the guide's explanation for each situation the verse serves. */
export type ShlokaRecord = Shloka & { notes: Partial<Record<Situation, string>> };

type Entry = Omit<ShlokaRecord, "situations" | "verified">;
const verse = (entry: Entry): ShlokaRecord => ({
  ...entry,
  situations: Object.keys(entry.notes) as Situation[],
  verified: false,
});

// Sample content. Text, sources and notes need checking by a knowledgeable person before launch.
export const shlokas: ShlokaRecord[] = [
  verse({
    id: "gita-2-47", title: "Your right is to the work", source: "Bhagavad Gita 2.47", category: "gita", deities: ["krishna"],
    devanagari: "कर्मण्येवाधिकारस्ते\nमा फलेषु कदाचन ।\nमा कर्मफलहेतुर्भूर्\nमा ते सङ्गोऽस्त्वकर्मणि ॥",
    transliteration: "karmaṇy evādhikāras te\nmā phaleṣu kadācana\nmā karma-phala-hetur bhūr\nmā te saṅgo 'stv akarmaṇi",
    meaning: "Your right is to the work alone, never to its results. Don't act for the reward, and don't hold back from acting.",
    notes: {
      worry: "You are already carrying a result that hasn't arrived. This verse asks for your full effort in the work itself and nothing beyond it. Do today's part, then put the rest down.",
      confidence: "This verse doesn't ask whether you will succeed. It asks only that you do the work in front of you, and that is something you can do today.",
      money: "What you will earn is not fully in your hands. The next honest piece of work is. Start there, and let that be enough for today.",
    },
  }),
  verse({
    id: "gita-2-14", title: "They come and they go", source: "Bhagavad Gita 2.14", category: "gita", deities: ["krishna"],
    devanagari: "मात्रास्पर्शास्तु कौन्तेय\nशीतोष्णसुखदुःखदाः ।\nआगमापायिनोऽनित्यास्\nतांस्तितिक्षस्व भारत ॥",
    transliteration: "mātrā-sparśās tu kaunteya\nśītoṣṇa-sukha-duḥkha-dāḥ\nāgamāpāyino 'nityās\ntāṃs titikṣasva bhārata",
    meaning: "Heat and cold, pleasure and pain come from contact with the world. They arrive and they pass. Bear them with patience.",
    notes: {
      restless: "What you feel tonight is real, and it is also passing through. This verse compares it to weather. You don't have to win against it, only let it move.",
      loneliness: "Loneliness can feel permanent while it is here. This verse is a reminder that it came, and so it can also go.",
      illness: "These days are hard, and you can't hurry them. This verse asks only for patience with one day at a time.",
    },
  }),
  verse({
    id: "gita-2-20", title: "What is never born", source: "Bhagavad Gita 2.20", category: "gita", deities: ["krishna"],
    devanagari: "न जायते म्रियते वा कदाचिन्\nनायं भूत्वा भविता वा न भूयः ।\nअजो नित्यः शाश्वतोऽयं पुराणो\nन हन्यते हन्यमाने शरीरे ॥",
    transliteration: "na jāyate mriyate vā kadācin\nnāyaṃ bhūtvā bhavitā vā na bhūyaḥ\najo nityaḥ śāśvato 'yaṃ purāṇo\nna hanyate hanyamāne śarīre",
    meaning: "The self is never born and never dies. Unborn, eternal and ancient, it is not destroyed when the body is destroyed.",
    notes: {
      grief: "Nothing here asks you to stop missing them. This verse was spoken to someone overwhelmed by loss. It says that what you loved in them was never only the body.",
      fear: "Much of our fear circles around endings. This verse points to the part of you that no ending touches.",
    },
  }),
  verse({
    id: "gita-2-63", title: "Where anger leads", source: "Bhagavad Gita 2.63", category: "gita", deities: ["krishna"],
    devanagari: "क्रोधाद्भवति सम्मोहः\nसम्मोहात्स्मृतिविभ्रमः ।\nस्मृतिभ्रंशाद् बुद्धिनाशो\nबुद्धिनाशात्प्रणश्यति ॥",
    transliteration: "krodhād bhavati sammohaḥ\nsammohāt smṛti-vibhramaḥ\nsmṛti-bhraṃśād buddhi-nāśo\nbuddhi-nāśāt praṇaśyati",
    meaning: "From anger comes confusion, from confusion a loss of memory, from that the ruin of judgement, and then the person is lost.",
    notes: {
      anger: "Your anger may have a good reason. This verse only shows what happens if it drives. Wait until your judgement returns, and then decide what to say or do.",
      conflict: "Words spoken in anger are the hardest to take back. This verse suggests one thing first: let the heat pass, then speak.",
    },
  }),
  verse({
    id: "gita-6-5", title: "Lift yourself", source: "Bhagavad Gita 6.5", category: "gita", deities: ["krishna"],
    devanagari: "उद्धरेदात्मनात्मानं\nनात्मानमवसादयेत् ।\nआत्मैव ह्यात्मनो बन्धुर्\nआत्मैव रिपुरात्मनः ॥",
    transliteration: "uddhared ātmanātmānaṃ\nnātmānam avasādayet\nātmaiva hy ātmano bandhur\nātmaiva ripur ātmanaḥ",
    meaning: "Lift yourself by yourself. Do not let yourself sink. You alone are your own friend, and you alone your own enemy.",
    notes: {
      confidence: "Listen to how you have been speaking to yourself lately. This verse says you can be your own friend. Say to yourself what you would say to someone you love.",
      loneliness: "Being alone and being without a friend are different. This verse says one friend is always with you. Begin by being gentle with yourself today.",
    },
  }),
  verse({
    id: "gita-6-35", title: "The restless mind", source: "Bhagavad Gita 6.35", category: "gita", deities: ["krishna"],
    devanagari: "असंशयं महाबाहो\nमनो दुर्निग्रहं चलम् ।\nअभ्यासेन तु कौन्तेय\nवैराग्येण च गृह्यते ॥",
    transliteration: "asaṃśayaṃ mahā-bāho\nmano durnigrahaṃ calam\nabhyāsena tu kaunteya\nvairāgyeṇa ca gṛhyate",
    meaning: "Without doubt the mind is restless and hard to hold. But with practice and letting go, it can be steadied.",
    notes: {
      restless: "Even Arjuna said his mind was as hard to hold as the wind, and he was not scolded for it. The answer was practice. A few quiet minutes tonight is enough to begin.",
      worry: "A racing mind is not a failing. This verse calls it natural, then offers a way: come back gently, again and again.",
    },
  }),
  verse({
    id: "gita-9-22", title: "You are looked after", source: "Bhagavad Gita 9.22", category: "gita", deities: ["krishna"],
    devanagari: "अनन्याश्चिन्तयन्तो मां\nये जनाः पर्युपासते ।\nतेषां नित्याभियुक्तानां\nयोगक्षेमं वहाम्यहम् ॥",
    transliteration: "ananyāś cintayanto māṃ\nye janāḥ paryupāsate\nteṣāṃ nityābhiyuktānāṃ\nyoga-kṣemaṃ vahāmy aham",
    meaning: "For those who turn to me with an undivided heart, I carry what they lack and protect what they have.",
    notes: {
      money: "You have been holding every worry about tomorrow by yourself. In this verse Krishna offers to share the carrying. Do what you can today, and don't face it alone.",
      loneliness: "This is a promise of company. Whoever turns to him sincerely, the verse says, is not left to manage alone.",
      fear: "Fear says everything depends on you. This verse says some of it is being carried for you.",
    },
  }),
  verse({
    id: "gita-18-66", title: "Do not grieve", source: "Bhagavad Gita 18.66", category: "gita", deities: ["krishna"],
    devanagari: "सर्वधर्मान्परित्यज्य\nमामेकं शरणं व्रज ।\nअहं त्वा सर्वपापेभ्यो\nमोक्षयिष्यामि मा शुचः ॥",
    transliteration: "sarva-dharmān parityajya\nmām ekaṃ śaraṇaṃ vraja\nahaṃ tvā sarva-pāpebhyo\nmokṣayiṣyāmi mā śucaḥ",
    meaning: "Let go of every other support and take refuge in me alone. I will free you from all wrongs. Do not grieve.",
    notes: {
      guilt: "You are still punishing yourself. This verse, close to the end of the Gita, ends with two words: do not grieve. Make right what you can, and then allow yourself to be forgiven.",
      grief: "The Gita's teaching begins with a man in tears and comes, near its end, to these words: do not grieve. You are allowed to lean on something greater now.",
    },
  }),
  verse({
    id: "mahamrityunjaya", title: "Mahamrityunjaya mantra", source: "Rigveda 7.59.12", category: "veda", deities: ["shiva"],
    devanagari: "ॐ त्र्यम्बकं यजामहे\nसुगन्धिं पुष्टिवर्धनम् ।\nउर्वारुकमिव बन्धनान्\nमृत्योर्मुक्षीय माऽमृतात् ॥",
    transliteration: "oṃ tryambakaṃ yajāmahe\nsugandhiṃ puṣṭi-vardhanam\nurvārukam iva bandhanān\nmṛtyor mukṣīya mā'mṛtāt",
    meaning: "We honour the three-eyed one, fragrant, who nourishes all. As a ripe fruit slips from its stem, may we be freed from death, not from immortality.",
    notes: {
      illness: "You can't stop loving them, so the fear keeps returning. Families have long chanted this verse when someone is ill. It doesn't replace the doctors. It gives you something steady to hold while they work.",
      fear: "This is an ancient verse for facing what frightens us most. Chant it slowly and let your breath follow it.",
      grief: "The verse speaks of a ripe fruit slipping from its stem: a gentle parting, without violence. May that image stay near you.",
    },
  }),
  verse({
    id: "nirvana-shatakam-1", title: "I am not the mind", source: "Nirvana Shatakam, verse 1", category: "stotra", deities: ["shiva"],
    devanagari: "मनोबुद्ध्यहङ्कारचित्तानि नाहं\nन च श्रोत्रजिह्वे न च घ्राणनेत्रे ।\nन च व्योम भूमिर्न तेजो न वायुः\nचिदानन्दरूपः शिवोऽहं शिवोऽहम् ॥",
    transliteration: "mano-buddhy-ahaṅkāra-cittāni nāhaṃ\nna ca śrotra-jihve na ca ghrāṇa-netre\nna ca vyoma bhūmir na tejo na vāyuḥ\ncidānanda-rūpaḥ śivo 'haṃ śivo 'ham",
    meaning: "I am not the mind, intellect, ego or memory; not the ears, tongue, nose or eyes; not sky, earth, fire or air. I am awareness and joy. I am Shiva.",
    notes: {
      anger: "Anger is something passing through you. It is not you. This verse lists everything you are not, until only stillness is left.",
      confidence: "You have been measuring yourself by what went wrong. This verse removes every label, one by one, and finds something whole underneath.",
      restless: "Thoughts keep arriving, and you don't have to be any of them. Let this verse set them down one at a time.",
      worry: "The worry is loud, but it is only one thing happening in the mind. This verse says you are the one watching it.",
    },
  }),
  verse({
    id: "karpura-gauram", title: "White as camphor", source: "Traditional Shiva prayer", category: "everyday", deities: ["shiva"],
    devanagari: "कर्पूरगौरं करुणावतारं\nसंसारसारं भुजगेन्द्रहारम् ।\nसदा वसन्तं हृदयारविन्दे\nभवं भवानीसहितं नमामि ॥",
    transliteration: "karpūra-gauraṃ karuṇāvatāraṃ\nsaṃsāra-sāraṃ bhujagendra-hāram\nsadā vasantaṃ hṛdayāravinde\nbhavaṃ bhavānī-sahitaṃ namāmi",
    meaning: "White as camphor, compassion itself, the essence of the world, garlanded with the serpent king: I bow to Shiva, with Bhavani, who always lives in the lotus of the heart.",
    notes: {
      loneliness: "This verse places Shiva in the lotus of your own heart, always. Wherever you sit tonight, you are not sitting alone.",
      gratitude: "This is sung at the close of worship. It is a good way to let a full heart come to rest.",
    },
  }),
  verse({
    id: "kara-charana", title: "Forgive what I have done", source: "Shiva Manasa Puja", category: "stotra", deities: ["shiva"],
    devanagari: "करचरणकृतं वाक्कायजं कर्मजं वा\nश्रवणनयनजं वा मानसं वापराधम् ।\nविहितमविहितं वा सर्वमेतत्क्षमस्व\nजय जय करुणाब्धे श्रीमहादेव शम्भो ॥",
    transliteration: "kara-caraṇa-kṛtaṃ vāk-kāya-jaṃ karma-jaṃ vā\nśravaṇa-nayana-jaṃ vā mānasaṃ vāparādham\nvihitam avihitaṃ vā sarvam etat kṣamasva\njaya jaya karuṇābdhe śrī-mahādeva śambho",
    meaning: "Whatever wrong I have done with hands, feet, speech, body, ears, eyes or mind, knowingly or not, forgive it all. Glory to you, ocean of compassion.",
    notes: {
      guilt: "You don't have to find perfect words for what happened. This verse names every way a person can do wrong, then asks forgiveness for all of it at once. Say it, then make amends where you can.",
      conflict: "Before asking who was right, this verse asks forgiveness for our own part. That small step often opens the door.",
    },
  }),
  verse({
    id: "ya-devi-shakti", title: "Goddess as strength", source: "Devi Mahatmyam, chapter 5", category: "stotra", deities: ["durga", "lakshmi", "saraswati"],
    devanagari: "या देवी सर्वभूतेषु\nशक्तिरूपेण संस्थिता ।\nनमस्तस्यै नमस्तस्यै\nनमस्तस्यै नमो नमः ॥",
    transliteration: "yā devī sarva-bhūteṣu\nśakti-rūpeṇa saṃsthitā\nnamas tasyai namas tasyai\nnamas tasyai namo namaḥ",
    meaning: "To the Goddess who lives in all beings as strength: I bow to her, I bow to her, I bow to her again and again.",
    notes: {
      confidence: "The strength you give to everyone else is yours. This verse says it lives in every being, so it has not left you. Turn a little of that care towards yourself today.",
      fear: "Courage may feel far away. This verse says it is already seated inside you. Chant it until you can feel where.",
      illness: "Caring for someone uses up strength quickly. This verse honours the strength in you, and in them.",
    },
  }),
  verse({
    id: "ya-devi-shanti", title: "Goddess as peace", source: "Devi Mahatmyam, chapter 5", category: "stotra", deities: ["durga", "lakshmi", "saraswati"],
    devanagari: "या देवी सर्वभूतेषु\nशान्तिरूपेण संस्थिता ।\nनमस्तस्यै नमस्तस्यै\nनमस्तस्यै नमो नमः ॥",
    transliteration: "yā devī sarva-bhūteṣu\nśānti-rūpeṇa saṃsthitā\nnamas tasyai namas tasyai\nnamas tasyai namo namaḥ",
    meaning: "To the Goddess who lives in all beings as peace: I bow to her, I bow to her, I bow to her again and again.",
    notes: {
      restless: "Peace is not somewhere you still have to reach. This verse says it already lives in you. Repeat it slowly, and let each bow be one breath.",
      anger: "The one you are angry with, and you yourself, both carry this peace. Let the repeated bow slow your breathing before you decide anything.",
      worry: "Your thoughts have run ahead of you. The rhythm of this verse is a way to come back, one bow at a time.",
      grief: "There is nothing to solve tonight. Let these words be something soft to repeat while you miss them.",
    },
  }),
  verse({
    id: "sarva-mangala", title: "Refuge of all", source: "Devi Mahatmyam 11.10", category: "stotra", deities: ["durga", "lakshmi"],
    devanagari: "सर्वमङ्गलमाङ्गल्ये\nशिवे सर्वार्थसाधिके ।\nशरण्ये त्र्यम्बके गौरि\nनारायणि नमोऽस्तु ते ॥",
    transliteration: "sarva-maṅgala-māṅgalye\nśive sarvārtha-sādhike\nśaraṇye tryambake gauri\nnārāyaṇi namo 'stu te",
    meaning: "You are the good in all that is good, who fulfils every aim, the refuge of all: three-eyed Gauri, Narayani, I bow to you.",
    notes: {
      conflict: "This verse is sung at weddings and family gatherings. It asks for what is good for everyone at once. Hold that wish before your next conversation.",
      beginning: "Families sing this at the start of happy occasions. Let it bless the first step you are about to take.",
      gratitude: "When there is much to be thankful for, this verse gathers all of it and offers it back.",
    },
  }),
  verse({
    id: "mahalakshmi-1", title: "Salutation to Mahalakshmi", source: "Mahalakshmi Ashtakam, verse 1", category: "stotra", deities: ["lakshmi"],
    devanagari: "नमस्तेऽस्तु महामाये\nश्रीपीठे सुरपूजिते ।\nशङ्खचक्रगदाहस्ते\nमहालक्ष्मि नमोऽस्तु ते ॥",
    transliteration: "namas te 'stu mahā-māye\nśrī-pīṭhe sura-pūjite\nśaṅkha-cakra-gadā-haste\nmahā-lakṣmi namo 'stu te",
    meaning: "I bow to you, great power, seated in splendour, worshipped by the gods. You who hold the conch, disc and mace, Mahalakshmi, I bow to you.",
    notes: {
      money: "Money worries can make a whole day feel small. This verse greets abundance with respect, without begging. Chant it, then write down the one payment or call that matters most today.",
      gratitude: "This is a way to thank her for what has already come, before asking for anything more.",
    },
  }),
  verse({
    id: "karagre", title: "Morning, looking at the palms", source: "Traditional morning prayer", category: "everyday", deities: ["lakshmi", "saraswati"],
    devanagari: "कराग्रे वसते लक्ष्मीः\nकरमध्ये सरस्वती ।\nकरमूले तु गोविन्दः\nप्रभाते करदर्शनम् ॥",
    transliteration: "karāgre vasate lakṣmīḥ\nkara-madhye sarasvatī\nkara-mūle tu govindaḥ\nprabhāte kara-darśanam",
    meaning: "Lakshmi lives at the fingertips, Saraswati in the palm, Govinda at the base of the hand. So look upon your hands at dawn.",
    notes: {
      beginning: "Tomorrow, before you reach for your phone, look at your own hands and say this. Fortune, knowledge and support are already in them.",
      money: "This verse places Lakshmi at your fingertips, in what your hands can do. Think of one useful thing they can do tomorrow.",
    },
  }),
  verse({
    id: "saraswati-namastubhyam", title: "Before study", source: "Traditional prayer before study", category: "everyday", deities: ["saraswati"],
    devanagari: "सरस्वति नमस्तुभ्यं\nवरदे कामरूपिणि ।\nविद्यारम्भं करिष्यामि\nसिद्धिर्भवतु मे सदा ॥",
    transliteration: "sarasvati namas tubhyaṃ\nvarade kāma-rūpiṇi\nvidyārambhaṃ kariṣyāmi\nsiddhir bhavatu me sadā",
    meaning: "Saraswati, giver of blessings, I bow to you. I am about to begin my study. May I always succeed in it.",
    notes: {
      worry: "This is for the moment before the book opens. Say it once, then study one page. You need only begin, and she is asked to help with the rest.",
      confidence: "Every student has begun by asking for help. This verse makes asking part of learning, so not knowing yet is nothing to be ashamed of.",
      beginning: "This verse is said at the start of learning anything new. Let it mark your first day.",
      restless: "When the mind won't settle on the page, a small ritual helps. Say this, breathe once, and read a single paragraph.",
    },
  }),
  verse({
    id: "vakratunda", title: "Remove every obstacle", source: "Traditional Ganesha prayer", category: "everyday", deities: ["ganesha"],
    devanagari: "वक्रतुण्ड महाकाय\nसूर्यकोटिसमप्रभ ।\nनिर्विघ्नं कुरु मे देव\nसर्वकार्येषु सर्वदा ॥",
    transliteration: "vakra-tuṇḍa mahā-kāya\nsūrya-koṭi-sama-prabha\nnirvighnaṃ kuru me deva\nsarva-kāryeṣu sarvadā",
    meaning: "Lord of the curved trunk and mighty body, bright as ten million suns, keep my path free of obstacles in all I do, always.",
    notes: {
      beginning: "New things are traditionally begun with Ganesha. Say this before your first step, and then take it, even if it is small.",
      worry: "You can see every obstacle ahead at once. Hand the list to Ganesha with this verse, and deal only with the first one.",
      confidence: "This verse doesn't say there will be no obstacles. It asks for company in facing them. Take the next step with that.",
      money: "When work or money feels blocked, this is the verse people reach for. Say it, then make one call you have been putting off.",
    },
  }),
  verse({
    id: "gajananam", title: "Who ends sorrow", source: "Traditional Ganesha prayer", category: "everyday", deities: ["ganesha"],
    devanagari: "गजाननं भूतगणादिसेवितं\nकपित्थजम्बूफलचारुभक्षणम् ।\nउमासुतं शोकविनाशकारकं\nनमामि विघ्नेश्वरपादपङ्कजम् ॥",
    transliteration: "gajānanaṃ bhūta-gaṇādi-sevitaṃ\nkapittha-jambū-phala-cāru-bhakṣaṇam\numā-sutaṃ śoka-vināśa-kārakaṃ\nnamāmi vighneśvara-pāda-paṅkajam",
    meaning: "The elephant-faced one, served by all beings, who enjoys the wood apple and rose apple, son of Uma, who ends sorrow: I bow at the lotus feet of the lord of obstacles.",
    notes: {
      grief: "This verse calls Ganesha the one who ends sorrow. It doesn't ask you to hurry. Sit with him for a while and let that name do its work.",
      loneliness: "The verse shows Ganesha surrounded by company, enjoying simple fruit. Let it be an invitation to sit with someone and eat today.",
      gratitude: "A joyful verse for a good day. Offer something sweet, and share it.",
    },
  }),
  verse({
    id: "manojavam", title: "Swift as the mind", source: "Rama Raksha Stotra", category: "stotra", deities: ["hanuman"],
    devanagari: "मनोजवं मारुततुल्यवेगं\nजितेन्द्रियं बुद्धिमतां वरिष्ठम् ।\nवातात्मजं वानरयूथमुख्यं\nश्रीरामदूतं शरणं प्रपद्ये ॥",
    transliteration: "mano-javaṃ māruta-tulya-vegaṃ\njitendriyaṃ buddhimatāṃ variṣṭham\nvātātmajaṃ vānara-yūtha-mukhyaṃ\nśrī-rāma-dūtaṃ śaraṇaṃ prapadye",
    meaning: "Swift as thought, fast as the wind, master of the senses, foremost among the wise, son of the wind and chief of the vanaras: I take refuge in Rama's messenger.",
    notes: {
      restless: "Hanuman is as quick as the mind, and yet its master. When your thoughts race, this verse puts them behind someone who knows how to steer.",
      anger: "Hanuman has enormous power and complete control of it. Ask for the second part today.",
      illness: "Hanuman is the one who brought the healing herb. While the doctors do their work, take refuge in him with this verse.",
      loneliness: "To take refuge means you don't stand alone. Say this when the house feels too quiet.",
    },
  }),
  verse({
    id: "buddhir-balam", title: "Courage from remembering", source: "Traditional Hanuman prayer", category: "everyday", deities: ["hanuman"],
    devanagari: "बुद्धिर्बलं यशो धैर्यं\nनिर्भयत्वमरोगता ।\nअजाड्यं वाक्पटुत्वं च\nहनूमत्स्मरणाद्भवेत् ॥",
    transliteration: "buddhir balaṃ yaśo dhairyaṃ\nnirbhayatvam arogatā\najāḍyaṃ vāk-paṭutvaṃ ca\nhanūmat-smaraṇād bhavet",
    meaning: "Wisdom, strength, good name, courage, fearlessness, health, alertness and skill in speech come from remembering Hanuman.",
    notes: {
      fear: "Hanuman himself had to be reminded of his strength before he crossed the sea. This verse is your reminder. Say it before you walk in.",
      worry: "Clear thinking, steadiness and good speech: this verse asks for just what you need. Say it once before you go in, then trust your preparation.",
      confidence: "Hanuman forgot how strong he was until someone reminded him. Perhaps you have forgotten too.",
    },
  }),
  verse({
    id: "apadam-apahartaram", title: "Who takes away trouble", source: "Rama Raksha Stotra", category: "stotra", deities: ["rama"],
    devanagari: "आपदामपहर्तारं\nदातारं सर्वसम्पदाम् ।\nलोकाभिरामं श्रीरामं\nभूयो भूयो नमाम्यहम् ॥",
    transliteration: "āpadām apahartāraṃ\ndātāraṃ sarva-sampadām\nlokābhirāmaṃ śrī-rāmaṃ\nbhūyo bhūyo namāmy aham",
    meaning: "To Rama, who takes away troubles and gives every good thing, the delight of the world: I bow again and again.",
    notes: {
      fear: "Many people turn to this verse when trouble is close. Say it again and again, as the verse itself does, until your breathing slows.",
      money: "This verse asks for two things together: that trouble be taken away, and that what you need be given. Say it, then take one practical step.",
      illness: "When someone you love is unwell, this is a verse to repeat quietly beside them. Let the doctors care for the body while you keep them company.",
      worry: "You may not know how this will turn out. This verse hands the trouble over, again and again, for as long as you need.",
    },
  }),
  verse({
    id: "rama-rameti", title: "The name of Rama", source: "Vishnu Sahasranama, concluding verses", category: "stotra", deities: ["rama"],
    devanagari: "राम रामेति रामेति\nरमे रामे मनोरमे ।\nसहस्रनाम तत्तुल्यं\nरामनाम वरानने ॥",
    transliteration: "rāma rāmeti rāmeti\nrame rāme manorame\nsahasra-nāma tat-tulyaṃ\nrāma-nāma varānane",
    meaning: "Repeating Rama, Rama, Rama, I delight in him who delights the mind. His one name equals a thousand names.",
    notes: {
      restless: "When you are too tired for a long prayer, one name is enough. Repeat it softly in bed, once with each breath.",
      grief: "On the days when there are no words, this verse needs only one. Say his name, and rest.",
      loneliness: "A name said aloud changes a silent room. Repeat this one, and let it keep you company.",
      gratitude: "This verse is simple delight. Say it with a smile.",
    },
  }),
  verse({
    id: "ramaya-ramabhadraya", title: "Salutation to Rama", source: "Rama Raksha Stotra", category: "stotra", deities: ["rama"],
    devanagari: "रामाय रामभद्राय\nरामचन्द्राय वेधसे ।\nरघुनाथाय नाथाय\nसीतायाः पतये नमः ॥",
    transliteration: "rāmāya rāma-bhadrāya\nrāma-candrāya vedhase\nraghu-nāthāya nāthāya\nsītāyāḥ pataye namaḥ",
    meaning: "Salutation to Rama, the gracious, gentle as the moon, the creator, lord of the Raghus, husband of Sita.",
    notes: {
      conflict: "This verse greets Rama by each of his relationships: to his people, his family, his wife. Before you speak again, remember what this person is to you.",
      anger: "Rama lost a kingdom in one night and did not answer with rage. Say his names slowly, and see what remains of the anger.",
      confidence: "Rama's path was unfair and long, and he walked it with dignity. This verse is for walking yours.",
    },
  }),
  verse({
    id: "asato-ma", title: "From darkness to light", source: "Brihadaranyaka Upanishad 1.3.28", category: "veda", deities: [],
    devanagari: "असतो मा सद्गमय ।\nतमसो मा ज्योतिर्गमय ।\nमृत्योर्मा अमृतं गमय ॥",
    transliteration: "asato mā sad gamaya\ntamaso mā jyotir gamaya\nmṛtyor mā amṛtaṃ gamaya",
    meaning: "Lead me from the unreal to the real. Lead me from darkness to light. Lead me from death to immortality.",
    notes: {
      fear: "You don't need to see the whole road. This verse asks only to be led, one step from dark to light.",
      grief: "In the darkest days, this is a prayer simply to be led. You don't have to find the way yourself right now.",
      guilt: "This prayer begins from wherever you are, even from darkness. It asks for a direction, and turning is enough for today.",
      confidence: "Feeling lost is where this prayer begins. It asks for light for the next step.",
    },
  }),
  verse({
    id: "saha-navavatu", title: "May we not quarrel", source: "Taittiriya Upanishad, peace invocation", category: "veda", deities: [],
    devanagari: "ॐ सह नाववतु ।\nसह नौ भुनक्तु ।\nसह वीर्यं करवावहै ।\nतेजस्वि नावधीतमस्तु\nमा विद्विषावहै ॥",
    transliteration: "oṃ saha nāv avatu\nsaha nau bhunaktu\nsaha vīryaṃ karavāvahai\ntejasvi nāv adhītam astu\nmā vidviṣāvahai",
    meaning: "May we both be protected. May we both be nourished. May we work together with strength. May our study shine. May we not quarrel.",
    notes: {
      conflict: "Every line of this verse says 'we'. It ends by asking that the two of you not hate each other. Say it for both of you before you talk.",
      anger: "This prayer doesn't ask who was right. It asks that you both come through it without hatred.",
      beginning: "This is chanted by teacher and student as they begin together. It suits any new partnership.",
    },
  }),
  verse({
    id: "sarve-bhavantu", title: "May all be happy", source: "Traditional peace prayer", category: "everyday", deities: [],
    devanagari: "सर्वे भवन्तु सुखिनः\nसर्वे सन्तु निरामयाः ।\nसर्वे भद्राणि पश्यन्तु\nमा कश्चिद्दुःखभाग्भवेत् ॥",
    transliteration: "sarve bhavantu sukhinaḥ\nsarve santu nirāmayāḥ\nsarve bhadrāṇi paśyantu\nmā kaścid duḥkha-bhāg bhavet",
    meaning: "May all be happy. May all be free from illness. May all see what is good. May no one suffer.",
    notes: {
      gratitude: "When your own heart is full, this verse passes it on to everyone else.",
      illness: "This verse asks for health for everyone, and the one you are worried about is held inside it. Say their name before you begin.",
      loneliness: "Wishing others well is a quiet way of being with them. Think of one person as you say this, then send them a message.",
      guilt: "You can't undo what happened. You can wish them well, sincerely, and this verse gives you the words to start.",
    },
  }),
  verse({
    id: "gayatri", title: "Gayatri mantra", source: "Rigveda 3.62.10", category: "veda", deities: [],
    devanagari: "ॐ भूर्भुवः स्वः\nतत्सवितुर्वरेण्यं\nभर्गो देवस्य धीमहि ।\nधियो यो नः प्रचोदयात् ॥",
    transliteration: "oṃ bhūr bhuvaḥ svaḥ\ntat savitur vareṇyaṃ\nbhargo devasya dhīmahi\ndhiyo yo naḥ pracodayāt",
    meaning: "We meditate on the glorious light of the divine Sun. May it guide our minds.",
    notes: {
      worry: "When your mind is crowded, this verse asks for one thing: that your thinking be guided. Say it before you decide.",
      restless: "This verse gives a scattered mind a single point of light to rest on.",
      beginning: "This is the verse of sunrise. It suits the first day of anything.",
      money: "Before a difficult decision, this verse asks for clear thinking first. Say it, then look at the numbers calmly.",
    },
  }),
];
