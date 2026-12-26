'use client';
import {useState} from 'react';
import {Calculator,ArrowRight,RotateCcw,Copy,Check} from 'lucide-react';
import {calculators,calculate,type CalculatorId} from '@/lib/calculations';
import {type Currency} from '@/lib/business';
export function CalculatorView({currency}:{currency:Currency}){
 const [active,setActive]=useState<CalculatorId>('margin');const [values,setValues]=useState<Record<string,string>>({});const [copied,setCopied]=useState(false);
 const tool=calculators.find(c=>c.id===active)!;
 let results:ReturnType<typeof calculate>=[];let error='';
 const complete=tool.inputs.every(i=>values[i.key]!==undefined&&values[i.key]!=='');
 if(complete){try{results=calculate(active,Object.fromEntries(Object.entries(values).map(([k,v])=>[k,Number(v)])))}catch(e){error=e instanceof Error?e.message:'Invalid values.'}}
 function format(v:number,unit:'money'|'percent'|'number'){return unit==='money'?new Intl.NumberFormat(currency==='INR'?'en-IN':'en',{style:'currency',currency,maximumFractionDigits:2}).format(v):new Intl.NumberFormat('en',{maximumFractionDigits:2}).format(v)+(unit==='percent'?'%':'')}
 async function copy(){try{await navigator.clipboard.writeText(tool.name+'\n'+results.map(r=>r.label+': '+format(r.value,r.unit)).join('\n'));setCopied(true);setTimeout(()=>setCopied(false),1800)}catch{setCopied(false)}}
 return <><div className="page-heading"><div><h1>Business calculators</h1><p>Run everyday business calculations privately on your device.</p></div></div><div className="calculator-layout"><section className="panel calculator-menu" aria-label="Available calculators">{calculators.map(c=><button key={c.id} className={active===c.id?'calculator-active':''} onClick={()=>{setActive(c.id);setValues({})}}><Calculator size={20}/><span><strong>{c.name}</strong><small>{c.description}</small></span><ArrowRight size={17}/></button>)}</section>
 <section className="panel calculator-detail"><div className="panel-top"><div><h2>{tool.name}</h2><p>{tool.description}</p></div><button className="icon-btn" aria-label="Reset calculator" onClick={()=>setValues({})}><RotateCcw size={20}/></button></div>
 <div className="calculator-fields">{tool.inputs.map(i=><label className="field" key={i.key}><span>{i.label}</span><input type="number" min={i.min} max={'max'in i?i.max:1e10} step="any" inputMode="decimal" placeholder="Enter value" value={values[i.key]??''} onChange={e=>setValues(p=>({...p,[i.key]:e.target.value}))}/></label>)}</div>
 {error&&<p className="error" role="alert">{error}</p>}
 <div className="calculator-result" aria-live="polite">{results.length?results.map((r,i)=><div className={i===0?'main-result':''} key={r.label}><span>{r.label}</span><strong>{format(r.value,r.unit)}</strong></div>):<p>Results appear after you enter valid values.</p>}</div>
 {results.length>0&&<button className="btn secondary" onClick={copy}><>{copied?<Check size={17}/>:<Copy size={17}/>}</>{copied?'Copied':'Copy result'}</button>}<p className="hint calc-hint">Calculations use the inputs you provide. They are estimates, not tax, accounting or legal advice.</p></section></div></>
}
