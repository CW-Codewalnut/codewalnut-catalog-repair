const catalog = db.getSiblingDB("catalog");
const products = catalog.products;
const fixtures = [
  ["FIX-001", "Alpha Drill", "TOOLS", 10000, true],
  ["FIX-002", "Alpha Drill", "TOOLS", 12000, true],
  ["FIX-003", "Alpha Driver", "TOOLS", 9000, true],
  ["FIX-004", "Alpha Hidden", "TOOLS", 5000, false],
  ["FIX-005", "A+B Adapter", "ELECTRONICS", 7000, true],
  ["FIX-006", "AB Adapter", "ELECTRONICS", 6000, true],
  ["FIX-007", "Alpha Notebook", "OFFICE", 1300, true]
];
function product(id, name, category, priceCents, active) {
  return {_id:id, name, nameKey:name.toLowerCase(), category, priceCents, active};
}
products.insertMany(fixtures.map(f => product(...f)));
const categories = ["TOOLS", "OFFICE", "ELECTRONICS"];
for (let i=0; i<50000; i+=1000) {
  const batch=[];
  for (let j=i; j<i+1000; j++) {
    const serial=String(j).padStart(6,"0");
    batch.push(product("P"+serial,"Item "+serial,categories[j%3],499+(j%500)*25,j%17!==0));
  }
  products.insertMany(batch);
}
print("Catalog documents: "+products.countDocuments({}));
// Candidates own the search indexes. Keep deterministic fixtures and nameKey.
