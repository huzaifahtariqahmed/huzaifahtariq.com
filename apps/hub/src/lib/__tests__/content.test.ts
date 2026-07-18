import { describe, expect, it } from "vitest";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { getEntries, getSite } from "@/lib/content";

function tempDir() {
  return mkdtempSync(path.join(tmpdir(), "hub-content-"));
}

const valid = {
  number: "01",
  title: "Development",
  description: "Software, systems, things that ship.",
  url: "https://code.huzaifahtariq.com",
  type: "subdomain",
  status: "live",
  image: "development",
};

describe("getEntries", () => {
  it("parses and sorts entries by number", () => {
    const dir = tempDir();
    writeFileSync(path.join(dir, "b.json"), JSON.stringify({ ...valid, number: "02", title: "Photography" }));
    writeFileSync(path.join(dir, "a.json"), JSON.stringify(valid));
    const entries = getEntries(dir);
    expect(entries.map((e) => e.title)).toEqual(["Development", "Photography"]);
  });

  it("throws with filename for malformed entry", () => {
    const dir = tempDir();
    writeFileSync(path.join(dir, "bad.json"), JSON.stringify({ number: "01" }));
    expect(() => getEntries(dir)).toThrowError(/bad\.json/);
  });

  it("allows null url only when status is soon", () => {
    const dir = tempDir();
    writeFileSync(path.join(dir, "soon.json"), JSON.stringify({ ...valid, url: null, status: "soon" }));
    expect(getEntries(dir)[0].url).toBeNull();

    writeFileSync(path.join(dir, "soon.json"), JSON.stringify({ ...valid, url: null, status: "live" }));
    expect(() => getEntries(dir)).toThrowError(/soon\.json/);
  });

  it("throws with filename for invalid JSON syntax", () => {
    const dir = tempDir();
    writeFileSync(path.join(dir, "malformed.json"), "{not json");
    expect(() => getEntries(dir)).toThrowError(/malformed\.json/);
  });

  it("throws when two entries share the same number", () => {
    const dir = tempDir();
    writeFileSync(path.join(dir, "a.json"), JSON.stringify({ ...valid, number: "01", title: "Development" }));
    writeFileSync(path.join(dir, "b.json"), JSON.stringify({ ...valid, number: "01", title: "Photography" }));
    expect(() => getEntries(dir)).toThrowError(/01/);
  });
});

describe("getSite", () => {
  it("parses site.json", () => {
    const dir = tempDir();
    const file = path.join(dir, "site.json");
    writeFileSync(
      file,
      JSON.stringify({
        name: "Huzaifah Tariq",
        tagline: "Engineer, photographer, filmmaker, reader. I build things across disciplines.",
        about: "About text.",
        email: "hello@huzaifahtariq.com",
        socials: [{ label: "GitHub", url: "https://github.com/huzaifahtariqahmed" }],
      })
    );
    expect(getSite(file).name).toBe("Huzaifah Tariq");
  });

  it("throws with filename for invalid JSON syntax", () => {
    const dir = tempDir();
    const file = path.join(dir, "site.json");
    writeFileSync(file, "{not json");
    expect(() => getSite(file)).toThrowError(/site\.json/);
  });

  it("throws with real filename for schema-invalid custom site file", () => {
    const dir = tempDir();
    const file = path.join(dir, "custom-site.json");
    writeFileSync(
      file,
      JSON.stringify({
        name: "Test",
        tagline: "Test",
        about: "Test",
        email: "invalid-email",
        socials: [],
      })
    );
    expect(() => getSite(file)).toThrowError(/custom-site\.json/);
  });
});
