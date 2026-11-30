// The site shares this teaching contact with its published course materials.
export const siteContact = "chengadi@tauex.tau.ac.il";
export const contactHref = "mailto:" + siteContact;
export const moodle = "https://moodle.tau.ac.il/";

type Section = [string, string];
type Policy = { title: [string, string]; he: Section[]; en: Section[] };
export const policies: Record<"privacy" | "terms" | "accessibility", Policy> = {
  privacy: {
    title: ["פרטיות ועוגיות", "Privacy and cookies"],
    he: [
      ["מי מפעיל את האתר", "חן גדי מפעיל את האתר האישי ואת מרחב הסטודנטים באחריותו. המרחב סגור זמנית. לשאלות על הקורס ולבירור פנייה קודמת אפשר לפנות לצוות הקורס במודל."],
      ["מה קורה כשפותחים דף", "GitHub Pages מארח את האתר ומתעד כתובות IP לצורכי אבטחה. הגופנים נטענים מהאתר עצמו. האתר אינו מפעיל כלי פרסום או ניתוח ביקורים משלו. אם בוחרים מראה לתצוגה, הבחירה נשמרת בדפדפן."],
      ["מידע מתקופת הפעילות", "בעת פעילות המרחב סיפקה Supabase שירותי שרת, הזדהות ואחסון. בסיס הנתונים הראשי נמצא בפרנקפורט שבגרמניה. מזהה שנגזר ממפתח השחזור שימש לשיוך כיתות, פניות והצבעות. מזהה שנגזר מכתובת ה-IP שימש להגבלת קצב הפעולות. בזמן ההשבתה אי אפשר לשלוח או לקרוא פניות דרך המרחב."],
      ["דיונים ופניות קודמות", "דיונים כיתתיים הוצגו לחברי הכיתה ולסגל המורשה, ללא שם מוצג. פניות פרטיות נועדו לחן ולסגל המורשה לטפל בהן. בבקשות לוגיסטיות נדרשו קורס ודוא״ל. ציון שם היה לבחירה. ההשבתה עצמה אינה מוחקת את הרשומות הקודמות."],
      ["עיון, תיקון ושמירה", "גם בזמן ההשבתה אפשר לפנות לחן בדוא״ל כדי לבקש עיון במידע אישי, תיקון שלו או בדיקה של הצורך בהמשך שמירתו. ציינו את הקורס ומספר הפנייה אם ידוע. שמרו על מפתח השחזור ואל תצרפו אותו או מסמכים רפואיים לדוא״ל. ייתכן שיידרש אימות זהות מתאים."],
      ["וידאו ושירותים חיצוניים", "דף הקלטה מוצג תחילה ללא נגן חיצוני. רק לחיצה על טעינת סרטון מעבירה ל-YouTube בקשה לטעון את הנגן, לרבות כתובת IP ונתוני דפדפן. הנגן משתמש במצב הפרטיות המשופר של YouTube. שירות זה עשוי להשתמש בעוגיות או באחסון מקומי לפי פעילות המשתמש. אפשר להסיר את הנגן מהעמוד, או לבחור שלא לטעון אותו. פתיחת קישור לאתר אחר כפופה למדיניות שלו."],
      ["מה נשאר במכשיר", "המחשבונים ומשחקי המטריצות שומרים את הקלט והניקוד בזיכרון למשך הביקור בדף. המעבדה הוותיקה והמחברת שומרות התקדמות והערות באחסון המקומי. במכשיר ששימש בעבר למרחב הסטודנטים עשוי להישאר מפתח שחזור. בעמוד הסגור לא נוצר מפתח חדש. מחיקת נתוני האתר בהגדרות הדפדפן מסירה נתונים מקומיים, כולל התקדמות, אך אינה מוחקת רשומות מהשרת."],
    ],
    en: [
      ["Who operates this site", "Chen Gadi is responsible for this personal website and its Student Hub. The Hub is temporarily closed. Use your university course on Moodle for course questions or to follow up on an earlier request."],
      ["Opening a page", "GitHub Pages hosts the site and logs visitor IP addresses for security. Fonts are served by this site. The site runs no advertising or visitor analytics tools of its own. A chosen appearance setting is saved in your browser."],
      ["Information from when the Hub was active", "Supabase provided the Hub’s server, authentication and storage services. The primary database is in Frankfurt, Germany. An identifier derived from a recovery key linked classroom membership, requests and votes. An IP-derived identifier was used to limit request rates. Submitting or reading requests through the Hub is unavailable during the closure."],
      ["Past discussions and requests", "Class posts were shown to classroom members and authorised staff without displaying names. Private requests were intended for Chen and authorised staff handling them. Logistics requests required a course and an email address. Providing a name was optional. Closing the Hub does not itself delete earlier records."],
      ["Access, correction and retention", "During the closure you can email Chen to request access to your personal information, ask for a correction or request a review of the need to retain a record. Include the course and ticket number if known. Keep your recovery key and medical documents out of email. Suitable identity verification may be required."],
      ["Video and external services", "Recording pages initially show a local play control. Choosing to load a video sends a request, including your IP and browser information, to YouTube. The embedded player uses YouTube’s privacy-enhanced mode. The provider may use cookies or browser storage when you interact. You can remove the player or leave it unloaded. Following an external link opens a site with its own privacy practices."],
      ["Browser storage", "The matrix calculators and games keep input and scores in memory for the current page. The earlier lab and notebook keep progress and notes in local storage. A recovery key may remain on a device previously used for the Hub. The closure page creates no new key. Clearing site data in the browser removes local information, including progress. Server records are handled separately."],
    ]
  },
  terms: {
    title: ["תנאי שימוש וזכויות יוצרים", "Terms and content rights"],
    he: [
      ["השימוש באתר", "האתר האישי של חן גדי מציע חומרי עזר, תרגול וכלי חישוב בחינם. לסילבוס המחייב, ציונים, התאמות, מועדי הגשה והחלטות רשמיות יש לפנות לצוות הקורס או ל-Moodle. במחשבונים בוחרים שדה ומידות. שינוי השדה עשוי לשנות את הדרגה ואת קיום ההופכית."],
      ["חומרי לימוד, תמונות והקלטות", "חן גדי מפרסם באתר את הקלטות התרגולים שלו ברשות ובאחריותו כמתרגל. הזכויות שייכות ליוצרים ולבעלי הזכויות של כל פריט. קרדיט או גישה לקובץ אינם רישיון להפצתו. השתמשו בחומר בהתאם לרישיון שמופיע לידו ולהיתרים שבדין. לפני העלאה חוזרת, הפצה של הקלטת שיעור או שימוש בתמונות של משתתפים, ודאו שיש לכם הרשאות מתאימות. אין לפרסם פרטים אישיים מהשיעור."],
      ["שאלות בענייני הקורס", "מרחב הסטודנטים סגור זמנית. לשאלות בענייני הוראה פנו לצוות הקורס במודל. מסמכים אישיים יש להעביר בערוץ שהאוניברסיטה ייעדה לכך."],
      ["דיווח על תוכן או בקשת הסרה", "אם אתם מופיעים בהקלטה או בתמונה, או אם יצירה שלכם מופיעה באתר, אפשר לבקש בדיקה, תיקון קרדיט, הסרת פרסום או הפניה מדויקת למקור. שלחו קישור לעמוד, תיאור קצר, ובווידאו גם חותמת זמן אם אפשר. אין צורך לשלוח מסמך מזהה כדי לדווח."],
      ["תשלום וביטול", "אין באתר מנגנון הזמנה או תשלום עבור הכלים והחומרים הזמינים כאן. לחיצה על תרגיל או פתיחת קובץ אינן יוצרות רכישה. אם בעתיד יוצע שירות בתשלום, יש לעיין בפרטי העוסק, במחיר ובתנאי העסקה והביטול שיוצגו לפני ביצוע ההזמנה. זכויות לפי דין נשמרות."],
    ],
    en: [
      ["Using the site", "Chen Gadi’s personal site provides free study material, practice and calculators. Use the course team or Moodle for the binding syllabus, grades, accommodations, deadlines and official decisions. Select the dimensions and field before using a calculator. Changing the field can change the rank and invertibility."],
      ["Teaching materials, images and recordings", "Chen Gadi publishes his tutorial recordings on this site with permission, in his capacity as the teaching assistant responsible for them. Rights belong to the respective creators and rights holders. A credit line or access to a file does not grant a general redistribution licence. Use each item under its stated licence and applicable law. Before re-uploading material, distributing a class recording or reusing images of participants, check the permissions you hold. Keep personal information from classes private."],
      ["Course questions", "The Student Hub is temporarily closed. Contact the course team through your course on Moodle. Use the designated university channel for personal documentation."],
      ["Reporting material", "If you appear in a recording or image, or if your work is featured, you can request review, attribution, removal or a corrected source link. Send the page URL, a short description and a timestamp for video if available. An identity document is not required to make a report."],
      ["Payments and cancellation", "There is no ordering or payment facility for the resources and tools offered here. Opening an exercise or file does not create a purchase. If a paid service is introduced, review the seller’s details, price, transaction and cancellation terms before placing an order. Statutory rights are preserved."],
    ]
  },
  accessibility: {
    title: ["הצהרת נגישות", "Accessibility statement"],
    he: [
      ["התאמות באתר", "בראש הדפים יש קישור דילוג לתוכן. אפשר לנווט בעזרת Tab ו-Shift+Tab ולהפעיל קישורים באמצעות Enter. במעבדת המטריצות לכל תא קלט יש תווית לשורה ולעמודה. שלבי החישוב מוצגים גם כטקסט וכטבלאות. משחק הקפטריה כולל כפתורי מגע ומקלדת, השהיה ומצב ידני ללא מגבלת זמן."],
      ["מסמכים והקלטות", "חלק ממסמכי ה-PDF כוללים מתמטיקה שאופן הקראתה תלוי בתוכנה, וחלקם חסרים תגיות המסמנות את מבנה המסמך. בהקלטות לא נבדקו כתוביות מתוקנות לכל השיעורים. אפשר לבקש גרסת טקסט, הסבר לנוסחה, או חלופה לקטע מסוים בהקלטה. ציינו קורס, מספר תרגול ועמוד או זמן בסרטון."],
      ["פנייה על קושי", "אפשר לפנות ישירות לחן גדי בדוא״ל, בכתובת המופיעה למטה. ציינו את כתובת העמוד ומה ניסיתם לבצע. אם נוח לכם, כתבו באיזה מכשיר או אמצעי עזר השתמשתם. לבקשת התאמה רשמית בהוראה או בבחינה פנו לגורם האוניברסיטאי המטפל בכך."],
      ["היקף ההצהרה", "המידע מתייחס לשירות הדיגיטלי שבאתר. נבדקו מדגמים של עמודים, טפסים, משחקים וחומרי הוראה. בדיקה מלאה של כל מסמך וכל שילוב של קורא מסך ודפדפן טרם הושלמה. עודכן ב-30 בנובמבר 2026."],
    ],
    en: [
      ["Access features", "A skip link leads to the main content. Use Tab and Shift+Tab to move through controls and Enter to open links. Each matrix input names its row and column. Calculation steps are also presented as text and tables. Matrix Canteen provides touch and keyboard controls, pause and an untimed manual mode."],
      ["Documents and recordings", "Some PDFs contain mathematics whose reading order or speech output depends on the software, and some lack structural tags. Edited captions have not been verified for all recordings. You can request a text version, an explanation of a formula or an alternative for a particular video segment. Include the course, tutorial number and relevant page or timestamp."],
      ["Reporting a barrier", "Email Chen Gadi directly at the address below. Include the page address and the action you were trying to complete. If useful, tell us which device or assistive technology you used. For formal course or exam accommodations, use the relevant university service."],
      ["Scope of this statement", "This statement covers the digital service on this site. Checks sampled pages, forms, games and course material. Testing of every document and screen-reader/browser combination is still incomplete. Updated 30 November 2026."],
    ]
  }
};
