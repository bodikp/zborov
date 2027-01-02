# Slovakia in 3D

The visitor is built from site.json, locale.json and the selected world data.
The legacy archive under apps/visitor and the Lab have separate builds.

Run npm ci, npm run build:explore and npm run capture:explore from the root.
The last step uses Python Playwright and Chromium at /usr/bin/chromium.
Serve exports/slovakia/ over HTTP. Rebuild into a clean output directory for release.
The capture command creates five JPEGs and their camera, revision and digest records.
Use npm run check:explore to check the output before publishing.

## Adding a catalogue entry

Choose a stable id and numeric era. The locality defaults to the id. To reuse
a scene under a new ID, set locality explicitly. Use the existing world.json
route stops or supply a station JSON file. Each stop needs id, sk, en, at
(horizontal metres), plus look (target relative to the local ground datum)
or shot (absolute eye, target and vertical fov). Set start, cover, landmarks,
description, optional route polyline and aliases. The optional properties file
must index unique footprint IDs. Do not use terrain extent as coverage.

Bindings name existing scene or world exports. Use compose plus ground or
walker for street assemblies. A factory may instead return a prepared scene
with compose and walker. Geometry, lighting and collision stay in the shared
layers. Every generated provider entry contains only re-exports. The browser
loads the selected provider on demand. Disable optional controls with the
disabled array on an entry. No application handler, HTML template or language
branch should be added for a place or date.

Station links use ?world=ID&era=YEAR#STATION. A view link appends ~ followed
by eye, target and vertical field of view. Saved poses open in orbit mode.
Legal and access restrictions for the previous archive still apply. Preserve
the audience and previous deployment for rollback.

## Live tours

A world's tourFile selects a JSON array under tours/. A deep link takes
?world=ID&era=YEAR&tour=town or &tour=landmark. Each tour has a stable id,
version, bilingual title, interior flag and ordered shots. Coordinates are
metres in the assembled world frame (Y up). Each shot has a bilingual
highlight name, seconds, fromEye, toEye, target and vertical fov in degrees.
An optional haze overrides the scene fog. The shared player uses smoothstep
for eye movement and a five-degree lens push within each shot. Shot boundaries
are deliberate cuts, including entry to reconstructed interiors. Do not use
a camera cut as evidence for collision-free walking. Increase the tour version
when changing the path. Prešov uses the same calibrated church for street and interior views.

Bardejov and Dlhá Lúka have exterior models only. Keep their tour names
explicit about this until a supported interior can be selected.
