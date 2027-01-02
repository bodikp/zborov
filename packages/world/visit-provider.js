import {pedestrian,buildStreetGround} from '../renderer/street-ground.js'

// Scene bindings are resolved by the build. No application imports from a place.
export async function provider(api,world){
  const {factory,study,extend,detail,axis,view,compose,ground,walker,drape,decorate,grade}=api
  if(factory)return factory(world)
  const options=study?.({extend,detail,axis,interior:world.interior})??view??{}
  const params={...world.parameters}
  if(world.interior&&api.interiorDetail)params.churchDetail=await api.interiorDetail()
  let surface
  return {...options,shadows:grade?{...options.shadows,grade}:options.shadows,
    compose(){
      const model=(options.compose??compose)(params)
      surface=ground?ground(model,buildStreetGround):model.walkingHeight
      return decorate?decorate(drape(model),grade):model
    },
    walker:start=>(walker??pedestrian)(surface,start)}
}
