import { describe, expect, it } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { getHighlights } from "@/lib/highlights";

function makeApps() {
  return mkdtempSync(path.join(tmpdir(), "hub-apps-"));
}

function writeItem(appsDir: string, app: string, name: string, fm: string) {
  const dir = path.join(appsDir, app, "content");
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, name), `---\n${fm}\n---\n\nBody.\n`);
}

describe("getHighlights", () => {
  it("returns [] when no sibling content exists", () => {
    expect(getHighlights(makeApps())).toEqual([]);
  });

  it("collects across apps, tags, sorts desc, limits, and skips hub", () => {
    const apps = makeApps();
    writeItem(apps, "code", "one.mdx", 'title: "CLI tool"\ndate: "2026-05-01"\nurl: "https://code.huzaifahtariq.com/cli"');
    writeItem(apps, "photo", "two.md", 'title: "Dolomites"\ndate: "2026-06-10"\nurl: "https://photo.huzaifahtariq.com/dolomites"');
    writeItem(apps, "hub", "ignored.mdx", 'title: "x"\ndate: "2026-01-01"\nurl: "https://huzaifahtariq.com"');

    const all = getHighlights(apps);
    expect(all.map((h) => h.tag)).toEqual(["PHOTO", "CODE"]);

    expect(getHighlights(apps, 1)).toHaveLength(1);
  });

  it("throws with file path on invalid frontmatter", () => {
    const apps = makeApps();
    writeItem(apps, "code", "bad.mdx", 'title: "No date"');
    expect(() => getHighlights(apps)).toThrowError(/bad\.mdx/);
  });

  it("enforces strict ISO date format (YYYY-MM-DD)", () => {
    const apps = makeApps();
    writeItem(apps, "code", "bad-date.mdx", 'title: "Non-ISO date"\ndate: "May 1, 2026"\nurl: "https://code.huzaifahtariq.com/test"');
    expect(() => getHighlights(apps)).toThrowError(/bad-date\.mdx/);
  });
});
