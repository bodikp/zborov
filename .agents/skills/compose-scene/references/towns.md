# A place in the Lab

## Compose a town study in the Lab

Use [Cathedral square](../../../../kosice/square.md) as a worked example of a first block. Put the bounded plan, stable local IDs, address overrides, dates, source IDs and exceptions in the town folder. Use the [shared frontage templates](../../../../assets/architecture/townhouse.js) and [metric finishes](../../../../assets/materials/civic.js) for repeatable features. Put a unique landmark alongside its peers. Give the [scene](../../../../assets/scenes/kosice.js) one local frame, a ground datum and explicit limits. Show the whole composition before isolating a layer. Label estimated surroundings and distinguish a neighbouring reference from a direct match.

Publish it through [Places](../../../../apps/asset-lab/places.html) and the [existing Lab catalogue](../../../../apps/asset-lab/catalogue.js). Use the same resolved assets, camera coordinates, aspect and vertical field of view for the live model and the offline renders. Include a roof view, opposing approaches, at least one ordinary street and reciprocal interior views when the evidence supports them. Link the comparison photographs, record which are held out and keep uncalibrated study cameras out of the photographic register. Test sightlines against adjacent walls and trees as well as the target.

Reproduce [survey measurements](../../../../kosice/cathedral-survey.md) from local files with a local extraction script. Preserve the coordinate system, masks, sample counts, height datum and disagreements. Register photo controls and unused checks separately in native pixels. [Photo Lab](../../calibrate-camera/references/photo-lab.md#košice) uses the same camera controls, renderer conventions and export format across towns. Supply a town frame and scene adapter for new subjects. Check each optical axis against the composed scene before accepting the fit.

Run `npm run render:square` for the eight Košice views whenever their inputs change. [The packer](../../../../tools/square-plates.mjs) checks the scene dependency signature and hashes for all eight views, first under `exports/square`, then in the previous Lab beside `ZBOROV_G7_CACHE`. A development build without plates can open Explore 3D. Preserve the full set for publication.

## Adding a town to the Lab

Use unique photo prefixes and canonical IDs. Keep the town loader separate from Zborov's placement and screening logic. Validate across inventories, then publish URL metadata through the [Lab build](../../../../tools/build-lab.mjs). Use [Košice](../../../../kosice/inventory.mjs) as an example. Add the town to [Places](../../../../apps/asset-lab/places.html) and the [photo selector](../../../../apps/asset-lab/photos.html). Link the shared materials and studies. Only offer map, scene and fitted comparison actions when that town has real data for them. A thumbnail check, a survey use and a fitted camera are different stages.

Run `node research/find.mjs --check`, `node kosice/inventory.mjs`, `npm run check:evidence` and the [applicable checks](../../publish-world/references/checks.md#technical-checks). Check the affected inventories and an old Zborov photo link before [publishing](../../publish-world/SKILL.md#shared-releases).
