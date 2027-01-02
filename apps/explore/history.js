// One random key per browser, independent of the optional device label.
let key
export async function historyRequest(report){
  if(!key){
    const name='slovakia.benchmark.key'
    key=localStorage.getItem(name)
    if(!key){
      key=crypto.randomUUID()
      localStorage.setItem(name,key)
    }
  }
  const headers={'X-Benchmark-Key':key}
  const options={headers,cache:'no-store',redirect:'error'}
  if(report){
    const {browser,link,...measurement}=report
    headers['Content-Type']='application/json'
    options.method='POST'
    options.body=JSON.stringify(measurement)
  }
  const response=await fetch('/api/benchmarks',options)
  if(!response.ok)throw Error('Benchmark storage unavailable')
  const body=await response.json()
  if(report?body.runId!==report.runId:!Array.isArray(body.results))throw Error('Unexpected benchmark response')
  return body.results
}
