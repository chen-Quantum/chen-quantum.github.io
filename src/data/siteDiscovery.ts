import { hasProjectPage } from "./projectOrder";
import { readingPicks } from "./reading";
import { getCollection } from "astro:content";
import { engineeringTutorials } from "./academicYear2026";
import { tirgulim } from "./tirgulim";
import { videosByPlaylist } from "./youtubeVideos";
import { practiceTopicsEn } from "./englishTeaching";

export interface SiteSearchEntry {
  title: string;
  url: string;
  description: string;
  category: string;
  keywords?: string;
}

// Only published page metadata belongs here. Never index classroom messages,
// student records, access codes, gated files, or Markdown body comments.
export async function getSiteSearchEntries(): Promise<SiteSearchEntry[]> {
  const pages: SiteSearchEntry[] = [
    ...readingPicks.filter(item => item.authors).map(item => ({
      title: "Recommended reading · " + item.title,
      description: item.authors + " · " + item.publisher,
      url: "/reading#" + item.anchor,
      category: "Academic",
      keywords: [item.category, item.summary, "recommended papers articles מאמרים לקריאה"].join(" "),
    })),
    { title: "Teaching · 2026–2027", url: "/teaching/2026-2027", description: "Current courses, 13 linear algebra tutorials, and activities in English and Hebrew.", category: "Teaching", keywords: "קורסים הוראה אלגברה לינארית תרגולים" },
    { title: "International Engineering · English course materials", url: "/teaching/international-engineering/", description: "Complete English Linear Algebra tutorial booklet, lecture notes, earlier recitations, activities, and course contact information.", category: "Teaching", keywords: "linear algebra lecture notes English translation international engineering Columbia recitations אלגברה לינארית בינלאומי" },
    { title: "Teaching · 2026–2027 International Engineering lectures and tutorials", url: "/teaching/#international-engineering-2026-2027", description: "International Engineering featured current course: English-only Lecture 1 notes, all 13 individual tutorial PDFs in English, and two earlier English recitation translations with inline PDF previews.", category: "Teaching", keywords: "2027 international engineering program English programme linear algebra lecture notes recitation tutorials PDF בינלאומי רשימות הרצאה רשימות תרגול" },
    { title: "Linear Algebra · Complete tutorial booklet in English", url: "/teaching/international-engineering/#tutorial-booklet", description: "All 13 tutorials by Chen Gadi in English, with numbered exercises, worked solutions, diagrams, and the logic appendix.", category: "Teaching", keywords: "booklet handbook book exercises solutions English translation international Columbia תרגולים חוברת אנגלית" },
    { title: "Linear Algebra · Individual tutorial PDFs", url: "/teaching/international-engineering/#tutorial-downloads", description: "Download each of the 13 tutorials in English, plus the English logic and proof methods appendix.", category: "Teaching", keywords: "download PDF tutorials English Hebrew תרגולים הורדה עברית אנגלית" },
    { title: "Linear Algebra · 2026–2027 recordings and course PDFs", url: "/teaching/2026-2027/#new-recordings", description: "Recorded tutorials separated by biomedical and electrical engineering tracks. Practice-sheet previews and downloads are linked where the match is established.", category: "Teaching", keywords: "recordings videos youtube linear algebra tutorial sheets הקלטות וידאו לינארית דפי תרגול" },
    { title: "Biomedical Engineering · Tutorial recordings", url: "/teaching/2026-2027/#new-recordings-biomedical", description: "Current Biomedical Engineering tutorial recordings, newest tutorial first, with practice-sheet links where verified.", category: "Teaching", keywords: "biomedical bio med engineering bme Monday Wednesday לינארית ביו רפואה תרגול 1 2 הקלטות" },
    { title: "Electrical Engineering · Tutorial recordings", url: "/teaching/2026-2027/#new-recordings-electrical", description: "Current Electrical Engineering tutorial recordings, newest tutorial first, with practice-sheet links where verified.", category: "Teaching", keywords: "electrical engineering ee electricity tutorial 2 חשמל לינארית תרגול 2 הקלטה" },
    { title: "Projects & code", url: "/projects", description: "Public projects, research previews, repository links, and release status.", category: "Projects" },
    { title: "Quantum community", url: "/quantum-community", description: "Seminars, workshops and events at Tel Aviv University.", category: "Community", keywords: "קהילה קוונטים קוונטום QTC QuanTAU" },
    { title: "Privacy and cookies · פרטיות ועוגיות", url: "/privacy/", description: "Browser storage, video, previously submitted information and privacy requests.", category: "Teaching", keywords: "מדיניות פרטיות זכויות עיון תיקון הסכמה cookies data" },
    { title: "Accessibility · הצהרת נגישות", url: "/accessibility/", description: "Access features, known barriers, alternative course material and direct contact.", category: "Teaching", keywords: "נגישות מקלדת התאמה חלופה accessibility accommodation" },
    { title: "Terms and content rights · תנאי שימוש", url: "/terms/", description: "Learning resources, class posts, recording and copyright reports.", category: "Teaching", keywords: "זכויות יוצרים דיווח הקלטה הסרה תנאי שימוש" },
    { title: "Matrix workshop · English", url: "/teaching/linear-algebra/matrices/en/", description: "Step-by-step row reduction, matrix products and inverses with practice games.", category: "Teaching", keywords: "matrix calculator Gaussian elimination RREF rank inverse complex finite fields" },
    { title: "מעבדת המטריצות", url: "/teaching/linear-algebra/matrices/", description: "מחשבון דירוג, דרגה, כפל והופכית עם פעולות שורה ומשחקי מטריצות.", category: "Teaching", keywords: "גאוס אלגברה לינארית שדות סופיים מרוכבים משחקים מטריצה הופכית" },
    { title: "Interactive linear algebra lab · English", url: "/teaching/linear-algebra/lab/en/", description: "Explore the 13 linear algebra activities in English.", category: "Teaching", keywords: "vectors matrices eigenvalues projections Gram Schmidt lab interactive" },
    { title: "Interactive linear algebra lab · Hebrew", url: "/teaching/linear-algebra/lab/", description: "The same interactive activity collection with Hebrew course material.", category: "Teaching", keywords: "מעבדה אינטראקטיבית אלגברה לינארית ערכים עצמיים מטריצות" },
    { title: "דוקטור AI · איך ללמוד עם בינה מלאכותית", url: "/teaching/dr-ai/", description: "סרטוני הדגמה בעברית, תרגול עצמאי ופרומפטים לרמזים, בדיקת פתרונות והכנה למבחן.", category: "Teaching", keywords: "דוקטור איי מטלות שיעורי בית צ׳אט למידה פיזיקה אלגברה לינארית חדוא Dr AI ChatGPT Claude Gemini LLM learning prompts study tutor" },
    { title: "Guided LLM activities · English", url: "/teaching/linear-algebra/llm/en/", description: "Linear algebra activities for learning with language models, in English.", category: "Teaching", keywords: "AI assignments prompts" },
    { title: "אלגברה לינארית עם AI · שמונה תרגילים", url: "/teaching/linear-algebra/llm/", description: "הוכחות, הפרכות ובדיקת הנחות עם מודל שפה.", category: "Teaching", keywords: "דוקטור AI בינה מלאכותית פרומפטים דוגמה נגדית שדות בסיסים מטלות Guided LLM activities Hebrew linear algebra" },
    { title: "Teaching · 2026–2027 Linear Algebra: Biomedical videos & PDFs", url: "/teaching/#archive-current-recordings-biomedical", description: "Current Biomedical Engineering recordings and verified course material links.", category: "Teaching", keywords: "new current 2027 linear algebra biomedical bio medicine ביו רפואה לינארית תרגולים הקלטות" },
    { title: "Teaching · 2026–2027 Linear Algebra: Electrical videos & PDFs", url: "/teaching/#archive-current-recordings-electrical", description: "Current Electrical Engineering recordings and verified course material links.", category: "Teaching", keywords: "new current 2027 linear algebra electrical ee חשמל לינארית תרגול 2 הקלטה" },
    { title: "Teaching archive", url: "/teaching", description: "Featured current-year Linear Algebra recordings and PDFs at the top, followed by older Linear Algebra, Calculus 2 and Group Theory archives.", category: "Teaching", keywords: "2026 2027 linear algebra calculus hedva חדוא לינארית הקלטות" },
    { title: "Linear algebra resources", url: "/teaching/linear-algebra", description: "Tutorial recordings, practice material, and links for linear algebra students.", category: "Teaching", keywords: "אלגברה לינארית" },
    { title: "Electrical Engineering · English syllabus", url: "/teaching/linear-algebra-electrical/syllabus", description: "Course topics, assessment, and study resources for linear algebra.", category: "Teaching", keywords: "syllabus grading exam סילבוס חשמל ציון" },
    { title: "Recommended books & student resources", url: "/reading#for-students", description: "Books, lectures, and additional material for independent study.", category: "Teaching", keywords: "books textbooks ספרים" },
    { title: "Course archive", url: "/courses", description: "Course overviews and reference material from earlier teaching pages.", category: "Teaching" },
    { title: "Research", url: "/research", description: "M.Sc. in Physics under Prof. Yaron Oz at Tel Aviv University, with links to public work.", category: "Academic", keywords: "physics מחקר פיזיקה" },
    { title: "Curriculum vitae", url: "/cv", description: "Education, teaching experience, and academic activities, available as a web page.", category: "Academic", keywords: "CV resume biography קורות חיים" },
    { title: "About Chen Gadi", url: "/about", description: "Academic background, teaching, and community involvement.", category: "Academic", keywords: "חן גדי QuanTAU Journal Club ז׳ורנל קלאב" },
    { title: "Contact", url: "/contact", description: "Choose the right channel for a general enquiry, course question, or privacy request.", category: "Academic", keywords: "צור קשר" },
    { title: "Recommended reading", url: "/reading", description: "Research papers, interviews and essays on physics and machine learning.", category: "Academic", keywords: "reading articles recommendations קריאה" },
    { title: "Community events", url: "/quantum-community/events", description: "Upcoming announcements and the archive of quantum community meetings.", category: "Community", keywords: "events calendar אירועים כנסים" },
    { title: "Community gallery", url: "/quantum-community/gallery", description: "Posters and moments from the quantum community event archive.", category: "Community" },
    { title: "Chen Gadi · Home", url: "/", description: "AI and learning dynamics, quantum computing and error correction, and teaching at Tel Aviv University.", category: "Academic", keywords: "חן גדי" },
  ];
  const [projects, events, courses] = await Promise.all([
    getCollection("projects", ({ data }) => !data.draft),
    getCollection("communityEvents", ({ data }) => !data.draft),
    getCollection("courses", ({ data }) => !data.draft),
  ]);
  return [
    ...pages,
    ...videosByPlaylist("PLEvis3LHS9Ks")
      .filter((video) => video.contentType === "tutorial" && video.laTutorial !== null &&
        ["Biomedical Engineering", "Electrical Engineering"].includes(video.track))
      .map((video) => ({
        title: video.title,
        url: "/teaching/2026-2027/#new-recordings-video-" + video.videoId,
        description: video.track + " · Linear Algebra · Tutorial " + video.laTutorial + " (" + video.duration + ").",
        category: "Teaching",
        keywords: ["linear algebra", "tutorial", "recording", "2026-2027", video.track, video.sessionNote, video.videoId, "אלגברה לינארית", "תרגול " + video.laTutorial, "הקלטה"].join(" "),
      })),
    ...videosByPlaylist("PLm0oTNdEqyakeEk6T3jTBxeqS5z_zUzEv").map((video) => ({
      title: video.title,
      url: "/teaching/linear-algebra/#recording-" + video.videoId,
      description: "Biomedical Engineering Linear Algebra homework solution (" + video.duration + "). Academic year and tutorial number unverified.",
      category: "Teaching",
      keywords: ["ביו רפואה", "לינארית", "מטלות בית פתורות", "homework", "worked solution", video.videoId].join(" "),
    })),
    ...engineeringTutorials.map((tutorial) => ({
      title: "Linear algebra · Tutorial " + tutorial.number + ": " + tutorial.title,
      url: "/teaching/2026-2027#tutorial-" + tutorial.number,
      description: "Individual tutorial PDF downloads in English and Hebrew, full-booklet links, and interactive activities.",
      category: "Teaching",
      keywords: "linear algebra engineering אלגברה לינארית תרגול " + tutorial.number,
    })),
    ...tirgulim.map((session, index) => ({
      title: "Calculus 2 · Tutorial " + (index + 1) + ": " + session.titleEn,
      url: "/teaching#" + session.id,
      description: (practiceTopicsEn[session.id] || []).join(". ") || "Practice sheet in Hebrew and associated tutorial recordings.",
      category: "Teaching",
      keywords: [session.titleHe, ...session.topics, "calculus hedva חדוא"].join(" "),
    })),
    ...projects.map(({ id, data }) => ({
      title: data.title, url: hasProjectPage(id) ? "/projects/" + id + "/" : "/projects#project-" + id,
      description: data.description, category: "Projects",
      keywords: [...data.tech, data.status || "", data.repoLabel || "", data.repoNote || ""].join(" "),
    })),
    ...events.map(({ id, data }) => ({
      title: data.title, url: "/quantum-community/events/" + id,
      description: data.description, category: "Community",
      keywords: [data.dateDisplay || "", data.venue || "", ...data.speakers, ...data.partners].join(" "),
    })),
    ...courses.map(({ id, data }) => ({
      title: data.title + " · Course overview", url: "/courses/" + id,
      description: data.shortDescription, category: "Teaching",
      keywords: data.tags.join(" "),
    })),
  ];
}
