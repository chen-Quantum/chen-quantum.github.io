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
      ["מי מפעיל את האתר", "חן גדי מפעיל את אתר ההוראה האישי הזה והוא הכתובת לכל שאלה על שימוש במידע באתר. אפשר לקרוא ולתרגל בלי להצטרף למרחב הסטודנטים. ההשתתפות כאן היא לבחירתכם. אפשר לפנות בענייני הקורס גם דרך הקורס באוניברסיטה."],
      ["מה קורה כשפותחים דף", "GitHub Pages מארח את האתר ומתעד כתובות IP לצורכי אבטחה. הגופנים נטענים מהאתר עצמו. האתר אינו מפעיל כלי פרסום או ניתוח ביקורים משלו. אם בוחרים מראה לתצוגה, הבחירה נשמרת בדפדפן."],
      ["לפני פתיחת מרחב הסטודנטים", "לחיצה על כפתור הכניסה מחברת את הדפדפן ל-Supabase, שמספקת לאתר שירותי שרת, הזדהות ואחסון. בסיס הנתונים הראשי של המרחב נמצא באזור Frankfurt שבגרמניה. הדפדפן שומר מפתח שחזור, והשרת משתמש במזהה הנגזר ממנו לשיוך חברות בכיתה, הצבעות ופניות. הגבלת קצב הפעולות משתמשת גם במזהה שנגזר מכתובת ה-IP. ספקי התשתית מעבדים מידע טכני לצורכי הפעלה ואבטחה."],
      ["דיון שמוצג לכיתה", "שם ואימייל אינם נדרשים להצטרפות לדיון. שאלה או תשובה שתפרסמו מוצגת למשתתפים בעלי גישה לכיתה ולסגל המורשה. התוכן ומועד הפעולה נשמרים בשרת. פרטים שתכללו בטקסט עצמו עלולים לזהות אתכם. אל תפרסמו פרטים אישיים של אדם אחר."],
      ["פנייה פרטית", "הפנייה מיועדת לטיפול בידי חן והסגל המורשה, והדיון אינו מוצג ללוח הכיתה. בבקשה לוגיסטית נדרשים קורס ואימייל כדי לזהות את הבקשה, ושם הוא לבחירה. בפנייה כללית אפשר להשאיר את השם ריק. בלי הפרטים המסומנים כחובה אי אפשר לשלוח את הטופס הזה. התשובות מופיעות באתר. מי שמחזיק במפתח השחזור יכול לגשת לתכתובת. בקשות רשמיות, מסמכים רפואיים והתאמות יש להעביר בערוץ האוניברסיטאי המיועד לכך."],
      ["עיון, תיקון ושמירה", "אפשר לפנות לחן כדי לעיין במידע אישי עליכם ולבקש את תיקונו לפי חוק הגנת הפרטיות. אפשר גם לבקש בדיקה של הסרת פרסום או של הצורך בהמשך שמירת פנייה. ציינו את הקורס ומספר הפנייה אם ידוע. אין לשלוח מפתח שחזור, סיסמה או מסמך רפואי. ייתכן שיידרש אימות זהות מתאים. סגירת פנייה במערכת מסמנת את סטטוס הטיפול. אין בה מחיקה אוטומטית של התוכן."],
      ["וידאו ושירותים חיצוניים", "דף הקלטה מוצג תחילה ללא נגן חיצוני. רק לחיצה על טעינת סרטון מעבירה ל-YouTube בקשה לטעון את הנגן, לרבות כתובת IP ונתוני דפדפן. הנגן משתמש במצב הפרטיות המשופר של YouTube. שירות זה עשוי להשתמש בעוגיות או באחסון מקומי לפי פעילות המשתמש. אפשר להסיר את הנגן מהעמוד, או לבחור שלא לטעון אותו. פתיחת קישור לאתר אחר כפופה למדיניות שלו."],
      ["מה נשאר במכשיר", "מחשבון המטריצות והמשחקים החדשים שומרים את הקלט והניקוד בזיכרון עד לעזיבת הדף. המעבדה הוותיקה והמחברת שומרות התקדמות והערות באחסון המקומי. מפתח השחזור נשמר באחסון המקומי, ונתוני הכניסה של סגל נשמרים למשך ההפעלה בדפדפן. מחיקת נתוני האתר בהגדרות הדפדפן עלולה לאבד התקדמות וגישה מקומית לפניות. שמרו תחילה את מפתח השחזור במקום פרטי אם תרצו לחזור לפניות. מחיקה במכשיר אינה מוחקת מידע מהשרת."],
    ],
    en: [
      ["Who operates this site", "Chen Gadi operates this personal teaching site and is the contact for information handled here. Reading and practising do not require joining the Student Hub. Using the Hub is voluntary. Course matters can also be raised through the university course channel."],
      ["Opening a page", "GitHub Pages hosts the site and logs visitor IP addresses for security. Fonts are served by this site. The site runs no advertising or visitor analytics tools of its own. A chosen appearance setting is saved in your browser."],
      ["Opening the Student Hub", "Entering the Hub connects your browser to Supabase, which provides its server, authentication and database services. The primary Hub database is hosted in the Frankfurt region of Germany. Your browser stores a recovery key. The backend uses a derived identifier to associate classroom membership, votes and conversations with you. An identifier derived from the IP address is also used to limit request rates. Infrastructure providers process technical data to operate and secure their services."],
      ["Class discussions", "Joining a class discussion does not require a name or email. Posts and replies are visible to people with access to the class and authorised teaching staff. The service records the content and time. Details in a post may identify you. Keep other people’s personal information off the board."],
      ["Private requests", "A private conversation is for Chen and authorised staff handling requests. It is kept off the class board. Logistics requests require your course and email for identification. Your name is optional. General enquiries can be sent without a name. Leaving required fields blank prevents submission through that form. Replies appear on the site. Anyone who holds your recovery key can access your conversations. Use the designated university channel for official requests, medical records or accommodations."],
      ["Access, correction and retention", "You can contact Chen to request access to personal information about you or ask for corrections under Israeli privacy law. You may also ask for review of a post or of the need to retain a request. Include the course and ticket number if known. Keep your recovery key, passwords and medical documents private. Suitable identity verification may be required. Closing a ticket changes its status. It does not automatically erase the conversation."],
      ["Video and external services", "Recording pages initially show a local play control. Choosing to load a video sends a request, including your IP and browser information, to YouTube. The embedded player uses YouTube’s privacy-enhanced mode. The provider may use cookies or browser storage when you interact. You can remove the player or leave it unloaded. Following an external link opens a site with its own privacy practices."],
      ["Browser storage", "The matrix calculators and new games keep input and scores in memory for the current page. The earlier lab and notebook store progress and notes locally. The Hub keeps its recovery key in local storage. Staff sign-in data uses session storage. Clearing site data in your browser may remove progress and access on that device. Save your recovery key privately first if you want to return to your conversations. Clearing a device does not erase server records."],
    ]
  },
  terms: {
    title: ["תנאי שימוש וזכויות יוצרים", "Terms and content rights"],
    he: [
      ["השימוש באתר", "האתר האישי של חן גדי מציע חומרי עזר, תרגול וכלי חישוב בחינם. לסילבוס המחייב, ציונים, התאמות, מועדי הגשה והחלטות רשמיות יש לפנות לצוות הקורס או ל-Moodle. במחשבונים בוחרים שדה ומידות. שינוי השדה עשוי לשנות את הדרגה ואת קיום ההופכית."],
      ["חומרי לימוד, תמונות והקלטות", "הזכויות שייכות ליוצרים ולבעלי הזכויות של כל פריט. קרדיט או גישה לקובץ אינם רישיון להפצתו. השתמשו בחומר בהתאם לרישיון שמופיע לידו ולהיתרים שבדין. לפני העלאה חוזרת, הפצה של הקלטת שיעור או שימוש בתמונות של משתתפים, ודאו שיש לכם הרשאות מתאימות. אין לפרסם פרטים אישיים מהשיעור."],
      ["דיון בכיתה", "אפשר לפרסם שאלה לימודית, פתרון או תיקון שכתבתם. הימנעו מהטרדה, התחזות, חשיפת פרטים אישיים והעלאת יצירה שאינכם רשאים לשתף. שאלה כיתתית ותשובותיה מוצגות לחברי הכיתה. הסגל יכול להסתיר פרסום לצורך טיפול בדיווח. לצירוף אסמכתאות אישיות השתמשו בערוץ הרשמי של הקורס."],
      ["דיווח על תוכן או בקשת הסרה", "אם אתם מופיעים בהקלטה או בתמונה, או אם יצירה שלכם מופיעה באתר, אפשר לבקש בדיקה, תיקון קרדיט, הסרת פרסום או הפניה מדויקת למקור. שלחו קישור לעמוד, תיאור קצר, ובווידאו גם חותמת זמן אם אפשר. אין צורך לשלוח מסמך מזהה כדי לדווח."],
      ["תשלום וביטול", "אין באתר מנגנון הזמנה או תשלום עבור הכלים והחומרים הזמינים כאן. לחיצה על תרגיל או פתיחת קובץ אינן יוצרות רכישה. אם בעתיד יוצע שירות בתשלום, יש לעיין בפרטי העוסק, במחיר ובתנאי העסקה והביטול שיוצגו לפני ביצוע ההזמנה. זכויות לפי דין נשמרות."],
    ],
    en: [
      ["Using the site", "Chen Gadi’s personal site provides free study material, practice and calculators. Use the course team or Moodle for the binding syllabus, grades, accommodations, deadlines and official decisions. Select the dimensions and field before using a calculator. Changing the field can change the rank and invertibility."],
      ["Teaching materials, images and recordings", "Rights belong to the respective creators and rights holders. A credit line or access to a file does not grant a general redistribution licence. Use each item under its stated licence and applicable law. Before re-uploading material, distributing a class recording or reusing images of participants, check the permissions you hold. Keep personal information from classes private."],
      ["Participating in class discussions", "You can post your own course questions, solutions and corrections. Avoid harassment, impersonation, sharing personal information or posting work you have no right to share. Class questions and replies are visible to classroom members. Staff can hide a post while reviewing a report. Use the official course channel for personal documentation."],
      ["Reporting material", "If you appear in a recording or image, or if your work is featured, you can request review, attribution, removal or a corrected source link. Send the page URL, a short description and a timestamp for video if available. An identity document is not required to make a report."],
      ["Payments and cancellation", "There is no ordering or payment facility for the resources and tools offered here. Opening an exercise or file does not create a purchase. If a paid service is introduced, review the seller’s details, price, transaction and cancellation terms before placing an order. Statutory rights are preserved."],
    ]
  },
  accessibility: {
    title: ["הצהרת נגישות", "Accessibility statement"],
    he: [
      ["התאמות באתר", "בראש הדפים יש קישור דילוג לתוכן. אפשר לנווט בעזרת Tab ו-Shift+Tab ולהפעיל קישורים באמצעות Enter. במעבדת המטריצות לכל תא קלט יש תווית לשורה ולעמודה. שלבי החישוב מוצגים גם כטקסט וכטבלאות. משחק הקפטריה כולל כפתורי מגע ומקלדת, השהיה ומצב ידני ללא מגבלת זמן."],
      ["מסמכים והקלטות", "חלק ממסמכי ה-PDF כוללים מתמטיקה שאופן הקראתה תלוי בתוכנה, וחלקם חסרים תגיות המסמנות את מבנה המסמך. בהקלטות לא נבדקו כתוביות מתוקנות לכל השיעורים. אפשר לבקש גרסת טקסט, הסבר לנוסחה, או חלופה לקטע מסוים בהקלטה. ציינו קורס, מספר תרגול ועמוד או זמן בסרטון."],
      ["פנייה על קושי", "אפשר לפנות ישירות לחן גדי בדוא״ל, גם בלי להיכנס למרחב הסטודנטים. ציינו את כתובת העמוד ומה ניסיתם לבצע. אם נוח לכם, כתבו באיזה מכשיר או אמצעי עזר השתמשתם. לבקשת התאמה רשמית בהוראה או בבחינה פנו לגורם האוניברסיטאי המטפל בכך."],
      ["היקף ההצהרה", "המידע מתייחס לשירות הדיגיטלי שבאתר. נבדקו מדגמים של עמודים, טפסים, משחקים וחומרי הוראה. בדיקה מלאה של כל מסמך וכל שילוב של קורא מסך ודפדפן טרם הושלמה. עודכן ב-30 בנובמבר 2026."],
    ],
    en: [
      ["Access features", "A skip link leads to the main content. Use Tab and Shift+Tab to move through controls and Enter to open links. Each matrix input names its row and column. Calculation steps are also presented as text and tables. Matrix Canteen provides touch and keyboard controls, pause and an untimed manual mode."],
      ["Documents and recordings", "Some PDFs contain mathematics whose reading order or speech output depends on the software, and some lack structural tags. Edited captions have not been verified for all recordings. You can request a text version, an explanation of a formula or an alternative for a particular video segment. Include the course, tutorial number and relevant page or timestamp."],
      ["Reporting a barrier", "Email Chen Gadi directly without signing into the Student Hub. Include the page address and the action you were trying to complete. If useful, tell us which device or assistive technology you used. For formal course or exam accommodations, use the relevant university service."],
      ["Scope of this statement", "This statement covers the digital service on this site. Checks sampled pages, forms, games and course material. Testing of every document and screen-reader/browser combination is still incomplete. Updated 30 November 2026."],
    ]
  }
};
