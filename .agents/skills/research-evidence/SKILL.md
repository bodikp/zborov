---
name: research-evidence
description: Use for finding, indexing or interpreting photographs, film, maps, LiDAR, archives and text, assigning evidence to a model or era, or establishing a new locality or survey.
---

# Research evidence

[World building](../world-building/SKILL.md) · [Shared work and releases](../world-building/SKILL.md#resume-or-share-work)

The outcome is a traceable observation that can change a decision. Search existing IDs, alternate names, locations and nearby collections in the [place index](../../../places/sk/README.md) and [current registers](references/collections.md). Check identity and contrary evidence. A search hit is a lead. Inspect the original, follow a gallery to its actual frame and record the usable area, date basis, obstructions and any access limits.

## Source collection

Use [one collection](../world-building/references/deliverables.md#locations) per coherent body of evidence. Its `sources.json` contains a `sources` array. Each record carries a stable `id`, `type`, `source` (publisher URL or archive reference), `date` (with precision or null), `places` (IDs), `subjects` (IDs or terms), `credit` and `license` (state unknown rights explicitly). Use `title`, `aliases`, `tags`, `parent`, `locator` and `notes` when useful. Link related crops and alternate publications to the same exposure. Reuse existing catalogue IDs directly.

Large photo collections can retain named image files under `images/`. Set `imageFiles` and `places` beside the sources array as in [Košice](../../../evidence/collections/kosice/sources.json). The [reader](../../../research/collections.mjs) joins a previously cited image by its existing ID. The three established public photo inventories feed the Lab. Keep private material out of those files.

The collection `README.md` records scope, findings, contradictions, selection limits and gaps. Research once in English. Keep Slovak and English place names, original credits and historical aliases. Provide both languages for published page text. Keep private household information, third-party photographs, scans, video and restricted downloads outside Git and both releases. A citation confers no texture or redistribution rights. Only store authorized redistributable resources in `files/`.

A searchable collection lives one directory below `evidence/collections/`, `evidence/maps/` or `evidence/surveys/`. Use unique IDs (letters, digits, underscore and hyphen), a date string or `null`, and arrays for places and subjects. [Search](../../../research/find.mjs) includes these records. A note in `research/<theme>/` can contain ordinary English prose and tables. Cite the IDs there. Only a [separate selection](../compose-scene/references/towns.md#adding-a-town-to-the-lab) makes images available in the Lab.

## Archives and testimony

For an offline book or archive record the institution, collection, shelf mark, page or folio and, if available, catalogue URL. Record whether you examined the item or only found a catalogue lead. For an oral account retain provenance, permission for the intended use and the distinction between interview date and event date. Seek independent dating and mark unresolved memories accordingly. Store private identities, consent records and recordings only in authorized storage. Credit a public or anonymized source in the register as permitted.

For derivative use check the author, required credit, modifications, share-alike terms, depicted works and venue restrictions at the publisher. Preserve conflicts and state what could resolve them. Two products from one survey flight share a dependency.

## Selection for an asset or world

Assign sources in the asset’s or world’s `evidence.json`. Include relevant photos, prose, maps, measurements and footage. For an asset select evidence of its physical state, appearance or behaviour. For a world select evidence of the dated layout, activity and relationships between placements. Refer to inherited landmark matches by asset, placement and camera ID. A Lab scene can display these sources without its own selection.

Use `sources` rows with `id`, `use`, and optional `camera`, `locator`, `limits` and `notes`. Document missing angles or why the task has no applicable imagery. An example selection for the [parish brief](../world-building/assets/brief.md) follows.

```json
{
  "sources": [
    {"id":"M02","use":"compare","camera":"M02"},
    {"id":"M01","use":"compare","camera":"M01","limits":"Visible roofs and chapel overlap only"},
    {"id":"LM-154","use":"support","notes":"Chandelier profile. Flash and uncertain pose."},
    {"id":"MP-167","use":"support","notes":"Roof plan and extent of side bays."},
    {"id":"LM-MARG-05","use":"independent-check","notes":"Withheld from fitting. Previously reviewed."}
  ]
}
```

- `compare` means an intended direct match. Name a [fitted camera](../calibrate-camera/SKILL.md) for photographic comparisons, including a stable crop or video frame. Scope partial matches explicitly. Scaffolding can obscure a wall while leaving the tower usable. A pending fit stays unverified.
- `support` constrains a feature without an overlay. `independent-check` records what was withheld and from which decisions. A second crop shares a viewpoint. Disclose any exposure or reuse during tuning.
- `context`, `exclude` and `pending` explain relevant surroundings, conflicting states and unresolved access or dating. Use these where a choice needs explaining. Leave other discovered items in the collection.

Keep three facts distinct when reporting photos.

| Term | What establishes it |
| --- | --- |
| Assigned | The asset or world selects the source for a stated use. It can remain unplaced. |
| Camera-matched | A fitted camera resolves for that subject and state. Label estimates separately. |
| Compared | A reviewer inspected the source and actual output together and recorded the result and limits for that use. An intended `compare` row or inherited fit alone cannot establish this. |

Choose views for information, diversity and risk, including inconvenient angles. No photo quota or blanket calibration requirement. Record the sampling basis and omissions. During modelling, select sources that distinguish competing interpretations. For final review cover every reference required by the brief, even if only a few have cameras. For an explicit exhaustive audit keep an observation or gap per candidate, as in the [cathedral survey](../../../evidence/collections/kosice/cathedral-review.tsv).

## How to evaluate evidence

- Separate construction, repair, capture, recollection and publication dates. Identify what stood, was absent or remains uncertain for the proposed era. A contract can show intent. A census can reveal sampling bias. Neither establishes a specific façade.
- Give one source ID to a report, map or video. Cite page, sheet, feature or shot. For footage specify a positive time interval, cuts, frame rate, orientation and visible action. Count repeated views and independent visits separately.
- For [ground surveys](references/ground-surveys.md) retain product ID, footprint, acquisition, coordinate system, vertical datum, resolution, registration, masks, error and independent controls. DMR describes terrain and DMP includes surfaces. Distinguish acquisition date from delivery. Check the [Košice measurements](../../../places/sk/localities/kosice/cathedral-survey.md) before inferring a roof or interior from a raster.
- Place observations at the narrowest supported scope. State the constraint, competing explanation, chosen interpretation and what would change it in the subject’s brief. A source in another town can establish a construction precedent while the local placement remains unknown.

A useful [review](../review-reconstruction/SKILL.md) can trace a claim back to its original observation and identify where the inference begins. [Release repository changes](../publish-world/SKILL.md) under the shared workflow.
