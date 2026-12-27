# Terrain and geometry

Coordinates are metres in EPSG 8353, with u = E + 255840 and v = −1167770 − N. The model uses a separate castle-local frame. The transform is in atlas.js.

- Buildings, roads, bridge ways, administrative outlines and cemetery polygons © OpenStreetMap contributors. Open Database License 1.0. https://www.openstreetmap.org/copyright and https://opendatacommons.org/licenses/odbl/1-0/ apply to the derived database. Source rings and road attribution are retained in geo/source.json and the audit export.
- Ground and surface samples © ÚGKK SR. DMR 5.0 and DMP 1.0, CC BY 4.0. Resampled and offset into the model frame. https://www.geoportal.sk/ and https://creativecommons.org/licenses/by/4.0/
- Aerial measurements, estimated tree heights, roof colours and verification statistics derived from Ortofotomozaika SR 2025 © GKÚ Bratislava, NLC, CC BY 4.0. The full-resolution photographs are separate.
- Regional relief derived from Copernicus GLO-30. https://registry.opendata.aws/copernicus-dem/

Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA. All rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.

The three terrain grids are decimal signed elevations in row order. Ground and valley are in centimetres relative to local datum, with shapes 341 × 341 and 269 × 403. Relief uses quarter units with a vertical offset and shape 561 × 561. The numbered suffix gives the starting row. All grids are transformed, resampled estimates.

Historical reconstructions use the [research catalogue](../../../../research/README.md), the plan references and inventory sources in history.js. The 1955 roof centres are interpreted from historical aerial imagery. Street reference links identify public panorama views. The published source contains generated geometry and camera parameters. Photographs, full aerial tiles, scanned plans, and material maps have separate rights and are excluded. Monument clusters are anonymous geometric estimates, with no identification of individuals.
