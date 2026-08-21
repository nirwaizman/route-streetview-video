import { AIModelId, Localized } from './types';

export type ProjectType =
  | 'app'
  | 'business'
  | 'content'
  | 'learning'
  | 'event'
  | 'writing'
  | 'generic';

export interface PlanStepTemplate {
  id: string;
  title: Localized;
  /** One line on what this step produces. */
  outcome: Localized;
  /** Prompt body. `{goal}` is replaced with the user's own description. */
  prompt: Localized;
  modelRatings: Record<AIModelId, number>;
  ratingNote: Localized;
}

export interface Blueprint {
  id: ProjectType;
  emoji: string;
  color: string;
  title: Localized;
  /** Lowercase keywords matched against the user's free text. */
  keywords: { he: string[]; en: string[] };
  steps: PlanStepTemplate[];
}

// Reused rating profiles, so a step only states what makes it different.
const R = {
  reasoning: { claude: 10, chatgpt: 8, gemini: 8, grok: 7 },
  writing: { claude: 9, chatgpt: 8, gemini: 7, grok: 6 },
  coding: { claude: 10, chatgpt: 8, gemini: 8, grok: 7 },
  research: { claude: 7, chatgpt: 8, gemini: 9, grok: 9 },
  ideation: { claude: 8, chatgpt: 9, gemini: 7, grok: 7 },
  imagery: { claude: 2, chatgpt: 9, gemini: 9, grok: 8 },
} as const;

const NOTE = {
  reasoning: {
    he: 'Claude מוביל בחשיבה אנליטית רב-שלבית ובשקילת צדדים',
    en: 'Claude leads at multi-step analytical reasoning and trade-offs',
  },
  writing: {
    he: 'Claude כותב טקסט אנושי ועקבי לאורך מסמך שלם',
    en: 'Claude writes human, consistent text across a whole document',
  },
  coding: {
    he: 'Claude נחשב למוביל בקוד — מדויק בבאגים ובמקרי קצה',
    en: 'Claude is the leading coding model — sharp on bugs and edge cases',
  },
  research: {
    he: 'Gemini ו-Grok מחוברים למידע חי — גוגל ו-X בזמן אמת',
    en: 'Gemini and Grok tap live data — Google Search and real-time X',
  },
  ideation: {
    he: 'ChatGPT מהיר ומגוון בסיעור מוחות של רעיונות',
    en: 'ChatGPT is fast and varied at brainstorming ideas',
  },
  imagery: {
    he: 'ChatGPT ו-Gemini מייצרים תמונות — Claude לא מייצר תמונות',
    en: 'ChatGPT and Gemini generate images — Claude does not',
  },
} as const;

