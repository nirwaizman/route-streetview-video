import { Prompt } from './types';

// Placeholders in prompt bodies use [square brackets]; the prompt screen
// lets the user fill them before copying.
export const PROMPTS: Prompt[] = [
  // ── Writing & Content ────────────────────────────────────────────────
  {
    id: 'writing-blog-post',
    categoryId: 'writing',
    featured: true,
    title: { he: 'כתיבת פוסט בלוג מקצועי', en: 'Professional blog post' },
    text: {
      he: 'כתוב פוסט בלוג באורך [800] מילים בנושא [הנושא]. קהל היעד: [קהל היעד]. פתח בהוק שמושך תשומת לב, חלק את הטקסט לכותרות משנה ברורות, שלב דוגמה מוחשית אחת לפחות בכל חלק, וסיים בקריאה לפעולה. כתוב בטון [מקצועי אך קליל].',
      en: 'Write a [800]-word blog post about [topic]. Target audience: [audience]. Open with an attention-grabbing hook, split the text into clear subheadings, include at least one concrete example per section, and end with a call to action. Use a [professional but light] tone.',
    },
    tags: { he: ['בלוג', 'תוכן', 'כתיבה'], en: ['blog', 'content', 'writing'] },
    modelRatings: { claude: 9, chatgpt: 8, gemini: 7, grok: 6 },
    ratingNote: {
      he: 'Claude מצטיין בכתיבה ארוכה, מובנית וטבעית עם טון עקבי',
      en: 'Claude excels at long-form, structured writing with a consistent tone',
    },
  },
  {
    id: 'writing-rewrite',
    categoryId: 'writing',
    title: { he: 'שכתוב ושיפור טקסט', en: 'Rewrite & polish text' },
    text: {
      he: 'שכתב את הטקסט הבא כך שיהיה ברור, זורם ותמציתי יותר, בלי לאבד את המשמעות. שמור על טון [ענייני]. לאחר השכתוב, פרט בקצרה את שלושת השינויים המרכזיים שביצעת.\n\nהטקסט:\n[הדבק כאן את הטקסט]',
      en: 'Rewrite the following text so it is clearer, smoother and more concise without losing meaning. Keep a [businesslike] tone. After rewriting, briefly list the three main changes you made.\n\nText:\n[paste your text here]',
    },
    tags: { he: ['שכתוב', 'עריכה'], en: ['rewrite', 'editing'] },
    modelRatings: { claude: 9, chatgpt: 8, gemini: 7, grok: 6 },
    ratingNote: {
      he: 'Claude שומר על ניואנסים ומשמעות בשכתוב טוב מכולם',
      en: 'Claude preserves nuance and meaning best when rewriting',
    },
  },
  {
    id: 'writing-story',
    categoryId: 'writing',
    title: { he: 'סיפור קצר יצירתי', en: 'Creative short story' },
    text: {
      he: 'כתוב סיפור קצר באורך [500] מילים בז\'אנר [מתח]. הדמות הראשית: [תיאור הדמות]. הסיפור מתרחש ב[מיקום וזמן]. בנה מתח הדרגתי וסיים בטוויסט לא צפוי. הימנע מקלישאות.',
      en: 'Write a [500]-word short story in the [thriller] genre. Main character: [character description]. The story takes place in [location and time]. Build gradual tension and end with an unexpected twist. Avoid clichés.',
    },
    tags: { he: ['סיפור', 'יצירתיות'], en: ['story', 'creative'] },
    modelRatings: { claude: 9, chatgpt: 8, gemini: 7, grok: 7 },
    ratingNote: {
      he: 'Claude נחשב לחזק ביותר בכתיבה יצירתית עשירה ואנושית',
      en: 'Claude is widely considered strongest at rich, human creative writing',
    },
  },
  {
    id: 'writing-newsletter',
    categoryId: 'writing',
    title: { he: 'ניוזלטר שבועי', en: 'Weekly newsletter' },
    text: {
      he: 'כתוב ניוזלטר שבועי עבור [סוג העסק]. מבנה: פתיח אישי קצר, 3 עדכונים מרכזיים על [נושאים], טיפ שימושי אחד לקוראים, וסיום עם קריאה לפעולה ל[מטרה]. אורך כולל: עד [400] מילים. כתוב שורת נושא מסקרנת + 2 חלופות.',
      en: 'Write a weekly newsletter for a [business type]. Structure: short personal opener, 3 key updates about [topics], one practical tip for readers, and a closing call to action for [goal]. Total length: up to [400] words. Write a curiosity-driven subject line + 2 alternatives.',
    },
    tags: { he: ['ניוזלטר', 'אימייל'], en: ['newsletter', 'email'] },
    modelRatings: { claude: 9, chatgpt: 8, gemini: 7, grok: 6 },
    ratingNote: {
      he: 'Claude מחזיק טון אישי ועקבי לאורך פורמט קבוע',
      en: 'Claude keeps a personal, consistent voice across a recurring format',
    },
  },
  {
    id: 'writing-linkedin',
    categoryId: 'writing',
    title: { he: 'פוסט לינקדאין ויראלי', en: 'Viral LinkedIn post' },
    text: {
      he: 'כתוב פוסט לינקדאין על [נושא / לקח מקצועי]. פתח בשורה ראשונה שעוצרת גלילה, השתמש במשפטים קצרים ורווחים, שלב סיפור אישי או דוגמה אמיתית, וסיים בשאלה שמעודדת תגובות. אורך: 150–220 מילים. בלי האשטגים מוגזמים — עד 3.',
      en: 'Write a LinkedIn post about [topic / professional lesson]. Open with a scroll-stopping first line, use short sentences and whitespace, weave in a personal story or real example, and end with a question that invites comments. Length: 150–220 words. No hashtag spam — 3 max.',
    },
    tags: { he: ['לינקדאין', 'רשתות'], en: ['linkedin', 'social'] },
    modelRatings: { claude: 8, chatgpt: 9, gemini: 7, grok: 7 },
    ratingNote: {
      he: 'ChatGPT מכיר היטב פורמטים ויראליים של רשתות חברתיות',
      en: 'ChatGPT is very fluent in viral social-media post formats',
    },
  },

  // ── Marketing & Sales ────────────────────────────────────────────────
  {
    id: 'marketing-ad-copy',
    categoryId: 'marketing',
    featured: true,
    title: { he: 'קופי למודעת פרסום', en: 'Ad copy that converts' },
    text: {
      he: 'כתוב 5 גרסאות קופי למודעת [פייסבוק/גוגל] עבור [המוצר/השירות]. קהל היעד: [קהל]. הכאב המרכזי שהמוצר פותר: [כאב]. כל גרסה: כותרת עד 40 תווים + טקסט עד 125 תווים + קריאה לפעולה. גוון בין גישות: רגש, היגיון, דחיפות, הוכחה חברתית וסקרנות.',
      en: 'Write 5 ad copy variants for a [Facebook/Google] ad promoting [product/service]. Target audience: [audience]. Core pain it solves: [pain point]. Each variant: headline up to 40 chars + body up to 125 chars + CTA. Vary the angles: emotion, logic, urgency, social proof and curiosity.',
    },
    tags: { he: ['פרסום', 'קופי'], en: ['ads', 'copywriting'] },
    modelRatings: { claude: 8, chatgpt: 9, gemini: 7, grok: 7 },
    ratingNote: {
      he: 'ChatGPT מהיר ומגוון בהפקת וריאציות קופי קצרות',
      en: 'ChatGPT is fast and versatile at generating short copy variations',
    },
  },
  {
    id: 'marketing-landing',
    categoryId: 'marketing',
    title: { he: 'טקסט לדף נחיתה', en: 'Landing page copy' },
    text: {
      he: 'כתוב טקסט מלא לדף נחיתה עבור [המוצר/השירות]. כלול: כותרת ראשית ממוקדת תועלת, תת-כותרת, 3–4 סעיפי יתרונות עם כותרות קצרות, פסקת "איך זה עובד" ב-3 שלבים, 2 עדויות לקוח לדוגמה, טיפול ב-3 התנגדויות נפוצות, וקריאה לפעולה שחוזרת פעמיים. קהל היעד: [קהל].',
      en: 'Write full landing page copy for [product/service]. Include: benefit-driven headline, subheadline, 3–4 benefit blocks with short titles, a 3-step "how it works" section, 2 sample testimonials, answers to 3 common objections, and a CTA repeated twice. Target audience: [audience].',
    },
    tags: { he: ['דף נחיתה', 'המרות'], en: ['landing page', 'conversion'] },
    modelRatings: { claude: 9, chatgpt: 8, gemini: 7, grok: 6 },
    ratingNote: {
      he: 'Claude בונה עמוד שלם וקוהרנטי עם מסר אחיד לכל אורכו',
      en: 'Claude builds a coherent full page with one unified message throughout',
    },
  },
  {
    id: 'marketing-social-calendar',
    categoryId: 'marketing',
    title: { he: 'לוח תוכן חודשי לרשתות', en: 'Monthly social content calendar' },
    text: {
      he: 'בנה לוח תוכן חודשי (12 פוסטים, 3 בשבוע) עבור [העסק] ב[אינסטגרם]. חלק את הפוסטים: 40% ערך מקצועי, 30% מאחורי הקלעים/אישי, 20% הוכחה חברתית, 10% מכירתי. לכל פוסט: יום, רעיון בשורה אחת, פורמט מומלץ (רילס/קרוסלה/סטורי) ושורת פתיחה.',
      en: 'Build a monthly content calendar (12 posts, 3 per week) for [business] on [Instagram]. Split: 40% professional value, 30% behind-the-scenes/personal, 20% social proof, 10% promotional. For each post: day, one-line idea, recommended format (reel/carousel/story) and an opening line.',
    },
    tags: { he: ['תוכן', 'אינסטגרם'], en: ['content', 'instagram'] },
    modelRatings: { claude: 8, chatgpt: 9, gemini: 7, grok: 7 },
    ratingNote: {
      he: 'ChatGPT מצוין בברינסטורמינג מהיר של רעיונות תוכן מגוונים',
      en: 'ChatGPT shines at fast brainstorming of varied content ideas',
    },
  },
  {
    id: 'marketing-cold-email',
    categoryId: 'marketing',
    title: { he: 'מייל קר ללקוח פוטנציאלי', en: 'Cold outreach email' },
    text: {
      he: 'כתוב מייל קר קצר (עד 120 מילים) ללקוח פוטנציאלי בתפקיד [תפקיד] בחברת [סוג חברה]. אני מציע: [ההצעה שלי]. פתח במשפט מותאם אישית על [משהו רלוונטי אליהם], הצג את הערך בשורה אחת, הוסף הוכחה קצרה, וסיים בבקשה קטנה וקלה להיענות. כתוב גם 3 שורות נושא לבדיקת A/B.',
      en: 'Write a short cold email (under 120 words) to a prospect who is a [role] at a [company type]. My offer: [my offer]. Open with a personalized line about [something relevant to them], state the value in one sentence, add brief proof, and close with a small, easy-to-say-yes ask. Also write 3 subject lines for A/B testing.',
    },
    tags: { he: ['מכירות', 'אימייל'], en: ['sales', 'email'] },
    modelRatings: { claude: 9, chatgpt: 8, gemini: 7, grok: 6 },
    ratingNote: {
      he: 'Claude כותב מיילים אנושיים שלא נשמעים כמו תבנית',
      en: 'Claude writes human-sounding emails that don’t feel templated',
    },
  },
  {
    id: 'marketing-competitor',
    categoryId: 'marketing',
    title: { he: 'ניתוח מתחרים', en: 'Competitor analysis' },
    text: {
      he: 'בצע ניתוח מתחרים עבור [העסק שלי] בתחום [התחום]. המתחרים: [מתחרה 1, מתחרה 2, מתחרה 3]. השווה: מיצוב, תמחור, קהל יעד, ערוצי שיווק וחוזקות/חולשות. הצג בטבלה, וסכם ב-3 הזדמנויות בידול קונקרטיות עבורי. אם יש לך מידע עדכני מהרשת — השתמש בו.',
      en: 'Run a competitor analysis for [my business] in the [industry] space. Competitors: [competitor 1, competitor 2, competitor 3]. Compare: positioning, pricing, target audience, marketing channels and strengths/weaknesses. Present as a table, and end with 3 concrete differentiation opportunities for me. Use up-to-date web info if available.',
    },
    tags: { he: ['אסטרטגיה', 'מחקר'], en: ['strategy', 'research'] },
    modelRatings: { claude: 7, chatgpt: 8, gemini: 9, grok: 8 },
    ratingNote: {
      he: 'Gemini חזק במחקר עם מידע עדכני מחיפוש גוגל',
      en: 'Gemini is strong at research backed by fresh Google Search data',
    },
  },

  // ── Business & Management ────────────────────────────────────────────
  {
    id: 'business-plan',
    categoryId: 'business',
    featured: true,
    title: { he: 'תוכנית עסקית מקוצרת', en: 'One-page business plan' },
    text: {
      he: 'בנה תוכנית עסקית מקוצרת בעמוד אחד עבור [הרעיון העסקי]. כלול: הצעת ערך בשורה אחת, קהל יעד וגודל שוק משוער, מודל הכנסות, 3 ערוצי שיווק ראשונים, מבנה עלויות עיקרי, יעדים ל-90 יום, ו-3 סיכונים מרכזיים עם דרך התמודדות לכל אחד. היה תמציתי וקונקרטי.',
      en: 'Create a one-page business plan for [business idea]. Include: one-line value proposition, target audience and rough market size, revenue model, first 3 marketing channels, main cost structure, 90-day goals, and 3 key risks each with a mitigation. Be concise and concrete.',
    },
    tags: { he: ['תוכנית עסקית', 'יזמות'], en: ['business plan', 'startup'] },
    modelRatings: { claude: 9, chatgpt: 8, gemini: 8, grok: 7 },
    ratingNote: {
      he: 'Claude מנתח לעומק ומחבר בין חלקי התוכנית באופן עקבי',
      en: 'Claude reasons deeply and keeps all plan sections consistent',
    },
  },
  {
    id: 'business-email-reply',
    categoryId: 'business',
    title: { he: 'ניסוח מייל עדין למצב רגיש', en: 'Tactful email for a sensitive situation' },
    text: {
      he: 'נסח עבורי מייל מקצועי ועדין. הסיטואציה: [תאר את המצב, למשל: לקוח שלא שילם / דחיית בקשה של עובד / התנצלות על טעות]. המטרה שלי: [מה אני רוצה להשיג]. שמור על טון מכבד אך ברור, הימנע מהאשמות, והצע צעד קדימה קונקרטי. תן 2 גרסאות: מרוככת ותקיפה יותר.',
      en: 'Draft a professional, tactful email for me. Situation: [describe it, e.g., client hasn’t paid / declining an employee request / apologizing for a mistake]. My goal: [what I want to achieve]. Keep the tone respectful but clear, avoid blame, and propose a concrete next step. Give 2 versions: softer and firmer.',
    },
    tags: { he: ['אימייל', 'תקשורת'], en: ['email', 'communication'] },
    modelRatings: { claude: 9, chatgpt: 8, gemini: 7, grok: 6 },
    ratingNote: {
      he: 'Claude רגיש לניואנסים בין-אישיים ולטון מדויק',
      en: 'Claude is highly attuned to interpersonal nuance and precise tone',
    },
  },
  {
    id: 'business-meeting-summary',
    categoryId: 'business',
    title: { he: 'סיכום פגישה למשימות', en: 'Meeting notes to action items' },
    text: {
      he: 'לפניך תמלול/רישום חופשי של פגישה. הפוך אותו לסיכום מסודר: 1) החלטות שהתקבלו, 2) משימות — לכל משימה אחראי ותאריך יעד (אם צוין), 3) נושאים פתוחים לפגישה הבאה. היה נאמן למקור ואל תמציא פרטים.\n\nהתמלול:\n[הדבק כאן]',
      en: 'Below are raw meeting notes/transcript. Turn them into a clean summary: 1) decisions made, 2) action items — each with an owner and due date (if mentioned), 3) open topics for the next meeting. Stay faithful to the source and do not invent details.\n\nNotes:\n[paste here]',
    },
    tags: { he: ['סיכום', 'פגישות'], en: ['summary', 'meetings'] },
    modelRatings: { claude: 9, chatgpt: 8, gemini: 8, grok: 6 },
    ratingNote: {
      he: 'Claude מדויק בעיבוד מסמכים ארוכים בלי להמציא פרטים',
      en: 'Claude is accurate on long documents without inventing details',
    },
  },
  {
    id: 'business-decision',
    categoryId: 'business',
    title: { he: 'קבלת החלטה עסקית', en: 'Business decision framework' },
    text: {
      he: 'עזור לי לקבל החלטה עסקית. הדילמה: [תאר את ההחלטה והאפשרויות]. הקשר רלוונטי: [תקציב, לוח זמנים, אילוצים]. נתח כל אפשרות לפי: עלות, סיכון, פוטנציאל, והפיכות ההחלטה. שאל אותי עד 3 שאלות הבהרה אם חסר מידע קריטי, ואז תן המלצה מנומקת אחת.',
      en: 'Help me make a business decision. The dilemma: [describe the decision and options]. Relevant context: [budget, timeline, constraints]. Analyze each option by: cost, risk, upside, and reversibility. Ask me up to 3 clarifying questions if critical info is missing, then give one reasoned recommendation.',
    },
    tags: { he: ['החלטות', 'אסטרטגיה'], en: ['decisions', 'strategy'] },
    modelRatings: { claude: 9, chatgpt: 8, gemini: 8, grok: 7 },
    ratingNote: {
      he: 'Claude מוביל בחשיבה אנליטית רב-שלבית ושקילת צדדים',
      en: 'Claude leads at multi-step analytical reasoning and weighing trade-offs',
    },
  },
  {
    id: 'business-job-posting',
    categoryId: 'business',
    title: { he: 'מודעת דרושים אפקטיבית', en: 'Effective job posting' },
    text: {
      he: 'כתוב מודעת דרושים לתפקיד [שם התפקיד] בחברת [תיאור קצר של החברה]. כלול: פסקת פתיחה שמוכרת את החברה והתפקיד, 5–6 תחומי אחריות, 4–5 דרישות חובה (בלי לנפח), 2–3 יתרונות, ומה אנחנו מציעים. טון: [ישיר וחברי]. הימנע מקלישאות כמו "משפחה" ו"כוכב/ת".',
      en: 'Write a job posting for a [role title] at [short company description]. Include: an opening paragraph that sells the company and role, 5–6 responsibilities, 4–5 must-have requirements (no padding), 2–3 nice-to-haves, and what we offer. Tone: [direct and friendly]. Avoid clichés like "family" and "rockstar".',
    },
    tags: { he: ['גיוס', 'HR'], en: ['hiring', 'HR'] },
    modelRatings: { claude: 9, chatgpt: 8, gemini: 7, grok: 6 },
    ratingNote: {
      he: 'Claude כותב טקסט מגייס טבעי בלי ניסוחים רובוטיים',
      en: 'Claude writes natural recruiting copy without robotic phrasing',
    },
  },

  // ── Code & Development ───────────────────────────────────────────────
  {
    id: 'coding-review',
    categoryId: 'coding',
    featured: true,
    title: { he: 'ביקורת קוד מקצועית', en: 'Professional code review' },
    text: {
      he: 'בצע ביקורת קוד על הקטע הבא. חפש: באגים ומקרי קצה, בעיות אבטחה, בעיות ביצועים, וקוד שאפשר לפשט. דרג כל ממצא לפי חומרה (קריטי/בינוני/קל) והצע תיקון קונקרטי עם קוד. בסוף, ציין גם מה כתוב טוב.\n\nשפה: [שפת התכנות]\n\n```\n[הדבק קוד כאן]\n```',
      en: 'Review the following code. Look for: bugs and edge cases, security issues, performance problems, and code that can be simplified. Rate each finding by severity (critical/medium/minor) and propose a concrete fix with code. Finally, note what is done well.\n\nLanguage: [programming language]\n\n```\n[paste code here]\n```',
    },
    tags: { he: ['קוד', 'ביקורת'], en: ['code', 'review'] },
    modelRatings: { claude: 10, chatgpt: 8, gemini: 8, grok: 7 },
    ratingNote: {
      he: 'Claude נחשב למוביל בעולם בקוד — מדויק בבאגים ובמקרי קצה',
      en: 'Claude is considered the leading coding model — sharp on bugs and edge cases',
    },
  },
  {
    id: 'coding-debug',
    categoryId: 'coding',
    title: { he: 'איתור ותיקון באג', en: 'Debug an error' },
    text: {
      he: 'אני מקבל שגיאה בקוד שלי. השגיאה המלאה:\n[הדבק את הודעת השגיאה]\n\nהקוד הרלוונטי:\n```\n[הדבק קוד]\n```\n\nמה ניסיתי כבר: [מה בדקת]. אבחן את שורש הבעיה צעד-צעד, הסבר למה זה קורה, והצע תיקון מלא. אם יש כמה סיבות אפשריות — דרג אותן מהסבירה ביותר.',
      en: 'I’m getting an error in my code. Full error:\n[paste the error message]\n\nRelevant code:\n```\n[paste code]\n```\n\nWhat I’ve tried: [what you checked]. Diagnose the root cause step by step, explain why it happens, and provide a complete fix. If several causes are possible, rank them by likelihood.',
    },
    tags: { he: ['דיבוג', 'שגיאות'], en: ['debugging', 'errors'] },
    modelRatings: { claude: 10, chatgpt: 8, gemini: 8, grok: 7 },
    ratingNote: {
      he: 'Claude מצטיין באבחון שורש בעיה שיטתי בקוד',
      en: 'Claude excels at systematic root-cause diagnosis in code',
    },
  },
  {
    id: 'coding-feature',
    categoryId: 'coding',
    title: { he: 'בניית פיצ׳ר מאפס', en: 'Build a feature from scratch' },
    text: {
      he: 'כתוב עבורי [תיאור הפיצ׳ר, למשל: טופס הרשמה עם ולידציה] ב[שפה/פריימוורק]. דרישות: [פרט דרישות]. כתוב קוד מלא ועובד כולל טיפול בשגיאות ומקרי קצה, הוסף הערות רק במקומות לא מובנים מאליהם, וצרף בסוף הסבר קצר על מבנה הפתרון והנחות שהנחת.',
      en: 'Build [feature description, e.g., a signup form with validation] in [language/framework]. Requirements: [list requirements]. Write complete working code including error handling and edge cases, comment only where non-obvious, and end with a short explanation of the solution structure and assumptions you made.',
    },
    tags: { he: ['פיתוח', 'קוד'], en: ['development', 'code'] },
    modelRatings: { claude: 10, chatgpt: 8, gemini: 8, grok: 7 },
    ratingNote: {
      he: 'Claude כותב קוד שלם ועובד עם טיפול במקרי קצה',
      en: 'Claude writes complete working code with edge cases handled',
    },
  },
  {
    id: 'coding-explain',
    categoryId: 'coding',
    title: { he: 'הסבר קוד לא מוכר', en: 'Explain unfamiliar code' },
    text: {
      he: 'הסבר לי את הקוד הבא. רמת הידע שלי: [מתחיל/בינוני/מתקדם]. תחילה תאר בפסקה מה הקוד עושה בגדול, אחר כך עבור עליו חלק-חלק והסבר את הלוגיקה, ולבסוף ציין דפוסי תכנות שכדאי להכיר מתוכו ומלכודות אפשריות.\n\n```\n[הדבק קוד כאן]\n```',
      en: 'Explain the following code to me. My level: [beginner/intermediate/advanced]. First describe in one paragraph what it does overall, then walk through it section by section explaining the logic, and finally point out programming patterns worth knowing and potential pitfalls.\n\n```\n[paste code here]\n```',
    },
    tags: { he: ['לימוד', 'קוד'], en: ['learning', 'code'] },
    modelRatings: { claude: 9, chatgpt: 9, gemini: 8, grok: 7 },
    ratingNote: {
      he: 'Claude ו-ChatGPT שניהם מסבירים קוד ברור ומדורג לפי רמה',
      en: 'Claude and ChatGPT both explain code clearly, adapted to your level',
    },
  },
  {
    id: 'coding-sql',
    categoryId: 'coding',
    title: { he: 'כתיבת שאילתת SQL', en: 'Write an SQL query' },
    text: {
      he: 'כתוב שאילתת SQL עבור: [מה אתה רוצה לשלוף]. מבנה הטבלאות:\n[פרט טבלאות ועמודות]\n\nסוג בסיס הנתונים: [PostgreSQL/MySQL]. כתוב את השאילתה, הסבר בקצרה כל חלק, וציין אם יש אינדקס שכדאי להוסיף לביצועים.',
      en: 'Write an SQL query for: [what you want to retrieve]. Table structure:\n[list tables and columns]\n\nDatabase: [PostgreSQL/MySQL]. Write the query, briefly explain each part, and note any index worth adding for performance.',
    },
    tags: { he: ['SQL', 'נתונים'], en: ['SQL', 'data'] },
    modelRatings: { claude: 9, chatgpt: 8, gemini: 8, grok: 7 },
    ratingNote: {
      he: 'Claude מדייק בלוגיקת שאילתות מורכבות וב-JOINs',
      en: 'Claude is precise with complex query logic and JOINs',
    },
  },

  // ── Learning & Knowledge ─────────────────────────────────────────────
  {
    id: 'learning-explain-simple',
    categoryId: 'learning',
    featured: true,
    title: { he: 'הסבר פשוט לנושא מורכב', en: 'Explain a complex topic simply' },
    text: {
      he: 'הסבר לי את הנושא [הנושא] בשלוש רמות: 1) כמו לילד בן 10, 2) כמו לסטודנט מתחיל, 3) כמו לאיש מקצוע מתחום אחר. השתמש באנלוגיה מחיי היומיום בכל רמה, וסיים ב-3 שאלות שכדאי לי לשאול כדי להעמיק.',
      en: 'Explain [topic] at three levels: 1) like I’m 10 years old, 2) like a first-year student, 3) like a professional from another field. Use an everyday analogy at each level, and end with 3 questions I should ask to go deeper.',
    },
    tags: { he: ['הסבר', 'לימוד'], en: ['explanation', 'learning'] },
    modelRatings: { claude: 9, chatgpt: 9, gemini: 8, grok: 7 },
    ratingNote: {
      he: 'Claude ו-ChatGPT מצוינים בהסברים מדורגים עם אנלוגיות',
      en: 'Claude and ChatGPT are both excellent at layered explanations with analogies',
    },
  },
  {
    id: 'learning-study-plan',
    categoryId: 'learning',
    title: { he: 'תוכנית לימוד אישית', en: 'Personal study plan' },
    text: {
      he: 'בנה לי תוכנית לימוד ל[מיומנות/נושא] מרמה [מתחיל] עד רמה [עבודה מעשית]. הזמן הפנוי שלי: [X שעות בשבוע] למשך [X שבועות]. חלק לשבועות, לכל שבוע: נושאים, תרגול מעשי אחד, ודרך לבדוק שהבנתי. ציין 2–3 משאבי לימוד מומלצים לכל שלב.',
      en: 'Build me a study plan for [skill/topic] from [beginner] level to [job-ready]. My available time: [X hours per week] for [X weeks]. Break it into weeks; for each week: topics, one hands-on exercise, and a way to test my understanding. Suggest 2–3 learning resources per stage.',
    },
    tags: { he: ['לימוד', 'תכנון'], en: ['study', 'planning'] },
    modelRatings: { claude: 9, chatgpt: 8, gemini: 8, grok: 6 },
    ratingNote: {
      he: 'Claude בונה תוכניות מובנות ומציאותיות לפי הזמן שלך',
      en: 'Claude builds structured, realistic plans around your time budget',
    },
  },
  {
    id: 'learning-summarize',
    categoryId: 'learning',
    title: { he: 'סיכום חומר לימוד', en: 'Summarize study material' },
    text: {
      he: 'סכם את החומר הבא לקראת מבחן. צור: 1) סיכום תמציתי בנקודות לפי נושאים, 2) רשימת מושגי מפתח עם הגדרה של שורה, 3) 5 שאלות תרגול ברמת המבחן עם תשובות בסוף. אל תשמיט נוסחאות או תאריכים חשובים.\n\nהחומר:\n[הדבק כאן]',
      en: 'Summarize the following material for an exam. Produce: 1) a concise bullet summary by topic, 2) key terms with one-line definitions, 3) 5 exam-level practice questions with answers at the end. Do not omit important formulas or dates.\n\nMaterial:\n[paste here]',
    },
    tags: { he: ['סיכום', 'מבחן'], en: ['summary', 'exam'] },
    modelRatings: { claude: 9, chatgpt: 8, gemini: 9, grok: 6 },
    ratingNote: {
      he: 'Claude ו-Gemini חזקים בעיבוד חומר ארוך — ל-Gemini חלון הקשר ענק',
      en: 'Claude and Gemini handle long material well — Gemini has a huge context window',
    },
  },
  {
    id: 'learning-language',
    categoryId: 'learning',
    title: { he: 'תרגול שפה זרה בשיחה', en: 'Language practice conversation' },
    text: {
      he: 'בוא נתרגל [אנגלית] בשיחה. הרמה שלי: [בינונית]. נהל איתי שיחה על [נושא יומיומי], דבר ברמה מעט מעל שלי, ותקן אותי בעדינות: אחרי כל הודעה שלי, ציין בסוגריים תיקון אחד חשוב (אם יש) והמשך בשיחה. כל 5 הודעות — סכם את הטעויות החוזרות שלי.',
      en: 'Let’s practice [Spanish] through conversation. My level: [intermediate]. Chat with me about [an everyday topic], speak slightly above my level, and correct me gently: after each of my messages, add one key correction in brackets (if needed) and keep the conversation going. Every 5 messages, summarize my recurring mistakes.',
    },
    tags: { he: ['שפות', 'תרגול'], en: ['languages', 'practice'] },
    modelRatings: { claude: 9, chatgpt: 9, gemini: 8, grok: 7 },
    ratingNote: {
      he: 'ChatGPT ו-Claude שניהם מצוינים לשיחה מתמשכת עם תיקונים',
      en: 'ChatGPT and Claude are both great at sustained conversation with corrections',
    },
  },
  {
    id: 'learning-research',
    categoryId: 'learning',
    title: { he: 'מחקר נושא עדכני', en: 'Research a current topic' },
    text: {
      he: 'אני צריך תמונת מצב עדכנית על [הנושא]. חפש מידע עדכני ככל האפשר וסכם: מה קרה לאחרונה, מה המגמות המרכזיות, מי השחקנים החשובים, ומה צפוי בהמשך. ציין תאריכים ומקורות ליד כל טענה מרכזית, והפרד בין עובדות מבוססות לספקולציות.',
      en: 'I need an up-to-date picture of [topic]. Search for the freshest information available and summarize: recent developments, key trends, main players, and what’s expected next. Attach dates and sources to every major claim, and separate established facts from speculation.',
    },
    tags: { he: ['מחקר', 'חדשות'], en: ['research', 'news'] },
    modelRatings: { claude: 7, chatgpt: 8, gemini: 9, grok: 9 },
    ratingNote: {
      he: 'Gemini ו-Grok מחוברים למידע חי — גוגל ו-X בזמן אמת',
      en: 'Gemini and Grok tap live data — Google Search and real-time X',
    },
  },

  // ── Productivity ─────────────────────────────────────────────────────
  {
    id: 'productivity-day-plan',
    categoryId: 'productivity',
    featured: true,
    title: { he: 'תכנון יום עמוס', en: 'Plan an overloaded day' },
    text: {
      he: 'עזור לי לתכנן את היום. המשימות שלי: [רשימת משימות]. אילוצים קבועים: [פגישות/איסוף ילדים וכו\']. שעות האנרגיה הטובות שלי: [בוקר/ערב]. סדר את המשימות לפי דחיפות וחשיבות, שבץ אותן בלוח זמנים מציאותי עם הפסקות, וציין אילו משימות כדאי לדחות למחר ולמה.',
      en: 'Help me plan my day. My tasks: [task list]. Fixed constraints: [meetings/school pickup etc.]. My peak energy hours: [morning/evening]. Sort tasks by urgency and importance, place them into a realistic schedule with breaks, and note which tasks should move to tomorrow and why.',
    },
    tags: { he: ['תכנון', 'זמן'], en: ['planning', 'time'] },
    modelRatings: { claude: 9, chatgpt: 8, gemini: 8, grok: 6 },
    ratingNote: {
      he: 'Claude שוקל אילוצים מרובים ובונה סדר יום מציאותי',
      en: 'Claude juggles multiple constraints into a realistic schedule',
    },
  },
  {
    id: 'productivity-prioritize',
    categoryId: 'productivity',
    title: { he: 'תעדוף לפי מטריצת אייזנהאואר', en: 'Eisenhower matrix prioritization' },
    text: {
      he: 'סדר את המשימות הבאות במטריצת אייזנהאואר (דחוף/חשוב). לכל משימה קבע רביע והסבר בשורה אחת למה. אחר כך: תן לי את 3 המשימות שכדאי להתחיל בהן היום, משימה אחת שכדאי להאציל, ומשימה אחת שאפשר פשוט למחוק.\n\nהמשימות:\n[רשימת משימות]',
      en: 'Sort the following tasks into an Eisenhower matrix (urgent/important). Assign each task a quadrant with a one-line reason. Then: give me the 3 tasks to start today, one task to delegate, and one task to simply delete.\n\nTasks:\n[task list]',
    },
    tags: { he: ['תעדוף', 'משימות'], en: ['priorities', 'tasks'] },
    modelRatings: { claude: 9, chatgpt: 8, gemini: 7, grok: 6 },
    ratingNote: {
      he: 'Claude מנמק תעדוף בצורה חדה ולא גנרית',
      en: 'Claude gives sharp, non-generic prioritization reasoning',
    },
  },
  {
    id: 'productivity-habit',
    categoryId: 'productivity',
    title: { he: 'בניית הרגל חדש', en: 'Build a new habit' },
    text: {
      he: 'אני רוצה לבנות הרגל של [ההרגל]. בנה לי תוכנית 30 יום בשיטת הרגלים זעירים: התחל מגרסה של 2 דקות, הגדר טריגר קבוע (אחרי [פעולה קיימת ביום שלי]), מדרג עלייה שבועי, ודרך פשוטה לעקוב. הוסף גם: 3 מכשולים צפויים ותגובה מוכנה מראש לכל אחד.',
      en: 'I want to build a habit of [habit]. Create a 30-day plan using tiny habits: start with a 2-minute version, set a fixed trigger (after [an existing daily action]), a weekly ramp-up, and a simple way to track. Also include: 3 likely obstacles with a pre-planned response for each.',
    },
    tags: { he: ['הרגלים', 'התמדה'], en: ['habits', 'consistency'] },
    modelRatings: { claude: 8, chatgpt: 9, gemini: 7, grok: 6 },
    ratingNote: {
      he: 'ChatGPT נהדר כמאמן אישי יומיומי ופרקטי',
      en: 'ChatGPT works great as a practical everyday personal coach',
    },
  },
  {
    id: 'productivity-inbox',
    categoryId: 'productivity',
    title: { he: 'ניסוח תשובות מהירות למיילים', en: 'Rapid email replies' },
    text: {
      he: 'לפניך [3] מיילים שאני צריך לענות עליהם. נסח לכל אחד תשובה קצרה ומקצועית לפי הכוונה שציינתי. שמור על הטון שלי: [ענייני וחם]. אם חסר לי מידע כדי לענות — נסח שאלת הבהרה במקום תשובה.\n\nמייל 1: [תוכן] | הכוונה שלי: [לאשר/לדחות/לבקש פרטים]\nמייל 2: [תוכן] | הכוונה שלי: [...]\nמייל 3: [תוכן] | הכוונה שלי: [...]',
      en: 'Here are [3] emails I need to answer. Draft a short professional reply to each based on my stated intent. Keep my tone: [businesslike and warm]. If information is missing to reply properly, draft a clarifying question instead.\n\nEmail 1: [content] | My intent: [approve/decline/ask for details]\nEmail 2: [content] | My intent: [...]\nEmail 3: [content] | My intent: [...]',
    },
    tags: { he: ['אימייל', 'זמן'], en: ['email', 'time'] },
    modelRatings: { claude: 9, chatgpt: 8, gemini: 8, grok: 6 },
    ratingNote: {
      he: 'Claude קולע לטון אישי ומנסח תשובות שנשמעות כמוך',
      en: 'Claude nails personal tone — replies that sound like you',
    },
  },
  {
    id: 'productivity-week-review',
    categoryId: 'productivity',
    title: { he: 'סיכום שבוע ותכנון הבא', en: 'Weekly review & next-week plan' },
    text: {
      he: 'בוא נעשה סיכום שבועי. שאל אותי בזו אחר זו: 1) מה השגתי השבוע? 2) מה לא הספקתי ולמה? 3) מה גזל ממני הכי הרבה זמן? 4) מה המשימה החשובה ביותר לשבוע הבא? אחרי התשובות שלי, סכם תובנות ובנה לי 3 יעדים ממוקדים לשבוע הקרוב.',
      en: 'Let’s do a weekly review. Ask me one question at a time: 1) What did I accomplish this week? 2) What didn’t get done and why? 3) What consumed the most time? 4) What’s the single most important task next week? After my answers, summarize insights and set 3 focused goals for the coming week.',
    },
    tags: { he: ['רפלקציה', 'תכנון'], en: ['reflection', 'planning'] },
    modelRatings: { claude: 9, chatgpt: 8, gemini: 7, grok: 6 },
    ratingNote: {
      he: 'Claude מנהל שיחה מעמיקה שלב-אחר-שלב ומסכם בחדות',
      en: 'Claude runs a thoughtful step-by-step dialogue and synthesizes sharply',
    },
  },

  // ── Image Generation ─────────────────────────────────────────────────
  {
    id: 'images-product',
    categoryId: 'images',
    featured: true,
    title: { he: 'תמונת מוצר מקצועית', en: 'Professional product shot' },
    text: {
      he: 'צור תמונת מוצר מקצועית של [המוצר] על רקע [צבע/סגנון]. תאורת סטודיו רכה, צל עדין, זווית [שלושת-רבעי], סגנון צילום מסחרי נקי לחנות אונליין. פוקוס חד על המוצר, רזולוציה גבוהה, בלי טקסט ובלי לוגו.',
      en: 'Create a professional product shot of [product] on a [color/style] background. Soft studio lighting, subtle shadow, [three-quarter] angle, clean commercial e-commerce photography style. Sharp focus on the product, high resolution, no text and no logos.',
    },
    tags: { he: ['מוצר', 'צילום'], en: ['product', 'photography'] },
    modelRatings: { claude: 2, chatgpt: 9, gemini: 9, grok: 8 },
    ratingNote: {
      he: 'ChatGPT (עם יצירת תמונות מובנית) ו-Gemini מייצרים תמונות — Claude לא מייצר תמונות',
      en: 'ChatGPT (built-in image generation) and Gemini create images — Claude does not generate images',
    },
  },
  {
    id: 'images-logo',
    categoryId: 'images',
    title: { he: 'קונספט לוגו לעסק', en: 'Business logo concept' },
    text: {
      he: 'עצב קונספט לוגו עבור [שם העסק], עסק בתחום [התחום]. סגנון: [מינימליסטי/מודרני], פלטת צבעים: [2–3 צבעים], וייב: [אמין ומקצועי]. לוגו וקטורי נקי על רקע לבן, בלי גרדיאנטים מורכבים, שיישאר קריא גם בגודל קטן.',
      en: 'Design a logo concept for [business name], a [industry] business. Style: [minimalist/modern], color palette: [2–3 colors], vibe: [trustworthy and professional]. Clean vector logo on a white background, no complex gradients, must stay legible at small sizes.',
    },
    tags: { he: ['לוגו', 'מיתוג'], en: ['logo', 'branding'] },
    modelRatings: { claude: 2, chatgpt: 9, gemini: 8, grok: 8 },
    ratingNote: {
      he: 'ChatGPT מוביל בעיצוב גרפי עם טקסט מדויק בתמונות',
      en: 'ChatGPT leads at graphic design with accurate in-image text',
    },
  },
  {
    id: 'images-social',
    categoryId: 'images',
    title: { he: 'גרפיקה לפוסט ברשתות', en: 'Social media graphic' },
    text: {
      he: 'צור גרפיקה לפוסט [אינסטגרם מרובע] בנושא [הנושא]. סגנון: [מודרני ונקי], צבעי מותג: [צבעים], תחושה: [אנרגטית]. השאר שטח נקי בחלק ה[עליון] לטקסט שיתווסף אחר כך. קומפוזיציה מאוזנת שמושכת עין בפיד.',
      en: 'Create a graphic for a [square Instagram] post about [topic]. Style: [modern and clean], brand colors: [colors], mood: [energetic]. Leave clear space at the [top] for text to be added later. Balanced composition that stands out in a feed.',
    },
    tags: { he: ['רשתות', 'גרפיקה'], en: ['social', 'graphics'] },
    modelRatings: { claude: 2, chatgpt: 9, gemini: 9, grok: 8 },
    ratingNote: {
      he: 'ChatGPT ו-Gemini חזקים בגרפיקה שיווקית לרשתות',
      en: 'ChatGPT and Gemini are strong at marketing graphics for social',
    },
  },
  {
    id: 'images-illustration',
    categoryId: 'images',
    title: { he: 'איור בסגנון מותאם', en: 'Custom-style illustration' },
    text: {
      he: 'צור איור של [הסצנה/הדמות] בסגנון [אקוורל / פלט שטוח / קומיקס / תלת-ממד חמוד]. פלטת צבעים: [חמה/קרה], תאורה: [רכה], אווירה: [שלווה]. קומפוזיציה ממורכזת, רקע פשוט שלא גונב פוקוס, מתאים ל[שימוש: ספר ילדים / מצגת / אתר].',
      en: 'Create an illustration of [scene/character] in a [watercolor / flat / comic / cute 3D] style. Color palette: [warm/cool], lighting: [soft], mood: [calm]. Centered composition, simple background that doesn’t steal focus, suitable for [use: children’s book / presentation / website].',
    },
    tags: { he: ['איור', 'אמנות'], en: ['illustration', 'art'] },
    modelRatings: { claude: 2, chatgpt: 9, gemini: 9, grok: 8 },
    ratingNote: {
      he: 'ChatGPT ו-Gemini מובילים במגוון סגנונות איור',
      en: 'ChatGPT and Gemini lead in illustration style range',
    },
  },
  {
    id: 'images-improve-prompt',
    categoryId: 'images',
    title: { he: 'שדרוג פרומפט תמונה', en: 'Upgrade an image prompt' },
    text: {
      he: 'אני רוצה לייצר תמונה של: [תיאור חופשי שלך]. הפוך את התיאור שלי לפרומפט תמונה מקצועי ומפורט: הוסף סגנון צילום/איור, תאורה, זווית, קומפוזיציה, פלטת צבעים ואווירה. כתוב 3 גרסאות שונות של הפרומפט באנגלית, כל אחת בכיוון סגנוני אחר.',
      en: 'I want to generate an image of: [your rough description]. Turn my description into a professional, detailed image prompt: add photography/illustration style, lighting, angle, composition, color palette and mood. Write 3 different versions of the prompt, each in a different stylistic direction.',
    },
    tags: { he: ['פרומפטים', 'תמונות'], en: ['prompting', 'images'] },
    modelRatings: { claude: 9, chatgpt: 8, gemini: 8, grok: 7 },
    ratingNote: {
      he: 'כאן דווקא Claude — כתיבת הפרומפט עצמו היא משימת ניסוח',
      en: 'Here Claude wins — writing the prompt itself is a wordsmithing task',
    },
  },

  // ── Personal & Everyday ──────────────────────────────────────────────
  {
    id: 'personal-meal-plan',
    categoryId: 'personal',
    featured: true,
    title: { he: 'תפריט שבועי לפי מה שיש בבית', en: 'Weekly menu from what’s at home' },
    text: {
      he: 'בנה לי תפריט ערב שבועי (5 ימים) למשפחה של [4]. העדפות ואילוצים: [צמחוני / בלי גלוטן / ילדים בררנים]. זמן בישול מקסימלי: [30 דקות]. מצרכים שכבר יש לי: [רשימה]. לכל יום: שם המנה, זמן הכנה, ומצרכים חסרים. בסוף צרף רשימת קניות מרוכזת לפי מחלקות בסופר.',
      en: 'Build a weekly dinner menu (5 days) for a family of [4]. Preferences and constraints: [vegetarian / gluten-free / picky kids]. Max cooking time: [30 minutes]. Ingredients I already have: [list]. For each day: dish name, prep time, and missing ingredients. End with a consolidated shopping list grouped by supermarket section.',
    },
    tags: { he: ['בישול', 'משפחה'], en: ['cooking', 'family'] },
    modelRatings: { claude: 8, chatgpt: 9, gemini: 8, grok: 6 },
    ratingNote: {
      he: 'ChatGPT מהיר ופרקטי למשימות יומיומיות כאלה',
      en: 'ChatGPT is fast and practical for everyday tasks like this',
    },
  },
  {
    id: 'personal-workout',
    categoryId: 'personal',
    title: { he: 'תוכנית אימונים אישית', en: 'Personal workout plan' },
    text: {
      he: 'בנה לי תוכנית אימונים ל[חודש]. המטרה: [חיטוב/כוח/סיבולת]. הרמה שלי: [מתחיל], ציוד זמין: [משקולות בבית / חדר כושר / בלי ציוד], זמן: [3 אימונים בשבוע, 45 דקות]. פרט כל אימון: תרגילים, סטים, חזרות ומנוחה. כלול חימום ושחרור, והתקדמות הדרגתית משבוע לשבוע. ציין למי כדאי להתייעץ עם רופא לפני.',
      en: 'Build me a [one-month] workout plan. Goal: [toning/strength/endurance]. My level: [beginner], available equipment: [home dumbbells / gym / bodyweight only], time: [3 sessions a week, 45 minutes]. Detail each session: exercises, sets, reps and rest. Include warm-up and cool-down, and week-over-week progression. Note who should consult a doctor first.',
    },
    tags: { he: ['כושר', 'בריאות'], en: ['fitness', 'health'] },
    modelRatings: { claude: 8, chatgpt: 9, gemini: 8, grok: 6 },
    ratingNote: {
      he: 'ChatGPT מצוין כמאמן כושר יומיומי עם תוכניות ברורות',
      en: 'ChatGPT makes an excellent everyday fitness coach with clear plans',
    },
  },
  {
    id: 'personal-trip',
    categoryId: 'personal',
    title: { he: 'תכנון טיול מפורט', en: 'Detailed trip planning' },
    text: {
      he: 'תכנן לי טיול של [5 ימים] ב[יעד] בחודש [חודש]. סגנון: [רגוע עם ילדים / תרמילאי / זוגי]. תקציב: [בינוני]. בנה מסלול יומי: אטרקציות עם זמני פתיחה משוערים, המלצות אוכל מקומיות, זמני נסיעה בין נקודות, וטיפ מקומי אחד ליום. ציין מה כדאי להזמין מראש ומה המזג אוויר הצפוי.',
      en: 'Plan a [5-day] trip to [destination] in [month]. Style: [relaxed with kids / backpacking / couples]. Budget: [medium]. Build a daily itinerary: attractions with approximate opening hours, local food recommendations, travel times between stops, and one local tip per day. Note what to book in advance and the expected weather.',
    },
    tags: { he: ['טיול', 'חופשה'], en: ['travel', 'vacation'] },
    modelRatings: { claude: 7, chatgpt: 8, gemini: 9, grok: 7 },
    ratingNote: {
      he: 'Gemini עם מידע חי מגוגל — שעות פתיחה, מפות וביקורות',
      en: 'Gemini taps live Google data — opening hours, maps and reviews',
    },
  },
  {
    id: 'personal-gift',
    categoryId: 'personal',
    title: { he: 'רעיון מתנה מקורי', en: 'Original gift ideas' },
    text: {
      he: 'עזור לי למצוא מתנה ל[אמא / חבר טוב / בת זוג] לרגל [יום הולדת 50]. תחומי עניין: [רשימה]. תקציב: [עד 300 ש"ח]. מה כבר קיבל/ה בעבר: [רשימה]. הצע 7 רעיונות מדורגים מהמקורי לשמרני, לכל רעיון: למה זה מתאים דווקא לו/לה, ואיפה בערך משיגים.',
      en: 'Help me find a gift for [my mom / a close friend / my partner] for [their 50th birthday]. Their interests: [list]. Budget: [up to $80]. Gifts they already got before: [list]. Suggest 7 ideas ranked from most original to safest; for each: why it fits them specifically, and roughly where to get it.',
    },
    tags: { he: ['מתנות', 'אירועים'], en: ['gifts', 'occasions'] },
    modelRatings: { claude: 8, chatgpt: 9, gemini: 8, grok: 7 },
    ratingNote: {
      he: 'ChatGPT יצירתי ומהיר בסיעור מוחות של רעיונות',
      en: 'ChatGPT is creative and quick at brainstorming ideas',
    },
  },
  {
    id: 'personal-tough-conversation',
    categoryId: 'personal',
    title: { he: 'הכנה לשיחה קשה', en: 'Prepare for a difficult conversation' },
    text: {
      he: 'אני צריך לנהל שיחה קשה עם [בן משפחה / חבר / שכן]. הנושא: [תאר את הסיטואציה]. מה שאני רוצה להשיג: [המטרה]. ממה אני חושש: [החשש]. עזור לי: 1) לנסח פתיחה לא מתלהמת, 2) 3 נקודות מרכזיות להגיד בגובה העיניים, 3) תגובות אפשריות שלו/ה ואיך להגיב בלי הסלמה, 4) משפט סיום שמשאיר פתח להמשך.',
      en: 'I need to have a difficult conversation with [a family member / friend / neighbor]. The issue: [describe the situation]. What I want to achieve: [goal]. What I’m worried about: [concern]. Help me: 1) craft a non-confrontational opener, 2) 3 key points to make honestly, 3) their likely reactions and how to respond without escalation, 4) a closing line that keeps the door open.',
    },
    tags: { he: ['יחסים', 'תקשורת'], en: ['relationships', 'communication'] },
    modelRatings: { claude: 10, chatgpt: 8, gemini: 7, grok: 6 },
    ratingNote: {
      he: 'Claude מוביל ברגישות בין-אישית ובניסוח אמפתי',
      en: 'Claude leads in interpersonal sensitivity and empathetic phrasing',
    },
  },
];

export function getPrompt(id: string): Prompt | undefined {
  return PROMPTS.find((p) => p.id === id);
}

export function promptsInCategory(categoryId: string): Prompt[] {
  return PROMPTS.filter((p) => p.categoryId === categoryId);
}

export function featuredPrompts(): Prompt[] {
  return PROMPTS.filter((p) => p.featured);
}
