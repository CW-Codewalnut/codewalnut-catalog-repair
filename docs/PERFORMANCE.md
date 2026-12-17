# Performance evidence (candidate to complete)

Record hardware, Docker/Mongo versions, data count, benchmark command, query and page size,
warm-up and measured request counts, p50/p95/max (milliseconds), before/after if applicable.
Keep correctness constant; record total and returned count. Do not report invented measurements.

From the repository root, with stack running: 
```sh
python3 scripts/benchmark.py --query "Item 0" --category TOOLS --runs 60 --warmup 5
docker compose exec mongo mongosh catalog
```
In mongosh, examine a query equivalent to the API (filters, sort, limit, and case handling):
```javascript
db.products.find({active:true,category:"TOOLS",nameKey:/^item 0/})
  .sort({nameKey:1,_id:1}).limit(20).explain("executionStats")
```
Record winning plan, indexes, keys/documents examined, returned count, and execution time.
Also discuss count/skip costs for large offsets, trade-offs of each index and deep pagination.
If a prerequisite is unavailable, document it; do not fabricate results.
