import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "ar" | "en";

type Dict = Record<string, string>;

const ar: Dict = {
  "nav.label": "تنقّل الموقع",
  "nav.menu": "قائمة الموقع",
  "nav.openMenu": "افتحي القائمة",
  "nav.closeMenu": "اقفلي القائمة",
  "nav.skip": "انتقلي للمحتوى الرئيسي",
  "nav.darkMode": "الوضع الداكن",
  "nav.switchLanguage": "بدّلي للإنجليزية",
  "nav.features": "المزايا",
  "nav.calm": "غرفة الهدوء",
  "nav.glow": "نقاط الجلو",
  "nav.youtube": "يوتيوب",
  "nav.updates": "التحديثات",
  "nav.faq": "أسئلة",
  "nav.products": "المنتجات",
  "nav.download": "توفر التطبيق",

  "hero.eyebrow": "مساحتك الخاصة 🩷",
  "hero.opening": "مساحتك اللطيفة",
  "hero.middle": "",
  "hero.accent": "للجلو أب والهدوء.",
  "hero.subtitle":
    "روتينك وقراءاتك ويومياتك ولحظات هدوءك في مكان واحد. ومع مريم تقدري تفضفضي أو تقسّمي هدفك لخطوات صغيرة.",
  "hero.cta.features": "اكتشفي المزايا",
  "hero.chip.lang": "عربي + إنجليزي",
  "hero.chip.offline": "روتين وقراءات أوفلاين",
  "hero.chip.private": "ملاحظات خاصة",

  "homePreview.caption": "معاينة الرئيسية بثيم حكاية وردية",
  "homePreview.greeting": "أهلًا يا قمر",
  "homePreview.todo": "مهام اليوم",
  "homePreview.todoItem": "أملأ زجاجة الميّة",
  "homePreview.read": "قراءة",
  "homePreview.saved": "القراءات المحفوظة",
  "homePreview.activities": "أنشطة",
  "homePreview.favorite": "روتينك المفضّل",
  "homePreview.morning": "روتين الصباح",

  "maryam.title": "تعرّفي على مريم",
  "maryam.lead":
    "مريم رفيقتكِ بالذكاء الاصطناعي داخل Girly Vibes. فضفضي، اطلبي مساعدة في ترتيب خطة صغيرة، أو خدي دقيقة هدوء مع تمرين موجّه.",
  "maryam.mode.heart": "فضفضة",
  "maryam.mode.advice": "نصيحة وخطة",
  "maryam.mode.calm": "هدوء وراحة",
  "maryam.mode.gossip": "قعدة حكي",
  "maryam.note":
    "مريم تحتاج للإنترنت. ردود الذكاء الاصطناعي ممكن تغلط، وتقدري تبلّغي عن أي رد من داخل التطبيق.",
  "maryam.portrait": "رسمة مريم",
  "maryam.play": "شغّلي ترحيب مريم المتحرك",
  "maryam.still": "اعرضي الصورة الثابتة",
  "maryam.animationFailed": "تعذّر تحميل الحركة. تقدري تجرّبي تاني.",

  "about.title": "إيه هي Girly Vibes؟",
  "about.lead":
    "في أيام تحبي تعملي جلو أب، وفي أيام محتاجة بس دقيقة هادية. Girly Vibes بتديكِ الاتنين.",
  "about.body":
    "ابدئي بروتين صغير، احفظي قراءة عجبتك، أو جرّبي تمرين تنفّس في غرفة الهدوء. جيبي أفكارك معاكِ في اليوميات واختاري الأنشطة اللي تناسب يومك.",

  "features.title": "كل اللي محتاجاه في مكان واحد",
  "features.routines.t": "الروتين اليومي",
  "features.routines.d":
    "روتين الصباح، المدرسة، المساء، الشاور، والنظافة. تابعي خطواتك واعملي روتينك الخاص.",
  "features.glow.t": "نقاط الجلو",
  "features.glow.d": "اجمعي نقاط لما تكملي روتينك. المشاركة في لوحة الأسبوع اختيارية.",
  "features.calm.t": "غرفة الهدوء",
  "features.calm.d": "تمارين تنفس وكلمات لطيفة لمّا الدنيا تحس كبيرة. للقلق، الحزن، النوم، والثقة.",
  "features.read.t": "قراءات",
  "features.read.d":
    "نصايح حقيقية للحياة، الثقة، المدرسة، النظافة، والمشاعر. احفظي اللي يلمس قلبك.",
  "features.diary.t": "يوميات وملاحظات",
  "features.diary.d": "اكتبي مزاجك، ملاحظاتك، أفكارك. يوميات خاصة بكود سري لأفكارك الحساسة.",
  "features.vision.t": "رؤية بورد",
  "features.vision.d": "اختاري صور تلهمكِ وضعيها في إطار جميل. بورد أحلامك بشكل لطيف.",
  "features.bored.t": "ضد الملل",
  "features.bored.d":
    "أفكار أنشطة أوفلاين: رتبي غرفتك، اكتبي رسالة لنفسك المستقبلية، جربي تسريحة جديدة.",
  "features.youtube.t": "متصل باليوتيوب",
  "features.youtube.d": "شوفي فيديو من القناة واستلهمي منه فكرة صغيرة تجرّبيها في يومك.",
  "features.widgets.t": "ويدجتس للهوم",
  "features.widgets.d": "نقاطك، اللوحة، قراءة اليوم، وغرفة الهدوء — كلها على شاشة هاتفك مباشرة.",

  "calm.title": "غرفة الهدوء",
  "calm.lead": "لمّا الأفكار تبقى عالية، خذي دقيقة هنا.",
  "calm.c1": "لمّا أفكاري عالية",
  "calm.c2": "لمّا النوم بعيد",
  "calm.c3": "لمّا قلبي تقيل",
  "calm.c4": "لمّا محتاجة بداية صغيرة",
  "calm.disclaimer":
    "Girly Vibes للدعم اللطيف والعناية بالنفس. لو حسيتي إنك مش بخير، تكلمي مع شخص بالغ تثقي فيه أو خط دعم محلي.",
  "calm.guide": "تمرين التنفّس المربّع",
  "calm.timing": "٤ ثوانٍ لكل خطوة",
  "calm.ready": "ابدئي لما تكوني جاهزة.",
  "calm.start": "ابدئي التمرين",
  "calm.pause": "وقّفي مؤقتًا",
  "calm.resume": "كمّلي التمرين",
  "calm.restart": "ابدئي من أول التمرين",
  "calm.paused": "متوقف مؤقتًا",
  "calm.inhale": "خدي نفس بهدوء.",
  "calm.hold": "احبسي نفسك برفق.",
  "calm.exhale": "خرّجي الهواء ببطء.",
  "calm.rest": "استريحي قبل النفس الجاي.",

  "glow.title": "نقاط الجلو ولوحة الأسبوع",
  "glow.lead": "نقاطك بتتجدد كل أسبوع — كل بنت بتبدأ من جديد.",
  "glow.rules":
    "المشاركة اختيارية. الاسم والملاحظة بيتراجعوا قبل ما يظهروا على اللوحة. تقدري تبلّغي عن المشاركات أو تحظري أصحابها أو تنسحبي من اللوحة في أي وقت.",
  "glow.example": "مثال على لوحة الأسبوع",
  "glow.motiv": "١٪ أحسن كل يوم… برضو بيتحسب.",
  "glow.you": "مثال لنقاطك",

  "youtube.title": "قناة اليوتيوب",
  "youtube.lead": "اختاري فيديو من قناة Girly Vibes أو تصفّحي قوائم التشغيل.",
  "youtube.saved": "دي مختارات محفوظة من القناة.",
  "youtube.savedFilter": "مختارات محفوظة",
  "youtube.filters": "تصفية الفيديوهات",
  "youtube.subscribe": "اشتركي في القناة",
  "youtube.watch": "تشغيل",
  "youtube.featured": "فيديو الأسبوع",
  "youtube.challenge": "تحدي هذا الأسبوع",
  "youtube.challenge.body": "بعد الفيديو، اختاري خطوة صغيرة من التحدي وجرّبيها في يومك.",

  "themes.title": "جرّبي ألوان المظهر",
  "themes.lead": "اختاري ألوان الموقع، ومنها حكاية وردية، الثيم الأساسي في التطبيق.",
  "themes.storybook": "حكاية وردية",
  "themes.reset": "الألوان المتغيّرة تلقائيًا",

  "widgets.title": "ويدجتس على شاشتك",
  "widgets.lead": "نقاطك وقراءتك وهدوءك في خطوة واحدة.",

  "updates.title": "الجديد",
  "updates.lead": "آخر التغييرات في النسخة التجريبية من التطبيق.",
  "updates.diary.title": "خصوصية صور اليوميات",
  "updates.diary.body":
    "صور اليوميات الخاصة ما بتتحفظش في ذاكرة الصور المؤقتة للتطبيق على أندرويد.",
  "updates.home.title": "اختصارات مرسومة على الرئيسية",
  "updates.home.body": "القراءات والقراءات المحفوظة والأنشطة بقت برسومات مائية وألوان من الجلو أب.",
  "updates.maryam.title": "نصيحة وخطة مع مريم",
  "updates.maryam.body": "اختاري وضع واحد يساعدك تاخدي قرار أو تقسّمي هدفك لخطوات بسيطة.",
  "updates.consent.title": "خيارات خصوصية أوضح",
  "updates.consent.body":
    "قبل مزامنة محتواكِ، بتراجعي طريقة حفظه واستخدامه وبتختاري إذا كنتِ موافقة.",

  "download.title": "توفر تطبيق Girly Vibes",
  "download.lead": "التطبيق في المرحلة التجريبية. روابط التحميل الرسمية هتظهر هنا بعد الإطلاق.",
  "download.android": "الإصدار العام لم يُنشر بعد",
  "download.ios": "لم يصدر بعد",

  "faq.title": "أسئلة بتيجي في بالك",
  "faq.q1": "إيه اللي أقدر أجرّبه على الموقع؟",
  "faq.a1": "جرّبي تمرين التنفّس في غرفة الهدوء أو العبي في ركن ألعاب البنات.",
  "faq.q2": "التطبيق بالعربي؟",
  "faq.a2": "أكيد. عربي وإنجليزي، وبتقدري تبدّلي وقت ما تحبي.",
  "faq.q3": "إيه اللي يشتغل أوفلاين؟",
  "faq.a3":
    "بعد إعداد التطبيق، تقدري تفتحي روتيناتك وملاحظاتك وتمارين غرفة الهدوء المضمّنة بدون نت. تسجيل الدخول والمزامنة ومريم ولوحة الأسبوع تحتاج للإنترنت.",
  "faq.q4": "يومياتي خاصة؟",
  "faq.a4":
    "الكود السرّي يقفل اليوميات الخاصة على جهازك. بعد موافقتك على سياسة الخصوصية، ممكن يتزامن المحتوى مع حسابك لما تتصلي بالإنترنت.",
  "faq.q5": "غرفة الهدوء علاج نفسي؟",
  "faq.a5": "لأ. هي دعم لطيف وتمارين هدوء. لو محتاجة مساعدة حقيقية، تكلمي مع شخص بالغ تثقي فيه.",
  "faq.q6": "إزاي تشتغل نقاط الجلو؟",
  "faq.a6":
    "خلصي روتين تكسبي نقاط. الروتين الافتراضي بيدي نقاط أكثر من المخصص، والنقاط بتتجدد أسبوعيًا.",
  "faq.q7": "إزاي أسجّل الدخول؟",
  "faq.a7":
    "استخدمي حساب Google في التطبيق. بتراجعي سياسة الخصوصية وبتوافقي عليها قبل مزامنة محتواكِ.",
  "faq.q8": "فين أتفرج على فيديوهات اليوتيوب؟",
  "faq.a8": "روابط القناة في كل صفحة، وكمان قسم خاص في التطبيق.",

  "footer.tagline": "مساحتك اللطيفة للجلو أب والهدوء.",
  "footer.rights": "© Girly Vibes — كل الحقوق محفوظة.",
  "footer.privacy": "الخصوصية",
  "footer.terms": "الشروط",
  "footer.contact": "تواصلي",
  "footer.links": "روابط",
  "footer.connect": "تواصلي معنا",

  "nav.games": "ألعاب البنات 🎮",
  "games.title": "ركن ألعاب البنات 🌸",
  "games.subtitle":
    "ألعاب ممتعة ولطيفة ومصممة خصيصاً لكِ! جربي ستوديو التلبيس أو اعتني بالأرنوب كوكو 🐰",
  "games.dressup.title": "🌸 ستوديو تصميم الأزياء",
  "games.dressup.subtitle": "نسقي تسريحة الشعر، الملابس، والملحقات اللطيفة لخلق شخصيتكِ المثالية!",
  "games.pet.title": "🐰 الأرنوب اللطيف كوكو",
  "games.pet.subtitle":
    "اعتني بصديقكِ الرقمي الجديد. أطعميه، داعبيه، العبي معه بالبالونات، أو دعيه ينام بهدوء.",
  "games.dressup.hair": "الشعر 🎀",
  "games.dressup.tops": "البلوزات 👚",
  "games.dressup.bottoms": "التنانير/البنطلونات 👖",
  "games.dressup.acc": "الإكسسوارات 👑",
  "games.dressup.bg": "الخلفية 🖼️",
  "games.pet.pet": "مداعبة 👋",
  "games.pet.feed": "إطعام 🍰",
  "games.pet.play": "لعب بالونات 🎈",
  "games.pet.sleep": "نوم 💤",
  "games.pet.love": "الحب ❤️",
  "games.pet.energy": "الطاقة ⚡",
  "games.pet.status.happy": "كوكو سعيد ويحبكِ كثيراً! 🥰",
  "games.pet.status.eating": "يمم! كوكو يحب الكعك والجزر! 🥕🍰",
  "games.pet.status.playing": "واو! لنفرقع البالونات معاً! 🎈",
  "games.pet.status.sleeping": "شسسس... كوكو ينام في سريره الدافئ 💤",
  "games.pet.status.petting": "أوه! هذا دافئ ولطيف للغاية! 🐾❤️",
};

