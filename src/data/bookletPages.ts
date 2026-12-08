import { readFileSync } from "node:fs";
import { join } from "node:path";

interface Chapter {
  source_url: string;
  source_physical_start: number;
  original_page_label_start: string;
}

const printedPages = new Map<string, string>();
for (const track of ["linear-algebra", "linear-algebra-biomedical"]) {
  const path = join(process.cwd(), "public", "materials", "2026-2027", track, "tutorial-downloads.json");
  const { files }: { files: Chapter[] } = JSON.parse(readFileSync(path, "utf8"));
  for (const chapter of files) {
    printedPages.set(
      chapter.source_url + "#page=" + chapter.source_physical_start,
      chapter.original_page_label_start,
    );
  }
}

export function printedBookletPage(url: string, physicalPage: number): string {
  const key = url + "#page=" + physicalPage;
  const printed = printedPages.get(key);
  if (printed === undefined) throw new Error("Missing printed page for " + key);
  return printed;
}
