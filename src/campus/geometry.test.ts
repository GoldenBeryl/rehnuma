import { describe, expect, it } from "vitest";
import { timetable } from "../data";
import { blocks, CAMPUS_SIZE, landmarks, METRES_PER_UNIT, START_POINT, searchCampus } from "./geometry";

describe("searchCampus: rooms", () => {
  it("finds CS-12 on the 2nd floor of C-Block", () => {
    const match = searchCampus("CS-12");
    expect(match).toMatchObject({ kind: "room", room: { id: "CS-12" }, block: { id: "C", name: "C-Block" }, floor: { level: 2 } });
  });

  it.each(["cs12", "cs-12", "CS 12", "  Cs - 12 ", "cS12"])("is forgiving of case and spacing: %j finds CS-12", (q) => {
    expect(searchCampus(q)).toMatchObject({ kind: "room", room: { id: "CS-12" } });
  });

  it("tells numbered rooms apart from similarly named labs", () => {
    expect(searchCampus("CS Lab 12")).toMatchObject({ room: { id: "CS Lab 12" }, block: { id: "D" }, floor: { level: 2 } });
    expect(searchCampus("cs1")).toMatchObject({ room: { id: "CS-1" }, block: { id: "C" }, floor: { level: -1 } });
  });

  it("finds rooms in other blocks and named rooms", () => {
    expect(searchCampus("nf 305")).toMatchObject({ block: { id: "F" }, floor: { level: 3 } });
    expect(searchCampus("ce-13")).toMatchObject({ block: { id: "B" }, floor: { level: 2 } });
    expect(searchCampus("auditorium")).toMatchObject({ block: { id: "C" }, floor: { level: 0 } });
    expect(searchCampus("cafe")).toMatchObject({ block: { id: "F" }, floor: { level: 0 } });
  });

  it.each([...new Set(timetable.map((c) => `${c.room}|${c.block}`))])("finds every timetable room in its block: %s", (pair) => {
    const [room, block] = pair.split("|");
    expect(searchCampus(room)).toMatchObject({ kind: "room", block: { id: block } });
  });

  it.each(["CS-99", "zz top", "", "   ", "--"])("returns null for unknown rooms: %j", (q) => {
    expect(searchCampus(q)).toBeNull();
  });
});

describe("searchCampus: blocks", () => {
  it.each([
    ["C-Block", "C"],
    ["c block", "C"],
    ["block e", "E"],
    ["Library", "E"],
    ["admin", "A"],
    ["new building", "F"],
  ])("%j finds block %s", (q, id) => {
    expect(searchCampus(q)).toMatchObject({ kind: "block", block: { id } });
  });
});

describe("campus layout", () => {
  it("is a north-up plane about 300 m by 210 m", () => {
    expect(CAMPUS_SIZE.width * METRES_PER_UNIT).toBeCloseTo(300, -1);
    expect(CAMPUS_SIZE.height * METRES_PER_UNIT).toBeCloseTo(210, -1);
  });

  it("has Blocks A to F, every footprint on the plane and none overlapping", () => {
    expect(blocks.map((b) => b.id).sort()).toEqual(["A", "B", "C", "D", "E", "F"]);
    const rects = [...blocks.map((b) => b.footprint), ...landmarks.flatMap((l) => (l.footprint ? [l.footprint] : []))];
    for (const r of rects) {
      expect(r.x).toBeGreaterThanOrEqual(0);
      expect(r.y).toBeGreaterThanOrEqual(0);
      expect(r.x + r.w).toBeLessThanOrEqual(CAMPUS_SIZE.width);
      expect(r.y + r.h).toBeLessThanOrEqual(CAMPUS_SIZE.height);
    }
    for (const a of blocks)
      for (const b of blocks) {
        if (a === b) continue;
        const A = a.footprint, B = b.footprint;
        const overlap = A.x < B.x + B.w && B.x < A.x + A.w && A.y < B.y + B.h && B.y < A.y + A.h;
        expect(overlap, `${a.name} overlaps ${b.name}`).toBe(false);
      }
  });

  it("matches the reference map's relative positions (top is north)", () => {
    const at = (id: string) => blocks.find((b) => b.id === id)!.footprint;
    expect(at("F").y).toBeLessThan(at("D").y); // F is north of D
    expect(at("D").y).toBeLessThan(at("A").y); // D is north of A
    expect(at("E").y).toBeLessThan(at("B").y); // Library is north of Civil
    expect(at("C").x).toBeGreaterThan(at("A").x); // CS is on the east side
    expect(at("E").x).toBeLessThan(at("A").x); // Library is west of Admin
  });

  it("has the named landmarks and starts at Gate 5 on the south edge", () => {
    for (const name of ["Gate 3", "Gate 5", "Masjid", "Cricket Ground", "Futsal", "Basketball", "Badminton", "Car Parking", "New FAST Cafe"])
      expect(landmarks.map((l) => l.name)).toContain(name);
    expect(START_POINT).toEqual(landmarks.find((l) => l.id === "gate-5")!.point);
    expect(START_POINT.y).toBeGreaterThan(CAMPUS_SIZE.height * 0.9);
  });

  it("gives every room a unique id", () => {
    const ids = blocks.flatMap((b) => b.floors.flatMap((f) => f.rooms.map((r) => r.id)));
    expect(new Set(ids).size).toBe(ids.length);
  });
});
