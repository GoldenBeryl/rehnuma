# 07: Campus Map

**What to build:** A Campus Map screen (reached from Home and links; not a nav tab) showing FAST Lahore as a tilted, raised 3D drawing: Blocks A–F (Admin A, Civil B, CS C, Electrical & Management D, Library E, New Building F), the cafe, masjid, Gates 3 and 5, cricket ground, futsal, basketball, badminton and parking, laid out like the reference map in `assets/source/fast-lhr-map.png`. The student can drag and pinch/scroll to zoom. Tapping a block opens a sheet with a tab per floor and that floor's rooms. A search box finds a room (forgiving of case and spacing, so "cs12" finds "CS-12") and highlights its block and selects its floor. Floor/room placements may be approximate. The campus layout and room search live in a pure campus-geometry module with unit tests. The navigation state supports a typed "open map at room/block" action for later tickets.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] Unit tests: room search for exact, case/spacing variants and unknown rooms
- [ ] Tapping a block opens its floor sheet (app-level test)
- [ ] Searching a room highlights its block and selects the right floor (app-level test)
- [ ] Map blocks have accessible names; the map is usable by keyboard for selecting blocks
- [ ] Drag and zoom work by mouse and touch; tilt and motion respect reduced motion
- [ ] Looks right inside the iPhone frame