export const BLUEPRINTS: Blueprint[] = [
  // ── Software / app ───────────────────────────────────────────────────
  {
    id: 'app',
    emoji: '📱',
    color: '#3B82F6',
    title: { he: 'אפליקציה או תוכנה', en: 'App or software' },
    keywords: {
      he: ['אפליקציה', 'אפליקציית', 'אפליקציות', 'תוכנה', 'אתר', 'מערכת', 'פלטפורמה', 'בוט', 'תוסף', 'משחק', 'קוד', 'לפתח', 'לתכנת'],
      en: ['app', 'application', 'software', 'website', 'web app', 'platform', 'system', 'bot', 'plugin', 'game', 'saas', 'code', 'build', 'develop'],
    },
    steps: [
      {
        id: 'scope',
        title: { he: 'חידוד הרעיון והגדרת MVP', en: 'Sharpen the idea and define the MVP' },
        outcome: { he: 'הגדרה חדה של מה בונים ומה לא', en: 'A sharp definition of what you build and what you skip' },
        prompt: {
          he: 'אני רוצה לבנות: {goal}\n\nעזור לי לחדד את הרעיון לפני שאני כותב שורת קוד. תן לי:\n1) הצעת ערך בשורה אחת — מה הכאב ולמי\n2) 3 פרסונות משתמש עיקריות ומה כל אחת רוצה להשיג\n3) רשימת פיצ\'רים מחולקת ל: חובה ל-MVP / גרסה 2 / לא נעשה\n4) הגדרת "מוצלח" — 3 מדדים שלפיהם אדע שהאפליקציה עובדת\n5) 3 שאלות שאני חייב לענות עליהן לפני שמתחילים\n\nהיה ביקורתי: אם הרעיון רחב מדי, אמור לי מה לחתוך.',
          en: 'I want to build: {goal}\n\nHelp me sharpen the idea before I write a line of code. Give me:\n1) A one-line value proposition — what pain, for whom\n2) 3 main user personas and what each wants to accomplish\n3) A feature list split into: MVP must-have / version 2 / not doing\n4) A definition of "working" — 3 metrics that tell me it succeeds\n5) 3 questions I must answer before starting\n\nBe critical: if the scope is too broad, tell me what to cut.',
        },
        modelRatings: R.reasoning,
        ratingNote: NOTE.reasoning,
      },
      {
        id: 'market',
        title: { he: 'מחקר מתחרים ושוק', en: 'Competitor and market research' },
        outcome: { he: 'מי כבר עושה את זה ואיפה הפער', en: 'Who already does this and where the gap is' },
        prompt: {
          he: 'אני מתכנן: {goal}\n\nחפש מידע עדכני ככל האפשר וענה:\n1) 5 מוצרים קיימים שעושים משהו דומה — שם, קהל, מודל תמחור\n2) מה כל אחד עושה טוב ומה המשתמשים מתלוננים עליו (ביקורות בחנויות/רדיט)\n3) 3 פערים שאף אחד לא ממלא היטב\n4) האם השוק צומח או רווי, ולפי מה אתה אומר את זה\n\nציין תאריכים ומקורות ליד כל טענה, והפרד בין עובדות מבוססות להשערות.',
          en: 'I am planning: {goal}\n\nSearch for the most current information available and answer:\n1) 5 existing products doing something similar — name, audience, pricing model\n2) What each does well and what users complain about (store reviews/Reddit)\n3) 3 gaps nobody fills well\n4) Whether the market is growing or saturated, and on what basis you say so\n\nCite dates and sources beside every claim, and separate established facts from speculation.',
        },
        modelRatings: R.research,
        ratingNote: NOTE.research,
      },
      {
        id: 'spec',
        title: { he: 'אפיון מסכים וזרימת משתמש', en: 'Screen spec and user flow' },
        outcome: { he: 'רשימת מסכים ומה קורה בכל אחד', en: 'A screen list and what happens in each' },
        prompt: {
          he: 'עבור האפליקציה: {goal}\n\nאפיין את המוצר ברמת מסכים. לכל מסך תן:\n- שם המסך ומטרתו במשפט\n- האלמנטים שעליו (רשימות, כפתורים, טפסים)\n- לאן מנווטים ממנו\n- מצבי קצה: מסך ריק, טעינה, שגיאה\n\nאחר כך שרטט בטקסט את זרימת המשתמש המרכזית מפתיחת האפליקציה ועד להשגת המטרה העיקרית, וציין באיזו נקודה משתמש עלול לנטוש ולמה.',
          en: 'For the app: {goal}\n\nSpec the product at the screen level. For each screen give:\n- Screen name and its purpose in one sentence\n- The elements on it (lists, buttons, forms)\n- Where it navigates to\n- Edge states: empty, loading, error\n\nThen sketch in text the main user flow from opening the app to achieving the primary goal, and flag where a user might drop off and why.',
        },
        modelRatings: R.reasoning,
        ratingNote: NOTE.reasoning,
      },
      {
        id: 'architecture',
        title: { he: 'טכנולוגיה ומודל נתונים', en: 'Tech stack and data model' },
        outcome: { he: 'במה בונים ואיך נראים הנתונים', en: 'What you build with and how the data looks' },
        prompt: {
          he: 'עבור: {goal}\n\nאני צריך החלטות טכניות. תן לי:\n1) המלצה על stack (frontend, backend, בסיס נתונים) עם נימוק — קח בחשבון שאני [רמת הניסיון שלי] ורוצה להשיק תוך [זמן]\n2) מודל נתונים: הטבלאות/אוספים, השדות בכל אחד, והקשרים ביניהם\n3) אילו שירותים חיצוניים אצטרך (אימות, תשלומים, התראות, אחסון)\n4) 2 חלופות ל-stack שהמלצת, ומתי הן היו עדיפות\n5) המלכודות הטכניות הנפוצות בפרויקט מהסוג הזה\n\nאל תבחר טכנולוגיה טרנדית אם פשוטה יותר תספיק.',
          en: 'For: {goal}\n\nI need technical decisions. Give me:\n1) A recommended stack (frontend, backend, database) with reasoning — note that I am [my experience level] and want to ship in [timeframe]\n2) A data model: the tables/collections, fields in each, and relationships\n3) Which external services I will need (auth, payments, notifications, storage)\n4) 2 alternatives to your recommended stack, and when they would be better\n5) The common technical pitfalls in a project of this kind\n\nDo not pick a trendy technology if a simpler one suffices.',
        },
        modelRatings: R.coding,
        ratingNote: NOTE.coding,
      },
      {
        id: 'design',
        title: { he: 'שפה עיצובית ומסכים', en: 'Visual language and screens' },
        outcome: { he: 'צבעים, טיפוגרפיה והדמיות מסך', en: 'Colors, typography and screen mockups' },
        prompt: {
          he: 'עצב שפה ויזואלית לאפליקציה: {goal}\n\nקהל היעד: [קהל]. התחושה הרצויה: [מודרני / רגוע / אנרגטי].\n\nתן לי: פלטת צבעים (רקע, משטח, טקסט, צבע פעולה) עם קודי HEX, בחירת טיפוגרפיה, וסקאלת מרווחים. אחר כך צור הדמיה של מסך [שם המסך] במובייל בסגנון הזה — ממשק נקי, טקסט קריא, בלי טקסט מומצא שלא ביקשתי.',
          en: 'Design a visual language for the app: {goal}\n\nTarget audience: [audience]. Desired feel: [modern / calm / energetic].\n\nGive me: a color palette (background, surface, text, action color) with HEX codes, a typography choice, and a spacing scale. Then generate a mockup of the [screen name] screen on mobile in that style — clean interface, legible text, no invented copy I did not ask for.',
        },
        modelRatings: R.imagery,
        ratingNote: NOTE.imagery,
      },
      {
        id: 'code',
        title: { he: 'כתיבת הקוד', en: 'Write the code' },
        outcome: { he: 'קוד עובד למסך או לפיצ׳ר', en: 'Working code for a screen or feature' },
        prompt: {
          he: 'אני בונה: {goal}\nה-stack: [הטכנולוגיה שבחרת בשלב הקודם]\n\nכתוב את [שם הפיצ׳ר / המסך]. דרישות: [פרט].\n\nכתוב קוד מלא ועובד, כולל טיפול בשגיאות ובמקרי קצה (רשימה ריקה, כשל רשת, קלט לא תקין). הוסף הערות רק במקומות לא מובנים מאליהם. בסוף הסבר בקצרה את מבנה הפתרון ואילו הנחות הנחת.\n\nאם משהו בדרישות שלי לא ברור — שאל לפני שאתה כותב.',
          en: 'I am building: {goal}\nStack: [the technology you chose in the previous step]\n\nWrite the [feature / screen name]. Requirements: [details].\n\nWrite complete working code, including error handling and edge cases (empty list, network failure, invalid input). Comment only where non-obvious. At the end, briefly explain the solution structure and the assumptions you made.\n\nIf anything in my requirements is unclear, ask before writing.',
        },
        modelRatings: R.coding,
        ratingNote: NOTE.coding,
      },
      {
        id: 'test',
        title: { he: 'בדיקות ותיקון באגים', en: 'Testing and debugging' },
        outcome: { he: 'הקוד עובד גם כשמשתמש עושה שטויות', en: 'Code that survives users doing odd things' },
        prompt: {
          he: 'בצע ביקורת על הקוד הבא מהפרויקט: {goal}\n\n```\n[הדבק קוד]\n```\n\nחפש: באגים ומקרי קצה, בעיות אבטחה, בעיות ביצועים, וקוד שאפשר לפשט. דרג כל ממצא לפי חומרה והצע תיקון קונקרטי עם קוד. אחר כך כתוב רשימת תרחישי בדיקה ידניים שכדאי לי לעבור לפני השקה, כולל מקרים שמשתמש "מזיק" ינסה.',
          en: 'Review the following code from the project: {goal}\n\n```\n[paste code]\n```\n\nLook for: bugs and edge cases, security issues, performance problems, and code that can be simplified. Rate each finding by severity and propose a concrete fix with code. Then write a manual test checklist to run before launch, including things a "hostile" user would try.',
        },
        modelRatings: R.coding,
        ratingNote: NOTE.coding,
      },
      {
        id: 'store-assets',
        title: { he: 'אייקון וצילומי מסך לחנות', en: 'Icon and store screenshots' },
        outcome: { he: 'הגרפיקה שהחנויות דורשות', en: 'The artwork the stores require' },
        prompt: {
          he: 'צור אייקון לאפליקציה: {goal}\n\nסגנון: מינימליסטי ומודרני, סמל אחד ברור על רקע [צבע], בלי טקסט, קריא גם בגודל 40 פיקסל, מתאים לפינות מעוגלות של iOS ואנדרואיד. הצע 3 כיווני קונספט שונים לפני שאתה מייצר.',
          en: 'Create an app icon for: {goal}\n\nStyle: minimalist and modern, one clear symbol on a [color] background, no text, legible at 40 pixels, suited to the rounded corners of iOS and Android. Propose 3 different concept directions before generating.',
        },
        modelRatings: R.imagery,
        ratingNote: NOTE.imagery,
      },
      {
        id: 'launch',
        title: { he: 'עמוד חנות והשקה', en: 'Store listing and launch' },
        outcome: { he: 'טקסטים שמביאים הורדות', en: 'Copy that earns downloads' },
        prompt: {
          he: 'כתוב את עמוד החנות לאפליקציה: {goal}\n\nקהל היעד: [קהל].\n\nתן לי: שם אפליקציה (עד 30 תווים) + 3 חלופות, כותרת משנה (עד 30 תווים), תיאור קצר (עד 80 תווים), תיאור מלא שפותח ב-3 שורות שמוכרות את התועלת, רשימת מילות מפתח ל-ASO, וטקסט לכל אחד מ-5 צילומי המסך. הימנע מהבטחות מוגזמות שהחנויות פוסלות.',
          en: 'Write the store listing for the app: {goal}\n\nTarget audience: [audience].\n\nGive me: an app name (max 30 chars) + 3 alternatives, a subtitle (max 30 chars), a short description (max 80 chars), a full description opening with 3 lines that sell the benefit, an ASO keyword list, and caption text for each of 5 screenshots. Avoid overblown claims the stores reject.',
        },
        modelRatings: R.writing,
        ratingNote: NOTE.writing,
      },
    ],
  },

  // ── Business ─────────────────────────────────────────────────────────
  {
    id: 'business',
    emoji: '💼',
    color: '#F59E0B',
    title: { he: 'עסק או מיזם', en: 'Business or venture' },
    keywords: {
      he: ['עסק', 'חברה', 'סטארטאפ', 'מיזם', 'חנות', 'שירות', 'לפתוח', 'מסעדה', 'קפה', 'סטודיו', 'קליניקה', 'זכיינות', 'הכנסה', 'למכור'],
      en: ['business', 'startup', 'company', 'venture', 'shop', 'store', 'service', 'restaurant', 'cafe', 'studio', 'clinic', 'agency', 'revenue', 'sell'],
    },
    steps: [
      {
        id: 'idea',
        title: { he: 'חידוד הרעיון והצעת הערך', en: 'Sharpen the idea and value proposition' },
        outcome: { he: 'מה בדיוק אתה מוכר ולמי', en: 'Exactly what you sell and to whom' },
        prompt: {
          he: 'הרעיון העסקי שלי: {goal}\n\nעזור לי לחדד אותו. תן לי:\n1) הצעת ערך בשורה אחת — איזה כאב אני פותר ולמי\n2) 3 פלחי לקוחות אפשריים, ולמי כדאי לפנות ראשון ולמה\n3) מה מבדל אותי — ואם אין בידול אמיתי, אמור לי את זה בישירות\n4) 5 הנחות שהרעיון נשען עליהן, ואיך לבדוק כל אחת בזול לפני שמשקיעים\n\nהיה ביקורתי ולא מנומס מדי.',
          en: 'My business idea: {goal}\n\nHelp me sharpen it. Give me:\n1) A one-line value proposition — what pain I solve and for whom\n2) 3 possible customer segments, and which to target first and why\n3) What differentiates me — and if there is no real differentiation, say so directly\n4) 5 assumptions the idea rests on, and how to test each cheaply before investing\n\nBe critical rather than polite.',
        },
        modelRatings: R.reasoning,
        ratingNote: NOTE.reasoning,
      },
      {
        id: 'market',
        title: { he: 'מחקר שוק ומתחרים', en: 'Market and competitor research' },
        outcome: { he: 'גודל השוק ומי כבר שם', en: 'Market size and who is already there' },
        prompt: {
          he: 'העסק שאני מתכנן: {goal}\nאזור הפעילות: [עיר / מדינה]\n\nחפש מידע עדכני וענה: גודל השוק והאם הוא צומח, 5 מתחרים ישירים עם התמחור והמיצוב שלהם, מה הלקוחות מתלוננים עליו בביקורות, וחסמי כניסה (רישוי, הון, ידע). ציין מקורות ותאריכים, והפרד בין נתונים מבוססים להערכות.',
          en: 'The business I am planning: {goal}\nOperating area: [city / country]\n\nSearch for current information and answer: market size and whether it is growing, 5 direct competitors with their pricing and positioning, what customers complain about in reviews, and barriers to entry (licensing, capital, know-how). Cite sources and dates, and separate hard data from estimates.',
        },
        modelRatings: R.research,
        ratingNote: NOTE.research,
      },
      {
        id: 'pricing',
        title: { he: 'מודל הכנסות ותמחור', en: 'Revenue model and pricing' },
        outcome: { he: 'איך העסק מרוויח וכמה לגבות', en: 'How the business earns and what to charge' },
        prompt: {
          he: 'עבור: {goal}\n\nבנה מודל הכנסות. תן לי: 3 מודלים אפשריים (חד-פעמי / מנוי / עמלה / היברידי) עם יתרונות וחסרונות לכל אחד, המלצה על תמחור קונקרטי עם נימוק, חישוב נקודת איזון בהנחת עלויות של [עלויות חודשיות], וטבלה שמראה כמה לקוחות אני צריך בכל רמת מחיר כדי להגיע ל-[יעד הכנסה חודשי].',
          en: 'For: {goal}\n\nBuild a revenue model. Give me: 3 possible models (one-off / subscription / commission / hybrid) with pros and cons for each, a concrete pricing recommendation with reasoning, a break-even calculation assuming costs of [monthly costs], and a table showing how many customers I need at each price point to reach [monthly revenue target].',
        },
        modelRatings: R.reasoning,
        ratingNote: NOTE.reasoning,
      },
      {
        id: 'finance',
        title: { he: 'תחזית פיננסית ל-12 חודשים', en: '12-month financial forecast' },
        outcome: { he: 'כמה כסף צריך ומתי נגמר', en: 'How much money you need and when it runs out' },
        prompt: {
          he: 'עבור: {goal}\n\nבנה תחזית פיננסית ל-12 חודשים. הנחות: השקעה ראשונית [סכום], עלויות קבועות חודשיות [סכום], עלות משתנה ללקוח [סכום], מחיר ממוצע [סכום], וצמיחה ריאלית בלקוחות.\n\nהצג טבלה חודשית עם הכנסות, הוצאות, תזרים ויתרת מזומן. אחר כך תן שלושה תרחישים — פסימי, ריאלי, אופטימי — וציין באיזה חודש נגמר הכסף בכל אחד ומה הייתי צריך לשנות כדי למנוע זאת.',
          en: 'For: {goal}\n\nBuild a 12-month financial forecast. Assumptions: initial investment [amount], fixed monthly costs [amount], variable cost per customer [amount], average price [amount], and realistic customer growth.\n\nPresent a monthly table with revenue, expenses, cash flow and cash balance. Then give three scenarios — pessimistic, realistic, optimistic — and state in which month the money runs out in each and what I would need to change to prevent it.',
        },
        modelRatings: R.reasoning,
        ratingNote: NOTE.reasoning,
      },
      {
        id: 'brand',
        title: { he: 'שם ומיתוג', en: 'Name and branding' },
        outcome: { he: 'שם, לוגו ושפה מותגית', en: 'A name, logo and brand voice' },
        prompt: {
          he: 'עבור העסק: {goal}\nהתחושה שאני רוצה לשדר: [אמין / צעיר / יוקרתי]\n\nהצע 15 שמות לעסק מחולקים ל-3 כיוונים (תיאורי, מומצא, מטאפורי). לכל שם: למה הוא עובד ואיך הוא נשמע בעברית ובאנגלית. אחר כך בחר את 3 החזקים וכתוב לכל אחד סלוגן וטון דיבור מותגי בשתי שורות.',
          en: 'For the business: {goal}\nThe feeling I want to convey: [trustworthy / young / premium]\n\nSuggest 15 business names across 3 directions (descriptive, invented, metaphorical). For each: why it works and how it sounds when spoken. Then pick the strongest 3 and write a tagline and a two-line brand voice for each.',
        },
        modelRatings: R.ideation,
        ratingNote: NOTE.ideation,
      },
      {
        id: 'marketing',
        title: { he: 'תוכנית שיווק ראשונה', en: 'First marketing plan' },
        outcome: { he: 'מאיפה יגיעו 100 הלקוחות הראשונים', en: 'Where the first 100 customers come from' },
        prompt: {
          he: 'עבור: {goal}\nתקציב שיווק חודשי: [סכום]\n\nבנה תוכנית להשגת 100 הלקוחות הראשונים. תן לי: 5 ערוצים מדורגים לפי עלות-תועלת עבור העסק הזה דווקא, מה עושים בכל ערוץ בשבוע הראשון, מסר שיווקי אחד לכל ערוץ, ומה המדד שיגיד לי תוך חודש אם ערוץ עובד או שכדאי לסגור אותו. הימנע מעצות גנריות כמו "תפתח אינסטגרם".',
          en: 'For: {goal}\nMonthly marketing budget: [amount]\n\nBuild a plan to win the first 100 customers. Give me: 5 channels ranked by cost-effectiveness for this specific business, what to do in each during week one, one marketing message per channel, and the metric that tells me within a month whether a channel works or should be dropped. Avoid generic advice like "start an Instagram".',
        },
        modelRatings: R.ideation,
        ratingNote: NOTE.ideation,
      },
      {
        id: 'risk',
        title: { he: 'סיכונים, רגולציה ו-90 יום ראשונים', en: 'Risks, regulation and first 90 days' },
        outcome: { he: 'מה יכול להשתבש ומה עושים ביום ראשון', en: 'What can go wrong and what you do on day one' },
        prompt: {
          he: 'עבור: {goal}\nמדינת הפעילות: [מדינה]\n\nחלק א: מה נדרש רגולטורית — רישוי, מיסוי, ביטוח, תקנים. ציין מה כללי ומה דורש ייעוץ מקצועי, ואל תיתן ייעוץ משפטי מחייב.\nחלק ב: 7 הסיכונים המרכזיים לעסק הזה, מדורגים לפי הסתברות ונזק, עם דרך התמודדות לכל אחד.\nחלק ג: תוכנית 90 יום — מה עושים בכל שבוע, עם אבן דרך אחת מדידה לכל חודש.',
          en: 'For: {goal}\nCountry of operation: [country]\n\nPart A: What is required by regulation — licensing, tax, insurance, standards. Note what is general and what needs professional advice, and do not give binding legal advice.\nPart B: The 7 main risks for this business, ranked by likelihood and impact, with a mitigation for each.\nPart C: A 90-day plan — what to do each week, with one measurable milestone per month.',
        },
        modelRatings: R.reasoning,
        ratingNote: NOTE.reasoning,
      },
    ],
  },

  // ── Content / marketing ──────────────────────────────────────────────
  {
    id: 'content',
    emoji: '📣',
    color: '#EC4899',
    title: { he: 'תוכן ושיווק', en: 'Content and marketing' },
    keywords: {
      he: ['תוכן', 'שיווק', 'קמפיין', 'פרסום', 'אינסטגרם', 'טיקטוק', 'יוטיוב', 'פייסבוק', 'לינקדאין', 'פודקאסט', 'ניוזלטר', 'בלוג', 'עוקבים', 'ממותג'],
      en: ['content', 'marketing', 'campaign', 'ads', 'instagram', 'tiktok', 'youtube', 'facebook', 'linkedin', 'podcast', 'newsletter', 'blog', 'followers', 'brand'],
    },
    steps: [
      {
        id: 'strategy',
        title: { he: 'אסטרטגיית תוכן', en: 'Content strategy' },
        outcome: { he: 'למי מדברים ועל מה', en: 'Who you talk to and about what' },
        prompt: {
          he: 'אני רוצה: {goal}\n\nבנה אסטרטגיית תוכן. תן לי: הגדרת קהל יעד מדויקת (לא "כולם"), 4 עמודי תוכן שאני חוזר אליהם, טון דיבור בשלוש שורות עם דוגמה למשפט שאני כן אומר ומשפט שלא, ומה המטרה העסקית שכל עמוד תוכן משרת.',
          en: 'I want to: {goal}\n\nBuild a content strategy. Give me: a precise target-audience definition (not "everyone"), 4 content pillars I return to, a three-line tone of voice with an example of a sentence I would say and one I would not, and the business goal each pillar serves.',
        },
        modelRatings: R.reasoning,
        ratingNote: NOTE.reasoning,
      },
      {
        id: 'trends',
        title: { he: 'מחקר טרנדים וקהל', en: 'Trend and audience research' },
        outcome: { he: 'מה עובד עכשיו בתחום שלך', en: 'What is working right now in your niche' },
        prompt: {
          he: 'הנישה שלי: {goal}\n\nחפש מידע עדכני ככל האפשר: אילו נושאים ופורמטים מקבלים הכי הרבה תגובות בנישה הזו בחודשים האחרונים, אילו יוצרים בולטים בה ומה הם עושים אחרת, ואילו שאלות אנשים שואלים שוב ושוב ואף אחד לא עונה עליהן טוב. ציין מקורות ותאריכים.',
          en: 'My niche: {goal}\n\nSearch for the most current information available: which topics and formats get the most engagement in this niche in recent months, which creators stand out and what they do differently, and which questions people ask repeatedly that nobody answers well. Cite sources and dates.',
        },
        modelRatings: R.research,
        ratingNote: NOTE.research,
      },
      {
        id: 'ideas',
        title: { he: 'בנק רעיונות לתוכן', en: 'Content idea bank' },
        outcome: { he: '30 רעיונות שלא תיגמר לך ההשראה', en: '30 ideas so you never stare at a blank page' },
        prompt: {
          he: 'עבור: {goal}\n\nתן לי 30 רעיונות לתוכן מחולקים ל-4 עמודי התוכן שלי. לכל רעיון: כותרת/הוק בשורה אחת, הפורמט המומלץ (סרטון קצר / קרוסלה / פוסט טקסט / מדריך ארוך), ולמי בקהל הוא מדבר. גוון בין תוכן שמחנך, מבדר, בונה אמון ומוכר. הימנע מרעיונות שחוקים.',
          en: 'For: {goal}\n\nGive me 30 content ideas split across my 4 content pillars. For each: a one-line headline/hook, the recommended format (short video / carousel / text post / long guide), and who in the audience it speaks to. Mix content that educates, entertains, builds trust and sells. Avoid worn-out ideas.',
        },
        modelRatings: R.ideation,
        ratingNote: NOTE.ideation,
      },
      {
        id: 'calendar',
        title: { he: 'לוח תוכן חודשי', en: 'Monthly content calendar' },
        outcome: { he: 'מה מפרסמים ומתי', en: 'What you post and when' },
        prompt: {
          he: 'עבור: {goal}\n\nבנה לוח תוכן לחודש. אני יכול להפיק [כמות] פריטים בשבוע. חלק: 40% ערך מקצועי, 30% מאחורי הקלעים, 20% הוכחה חברתית, 10% מכירתי. לכל פריט: יום, נושא, פורמט, שורת פתיחה, וקריאה לפעולה. סמן אילו פריטים אפשר להפיק באצווה אחת כדי לחסוך זמן.',
          en: 'For: {goal}\n\nBuild a one-month content calendar. I can produce [number] pieces per week. Split: 40% professional value, 30% behind the scenes, 20% social proof, 10% promotional. For each piece: day, topic, format, opening line, and call to action. Mark which pieces can be batch-produced together to save time.',
        },
        modelRatings: R.ideation,
        ratingNote: NOTE.ideation,
      },
      {
        id: 'write',
        title: { he: 'כתיבת התוכן עצמו', en: 'Write the content itself' },
        outcome: { he: 'פוסטים מוכנים לפרסום', en: 'Posts ready to publish' },
        prompt: {
          he: 'בהקשר של: {goal}\n\nכתוב לי את התוכן המלא עבור הרעיון: [הרעיון מהלוח]. הפורמט: [סרטון / קרוסלה / פוסט].\n\nפתח בשורה שעוצרת גלילה, כתוב במשפטים קצרים עם רווחים, שלב דוגמה מוחשית אחת, וסיים בקריאה לפעולה שמתאימה לשלב שהקורא נמצא בו. שמור על הטון שהגדרנו. תן גם 2 גרסאות פתיחה חלופיות לבדיקת A/B.',
          en: 'In the context of: {goal}\n\nWrite the full content for this idea: [idea from the calendar]. Format: [video / carousel / post].\n\nOpen with a scroll-stopping line, write in short sentences with whitespace, include one concrete example, and close with a call to action suited to the reader\'s stage. Keep the tone we defined. Also give 2 alternative openings for A/B testing.',
        },
        modelRatings: R.writing,
        ratingNote: NOTE.writing,
      },
      {
        id: 'visuals',
        title: { he: 'ויזואלים לפוסטים', en: 'Visuals for the posts' },
        outcome: { he: 'גרפיקה שמושכת עין בפיד', en: 'Graphics that stop the scroll' },
        prompt: {
          he: 'צור גרפיקה לפוסט בנושא: [הנושא], בהקשר של {goal}\n\nפורמט: [מרובע / אנכי]. סגנון: [מודרני ונקי]. צבעי מותג: [צבעים]. השאר שטח נקי בחלק העליון לטקסט. קומפוזיציה שמושכת עין בפיד עמוס, בלי טקסט מומצא בתוך התמונה.',
          en: 'Create a graphic for a post about: [topic], in the context of {goal}\n\nFormat: [square / vertical]. Style: [modern and clean]. Brand colors: [colors]. Leave clear space at the top for text. A composition that stands out in a crowded feed, with no invented text inside the image.',
        },
        modelRatings: R.imagery,
        ratingNote: NOTE.imagery,
      },
      {
        id: 'measure',
        title: { he: 'מדידה ושיפור', en: 'Measure and improve' },
        outcome: { he: 'לדעת מה עבד ומה לזרוק', en: 'Knowing what worked and what to drop' },
        prompt: {
          he: 'עבור: {goal}\n\nלהלן הביצועים של התוכן שלי בחודש האחרון:\n[הדבק נתונים — צפיות, תגובות, שמירות, המרות]\n\nנתח: אילו פריטים הצליחו ומה משותף להם, אילו נכשלו ולמה, ומה הדפוס שחוזר. תן 5 המלצות קונקרטיות לחודש הבא ו-2 דברים שכדאי להפסיק לעשות. אל תמציא נתונים שלא נתתי.',
          en: 'For: {goal}\n\nHere is how my content performed last month:\n[paste data — views, comments, saves, conversions]\n\nAnalyze: which pieces succeeded and what they have in common, which failed and why, and the recurring pattern. Give 5 concrete recommendations for next month and 2 things to stop doing. Do not invent data I did not provide.',
        },
        modelRatings: R.reasoning,
        ratingNote: NOTE.reasoning,
      },
    ],
  },

  // ── Learning ─────────────────────────────────────────────────────────
  {
    id: 'learning',
    emoji: '🎓',
    color: '#10B981',
    title: { he: 'ללמוד מיומנות', en: 'Learn a skill' },
    keywords: {
      he: ['ללמוד', 'לימוד', 'להשתפר', 'קורס', 'מבחן', 'בחינה', 'תעודה', 'הסמכה', 'שפה', 'לתרגל', 'להבין'],
      en: ['learn', 'study', 'course', 'exam', 'certification', 'improve', 'master', 'practice', 'understand', 'skill'],
    },
    steps: [
      {
        id: 'map',
        title: { he: 'מפת הידע', en: 'Map the knowledge' },
        outcome: { he: 'מה בכלל צריך לדעת', en: 'What there actually is to know' },
        prompt: {
          he: 'אני רוצה: {goal}\n\nמפה לי את התחום. תן לי: את תתי-התחומים המרכזיים ומה הקשר ביניהם, מה חובה לדעת מול מה שאפשר לדלג עליו בהתחלה, סדר לימוד הגיוני עם נימוק, וכמה זמן ריאלי לוקח להגיע לרמה שימושית. סמן במפה איפה רוב האנשים נתקעים.',
          en: 'I want to: {goal}\n\nMap the field for me. Give me: the main sub-areas and how they relate, what is essential versus what can be skipped at first, a logical learning order with reasoning, and a realistic estimate of how long it takes to reach a useful level. Mark on the map where most people get stuck.',
        },
        modelRatings: R.reasoning,
        ratingNote: NOTE.reasoning,
      },
      {
        id: 'plan',
        title: { he: 'תוכנית לימוד אישית', en: 'Personal study plan' },
        outcome: { he: 'מה לומדים בכל שבוע', en: 'What you study each week' },
        prompt: {
          he: 'המטרה: {goal}\nהרמה שלי היום: [מתחיל / יש רקע ב...]\nזמן פנוי: [X שעות בשבוע] למשך [X שבועות]\n\nבנה תוכנית שבועית. לכל שבוע: נושאים, תרגיל מעשי אחד, ודרך לבדוק שהבנתי באמת ולא רק "הרגשתי שהבנתי". שלב חזרות מרווחות על חומר ישן. היה ריאלי לגבי כמות החומר לשעה.',
          en: 'The goal: {goal}\nMy level today: [beginner / background in...]\nAvailable time: [X hours per week] for [X weeks]\n\nBuild a weekly plan. For each week: topics, one hands-on exercise, and a way to verify I truly understood rather than just felt I did. Build in spaced review of older material. Be realistic about how much fits in an hour.',
        },
        modelRatings: R.reasoning,
        ratingNote: NOTE.reasoning,
      },
      {
        id: 'resources',
        title: { he: 'משאבי לימוד עדכניים', en: 'Current learning resources' },
        outcome: { he: 'מאיפה ללמוד בפועל', en: 'Where to actually learn from' },
        prompt: {
          he: 'עבור: {goal}\n\nחפש מידע עדכני והמלץ על משאבי לימוד: ספרים, קורסים, ערוצים ותיעוד רשמי. לכל משאב: למי הוא מתאים, כמה הוא עולה, וכמה הוא עדכני. סמן מה חינמי. אם משאב פופולרי כבר לא רלוונטי — אמור זאת. ציין תאריכים ומקורות.',
          en: 'For: {goal}\n\nSearch for current information and recommend learning resources: books, courses, channels and official documentation. For each: who it suits, what it costs, and how current it is. Mark what is free. If a popular resource is outdated, say so. Cite dates and sources.',
        },
        modelRatings: R.research,
        ratingNote: NOTE.research,
      },
      {
        id: 'practice',
        title: { he: 'תרגול ופרויקטים', en: 'Practice and projects' },
        outcome: { he: 'ידיים על ההגה, לא רק צפייה', en: 'Hands on the wheel, not just watching' },
        prompt: {
          he: 'המטרה: {goal}\nהרמה שלי: [רמה]\n\nהצע 7 פרויקטי תרגול מדורגים מקל לקשה. לכל פרויקט: מה בונים, אילו מושגים הוא מאלץ אותי להשתמש בהם, כמה זמן הוא לוקח, ומה "סיימתי" אומר. הפרויקט האחרון צריך להיות משהו שאפשר להראות לאחרים.',
          en: 'The goal: {goal}\nMy level: [level]\n\nSuggest 7 practice projects ordered from easy to hard. For each: what you build, which concepts it forces you to use, how long it takes, and what "done" means. The last project should be something worth showing to others.',
        },
        modelRatings: R.reasoning,
        ratingNote: NOTE.reasoning,
      },
      {
        id: 'tutor',
        title: { he: 'מורה פרטי לתרגול', en: 'A private tutor to drill with' },
        outcome: { he: 'שיחה שמלמדת ומתקנת', en: 'A conversation that teaches and corrects' },
        prompt: {
          he: 'שמש לי מורה פרטי בנושא: {goal}\nהרמה שלי: [רמה]\n\nלמד אותי את [הנושא הספציפי] כך: הסבר קצר, ואז שאל אותי שאלה אחת ותחכה לתשובה. אל תיתן לי את התשובה מראש. אם טעיתי — הסבר איפה הטעות ותן לי לנסות שוב. העלה את הרמה בהדרגה. כל 5 שאלות סכם מה אני עדיין לא מבין.',
          en: 'Act as my private tutor on: {goal}\nMy level: [level]\n\nTeach me [specific topic] like this: a short explanation, then ask me one question and wait for my answer. Do not give me the answer up front. If I am wrong, explain where and let me try again. Raise the difficulty gradually. Every 5 questions, summarize what I still do not understand.',
        },
        modelRatings: R.reasoning,
        ratingNote: NOTE.reasoning,
      },
      {
        id: 'review',
        title: { he: 'סיכום ובדיקת ידע', en: 'Summarize and test yourself' },
        outcome: { he: 'לדעת מה באמת נשאר בראש', en: 'Knowing what actually stuck' },
        prompt: {
          he: 'בהקשר של: {goal}\n\nלהלן החומר שלמדתי:\n[הדבק סיכום או נושאים]\n\nצור לי: סיכום תמציתי בנקודות, רשימת מושגי מפתח עם הגדרה של שורה, 10 שאלות תרגול ברמות קושי עולות עם התשובות בסוף, ו-3 שאלות "מלכודת" שבודקות אם הבנתי לעומק או רק שיננתי.',
          en: 'In the context of: {goal}\n\nHere is the material I studied:\n[paste summary or topics]\n\nCreate: a concise bullet summary, key terms with one-line definitions, 10 practice questions of increasing difficulty with answers at the end, and 3 "trap" questions that reveal whether I understood deeply or only memorized.',
        },
        modelRatings: R.reasoning,
        ratingNote: NOTE.reasoning,
      },
    ],
  },

  // ── Event / trip ─────────────────────────────────────────────────────
  {
    id: 'event',
    emoji: '🎉',
    color: '#06B6D4',
    title: { he: 'אירוע או טיול', en: 'Event or trip' },
    keywords: {
      he: ['אירוע', 'חתונה', 'מסיבה', 'יום הולדת', 'כנס', 'טיול', 'חופשה', 'נסיעה', 'לתכנן', 'הרצאה', 'סדנה', 'מפגש'],
      en: ['event', 'wedding', 'party', 'birthday', 'conference', 'trip', 'vacation', 'travel', 'meetup', 'workshop', 'plan'],
    },
    steps: [
      {
        id: 'define',
        title: { he: 'הגדרת האירוע', en: 'Define the event' },
        outcome: { he: 'מה בדיוק קורה, למי ומתי', en: 'Exactly what happens, for whom and when' },
        prompt: {
          he: 'אני מתכנן: {goal}\n\nעזור לי להגדיר. תן לי: מטרת האירוע במשפט, מספר משתתפים ריאלי, משך וזמן מומלץ עם נימוק, החוויה שאני רוצה שישאירו איתה, ורשימת ההחלטות שחייבות להיסגר ראשונות כי הכול תלוי בהן. שאל אותי עד 3 שאלות אם חסר לך מידע קריטי.',
          en: 'I am planning: {goal}\n\nHelp me define it. Give me: the purpose in one sentence, a realistic headcount, a recommended duration and timing with reasoning, the experience I want people to leave with, and the decisions that must be locked first because everything depends on them. Ask me up to 3 questions if critical information is missing.',
        },
        modelRatings: R.reasoning,
        ratingNote: NOTE.reasoning,
      },
      {
        id: 'budget',
        title: { he: 'תקציב מפורט', en: 'Detailed budget' },
        outcome: { he: 'לאן הולך כל שקל', en: 'Where every dollar goes' },
        prompt: {
          he: 'עבור: {goal}\nתקציב כולל: [סכום]. מספר משתתפים: [מספר].\n\nבנה פירוט תקציב מלא לפי סעיפים, עם עלות משוערת לכל סעיף ואחוז מהתקציב. סמן היכן אפשר לחסוך בלי שירגישו והיכן לא כדאי לחסוך. הוסף רזרבה לבלת"מ והסבר כמה. אם התקציב לא ריאלי למה שביקשתי — אמור לי את זה ישירות.',
          en: 'For: {goal}\nTotal budget: [amount]. Attendees: [number].\n\nBuild a full line-item budget with an estimated cost and share of budget per item. Mark where savings are invisible to guests and where cutting is a mistake. Add a contingency reserve and explain how much. If the budget is unrealistic for what I described, tell me directly.',
        },
        modelRatings: R.reasoning,
        ratingNote: NOTE.reasoning,
      },
      {
        id: 'vendors',
        title: { he: 'מיקום וספקים', en: 'Venue and vendors' },
        outcome: { he: 'איפה ועם מי', en: 'Where, and with whom' },
        prompt: {
          he: 'עבור: {goal}\nאזור: [עיר / מדינה]. תאריך משוער: [תאריך]. תקציב: [סכום].\n\nחפש מידע עדכני והצע: 5 מיקומים מתאימים עם טווח מחירים וקיבולת, סוגי הספקים שאצטרך ומה השאלות שחייבים לשאול כל אחד לפני חתימה, ומה מקובל לשלם מראש. ציין מקורות, ואם מידע לא זמין — אמור זאת במקום לנחש.',
          en: 'For: {goal}\nArea: [city / country]. Approximate date: [date]. Budget: [amount].\n\nSearch for current information and suggest: 5 suitable venues with price ranges and capacity, the vendor types I will need and the questions to ask each before signing, and what deposit is customary. Cite sources, and where information is unavailable say so rather than guessing.',
        },
        modelRatings: R.research,
        ratingNote: NOTE.research,
      },
      {
        id: 'timeline',
        title: { he: 'לוח זמנים ומשימות', en: 'Timeline and task list' },
        outcome: { he: 'מה עושים ומתי, לאחור מהתאריך', en: 'What to do when, counting back from the date' },
        prompt: {
          he: 'עבור: {goal}\nהתאריך: [תאריך]. היום: [תאריך היום].\n\nבנה לוח זמנים לאחור מהאירוע: מה חייב לקרות 3 חודשים לפני, חודש לפני, שבוע לפני, יום לפני, וביום עצמו שעה-שעה. לכל משימה ציין אחראי ומה חוסם אותה. סמן את המשימות הקריטיות שאיחור בהן מפיל את כל השאר.',
          en: 'For: {goal}\nThe date: [date]. Today: [today\'s date].\n\nBuild a timeline working backwards from the event: what must happen 3 months before, one month before, a week before, the day before, and hour by hour on the day. For each task note an owner and what blocks it. Mark the critical tasks where a delay derails everything else.',
        },
        modelRatings: R.reasoning,
        ratingNote: NOTE.reasoning,
      },
      {
        id: 'invite',
        title: { he: 'הזמנות ותקשורת', en: 'Invitations and comms' },
        outcome: { he: 'שאנשים יבואו ויידעו מה לעשות', en: 'People show up and know what to do' },
        prompt: {
          he: 'עבור: {goal}\n\nכתוב לי: נוסח הזמנה בשלושה סגנונות (רשמי, חברי, קליל), הודעת תזכורת לשבוע לפני, הודעת "מחר!" עם פרטים לוגיסטיים, והודעת תודה לאחרי. לכל הודעה גרסה קצרה לוואטסאפ וגרסה ארוכה למייל. כלול את כל הפרטים שאנשים תמיד שוכחים לציין — חניה, לבוש, מה להביא.',
          en: 'For: {goal}\n\nWrite me: an invitation in three styles (formal, friendly, casual), a reminder message for a week before, a "tomorrow!" message with logistics, and a thank-you message for after. For each, a short version for messaging and a longer one for email. Include the details people always forget — parking, dress code, what to bring.',
        },
        modelRatings: R.writing,
        ratingNote: NOTE.writing,
      },
      {
        id: 'contingency',
        title: { he: 'תוכנית מגירה', en: 'Contingency plan' },
        outcome: { he: 'מה עושים כשמשהו מתפוצץ', en: 'What you do when something breaks' },
        prompt: {
          he: 'עבור: {goal}\n\nמה יכול להשתבש? תן לי 10 תרחישים ריאליים (מזג אוויר, ספק שמבטל, פחות/יותר אורחים מהצפוי, תקלה טכנית, בעיה רפואית) מדורגים לפי הסתברות. לכל תרחיש: סימן מקדים שאפשר לזהות מראש, מה עושים ברגע האמת, ומי מטפל. סמן למה כדאי להיערך מראש בפועל ולא רק על הנייר.',
          en: 'For: {goal}\n\nWhat can go wrong? Give me 10 realistic scenarios (weather, a vendor cancelling, fewer/more guests than expected, technical failure, a medical issue) ranked by likelihood. For each: an early warning sign, what to do in the moment, and who handles it. Mark which ones deserve real advance preparation rather than just a note on paper.',
        },
        modelRatings: R.reasoning,
        ratingNote: NOTE.reasoning,
      },
    ],
  },

  // ── Long-form writing ────────────────────────────────────────────────
  {
    id: 'writing',
    emoji: '✍️',
    color: '#8B5CF6',
    title: { he: 'כתיבה ארוכה', en: 'Long-form writing' },
    keywords: {
      he: ['ספר', 'מאמר', 'תסריט', 'סיפור', 'רומן', 'עבודה סמינריונית', 'תזה', 'מצגת', 'נאום', 'הרצאה', 'לכתוב', 'מדריך'],
      en: ['book', 'article', 'script', 'story', 'novel', 'thesis', 'essay', 'presentation', 'speech', 'talk', 'write', 'guide'],
    },
    steps: [
      {
        id: 'premise',
        title: { he: 'הרעיון והמסר המרכזי', en: 'The premise and core message' },
        outcome: { he: 'מה אתה בעצם אומר ולמי', en: 'What you are actually saying, and to whom' },
        prompt: {
          he: 'אני רוצה לכתוב: {goal}\n\nעזור לי לחדד לפני שאני כותב. תן לי: המסר המרכזי במשפט אחד, מי הקורא ומה הוא יודע כבר, מה הוא ירוויח מזה, 3 זוויות אפשריות לגשת לנושא ואיזו הכי חזקה ולמה, ומה הסכנה שהטקסט ייצא גנרי. אם הרעיון רחב מדי — אמור לי איפה לצמצם.',
          en: 'I want to write: {goal}\n\nHelp me sharpen it before I write. Give me: the core message in one sentence, who the reader is and what they already know, what they gain from it, 3 possible angles on the subject and which is strongest and why, and where the risk of coming out generic lies. If the idea is too broad, tell me where to narrow it.',
        },
        modelRatings: R.reasoning,
        ratingNote: NOTE.reasoning,
      },
      {
        id: 'research',
        title: { he: 'מחקר רקע', en: 'Background research' },
        outcome: { he: 'עובדות ומקורות שמחזיקים מים', en: 'Facts and sources that hold up' },
        prompt: {
          he: 'אני כותב: {goal}\n\nחפש מידע עדכני ואמין וספק לי: העובדות והנתונים המרכזיים שכדאי לשלב, 5 מקורות איכותיים לקריאה נוספת, נתון או סטטיסטיקה מפתיעה שתחזק את הטקסט, ומה הדעות הנגדיות שכדאי שאתייחס אליהן. ציין מקור ותאריך ליד כל טענה, וסמן בבירור מה לא הצלחת לאמת.',
          en: 'I am writing: {goal}\n\nSearch for current, reliable information and give me: the key facts and figures worth including, 5 quality sources for further reading, a surprising statistic that would strengthen the piece, and the counterarguments I should address. Cite a source and date beside every claim, and clearly mark anything you could not verify.',
        },
        modelRatings: R.research,
        ratingNote: NOTE.research,
      },
      {
        id: 'outline',
        title: { he: 'מבנה ותוכן עניינים', en: 'Structure and outline' },
        outcome: { he: 'שלד שאפשר לכתוב לפיו', en: 'A skeleton you can actually write from' },
        prompt: {
          he: 'עבור: {goal}\nהמסר המרכזי: [מהשלב הראשון]. האורך המתוכנן: [מילים / עמודים].\n\nבנה מבנה מפורט. לכל פרק/חלק: כותרת, המסר שלו במשפט, הנקודות שהוא מכסה, אורך משוער, ואיך הוא מתחבר לחלק הבא. ודא שיש קו טיעון אחד שרץ מההתחלה לסוף, וציין איפה הקורא עלול לאבד עניין ומה לעשות שם.',
          en: 'For: {goal}\nCore message: [from step one]. Planned length: [words / pages].\n\nBuild a detailed outline. For each chapter/section: a title, its message in one sentence, the points it covers, an estimated length, and how it connects to the next. Ensure a single line of argument runs start to finish, and flag where the reader might lose interest and what to do there.',
        },
        modelRatings: R.reasoning,
        ratingNote: NOTE.reasoning,
      },
      {
        id: 'draft',
        title: { he: 'כתיבת הטיוטה', en: 'Write the draft' },
        outcome: { he: 'טקסט על הדף', en: 'Words on the page' },
        prompt: {
          he: 'אני כותב: {goal}\n\nכתוב את [שם הפרק / החלק] לפי המבנה הזה: [הדבק את הסעיף מהמבנה].\n\nאורך: [מילים]. טון: [ענייני / אישי / אקדמי]. פתח באופן שגורם להמשיך לקרוא, שלב דוגמה מוחשית אחת לפחות, והימנע ממשפטי מילוי וקלישאות. אל תסכם בסוף מה שכבר אמרת — סיים בנקודה שמובילה קדימה.',
          en: 'I am writing: {goal}\n\nWrite the [chapter / section name] following this outline: [paste the outline section].\n\nLength: [words]. Tone: [businesslike / personal / academic]. Open in a way that makes the reader continue, include at least one concrete example, and avoid filler sentences and clichés. Do not close by restating what you just said — end on a point that leads forward.',
        },
        modelRatings: R.writing,
        ratingNote: NOTE.writing,
      },
      {
        id: 'edit',
        title: { he: 'עריכה ושכתוב', en: 'Edit and rewrite' },
        outcome: { he: 'מטיוטה לטקסט שאפשר לפרסם', en: 'From draft to publishable' },
        prompt: {
          he: 'ערוך את הטקסט הבא מתוך: {goal}\n\n[הדבק את הטקסט]\n\nעבור בשלושה מעברים ותציג כל אחד בנפרד:\n1) מבנה — האם הטיעון זורם, מה מיותר, מה חסר\n2) משפטים — קצר, חדד, החלף מילים חלשות\n3) הגהה — דקדוק, פיסוק, עקביות\n\nבסוף רשום את 3 הבעיות החוזרות בכתיבה שלי כדי שאשתפר בפעם הבאה. שמור על הקול שלי ואל תהפוך את זה לטקסט סטרילי.',
          en: 'Edit the following text from: {goal}\n\n[paste the text]\n\nMake three passes and present each separately:\n1) Structure — does the argument flow, what is redundant, what is missing\n2) Sentences — shorten, sharpen, replace weak words\n3) Proofreading — grammar, punctuation, consistency\n\nAt the end, list the 3 recurring problems in my writing so I improve next time. Preserve my voice and do not sterilize it.',
        },
        modelRatings: R.writing,
        ratingNote: NOTE.writing,
      },
      {
        id: 'package',
        title: { he: 'כותרות, תקציר ועטיפה', en: 'Titles, blurb and cover' },
        outcome: { he: 'מה שגורם לאנשים לפתוח', en: 'What makes people open it' },
        prompt: {
          he: 'עבור: {goal}\n\nכתוב: 10 כותרות אפשריות במגוון סגנונות (ישיר, סקרן, מספרי, שנוי במחלוקת), תקציר של 100 מילים למי ששוקל לקרוא, תקציר של 25 מילים לרשתות, ו-3 ציטוטים מתוך הטקסט שכדאי להבליט. דרג את הכותרות מהחזקה לחלשה עם נימוק קצר לכל אחת.',
          en: 'For: {goal}\n\nWrite: 10 possible titles across styles (direct, curiosity, numbered, contrarian), a 100-word blurb for someone deciding whether to read, a 25-word version for social, and 3 pull-quotes from the text worth highlighting. Rank the titles strongest to weakest with a brief reason for each.',
        },
        modelRatings: R.ideation,
        ratingNote: NOTE.ideation,
      },
    ],
  },

  // ── Fallback ─────────────────────────────────────────────────────────
  {
    id: 'generic',
    emoji: '🎯',
    color: '#84CC16',
    title: { he: 'מטרה כללית', en: 'General goal' },
    keywords: { he: [], en: [] },
    steps: [
      {
        id: 'clarify',
        title: { he: 'חידוד המטרה', en: 'Clarify the goal' },
        outcome: { he: 'להבין מה באמת רוצים', en: 'Understanding what you actually want' },
        prompt: {
          he: 'המטרה שלי: {goal}\n\nעזור לי לחדד אותה לפני שאני מתחיל. תן לי: ניסוח מדויק של מה שאני באמת רוצה להשיג, איך ייראה "הצלחה" בצורה מדידה, מה האילוצים שכנראה יש לי (זמן, כסף, ידע), ו-3 שאלות שאני צריך לענות עליהן. אם המטרה מנוסחת רחב מדי — הצע לי גרסה ממוקדת יותר.',
          en: 'My goal: {goal}\n\nHelp me clarify it before I start. Give me: a precise statement of what I actually want to achieve, what "success" looks like measurably, the constraints I likely face (time, money, knowledge), and 3 questions I need to answer. If the goal is stated too broadly, propose a more focused version.',
        },
        modelRatings: R.reasoning,
        ratingNote: NOTE.reasoning,
      },
      {
        id: 'breakdown',
        title: { he: 'פירוק לשלבים', en: 'Break it into steps' },
        outcome: { he: 'דרך שאפשר ללכת בה', en: 'A path you can actually walk' },
        prompt: {
          he: 'המטרה: {goal}\n\nפרק אותה לשלבים מעשיים. לכל שלב: מה עושים, כמה זמן זה לוקח, מה צריך כדי להתחיל אותו, ואיך יודעים שהוא הסתיים. סדר את השלבים לפי תלות ביניהם וסמן מה אפשר לעשות במקביל. ציין מה הצעד הראשון שאפשר לעשות כבר היום בפחות משעה.',
          en: 'The goal: {goal}\n\nBreak it into practical steps. For each: what to do, how long it takes, what you need to start it, and how you know it is done. Order the steps by dependency and mark what can happen in parallel. Name the first step I could take today in under an hour.',
        },
        modelRatings: R.reasoning,
        ratingNote: NOTE.reasoning,
      },
      {
        id: 'research',
        title: { he: 'איסוף מידע', en: 'Gather information' },
        outcome: { he: 'לדעת מה שצריך לדעת', en: 'Knowing what you need to know' },
        prompt: {
          he: 'בהקשר של: {goal}\n\nחפש מידע עדכני וסכם: מה שכדאי לי לדעת לפני שמתחילים, מי כבר עשה את זה ומה אפשר ללמוד מהם, אילו טעויות נפוצות חוזרות אצל אנשים שניסו, ואילו כלים או משאבים יעזרו לי. ציין מקורות ותאריכים, והפרד בין עובדות להמלצות.',
          en: 'In the context of: {goal}\n\nSearch for current information and summarize: what I should know before starting, who has already done this and what to learn from them, which common mistakes recur among people who tried, and which tools or resources would help me. Cite sources and dates, and separate facts from recommendations.',
        },
        modelRatings: R.research,
        ratingNote: NOTE.research,
      },
      {
        id: 'execute',
        title: { he: 'ביצוע', en: 'Execute' },
        outcome: { he: 'לעשות את העבודה עצמה', en: 'Doing the actual work' },
        prompt: {
          he: 'בהקשר של: {goal}\n\nאני עכשיו בשלב: [השלב מהפירוק]. עזור לי לבצע אותו בפועל — תן לי את התוצר עצמו, לא הסבר על איך לעשות אותו. אם חסר לך מידע כדי להפיק תוצר טוב, שאל אותי עד 3 שאלות לפני שאתה מתחיל.',
          en: 'In the context of: {goal}\n\nI am now at this step: [the step from the breakdown]. Help me actually do it — give me the deliverable itself, not an explanation of how to make it. If you lack information to produce something good, ask me up to 3 questions before you start.',
        },
        modelRatings: R.reasoning,
        ratingNote: NOTE.reasoning,
      },
      {
        id: 'review',
        title: { he: 'בדיקה ושיפור', en: 'Review and improve' },
        outcome: { he: 'לתפוס בעיות לפני שהן עולות ביוקר', en: 'Catching problems before they get expensive' },
        prompt: {
          he: 'בהקשר של: {goal}\n\nלהלן מה שהפקתי:\n[הדבק את התוצר]\n\nבקר אותו בעין ביקורתית: מה חלש, מה חסר, ומה לא ישרוד מגע עם המציאות. דרג כל בעיה לפי חומרה והצע תיקון קונקרטי. בסוף ציין גם מה עובד טוב וכדאי לשמר. אל תרכך — עדיף שאשמע את זה ממך מאשר מהעולם.',
          en: 'In the context of: {goal}\n\nHere is what I produced:\n[paste the deliverable]\n\nReview it critically: what is weak, what is missing, and what will not survive contact with reality. Rate each problem by severity and propose a concrete fix. At the end, note what works well and should be kept. Do not soften it — better I hear it from you than from the world.',
        },
        modelRatings: R.reasoning,
        ratingNote: NOTE.reasoning,
      },
      {
        id: 'sustain',
        title: { he: 'המשך ומעקב', en: 'Keep it going' },
        outcome: { he: 'שזה לא ימות אחרי שבועיים', en: 'So it does not die after two weeks' },
        prompt: {
          he: 'בהקשר של: {goal}\n\nהשגתי את השלב הראשון. עזור לי לשמור על תנופה: מה המדדים שכדאי לעקוב אחריהם ובאיזו תדירות, איזו שגרה שבועית תחזיק את זה, מה 3 הסיבות הנפוצות שאנשים נוטשים בשלב הזה ואיך להתגונן מפניהן, ומה הצעד הבא שיביא את התוצאה הגדולה הבאה.',
          en: 'In the context of: {goal}\n\nI have completed the first stage. Help me keep momentum: which metrics to track and how often, what weekly routine sustains this, the 3 common reasons people quit at this stage and how to guard against them, and the next step that produces the next meaningful result.',
        },
        modelRatings: R.reasoning,
        ratingNote: NOTE.reasoning,
      },
    ],
  },
];

export function getBlueprint(id: ProjectType): Blueprint {
  return BLUEPRINTS.find((b) => b.id === id) ?? BLUEPRINTS[BLUEPRINTS.length - 1];
}
