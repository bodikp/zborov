// Photographic outlines traced independently of the mesh. Coordinates are in
// each registered camera's image plane. Keep the original RGB including glass,
// self-shading and reflections. Omit the cast shadow and neighbouring vehicles.
// Regions are fixed [left, top, width, height] crops in the same camera frame.
export const subjects={
  'LS-GOLF-5K-01':{
    regions:{headlamp:[418,292,204,102],windshield:[339,118,152,60],grille:[622,351,75,32]},
    asset:'object.vehicle.golf',rightHandDrive:true,paint:'#e3e3dd',path:`
    M31 250 Q31 236 36 222 L39 195 Q40 169 50 163
    L89 91 Q94 81 104 78 C130 70 203 67 251 67
    C321 67 404 74 454 87 C483 93 502 109 527 127 L579 166
    Q596 170 600 182 L614 193 C655 216 723 236 750 261
    C769 277 778 306 786 322 Q801 333 797 384
    L795 395 L790 401 L790 438 Q793 448 782 453
    C731 482 630 505 591 506 Q503 507 458 500 Q449 514 433 498
    L417 495 Q407 517 369 522 C323 530 297 482 291 432
    L111 339 Q105 363 78 362 C50 362 42 334 38 286 Q31 275 31 250 Z`},
  'LS-GOLF-5K-02':{
    regions:{tailLamp:[233,214,212,106],rearWindow:[136,142,185,55]},
    asset:'object.vehicle.golf',rightHandDrive:true,paint:'#e3e3dd',path:`
    M35 302 Q36 297 47 282 Q54 274 52 244 L54 231
    Q52 212 64 195 Q100 132 151 89 L146 87 Q143 75 157 69
    C206 56 330 53 398 54 C510 56 602 68 646 83
    C682 94 716 133 742 162 Q764 163 778 173 Q782 179 778 186
    Q806 206 810 237 Q814 282 800 329 C794 354 781 369 759 367
    L726 354 L547 431 C542 486 518 533 471 533 Q413 530 400 480
    C365 486 270 468 200 448 C145 432 94 419 80 390
    L55 379 Q34 372 35 302 Z`},
  'LS-GOLF-ROME':{
    regions:{frontWheel:[619,258,109,109],rearWheel:[160,277,117,115],
      sideWindows:[223,132,347,71],quarterWindow:[227,151,58,48],rearPane:[290,150,88,40],
      centrePillar:[382,139,31,59],frontPane:[424,154,67,38],lowerGlass:[260,190,280,14],beltline:[272,207,288,23]},
    asset:'object.vehicle.golf',otherSpecimen:true,wheels:'split-five',privacyGlass:true,paint:'#404043',path:`
    M110 277 Q111 264 125 250 L128 228 Q128 212 135 205
    Q150 177 196 147 L190 137 C229 128 303 127 355 128
    Q449 127 482 136 Q516 143 594 188
    C617 199 699 202 729 221 Q746 227 751 242
    Q769 251 764 280 L765 304 Q762 313 728 315
    C721 381 624 385 617 331 L284 341 L276 338
    C263 406 158 406 156 332 L136 336 L114 311 Q110 308 110 277 Z`}
};
