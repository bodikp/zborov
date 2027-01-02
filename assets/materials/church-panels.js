// Coordinates on the source proofs, measured from the top left. Only the
// flat picture fields of the altars sample these licensed paintings.
const columns=[[98,148],[157,206],[474,522],[534,581]];
const rows=[[278,328],[196,245],[111,162]];
export const fields={
  panelPainting:{size:[620,412],rects:rows.flatMap(row=>columns.map(col=>[...col,...row]))},
  josephPainting:{size:[323,430],rects:[[119,196,190,311]]},
  southPainting:{size:[300,400],rects:[[115,167,161,240]]},
  votivePainting:{size:[322.5,430],rects:[[53,70,194,225],[107,118,190,205],[169,179,133,147]]}
};

// The packed maps have a common border and blank space between panels.
// Keep authoring UVs in the original photograph's coordinate system.
export function panelBounds(key){
  const {rects}=fields[key];
  const edge=(i,op)=>op(...rects.map(r=>r[i]));
  const x=edge(0,Math.min)-1,y=edge(2,Math.min)-1;
  return [x,y,edge(1,Math.max)+1-x,edge(3,Math.max)+1-y];
}
