# 08: "You are here" and compass

**What to build:** The map shows a pulsing "you are here" dot starting at Gate 5, which the student can drag to set where they are. A small compass in the corner shows north when nothing is selected. When a block or room is selected, an arrow from the dot points toward it and a readout says, for example, "C-Block · ~120 m · north-east". On a phone with a compass, an "Enable compass" button requests permission (iOS) and then the arrow follows the live heading; when unavailable or denied, the map stays north-up with no errors. Distance and direction come from the campus-geometry module (approximate metres, bearing, 8-point label), with unit tests.

**Blocked by:** 07

**Status:** ready-for-agent

- [x] Unit tests: known point pairs give the expected 8-point label and roughly expected metres, including N/S/E/W edge cases
- [x] Selecting a block shows the readout (app-level test)
- [x] Dragging the dot changes the readout
- [x] No DeviceOrientation support → no button errors, north-up
- [x] Looks right inside the iPhone frame
