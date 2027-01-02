import {submit} from './worker.js'
import catalogue from './catalogue.json'
import page from '../index.html'

export default {
  fetch(request,env){
    const path=new URL(request.url).pathname
    if(path==='/api/benchmarks')return submit(request,env.DB,catalogue)
    if(path.startsWith('/api/'))return new Response(null,{status:404})
    if(path==='/'||path==='/index.html')return new Response(page,{headers:{'Content-Type':'text/html; charset=utf-8'}})
    return env.ASSETS.fetch(request)
  }
}