const en: Dict = {
  "nav.label": "Site navigation",
  "nav.menu": "Site menu",
  "nav.openMenu": "Open menu",
  "nav.closeMenu": "Close menu",
  "nav.skip": "Skip to main content",
  "nav.darkMode": "Dark mode",
  "nav.switchLanguage": "Switch to Arabic",
  "nav.features": "Features",
  "nav.calm": "Calm Room",
  "nav.glow": "Glow Points",
  "nav.youtube": "YouTube",
  "nav.updates": "Updates",
  "nav.faq": "FAQ",
  "nav.products": "Products",
  "nav.download": "App availability",

  "hero.eyebrow": "Your soft little space 🩷",
  "hero.opening": "Glow up, calm down,",
  "hero.middle": "and feel like",
  "hero.accent": "yourself again.",
  "hero.subtitle":
    "Keep your routines, reads, diary, and quiet moments in one place. Talk things through with Maryam or break a goal into smaller steps.",
  "hero.cta.features": "Explore Features",
  "hero.chip.lang": "Arabic + English",
  "hero.chip.offline": "Offline routines & reads",
  "hero.chip.private": "Private notes",

  "homePreview.caption": "Pink Storybook Home preview",
  "homePreview.greeting": "Hi, gorgeous",
  "homePreview.todo": "Today’s to-do",
  "homePreview.todoItem": "Fill my water bottle",
  "homePreview.read": "Read",
  "homePreview.saved": "Saved reads",
  "homePreview.activities": "Activities",
  "homePreview.favorite": "Your favorite routine",
  "homePreview.morning": "Morning routine",

  "maryam.title": "Meet Maryam",
  "maryam.lead":
    "Maryam is your AI companion in Girly Vibes. Talk things through, ask for help making a small plan, or take a quiet moment with a guided exercise.",
  "maryam.mode.heart": "Heart-to-heart",
  "maryam.mode.advice": "Advice & Plans",
  "maryam.mode.calm": "Calm & reset",
  "maryam.mode.gossip": "Gossip",
  "maryam.note":
    "Maryam needs internet access. AI replies can make mistakes, and you can report a reply in the app.",
  "maryam.portrait": "Illustration of Maryam",
  "maryam.play": "Play Maryam’s welcome",
  "maryam.still": "Show still image",
  "maryam.animationFailed": "The animation couldn’t load. You can try again.",

  "about.title": "What is Girly Vibes?",
  "about.lead":
    "Some days you want to glow up. Some days you just need one calm minute. Girly Vibes gives you both.",
  "about.body":
    "Start with a small routine, save a read you love, or take a breath in the Calm Room. Keep your thoughts in your diary and find an activity that fits your day.",

  "features.title": "Everything you need in one soft place",
  "features.routines.t": "Daily Routines",
  "features.routines.d":
    "Morning, school, evening, everything shower, and hygiene checklists. Tick steps, favorite routines, or build your own.",
  "features.glow.t": "Glow Points",
  "features.glow.d":
    "Earn points when you finish a routine. Joining the weekly leaderboard is up to you.",
  "features.calm.t": "Calm Room",
  "features.calm.d":
    "Breathing and gentle words for when life feels loud. For anxiety, sad days, sleep, anger and confidence.",
  "features.read.t": "Reads",
  "features.read.d":
    "Real, warm reads for confidence, school, body care, and feelings. Save the ones that feel like they were written for you.",
  "features.diary.t": "Diary & Notes",
  "features.diary.d":
    "Track moods, write entries, add photo, voice, or checklist notes. A private diary mode with PIN for your deeper thoughts.",
  "features.vision.t": "Vision Board",
  "features.vision.d":
    "Pick images that inspire you and frame them beautifully. Your soft little dream board.",
  "features.bored.t": "Beat Boredom",
  "features.bored.d":
    "Offline activity ideas: rearrange your room, write to your future self, try a new hairstyle, bake something.",
  "features.youtube.t": "YouTube Connected",
  "features.youtube.d":
    "Watch a video from the channel and pick one small idea to try in your day.",
  "features.widgets.t": "Home Widgets",
  "features.widgets.d":
    "Glow Points, leaderboard, read of the day, and calm — right on your home screen.",

  "calm.title": "The Calm Room",
  "calm.lead": "When everything feels loud, take one minute here.",
  "calm.c1": "When your thoughts feel loud",
  "calm.c2": "When sleep feels far",
  "calm.c3": "When your heart feels heavy",
  "calm.c4": "When you need one small start",
  "calm.disclaimer":
    "Girly Vibes is for gentle support and self-care. If you feel unsafe or overwhelmed, talk to a trusted adult or a local support service.",
  "calm.guide": "Box breathing",
  "calm.timing": "4 seconds for each step",
  "calm.ready": "Start when you’re ready.",
  "calm.start": "Start exercise",
  "calm.pause": "Pause exercise",
  "calm.resume": "Resume exercise",
  "calm.restart": "Restart exercise",
  "calm.paused": "Paused",
  "calm.inhale": "Breathe in gently.",
  "calm.hold": "Hold your breath softly.",
  "calm.exhale": "Breathe out slowly.",
  "calm.rest": "Rest before the next breath.",

  "glow.title": "Glow Points & the Weekly Leaderboard",
  "glow.lead": "Glow Points reset every week — every girl gets a fresh start.",
  "glow.rules":
    "Joining is optional. Names and status notes are reviewed before they appear. You can report entries, block people, or leave the leaderboard at any time.",
  "glow.example": "Example leaderboard",
  "glow.motiv": "1% better every day still counts.",
  "glow.you": "Example score",

  "youtube.title": "YouTube Hub",
  "youtube.lead": "Pick a video from the Girly Vibes channel or browse the playlists.",
  "youtube.saved": "Showing saved channel picks.",
  "youtube.savedFilter": "Saved picks",
  "youtube.filters": "Filter videos",
  "youtube.subscribe": "Subscribe on YouTube",
  "youtube.watch": "Watch on YouTube",
  "youtube.featured": "This week's featured",
  "youtube.challenge": "This week's challenge",
  "youtube.challenge.body":
    "After the video, pick one small step from the challenge to try in your day.",

  "themes.title": "Try a color palette",
  "themes.lead":
    "Change the colors of this site, including Pink Storybook, the app’s default theme.",
  "themes.storybook": "Pink Storybook",
  "themes.reset": "Automatic color changes",

  "widgets.title": "Widgets on your home screen",
  "widgets.lead": "Your points, reads and calm — one tap away.",

  "updates.title": "What's new",
  "updates.lead": "Recent changes in the app preview.",
  "updates.diary.title": "Private diary photos",
  "updates.diary.body": "Private diary photos now bypass the app’s image cache on Android.",
  "updates.home.title": "Illustrated Home shortcuts",
  "updates.home.body": "Read, Saved reads, and Activities share watercolor art and Glow Up colors.",
  "updates.maryam.title": "Advice & Plans with Maryam",
  "updates.maryam.body":
    "One chat mode helps you weigh a decision or break a goal into small steps.",
  "updates.consent.title": "Clearer privacy choices",
  "updates.consent.body":
    "Review how your content is stored and used, then choose whether to agree before it syncs.",

  "download.title": "Girly Vibes app availability",
  "download.lead":
    "The app is in preview. Official download links will appear here when it launches.",
  "download.android": "Public release pending",
  "download.ios": "Awaiting release",

  "faq.title": "Things girls usually ask",
  "faq.q1": "What can I try on this website?",
  "faq.a1": "Try a breathing exercise in the Calm Room or play in Girly Games.",
  "faq.q2": "Is the app in Arabic?",
  "faq.a2": "Yes. Arabic and English, switch any time.",
  "faq.q3": "What works offline?",
  "faq.a3":
    "Once the app is set up, you can open saved routines, notes, and bundled Calm Room exercises offline. Sign-in, sync, Maryam, and the weekly leaderboard need an internet connection.",
  "faq.q4": "Is my diary private?",
  "faq.a4":
    "A PIN locks the private diary on your device. After you accept the privacy notice, content can sync to your account when you're online.",
  "faq.q5": "Is Calm Room therapy?",
  "faq.a5":
    "No. It's gentle support and breathing exercises. For real help, please talk to a trusted adult.",
  "faq.q6": "How do Glow Points work?",
  "faq.a6":
    "Finish a routine, earn points. Default routines give more than custom ones, and points reset weekly.",
  "faq.q7": "How do I sign in?",
  "faq.a7":
    "Use your Google account in the app. You’ll review and accept the privacy notice before your content syncs.",
  "faq.q8": "Where can I watch the YouTube videos?",
  "faq.a8": "Channel links are everywhere on this site, and inside the app too.",

  "footer.tagline": "Your soft little glow-up space.",
  "footer.rights": "© Girly Vibes — all rights reserved.",
  "footer.privacy": "Privacy",
  "footer.terms": "Terms",
  "footer.contact": "Contact",
  "footer.links": "Links",
  "footer.connect": "Connect",

  "nav.games": "Girly Games 🎮",
  "games.title": "Girly Arcade Corner 🌸",
  "games.subtitle":
    "Cute, interactive, and cozy teen games made just for you! Dress up your doll or care for your digital bunny companion! 🐰",
  "games.dressup.title": "🌸 Fashion Dress-Up Studio",
  "games.dressup.subtitle":
    "Style your custom paper-doll with cute hairstyles, cardigans, overalls, and cozy rooms!",
  "games.pet.title": "🐰 Fluffy Bunny Pet",
  "games.pet.subtitle":
    "Take care of your digital pocket bunny, Coco! Feed, pet, play pop-balloons, or tuck them in to sleep.",
  "games.dressup.hair": "Hair 🎀",
  "games.dressup.tops": "Tops 👚",
  "games.dressup.bottoms": "Bottoms 👖",
  "games.dressup.acc": "Accessories 👑",
  "games.dressup.bg": "Backdrop 🖼️",
  "games.pet.pet": "Pet 👋",
  "games.pet.feed": "Feed 🍰",
  "games.pet.play": "Play Balloons 🎈",
  "games.pet.sleep": "Sleep 💤",
  "games.pet.love": "Love ❤️",
  "games.pet.energy": "Energy ⚡",
  "games.pet.status.happy": "Coco is happy and loves you! 🥰",
  "games.pet.status.eating": "Yum! Coco loves sweet treats! 🍰🥕",
  "games.pet.status.playing": "Wow! Let's pop all the colorful balloons! 🎈",
  "games.pet.status.sleeping": "Shhh... Coco is sleeping under a cozy blanket 💤",
  "games.pet.status.petting": "Aww, that tickles! So warm and soft! 🐾❤️",
};

const dicts = { ar, en };

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (k: string) => string; dir: "rtl" | "ltr" };
const I18nContext = createContext<Ctx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("ar");

  useEffect(() => {
    const fromLink = new URLSearchParams(location.search).get("lang");
    try {
      if (fromLink === "ar" || fromLink === "en") {
        setLangState(fromLink);
        localStorage.setItem("gv-lang", fromLink);
      } else {
        const saved = localStorage.getItem("gv-lang");
        if (saved === "ar" || saved === "en") setLangState(saved);
      }
    } catch {
      // Keep the requested language when storage is disabled.
    }
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    }
  }, [lang]);

  const setLang = (l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem("gv-lang", l);
    } catch {
      // The language still applies to this visit.
    }
    const url = new URL(location.href);
    if (url.searchParams.has("lang")) {
      url.searchParams.set("lang", l);
      window.history.replaceState(window.history.state, "", url);
    }
  };

  const t = (k: string) => dicts[lang][k] ?? k;
  const dir = lang === "ar" ? "rtl" : "ltr";

  return <I18nContext.Provider value={{ lang, setLang, t, dir }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be inside I18nProvider");
  return ctx;
}
