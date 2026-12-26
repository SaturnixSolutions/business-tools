'use client';
import {useState} from 'react';
import {ArrowDownToLine,ArrowUpRight,Check,ChevronRight,FileText,MoreHorizontal,Plus,Search,Users,Wallet,Package,CheckSquare} from 'lucide-react';
import {csvRows,money,prettyDate,visibleStatus,type Entry,type Module,type Workspace} from '@/lib/business';
import {moduleNames} from './record-editor';
export const labels:Record<Module,string>={customers:'Customers',invoices:'Invoices',expenses:'Expenses',inventory:'Inventory',tasks:'Tasks'};
const descriptions:Record<Module,string>={customers:'Manage customer relationships and leads.',invoices:'Track invoices, payments and outstanding balances.',expenses:'Log purchases and keep business costs in view.',inventory:'Monitor products, stock levels and reorder thresholds.',tasks:'Organize your work and stay on top of deadlines.'};
const filters:Record<Module,string[]>={customers:['All','Lead','Active','Inactive'],invoices:['All','Draft','Unpaid','Paid','Overdue'],expenses:['All'],inventory:['All','In stock','Low stock'],tasks:['All','To do','In progress','Done']};
const icons={customers:Users,invoices:FileText,expenses:Wallet,inventory:Package,tasks:CheckSquare};
export function download(filename:string,content:string,type:string){
 const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function StatusPill({status}:{status:string}){
 const color=['Paid','Active','In stock','Done'].includes(status)?'green':['Overdue','Low stock','High'].includes(status)?'red':['Unpaid','In progress','Lead','Medium'].includes(status)?'amber':'gray';
 return <span className={'pill '+color}><i/>{status}</span>;
}
export function ModuleView({module,w,onAdd,onEdit,onToggleTask}:{module:Module;w:Workspace;onAdd:()=>void;onEdit:(e:Entry)=>void;onToggleTask:(e:Entry)=>void}){
 const [filter,setFilter]=useState('All');const [search,setSearch]=useState('');
 const rows=w.entries[module];
 const found=rows.filter(e=>(filter==='All'||(filter==='Unpaid'?e.status==='Unpaid':visibleStatus(module,e)===filter))&&[e.name,e.detail,e.extra,e.status].join(' ').toLowerCase().includes(search.toLowerCase()));
 const Icon=icons[module];
 const total=module==='invoices'?rows.filter(e=>e.status!=='Draft').reduce((a,e)=>a+e.amount,0):module==='expenses'?rows.reduce((a,e)=>a+e.amount,0):module==='inventory'?rows.reduce((a,e)=>a+e.quantity,0):rows.length;
 return <><div className="page-heading"><div><h1>{labels[module]}</h1><p>{descriptions[module]}</p></div><button className="btn primary" onClick={onAdd}><Plus size={19}/>New {moduleNames[module]}</button></div>
 <section className="summary-strip"><div className="summary-icon"><Icon size={25}/></div><div><span>{module==='invoices'?'Total billed':module==='expenses'?'Total expenses':module==='inventory'?'Total units':'Total '+labels[module].toLowerCase()}</span><strong>{module==='invoices'||module==='expenses'?money(total,w.currency):total.toLocaleString('en-IN')}</strong></div><div className="spacer"/><button className="btn secondary" onClick={()=>download(module+'.csv',csvRows(module,found),'text/csv;charset=utf-8')}><ArrowDownToLine size={17}/>Export CSV</button></section>
 <section className="panel module-panel"><div className="panel-top"><div><h2>{labels[module]} list</h2><p>{found.length} of {rows.length} records</p></div><label className="search-box"><Search size={17}/><input aria-label={'Search '+labels[module]} placeholder={'Search '+labels[module].toLowerCase()+'…'} value={search} onChange={e=>setSearch(e.target.value)}/></label></div>
 {filters[module].length>1&&<div className="filters" aria-label="Filter records">{filters[module].map(s=><button key={s} aria-pressed={filter===s} className={filter===s?'active':''} onClick={()=>setFilter(s)}>{s}</button>)}</div>}
 {found.length===0?<div className="empty"><div className="empty-icon"><Icon size={30}/></div><h3>{rows.length?'No matching records':'No '+labels[module].toLowerCase()+' yet'}</h3><p>{rows.length?'Try another search or filter.':'Create your first record to get started.'}</p>{!rows.length&&<button className="btn primary" onClick={onAdd}><Plus size={17}/>Add {moduleNames[module]}</button>}</div>:<>
 <div className="table-wrap desktop-table"><table><thead><tr>{(module==='customers'?['Customer','Contact','Status']:module==='invoices'?['Invoice','Customer','Amount','Due date','Status']:module==='expenses'?['Expense','Category','Amount','Date']:module==='inventory'?['Product','SKU','Stock','Unit price','Status']:['Task','Priority','Due date','Status']).map(h=><th key={h}>{h}</th>)}<th className="actions">Action</th></tr></thead><tbody>{found.map(e=><tr key={e.id}>
 <td><div className="record-name">{module==='tasks'?<button className={'task-check '+(e.status==='Done'?'checked':'')} aria-label={e.status==='Done'?'Reopen '+e.name:'Complete '+e.name} onClick={()=>onToggleTask(e)}>{e.status==='Done'&&<Check size={14}/>}</button>:<span className="record-icon">{module==='customers'?e.name.slice(0,2).toUpperCase():<Icon size={18}/>}</span>}<div><strong>{e.name}</strong>{(module==='customers'||module==='invoices')&&<small>{module==='customers'?e.detail:e.extra}</small>}</div></div></td>
 {module==='customers'&&<><td>{e.extra||'—'}</td><td><StatusPill status={e.status}/></td></>}
 {module==='invoices'&&<><td>{e.detail||'—'}</td><td className="num">{money(e.amount,w.currency)}</td><td>{prettyDate(e.secondaryDate)}</td><td><StatusPill status={visibleStatus(module,e)}/></td></>}
 {module==='expenses'&&<><td>{e.detail}</td><td className="num">{money(e.amount,w.currency)}</td><td>{prettyDate(e.date)}</td></>}
 {module==='inventory'&&<><td>{e.detail||'—'}</td><td>{e.quantity} units</td><td className="num">{money(e.amount,w.currency)}</td><td><StatusPill status={visibleStatus(module,e)}/></td></>}
 {module==='tasks'&&<><td><StatusPill status={e.detail}/></td><td>{prettyDate(e.date)}</td><td><StatusPill status={e.status}/></td></>}
 <td><button className="icon-btn edit-record" aria-label={'Edit '+e.name} onClick={()=>onEdit(e)}><MoreHorizontal size={21}/></button></td></tr>)}</tbody></table></div>
 <div className="mobile-list">{found.map(e=><button className="mobile-record" key={e.id} onClick={()=>onEdit(e)}><span className="record-icon">{module==='customers'?e.name.slice(0,2).toUpperCase():<Icon size={19}/>}</span><div className="mobile-record-main"><strong>{e.name}</strong><small>{module==='invoices'?e.detail:module==='tasks'?prettyDate(e.date):e.detail||e.extra||'—'}</small></div><div className="mobile-record-end">{['invoices','expenses','inventory'].includes(module)&&<strong>{module==='inventory'?e.quantity+' units':money(e.amount,w.currency)}</strong>}{module!=='expenses'&&<StatusPill status={visibleStatus(module,e)}/>}</div><ChevronRight size={17}/></button>)}</div>
 </>}</section></>
}
