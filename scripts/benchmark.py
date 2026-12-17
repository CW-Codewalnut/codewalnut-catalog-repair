"""Local benchmark; Python 3 standard library only. Start the stack first."""
import argparse, json, time, urllib.request, urllib.parse, statistics, os
parser=argparse.ArgumentParser()
parser.add_argument("--runs",type=int,default=60)
parser.add_argument("--warmup",type=int,default=5)
parser.add_argument("--query",default="Item 0")
parser.add_argument("--category",default="TOOLS")
args=parser.parse_args()
if args.runs<1 or args.warmup<0: parser.error("positive runs and non-negative warmup required")
auth=os.getenv("AUTH_URL","http://localhost:8081")
catalog=os.getenv("CATALOG_URL","http://localhost:8082")
def request(url, token=None, body=None):
    headers={"Content-Type":"application/json"}
    if token: headers["Authorization"]="Bearer "+token
    with urllib.request.urlopen(urllib.request.Request(url,headers=headers,data=body),timeout=30) as res:
        return json.load(res)
token=request(auth+"/api/auth/login",body=json.dumps({"username":"viewer","password":"ViewerDemo123!"}).encode())["accessToken"]
query=urllib.parse.urlencode({"q":args.query,"category":args.category,"page":0,"size":20})
times=[]; total=None
for i in range(args.warmup+args.runs):
    start=time.perf_counter()
    response=request(catalog+"/api/products/search?"+query,token)
    elapsed=(time.perf_counter()-start)*1000
    if len(response["items"])!=20: raise RuntimeError("Expected 20 results for this broad fixture; verify correctness before benchmarking")
    if total is not None and response["total"]!=total: raise RuntimeError("Unstable total")
    total=response["total"]
    if i>=args.warmup: times.append(elapsed)
times.sort()
import math
print(json.dumps({"query":args.query,"category":args.category,"requests":len(times),"total":total,"p50_ms":round(statistics.median(times),2),"p95_ms":round(times[math.ceil(len(times)*.95)-1],2),"max_ms":round(max(times),2)},indent=2))
