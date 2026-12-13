import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { opportunities } from "../src/data/opportunities.ts";
import { schools } from "../src/data/schools.ts";
import { universities } from "../src/data/universities.ts";
import {
  categoryPrepGuides,
  getPrepGuideForOpportunity,
  getPrepGuideForSchool,
  getPrepGuideForUniversity,
} from "../src/data/prepGuides.ts";

test("all requested events, competitions, volunteering, and scholarships exist with valid local images", () => {
  const expected: Record<string, string> = {
    "opp-tedx": "events",
    "opp-explorex": "events",
    "opp-fanni-mobtaker": "competitions",
    "opp-isef": "competitions",
    "opp-efb": "volunteering",
    "opp-open-doors": "scholarships",
    "opp-canada-idp": "scholarships",
  };

  for (const [id, category] of Object.entries(expected)) {
    const found = opportunities.find((o) => o.id === id);
    assert.ok(found, `Missing opportunity ${id}`);
    assert.equal(found.category, category);
    if (found.cover.startsWith("/")) {
      const filePath = path.join(process.cwd(), "public", found.cover.slice(1));
      assert.ok(fs.existsSync(filePath), `Missing public asset ${filePath}`);
    }
  }
});

test("schools dataset includes all 10 IATS schools and American schools with specializations", () => {
  const iats = schools.filter((s) => s.group === "iats");
  const american = schools.filter((s) => s.group === "american");
  assert.equal(iats.length, 10);
  assert.ok(american.length >= 4);
  for (const school of schools) {
    assert.ok(school.programs.length >= 2, `${school.id} should list programs`);
    if (school.image.startsWith("/")) {
      const filePath = path.join(process.cwd(), "public", school.image.slice(1));
      assert.ok(fs.existsSync(filePath), `Missing public school asset ${filePath}`);
    }
  }
});

test("universities dataset includes real Egyptian universities with Engineering and Computers & AI", () => {
  assert.ok(universities.length >= 8);
  const hasEng = universities.filter((u) => u.facultyDomains.includes("Engineering"));
  const hasCs = universities.filter((u) => u.facultyDomains.includes("Computers & AI"));
  assert.ok(hasEng.length >= 8);
  assert.ok(hasCs.length >= 8);
});

test("prep guides cover scholarships, universities, schools, and competitions with subjects and YouTube/course resources", () => {
  for (const kind of ["scholarships", "universities", "competitions", "schools"] as const) {
    const guide = categoryPrepGuides[kind];
    assert.ok(guide.acceptanceSteps.length >= 3, `${kind} needs acceptance steps`);
    assert.ok(guide.requiredSubjects.length >= 3, `${kind} needs required subjects`);
    assert.ok(guide.resources.some((r) => r.type === "youtube"), `${kind} needs YouTube resources`);
    assert.ok(guide.resources.some((r) => r.type === "course"), `${kind} needs course resources`);
  }

  const openDoors = opportunities.find((o) => o.id === "opp-open-doors");
  assert.ok(openDoors);
  const openDoorsGuide = getPrepGuideForOpportunity(openDoors);
  assert.equal(openDoorsGuide.kind, "scholarships");
  assert.ok(openDoorsGuide.requiredSubjects.some((s) => s.name.includes("Mathematics")));

  const isef = opportunities.find((o) => o.id === "opp-isef");
  assert.ok(isef);
  const isefGuide = getPrepGuideForOpportunity(isef);
  assert.equal(isefGuide.kind, "competitions");

  const cairoUni = universities.find((u) => u.id === "uni-1");
  assert.ok(cairoUni);
  const uniGuide = getPrepGuideForUniversity(cairoUni);
  assert.equal(uniGuide.kind, "universities");
  assert.ok(uniGuide.requiredSubjects.some((s) => s.name.includes("Biology")));

  const elsewedy = schools.find((s) => s.id === "iats-1");
  assert.ok(elsewedy);
  const schoolGuide = getPrepGuideForSchool(elsewedy);
  assert.equal(schoolGuide.kind, "schools");
  assert.ok(schoolGuide.requiredSubjects.some((s) => s.name.includes("Computer Basics")));
});
