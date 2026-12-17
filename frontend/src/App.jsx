import {useEffect,useState} from 'react';
export default function App(){
  const [username,setUsername]=useState('viewer'),[password,setPassword]=useState('');
  const [token,setToken]=useState(''),[role,setRole]=useState('');
  const [q,setQ]=useState(''),[category,setCategory]=useState(''),[page,setPage]=useState(0);
  const [result,setResult]=useState({items:[],total:0,totalPages:0}),[error,setError]=useState('');
  const [busy,setBusy]=useState(false),[refresh,setRefresh]=useState(0);
  const size=20;
  async function login(e){
    e.preventDefault();setError('');
    try{
      const res=await fetch('/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username,password})});
      if(!res.ok)throw Error('Login failed');
      const body=await res.json();setToken(body.accessToken);setRole(body.role);setPassword('');
    }catch(e){setError(e.message);}
  }
  useEffect(()=>{
    if(!token)return;
    setBusy(true);setError('');
    const params=new URLSearchParams({q,category,page:String(page),size:String(size)});
    fetch('/api/products/search?'+params,{headers:{Authorization:'Bearer '+token}})
      .then(async res=>{if(!res.ok)throw Error('Search failed: '+res.status);return res.json();})
      .then(setResult).catch(e=>setError(e.message)).finally(()=>setBusy(false));
  },[token,q,category,page,refresh]);
  async function hide(id){
    const res=await fetch('/api/products/'+encodeURIComponent(id)+'/visibility',{
      method:'PATCH',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
      body:JSON.stringify({active:false})
    });
    if(!res.ok)setError('Update failed: '+res.status);else setRefresh(v=>v+1);
  }
  if(!token)return <main className="container py-5" style={{maxWidth:480}}>
    <h1>Catalog Search</h1><form onSubmit={login}>
    <label className="form-label" htmlFor="username">Username</label><input className="form-control mb-3" id="username" value={username} onChange={e=>setUsername(e.target.value)} required/>
    <label className="form-label" htmlFor="password">Password</label><input className="form-control mb-3" id="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} required/>
    <button className="btn btn-primary">Sign in</button>
    </form>{error&&<div role="alert" className="alert alert-danger mt-3">{error}</div>}</main>;
  return <main className="container py-4">
    <header className="d-flex justify-content-between align-items-center mb-4"><h1>Catalog Search</h1><div>{role} <button className="btn btn-outline-secondary ms-2" onClick={()=>{setToken('');setRole('');setPage(0);setResult({items:[],total:0,totalPages:0});}}>Sign out</button></div></header>
    <div className="row g-3 mb-3">
      <div className="col-md-8"><label htmlFor="query" className="form-label">Name prefix</label><input id="query" className="form-control" value={q} onChange={e=>setQ(e.target.value)}/></div>
      <div className="col-md-4"><label htmlFor="category" className="form-label">Category</label><select id="category" className="form-select" value={category} onChange={e=>setCategory(e.target.value)}><option value="">All categories</option>{['TOOLS','OFFICE','ELECTRONICS'].map(c=><option key={c}>{c}</option>)}</select></div>
    </div>
    {error&&<div role="alert" className="alert alert-danger">{error}</div>}
    {busy&&<p role="status">Searching…</p>}
    <p aria-live="polite">{result.total} matches</p>
    <div className="table-responsive"><table className="table table-striped"><thead><tr><th>Name</th><th>Category</th><th>Price</th>{role==='ADMIN'&&<th>Action</th>}</tr></thead><tbody>
    {result.items.map(p=><tr key={p.id}><td>{p.name}</td><td>{p.category}</td><td>{(p.priceCents/100).toFixed(2)}</td>{role==='ADMIN'&&<td><button className="btn btn-sm btn-outline-danger" onClick={()=>hide(p.id)}>Hide</button></td>}</tr>)}
    </tbody></table></div>
    {!busy&&!result.items.length&&<p>No matching products.</p>}
    <button className="btn btn-outline-primary me-2" disabled={page===0} onClick={()=>setPage(p=>p-1)}>Previous</button>
    <span>Page {page+1} of {Math.max(1,result.totalPages)}</span>
    <button className="btn btn-outline-primary ms-2" disabled={page+1>=result.totalPages} onClick={()=>setPage(p=>p+1)}>Next</button>
  </main>;
}
