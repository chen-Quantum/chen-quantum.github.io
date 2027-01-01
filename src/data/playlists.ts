// Teaching playlists — source-of-truth metadata for the YouTube playlists that
// videos in src/data/youtubeVideos.ts come from. Used by /teaching and the
// dedicated /teaching/linear-algebra subpage to render grouped sections (per
// playlist / per content type) without hand-crafting the same metadata twice.
//
// Adding a new playlist: append a row here AND ingest its videos into
// youtubeVideos.ts with `playlistId` set. `confidence` reflects how
// unambiguous the classification is from the playlist + video titles alone.
//
// Conventions:
//   - `id`      = the YouTube `list=` parameter (stable identifier).
//   - `url`     = canonical playlist URL.
//   - `title`   = verbatim playlist title.
//   - `videoIds`= list of video ids that belong to this playlist (matches
//                 youtubeVideos.ts rows where `playlistId === id`).
//   - `notes`   = anything that needs manual follow-up.

import type { ContentType } from "./youtubeVideos";

export interface TeachingPlaylist {
  id: string;
  url: string;
  title: string;
  courseId: string;
  contentType: ContentType;
  description?: string;
  videoIds: string[];
  confidence: "high" | "medium" | "low";
  notes?: string;
}

export const teachingPlaylists: TeachingPlaylist[] = [
  {
    // Original main teaching playlist. Mixed content (Hedva 2 + Linear
    // Algebra) — each video is classified individually in youtubeVideos.ts.
    id: "PLm0oTNdEqyakr9oIlO9PSWB9RzApsSEoW",
    url: "https://www.youtube.com/playlist?list=PLm0oTNdEqyakr9oIlO9PSWB9RzApsSEoW",
    title: "חדווא 2 2026 סמסטר ב׳",
    courseId: "other",
    contentType: "tutorial",
    description:
      "Recorded tutorial sessions across multiple engineering tracks " +
      "(Hedva 2 + Linear Algebra; per-video classification).",
    videoIds: [
      // Order mirrors the live YouTube playlist (newest first).
      "x7daItXdVJc", "vo8dhVKLmFw",
      "Wl8GTdup7zk", "uiQYDmSx_cw",
      "VV16DidUM-M",
      "PC-q415eLvU", "PBCggtB-Ayk",
      "qLyxqHZCzGE", "q6thMbb2VPs",
      "wvPMXV-uoFw",
      "ERBwkt_Y58M",
      "o5ma3KJTytE", "NAefZGXrn-4", "yVU2b8tFQqc", "6KdvvXKJ0Q0",
      "uELbKWDmI68", "Sa86qqfw4qo",
      "BNwvvzMndGA", "IeuB2vLrdWE", "r-jm6vs-UKs", "FtkLBb8Qg3I",
      "iLDO1kCc9C0", "AFRe_78THNw", "9h5nFUw8TB8", "jYF3NHwS1nU",
      "YjdVK4S2Jsk", "gdYJK-CAlWk", "_EMDuDfZFR8", "rOSrXbCkRXc",
      "WV6eDm8i1j0", "gqS1pPvu5qg", "ErDLMXsSEJk", "oT-QUUj4fOg",
      "QTUgOMT3XsU", "PuXRbY3MR0Y", "-xXnLM2D0bs", "2_vovGfLaXc",
      "36hPC5Df4QI", "vZoQV4bFF78", "NyXE5_uDZ-A", "uI71yDBKYNs",
      "KIhNvE5yw0I", "klqgBG28a74", "ehtLUKVJWTw", "t44ITGiL-e0",
      "i6ql3gmfc18", "N6LBon7c3HA",
    ],
    confidence: "high",
    notes:
      "Original main teaching playlist; video-level classification is " +
      "required because it contains both Hedva 2 and Linear Algebra " +
      "recordings. 2026-10-29 review: ZxPROZnluZM " +
      "(שעת קבלה לפני מבחן, uploaded 2026-07-23) is not published because " +
      "its course, track and tutorial number are not verified.",
  },
  {
    id: "PLm0oTNdEqyanqRzbtG56IX1fzIjknH6An",
    url: "https://www.youtube.com/playlist?list=PLm0oTNdEqyanqRzbtG56IX1fzIjknH6An",
    title: "שאלות ממבחנים - לינארית להנדסת חשמל",
    courseId: "linear-algebra",
    contentType: "exam-solution",
    description: "Worked exam questions, Linear Algebra (Electrical Engineering track).",
    videoIds: ["smjyXbm2Y-8", "TZGM2YB4BoY"],
    confidence: "high",
  },
  {
    id: "PLm0oTNdEqyakeEk6T3jTBxeqS5z_zUzEv",
    url: "https://www.youtube.com/playlist?list=PLm0oTNdEqyakeEk6T3jTBxeqS5z_zUzEv",
    title: "מטלות בית פתורות - לינארית להנדסה ביו רפואית",
    courseId: "linear-algebra",
    contentType: "worked-solution",
    description: "Solved Linear Algebra homework questions for Biomedical Engineering. Academic year and tutorial numbers are unverified.",
    videoIds: ["8QwMKMnGTSs", "yKiJNFsLei4", "u8WAmelu8nI"],
    confidence: "high",
    notes: "Video IDs, titles and durations verified using yt-dlp on 2026-11-16; YouTube oEmbed separately verified all three. Individual metadata restricted by YouTube sign-in; upload dates, academic year and tutorial numbers are not established.",
  },
  {
    id: "PLm0oTNdEqyalMoJvzAouqqQoCU3NyWiBI",
    url: "https://www.youtube.com/playlist?list=PLm0oTNdEqyalMoJvzAouqqQoCU3NyWiBI",
    title: "תרגילים ופתרונות בתורת החבורות",
    courseId: "group-theory",
    contentType: "worked-solution",
    description: "Worked solutions in Group Theory.",
    videoIds: ["azBkoNLUs8M"],
    confidence: "high",
  },
  {
    id: "PLm0oTNdEqyamkS2BnpUAV7T_O9tHIG0NB",
    url: "https://www.youtube.com/playlist?list=PLm0oTNdEqyamkS2BnpUAV7T_O9tHIG0NB",
    title: "אלגברה לינארית טריקים שתיקים ודברים לזכור",
    courseId: "linear-algebra",
    contentType: "memory-aid",
    description: "Linear algebra tricks and things to remember.",
    videoIds: ["KJ5TNM4b8TU"],
    confidence: "high",
  },
  {
    id: "PLm0oTNdEqyalwtYng6d2FFijOXHsBT_Sn",
    url: "https://www.youtube.com/playlist?list=PLm0oTNdEqyalwtYng6d2FFijOXHsBT_Sn",
    title: "אלגברה לינארית - ו״ע, ע״ע ,מ״ע ,פ״א .",
    courseId: "linear-algebra",
    contentType: "worked-solution",
    description:
      "Eigenvectors, eigenvalues, representing matrices, characteristic polynomial.",
    videoIds: ["yZ8u7h6ozVY"],
    confidence: "high",
  },
  {
    id: "PLm0oTNdEqyakp7mgEnt8GzCfrpz-YSS1Y",
    url: "https://www.youtube.com/playlist?list=PLm0oTNdEqyakp7mgEnt8GzCfrpz-YSS1Y",
    title: "Span Of Consciousness (EP)",
    courseId: "linear-algebra",
    contentType: "song",
    description: "Original songs about linear algebra concepts, across musical styles.",
    videoIds: [
      "FfgbA3mzCIk",
      "WVJruw0hlPc",
      "XEXLwitVLKs",
      "uSx5mZZ6-xc",
      "wOzP-UZqgsw",
    ],
    confidence: "high",
  },

  {
    id: "PLm0oTNdEqyakPZNxPchsnGy7R7BnkP2ML",
    url: "https://www.youtube.com/playlist?list=PLm0oTNdEqyakPZNxPchsnGy7R7BnkP2ML",
    title: "אלגברה לינארית להנדסת חשמל תשפ״ו",
    courseId: "linear-algebra",
    contentType: "tutorial",
    description: "All 18 playlist videos, including exam practice, from the 2025–2026 Electrical Engineering course.",
    videoIds: ["gqS1pPvu5qg", "ErDLMXsSEJk", "oT-QUUj4fOg", "PuXRbY3MR0Y", "2_vovGfLaXc", "NyXE5_uDZ-A", "klqgBG28a74", "ehtLUKVJWTw", "t44ITGiL-e0", "N6LBon7c3HA", "NphKNUJHaSk", "Xa8m8qdwwdU", "HoiJqB9YFac", "tC8LUhP-wwA", "Bq8Jtj3RrZk", "pgf5ziZ-CSw", "LyjVmZF2O1I", "Lo71npUZp1U"],
    confidence: "high",
  },
  {
    id: "PLm0oTNdEqyaml_II1IKiInf06g2LTBeyt",
    url: "https://www.youtube.com/playlist?list=PLm0oTNdEqyaml_II1IKiInf06g2LTBeyt",
    title: "אלגברה לינארית להנדסה ביו רפואית תשפ״ו",
    courseId: "linear-algebra",
    contentType: "tutorial",
    description: "All 17 playlist videos, including extra classes, from the 2025–2026 Biomedical Engineering course.",
    videoIds: ["ErDLMXsSEJk", "QTUgOMT3XsU", "-xXnLM2D0bs", "2_vovGfLaXc", "36hPC5Df4QI", "vZoQV4bFF78", "uI71yDBKYNs", "KIhNvE5yw0I", "i6ql3gmfc18", "c-R5LecXdPI", "AXVNs9FetTQ", "QjJ8zNyjbUk", "Pu7IxrS5UGw", "XIhKVA9QOkI", "jbX_FeN4kx0", "0-UqUxYz-VM", "DsrTaKBdMC4"],
    confidence: "high",
  },
  {
    id: "PLm0oTNdEqyalxtp6tUphCnuvojTdVE3Pn",
    url: "https://www.youtube.com/playlist?list=PLm0oTNdEqyalxtp6tUphCnuvojTdVE3Pn",
    title: "חדוו״א 2 להנדסות",
    courseId: "hedva2",
    contentType: "worked-solution",
    description: "A worked example on mass and center of mass of a three-dimensional body.",
    videoIds: ["w9lViXVaYZE"],
    confidence: "high",
  },
  {
    id: "PLEvis3LHS9Ks",
    url: "https://www.youtube.com/playlist?list=PLEvis3LHS9Ks",
    title: "אלגברה לינארית להנדסות 2026-2027",
    courseId: "linear-algebra",
    contentType: "tutorial",
    description: "Tutorials 1–11: biomedical and electrical engineering, recorded in 2026–2027.",
    videoIds: ["7sz0tG5wm_k", "yEKZuk4CJz8", "hO1vnitmALY", "QBbP1s2q6jQ", "USYHQMUb_4k", "AnELB0rgVoA", "gqhfnsazGlg", "sv5s_fz6FKA", "SWeMUCBTiZc", "S_6V62Esxxk", "c9o9GCvNWag", "-J6ucUuA56A", "hGOBsQx1oNY", "rujieps4isc", "rKNRT8A5ymY", "jGjGSJFibiM", "4-6uFqHX-yw", "2tMrNminZ9Y", "KJ9rZ7OP17k", "MYP2y5KKN4s", "ZINkpAfA3dk", "Cc9AKi4tkHs", "Xy7s8vz1kk4", "xL5B6qhW6g0", "QSUn0l4b33w", "lpHbtmZLqZ4"],
    confidence: "high",
    notes: "Video titles, IDs and durations retrieved from the instructor-provided YouTube playlist on 2026-10-27, 2026-10-29, 2026-11-03, 2026-11-05, and 2026-11-11. Individual upload date of KJ9rZ7OP17k verified 2026-11-11; dates of 4-6uFqHX-yw and 2tMrNminZ9Y unavailable due to YouTube sign-in restriction. 2026-11-30: three tutorial 6 recordings verified by playlist metadata and oEmbed; individual publication dates and descriptions unavailable. 2026-12-03: two biomedical tutorial 7 recordings verified by playlist metadata; individual publication dates and descriptions unavailable. 2026-12-09: biomedical tutorial 8 Monday verified by playlist metadata and oEmbed; publication date and description unavailable. Electrical tutorial 8 W9fhbX-Of_k withheld pending duration and availability verification. 2026-12-14: biomedical tutorial 8 Wednesday verified by playlist metadata and oEmbed; publication date and description unavailable. Electrical tutorial 8 remains unavailable (yt-dlp and oEmbed 404). 2026-12-23: biomedical tutorials 9 and 10 and electrical tutorial 10 verified from playlist metadata and oEmbed; individual publication dates and descriptions unavailable. Electrical tutorial 8 remains unavailable (oEmbed 404).",
  },
];

// Helpers
export function playlistsForCourse(courseId: string): TeachingPlaylist[] {
  return teachingPlaylists.filter((p) => p.courseId === courseId);
}

export function playlistsByContentType(type: ContentType): TeachingPlaylist[] {
  return teachingPlaylists.filter((p) => p.contentType === type);
}

export function playlistById(id: string): TeachingPlaylist | undefined {
  return teachingPlaylists.find((p) => p.id === id);
}
