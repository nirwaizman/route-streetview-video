# PromptLib — ספריית פרומפטים ל-AI

אפליקציית מובייל דו-לשונית (עברית/אנגלית) שמרכזת פרומפטים מוכנים ל-AI,
ולכל פרומפט מציגה **איזה מודל AI הכי מתאים לו** — Claude, ChatGPT, Gemini או Grok —
עם ציון 1–10 לכל אחד והסבר קצר.

בנויה ב-React Native + Expo, קוד אחד שרץ גם ב-iOS וגם ב-Android.

## מה יש באפליקציה

- **40 פרומפטים** ב-8 קטגוריות: כתיבה ותוכן, שיווק ומכירות, עסקים וניהול,
  קוד ופיתוח, לימודים וידע, פרודוקטיביות, יצירת תמונות, אישי ויומיומי
- **דירוג מודלים לכל פרומפט** — פס ציונים מושווה בין ארבעת המודלים,
  עם תג "הכי מתאים ל־X" כבר ברשימות
- **מילוי משתנים** — כל `[סוגר מרובע]` בפרומפט הופך לשדה קלט,
  והטקסט הסופי מתעדכן בזמן אמת
- **העתקה ושיתוף** בלחיצה אחת
- **מועדפים** שנשמרים על המכשיר
- **חיפוש** חופשי בכל הפרומפטים והתגיות, בשתי השפות
- **עברית ואנגלית** עם מתג שפה ותמיכת RTL; ברירת המחדל לפי שפת המכשיר

הכל עובד לגמרי אופליין — אין שרת, אין הרשמה, אין איסוף מידע על המשתמש.

## הרצה מקומית

```bash
cd prompt-library-app
npm install
npx expo start
```

סרקו את קוד ה-QR באפליקציית **Expo Go** (iOS או Android) כדי לראות את האפליקציה על המכשיר.

בדיקות:

```bash
npm run typecheck                  # בדיקת טיפוסים
npx expo export --platform web     # אימות שהאפליקציה נבנית
```

## בנייה והגשה לחנויות

הבנייה נעשית ב-EAS Build בענן, כך שאפשר לבנות גם ל-iOS בלי Mac.

```bash
npm install -g eas-cli
eas login
eas build:configure

eas build --platform android --profile production   # AAB ל-Google Play
eas build --platform ios --profile production       # IPA ל-App Store

eas submit --platform android
eas submit --platform ios
```

### מה צריך לפני ההגשה

| דרישה | פרטים |
|---|---|
| חשבון Apple Developer | 99$ לשנה |
| חשבון Google Play Console | 25$ חד-פעמי |
| אייקון וספלאש | קיימים כ-placeholder ב-`assets/` — יש להחליף בעיצוב סופי |
| צילומי מסך לחנות | לפחות אחד לכל גודל מכשיר נדרש |
| מדיניות פרטיות | חובה בשתי החנויות. האפליקציה לא אוספת מידע — אפשר להצהיר "No data collected" |
| תיאור וקטגוריה | מומלץ: Productivity / Utilities |

מזהי האפליקציה מוגדרים ב-`app.json`: `com.nirwaizman.promptlib` לשתי הפלטפורמות.

## מבנה הקוד

```
app/                      מסכים (expo-router, ניווט מבוסס קבצים)
  (tabs)/index.tsx        בית — קטגוריות + פרומפטים מומלצים
  (tabs)/search.tsx       חיפוש
  (tabs)/favorites.tsx    מועדפים
  category/[id].tsx       פרומפטים בקטגוריה
  prompt/[id].tsx         מסך פרומפט — משתנים, ציוני מודלים, העתקה/שיתוף
src/
  data/                   קטגוריות, פרומפטים, מודלי AI וטיפוסים
  components/             PromptCard, ModelScoreBar
  i18n/                   מילון UI + LocaleProvider (עברית/אנגלית, RTL)
  store/                  FavoritesProvider (AsyncStorage)
  lib/prompts.ts          חיפוש, חילוץ ומילוי משתנים
```

## הוספת פרומפטים

כל התוכן נמצא ב-`src/data/prompts.ts`. פרומפט חדש הוא אובייקט עם כותרת וטקסט
בשתי השפות, תגיות, ציון 1–10 לכל מודל, והסבר קצר למה המודל המוביל מתאים:

```ts
{
  id: 'writing-example',
  categoryId: 'writing',
  featured: true,                 // אופציונלי — יופיע במסך הבית
  title: { he: 'כותרת', en: 'Title' },
  text: { he: 'טקסט עם [משתנה]', en: 'Text with a [variable]' },
  tags: { he: ['תגית'], en: ['tag'] },
  modelRatings: { claude: 9, chatgpt: 8, gemini: 7, grok: 6 },
  ratingNote: { he: 'למה Claude', en: 'Why Claude' },
}
```

הציונים משקפים את חוזקות המודלים לפי סוג המשימה — למשל Claude גבוה בקוד ובכתיבה,
Gemini ו-Grok גבוהים במשימות שדורשות מידע עדכני מהרשת, ו-ChatGPT ו-Gemini
במשימות יצירת תמונות (Claude לא מייצר תמונות).
