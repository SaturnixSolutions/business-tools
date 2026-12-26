'use client';
import {useState} from 'react';
import {ArrowDownToLine,Check,ChevronRight,FileText,MoreHorizontal,Plus,Search,Users,Wallet,Package,CheckSquare,Truck,ClipboardList,FolderKanban,CalendarDays,NotebookPen} from 'lucide-react';
import {csvRows,money,prettyDate,visibleStatus,statuses,type Entry,type Module,type Workspace} from '@/lib/business';
import {moduleNames} from './record-editor';
export const labels:Record<Module,string>={customers:'Customers',suppliers:'Suppliers',quotes:'Quotations',invoices:'Invoices',expenses:'Expenses',inventory:'Inventory',projects:'Projects',appointments:'Appointments',tasks:'Tasks',notes:'Notes'};
const descriptions:Record<Module,string>={customers:'Manage customer relationships and leads.',suppliers:'Keep suppliers and service providers organized.',quotes:'Prepare estimates, track acceptance and convert approved quotations.',invoices:'Track invoices, payments and outstanding balances.',expenses:'Log purchases and keep business costs in view.',inventory:'Monitor products, stock levels and reorder thresholds.',projects:'Track client or internal projects, budgets and dates.',appointments:'Keep track of meetings, bookings and appointments.',tasks:'Organize your work and stay on top of deadlines.',notes:'Keep business ideas, procedures and meeting notes.'};
export const icons={customers:Users,suppliers:Truck,quotes:ClipboardList,invoices:FileText,expenses:Wallet,inventory:Package,projects:FolderKanban,appointments:CalendarDays,tasks:CheckSquare,notes:NotebookPen};
export function download(filename:string,content:string,type:string){
 const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function StatusPill({status}:{status:string}){
 const color=['Paid','Active','In stock','Done','Accepted','Converted','Completed'].includes(status)?'green':['Overdue','Low stock','High','Expired','Declined','Cancelled'].includes(status)?'red':['Unpaid','In progress','Lead','Medium','Sent','On hold','Scheduled'].includes(status)?'amber':'gray';
 return <span className={'pill '+color}><i/>{status}</span>;
}
type Column={label:string;value:(e:Entry)=>React.ReactNode;numeric?:boolean};
function columnsFor(m:Module,w:Workspace):Column[]{
 const detail=(label:string):Column=>({label,value:e=>e.detail||'—'});
 const amount=(label:string):Column=>({label,numeric:true,value:e=>money(e.amount,w.currency)});
 const date=(label:string,key:'date'|'secondaryDate'='date'):Column=>({label,value:e=>prettyDate(e[key])});
 const status:Column={label:'Status',value:e=><StatusPill status={visibleStatus(m,e)}/>};
 switch(m){
  case 'customers':return [{label:'Contact',value:e=>e.extra||'—'},status];
  case 'suppliers':return [detail('Category'),{label:'Contact',value:e=>e.extra||'—'},status];
  case 'quotes':case 'invoices':return [detail('Customer'),amount('Amount'),date(m==='quotes'?'Valid until':'Due date','secondaryDate'),status];
  case 'expenses':return [detail('Category'),amount('Amount'),date('Date')];
  case 'inventory':return [detail('SKU'),{label:'Stock',value:e=>e.quantity+' units'},amount('Unit price'),status];
  case 'projects':return [detail('Customer'),amount('Budget'),date('End date','secondaryDate'),status];
  case 'appointments':return [date('Date'),detail('Time'),status];
  case 'tasks':return [{label:'Priority',value:e=><StatusPill status={e.detail}/>},date('Due date'),status];
  case 'notes':return [detail('Category'),date('Date'),status];
 }
}
function secondary(m:Module,e:Entry){return m==='appointments'?prettyDate(e.date)+' · '+e.detail:m==='tasks'?prettyDate(e.date):m==='invoices'||m==='quotes'?e.detail:m==='notes'?e.detail||e.extra.slice(0,70):e.detail||e.extra}
function getSummary(m:Module,rows:Entry[]){
 if(m==='invoices')return {label:'Total billed',amount:rows.filter(e=>e.status!=='Draft').reduce((a,e)=>a+e.amount,0),money:true};
 if(m==='quotes')return {label:'Open quotations',amount:rows.filter(e=>['Draft','Sent','Accepted'].includes(e.status)).length,money:false};
 if(m==='expenses')return {label:'Total expenses',amount:rows.reduce((a,e)=>a+e.amount,0),money:true};
 if(m==='inventory')return {label:'Total units',amount:rows.reduce((a,e)=>a+e.quantity,0),money:false};
 return {label:'Total '+labels[m].toLowerCase(),amount:rows.length,money:false};
}
export function ModuleView({module,w,onAdd,onEdit,onToggleTask}:{module:Module;w:Workspace;onAdd:()=>void;onEdit:(e:Entry)=>void;onToggleTask:(e:Entry)=>void}){
 const [filter,setFilter]=useState('All');const [search,setSearch]=useState('');
 const rows=w.entries[module],cols=columnsFor(module,w);
 const filters=['All',...(module==='inventory'?['In stock','Low stock']:[...(statuses[module]??[]),...(module==='invoices'?['Overdue']:module==='quotes'?['Expired']:[])])];
 const found=rows.filter(e=>(filter==='All'||(filter==='Unpaid'?e.status==='Unpaid':filter==='Sent'?e.status==='Sent':visibleStatus(module,e)===filter))&&[e.name,e.detail,e.extra,e.status].join(' ').toLowerCase().includes(search.trim().toLowerCase()));
 const Icon=icons[module],summary=getSummary(module,rows);
 return <><div className="page-heading"><div><h1>{labels[module]}</h1><p>{descriptions[module]}</p></div><button className="btn primary" onClick={onAdd}><Plus size={19}/>New {moduleNames[module]}</button></div>
 <section className="summary-strip"><div className="summary-icon"><Icon size={25}/></div><div><span>{summary.label}</span><strong>{summary.money?money(summary.amount,w.currency):summary.amount.toLocaleString('en-IN')}</strong></div><div className="spacer"/><button className="btn secondary" onClick={()=>download(module+'.csv',csvRows(module,found),'text/csv;charset=utf-8')}><ArrowDownToLine size={17}/>Export CSV</button></section>
 <section className="panel module-panel"><div className="panel-top"><div><h2>{labels[module]} list</h2><p>{found.length} of {rows.length} records</p></div><label className="search-box"><Search size={17}/><input aria-label={'Search '+labels[module]} placeholder={'Search '+labels[module].toLowerCase()+'…'} value={search} onChange={e=>setSearch(e.target.value)}/></label></div>
 {filters.length>1&&<div className="filters" aria-label="Filter records">{filters.map(s=><button key={s} aria-pressed={filter===s} className={filter===s?'active':''} onClick={()=>setFilter(s)}>{s}</button>)}</div>}
 {found.length===0?<div className="empty"><div className="empty-icon"><Icon size={30}/></div><h3>{rows.length?'No matching records':'No '+labels[module].toLowerCase()+' yet'}</h3><p>{rows.length?'Try another search or filter.':'Create your first record to get started.'}</p>{!rows.length&&<button className="btn primary" onClick={onAdd}><Plus size={17}/>Add {moduleNames[module]}</button>}</div>:<>
 <div className="table-wrap desktop-table"><table><thead><tr><th>Name / reference</th>{cols.map(c=><th key={c.label}>{c.label}</th>)}<th className="actions">Action</th></tr></thead><tbody>{found.map(e=><tr key={e.id}><td><div className="record-name">{module==='tasks'?<button className={'task-check '+(e.status==='Done'?'checked':'')} aria-label={e.status==='Done'?'Reopen '+e.name:'Complete '+e.name} onClick={()=>onToggleTask(e)}>{e.status==='Done'&&<Check size={14}/>}</button>:<span className="record-icon">{module==='customers'?e.name.slice(0,2).toUpperCase():<Icon size={18}/>}</span>}<div><strong>{e.name}</strong>{(module==='customers'||module==='invoices'||module==='quotes'||module==='notes')&&<small>{module==='customers'?e.detail:e.extra}</small>}</div></div></td>{cols.map(c=><td className={c.numeric?'num':''} key={c.label}>{c.value(e)}</td>)}<td><button className="icon-btn edit-record" aria-label={'Edit '+e.name} onClick={()=>onEdit(e)}><MoreHorizontal size={21}/></button></td></tr>)}</tbody></table></div>
 <div className="mobile-list">{found.map(e=><button className="mobile-record" key={e.id} onClick={()=>onEdit(e)}><span className="record-icon">{module==='customers'?e.name.slice(0,2).toUpperCase():<Icon size={19}/>}</span><div className="mobile-record-main"><strong>{e.name}</strong><small>{secondary(module,e)||'—'}</small></div><div className="mobile-record-end">{['invoices','quotes','expenses','inventory','projects'].includes(module)&&<strong>{module==='inventory'?e.quantity+' units':money(e.amount,w.currency)}</strong>}{visibleStatus(module,e)&&<StatusPill status={visibleStatus(module,e)}/>}</div><ChevronRight size={17}/></button>)}</div>
 </>}</section></>
}
