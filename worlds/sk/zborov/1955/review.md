---
revision: 37b0cc4d
achieved:
  accuracy: null
  realism: null
  coverage: null
---

# Zborov · 1955 · Review

## Settlement pass against 37b0cc4d

The [dated register](placements.json) carries the existing 245 candidate roofs, 22 road lines and four active crossings. Moving them out of the generator alone reproduced the same fixed village image and geometry hashes. After template fitting, all **210 placed ordinary buildings** use L1 templates. All 199 previous recipe records and all placed rectangles stayed identical. The six dedicated landmark states are unchanged. See the [L2 assessment](../../../../places/sk/localities/zborov/discovery-1955.md#ordinary-properties-near-st-sophia) for the row near the ruined residence.

| Inferred use | Template counts |
| --- | --- |
| Residential · 181 | Richvald 67, Frička 66, Podhradie 27, Dlhá Lúka 12, Stebník 8, Mokroluh 1 |
| Service · 29 | Cart barn 21, byre 8 |

Nine large roofs exceeded the service limit. The small, uncertain H167 mark is too narrow for a dwelling. For these ten the shared size limits now constrain the sampled use. H116 uses the Richvald passage as a provisional fit for a 34 × 7 m range beyond automatic selection. Check whether the range represents several uses before interpreting the long frontage as one house. These counts describe the model only.

## Register and unresolved fits

Building rows give ID, centre u and v, width, depth, rotation in radians and a nominal 4.75 m peak. Roads give width and points. Crossings give endpoints and width. Dimensions are metres in the [world frame](world.json). The old HOFM display conversion used u = 1.004327x − 496.45 and v = 1.004327y − 681.75. Row rotations include synthetic offsets of up to two degrees. Decimal precision preserves the previous layout. H163–H167 retain the earlier bend corrections. H165 runs across the street and the pale mark at H167 is ambiguous. Lane adjustments around monuments and river crossings are hypotheses. See the [source limits](../../../../places/sk/localities/zborov/discovery-1955.md#reading-the-plan).

The fitter kept centres and reduced both dimensions for H52, H69, H79, H81, H111, H119, H131, H150, H155, H169, H171, H177, H184, H190, H196, H199, H204, H212, H218 and H224. Check these against the sheet alongside the **35 omitted candidates** below. A conflict may reflect a duplicate roof, a poor centre or an inaccurate road width.

- Parish and manor reservations overlap H38, H39, H124 and H129.
- H105 overlaps H97 and H136 overlaps H135.
- Road conflicts affect H2, H5, H50, H51, H54, H55, H58, H62, H67, H70, H106, H107, H109, H122, H123, H156, H161, H162, H166, H170, H174, H179, H180, H213, H221, H222, H227, H231 and H232. H221 also overlaps H219.

## Verification limits

The fixed Lab overview shows the open western estate and denser eastern bank. It cannot verify entrances, period finishes or the full pattern of fields and yard access. The two dominant house families account for 133 of 181 inferred dwellings. Compare that concentration against a dated sample before tuning variety. Inspect H11 and H44 for the [existing entrance and wagon-door needs](asset-needs.md).

The village walk check (node checks/village-walk.mjs from packages/world) exercised the 279 m manor walk and 218 m Duklianska approach in both directions. It reported zero conflicts in 14,896 road samples. The [earlier route record](../../../../places/sk/localities/zborov/periods.md#manor-to-footbridge) provides the baseline. Visual wayfinding, individual door approaches, aerial registration and a photographic review of the expanded [target](target.md) remain open.
