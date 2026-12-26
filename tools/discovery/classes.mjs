// Observable distinctions only. A comparison texture is never evidence of its own use.
export const uses = {
  roof:'Roof', wall:'Façade', base:'Plinth & foundation', opening:'Opening',
  entry:'Entrance & terrace', edge:'Fence & gate', drive:'Drive & courtyard',
  walk:'Footway', road:'Carriageway', verge:'Verge & ditch', garden:'Garden & field',
  river:'Watercourse', farm:'Outbuilding & farmyard'
};

// The next pass can match these observations to candidates without changing the evidence.
export function classify(materials, trees) {
  const rows = [];
  function group(section, family, applications, codes) {
    for (const [id,label] of Object.entries(codes)) {
      const sample = materials[id]?.file && materials[id];
      rows.push({section, family, uses:applications.split(' '), id, label:label || sample.name,
        finish:sample?.name ? id : null});
    }
  }
  function surface(family, applications, ids, other={}) {
    group('Surfaces',family,applications,{...other,...Object.fromEntries(ids.split(' ').filter(Boolean).map(id=>[id,null]))});
  }
  surface('Roof coverings','roof farm','shake beaver pantile thatch seam corrugated felt diamond',{
    tile:'Tile pattern · material unknown', sheet:'Sheet or metal · profile unknown',
    diagonal:'Diamond courses · composition unknown', weather:'Mottled or weathered roof',
    dark:'Dark roof', red:'Red or rust-coloured roof', light:'Pale roof', otherRoof:'Other roof colours'});
  surface('Exterior plaster','wall base','limewash render smooth cracks stucco',{
    plaster:'Render · grain unresolved', stripe:'Colour band or inset panel',baseTile:'Tiled or patterned base',cladding:'Horizontal cladding · substance unknown',trim:'Raised opening trim',patch:'Local repairs & changes of finish'});
  surface('Brickwork','wall base edge','handbrick firedbrick mortar spall',{
    brick:'Brickwork · bond unresolved',brickPattern:'Brick pattern · substrate unknown'});
  surface('Stonework','wall base edge','fieldstone rubble sandstone cobble',{stone:'Stone · dressing unknown'});
  surface('Concrete','base walk entry drive road','concrete kerb',{cast:'Exposed concrete · stained or plain'});
  surface('Timber','wall opening edge farm','hewn split sawn planed silver painted peeling endgrain',{
    wood:'Wood · cut and finish unknown'});
  surface('Metals','opening edge entry road farm roof','',{
    iron:'Ironwork',wire:'Wire mesh or strands',flash:'Metal flue or flashing',patina:'Worn painted metal'});
  surface('Glass & glazing','opening entry','',{glazed:'Large glazed wall',divided:'Divided lights',transom:'Transom light',privacy:'Obscured glazing'});
  surface('Synthetic finishes','opening wall edge','',{pvc:'Identified PVC frame',poly:'Translucent sheet'});
  surface('Paving','walk drive entry','pavers herringbone two-tone lattice slab setts flagstone',{
    blocks:'Blocks · bond unresolved',paved:'Hard paving · units unresolved',keramit:'Keramit paving'});
  surface('Road surfaces','road drive walk','road new repair paint macadam',{
    sealed:'Sealed surface · mix unknown',lines:'Painted road lines'});
  surface('Loose ground','road walk drive garden farm river','grit gravel shingle dirt mud track ruts yard trampled twin',{
    loose:'Loose aggregate · size uncertain',earth:'Bare soil or earth floor'});
  surface('Living ground cover','verge garden river drive','lawn grass hay bank clover',{
    turf:'Grass · cut unknown',meadow:'Mixed meadow and crop strips'});
  surface('Organic ground cover','garden verge farm','litter',{leafFall:'Fallen leaves',mulch:'Mulch or bark'});
  surface('Water','river verge','',{flow:'Flowing channel',foam:'Weir and white water',pond:'Still water'});
  const part=(family,apps,codes)=>group('Parts',family,apps,codes);
  part('Windows','opening',{
    white:'Light frames',brown:'Dark or brown frames',pair:'Paired openings',high:'High or loft opening',
    row:'Repeated window bays',reveal:'Deep reveal',shutter:'Shutters',blind:'Striped blinds',roller:'Roller shutters',box:'Flower box'});
  part('Doors & porches','opening entry',{inset:'Recessed entrance',arch:'Arched opening',side:'Side entrance',
    porch:'Porch or lobby',canopy:'Canopy or awning',redDoor:'Red door or entry',porchTrim:'Timber fringe'});
  part('Stairs & access','entry drive walk',{stairs:'Exterior flight',step:'Low step',lift:'Raised threshold',
    sideDrive:'Side drive',carport:'Sheltered drive',garage:'Garage opening',twinPaved:'Parallel paved strips',driveEdge:'Drive across verge'});
  part('Balconies & terraces','entry wall',{balcony:'Balcony',terrace:'Terrace',covered:'Recessed or covered corner'});
  part('Railings','entry edge road',{rail:'Terrace or balcony rail',horizontal:'Horizontal rails',roadRail:'Roadside or bridge rail'});
  part('Fences','edge',{picket:'Pickets',timberFence:'Board or timber fence',wireFence:'Wire and posts',
    ornate:'Decorative fence',fence:'Fence · construction unclear',solid:'Solid or pierced panels',woven:'Woven fence'});
  part('Gates','edge drive',{pedestrian:'Pedestrian gate',gate:'Gate · pattern unresolved',fan:'Radiating gate',barGate:'Horizontal gate',
    panel:'Corrugated gate',plankGate:'Plank gate',pier:'Masonry pier'});
  part('Roof details','roof wall',{eaves:'Projecting eaves',snowGuard:'Roof snow rail',skylight:'Roof window',dormer:'Dormer',chimney:'Chimney',
    flue:'External flue',gutter:'Gutter and downpipe',vent:'Loft vent',dish:'Satellite dish',roofVent:'Small roof vent'});
  part('Street infrastructure','road walk verge river',{curb:'Low curb',raised:'Raised paved edge',drain:'Drain or channel',
    guard:'Verge guard',pole:'Utility pole',cable:'Overhead wires',marker:'Roadside marker',
    sign:'Sign or noticeboard',crossing:'Zebra crossing',stop:'Shelter',bridge:'Bridge crossing',weir:'Weir'});
  part('Household & yard','garden farm',{barn:'Barn',stable:'Stable',granary:'Granary',well:'Well',cart:'Cart',
    haystack:'Haystack',woodpile:'Woodpile',dryer:'Fruit dryer',tractor:'Farm vehicle',stove:'Stove',bin:'Refuse bin',mail:'Mailbox',ac:'Outdoor AC unit',furniture:'Furnishings'});
  const plant=(family,apps,codes)=>group('Planting',family,apps,codes);
  const species=keys=>Object.fromEntries(keys.split(' ').map(k=>['tree-'+k,trees[k].en]));
  plant('Deciduous trees','garden verge',{broad:'Deciduous canopy',...species('oak birch beech lime hornbeam')});
  plant('Conifers','garden verge',{conifer:'Conifers · species unresolved',spruces:'Spruce form',blueSpruce:'Blue spruce appearance',...species('spruce fir')});
  plant('Fruit trees','garden',{fruit:'Fruit tree · species unresolved',appleTree:'Apple tree · variety unknown',...species('apple cherry pear')});
  plant('Waterside trees','river',{riparian:'Tree-lined bank',...species('alder willow')});
  plant('Hedges','garden edge',{hedge:'Hedge · shape unclear',clipped:'Clipped hedge',screen:'Line of screening conifers'});
  plant('Shrubs','garden verge',{vine:'Climbing plants',column:'Columnar shrub',shrub:'Low shrub mass',solitary:'Isolated garden shrub',berry:'Berry canes'});
  plant('Flowers','garden verge opening',{flowers:'Flower planting',border:'Planted bank or border',planter:'Window planting'});
  plant('Tall grasses & crops','garden verge river',{tuft:'Tall tufts',crop:'Field crop',reed:'Reed bed'});
  const shape=(family,apps,codes)=>group('House form',family,apps,codes);
  shape('Massing','wall',{low:'Low house',double:'Two storeys',multi:'Three or more storeys',basement:'Raised basement',joined:'Joined pair or continuous roof'});
  shape('Roof profile','roof',{shaped:'Shaped parapet or gable',gable:'Gable',hip:'Hip',clip:'Clipped gable',parapet:'Parapet edge',stepped:'Stepped roof or eaves',intersect:'Intersecting roofs'});
  shape('Plan & additions','wall',{bay:'Projecting room or bay',wing:'Side wing or extension',return:'Return wall',farmRange:'Joined farm range'});
  shape('Street relationship','road garden drive',{close:'At pavement edge',setback:'Recessed behind planting',slope:'Sloping frontage',openEdge:'Open grass frontage'});
  return rows;
}
