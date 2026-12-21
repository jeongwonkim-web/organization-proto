import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  people,
  person,
  storeOf,
  storeLabel,
  atStore,
  regionOf,
  stores,
  regionIds,
  leader,
  reports,
  matchPerson,
  matchStore,
} from "../src/data.ts";

test("stores and employees have unique IDs and valid references", () => {
  assert.equal(stores.length, 19);
  assert.equal(new Set(stores.map((s) => s.coordinates.join(","))).size, 19);
  assert.equal(stores.filter((s) => matchStore(s, "Seoul")).length, 10);
  assert.equal(stores.filter((s) => matchStore(s, "Gyeonggi")).length, 9);
  assert.equal(new Set(stores.map((s) => s.id)).size, stores.length);
  assert.equal(new Set(stores.map((s) => s.code)).size, stores.length);
  for (const name of ["강남플래그십", "강남팝업", "수원점", "타임빌라스점"])
    assert.equal(stores.filter((s) => s.name === name).length, 1);
  assert.equal(new Set(people.map((p) => p.id)).size, people.length);
  for (const s of stores) {
    assert.match(s.code, /^\d{4}$/);
    assert.equal(storeLabel(s), `${s.code} · ${s.english}`);
    if (s.region) assert.ok(regionIds.includes(s.region));
    assert.ok(s.coordinates[0] > 126 && s.coordinates[0] < 128);
    assert.ok(s.coordinates[1] > 37 && s.coordinates[1] < 38);
    assert.match(s.coordinateSource, /^https:/);
    assert.ok(s.address && s.location);
    if (s.image) assert.ok(existsSync("public" + s.image));
  }
  for (const p of people) {
    assert.ok(!p.partTime);
    if (p.store) {
      const s = storeOf(p);
      assert.ok(s);
      assert.ok(atStore(s).includes(p));
      assert.equal(regionOf(p), s.region);
    }
  }
});

test("reporting chains resolve without cycles", () => {
  for (const id of Object.keys(reports)) {
    const seen = new Set();
    let current = id;
    while (current) {
      assert.ok(person(current));
      assert.ok(!seen.has(current));
      seen.add(current);
      current = reports[current];
    }
  }
  assert.equal(person(reports["south-sp"]), leader(storeOf(person("south-sp"))));
});

test("bilingual search combines location, role, department and staff contacts", () => {
  for (const q of [
    "L65",
    "3559",
    "L65 Mall",
    "청량리",
    "cheongnyangni",
    "north 러닝",
    "스포츠 리더 러닝",
    "김정원",
    "Jeongwon Kim",
    "jeongwon.kim@decathlon.com",
  ]) {
    assert.ok(matchPerson(person("sp-r"), q));
  }
  assert.ok(!matchPerson(person("sp-r"), "South Region"));
  assert.ok(!matchPerson(person("sp-r"), "fitness"));
  assert.ok(matchPerson(person("sp-h"), "Yoonho Jeong 하이킹"));
  assert.ok(matchPerson(person("sl"), "Dongjin Lee 이동진"));
  assert.equal(atStore(storeOf(person("sl"))).length, 3);
  assert.deepEqual(
    stores.filter((s) => matchStore(s, "south 동탄 3280")).map((s) => s.code),
    ["3280"],
  );
});
