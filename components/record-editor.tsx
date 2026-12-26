'use client';
import {useEffect,useId,useRef,useState,type FormEvent,type ReactNode} from 'react';
import {X,Save,Trash2,Printer,ArrowRight} from 'lucide-react';
import {baseEntry,isoDate,offsetDate,nextReference,statuses,expenseCategories,priorities,validateEntry,type Entry,type Module,type Workspace} from '@/lib/business';
export const moduleNames:Record<Module,string>={customers:'customer',suppliers:'supplier',quotes:'quotation',invoices:'invoice',expenses:'expense',inventory:'product',projects:'project',appointments:'appointment',tasks:'task',notes:'note'};
export function Dialog({title,subtitle,children,onClose}:{title:string;subtitle?:string;children:ReactNode;onClose:()=>void}){
 const ref=useRef<HTMLDialogElement>(null);const id=useId();
 useEffect(()=>{const el=ref.current;el?.showModal();return()=>{if(el?.open)el.close()}},[]);
 return <dialog ref={ref} aria-labelledby={id} className="dialog" onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===e.currentTarget)onClose()}}>
  <div className="dialog-inner"><header className="dialog-header"><div><h2 id={id}>{title}</h2>{subtitle&&<p>{subtitle}</p>}</div><button type="button" className="icon-btn" aria-label="Close dialog" onClick={onClose}><X size={20}/></button></header>{children}</div>
 </dialog>
}
function initial(m:Module,w:Workspace):Entry{
 const doc=m==='invoices'||m==='quotes';
 return {...baseEntry,id:'',name:doc?nextReference(w,m):'',date:isoDate(),secondaryDate:doc?offsetDate(14):isoDate(),status:m==='invoices'?'Unpaid':m==='quotes'?'Draft':statuses[m]?.[0]??'',detail:m==='tasks'?'Medium':m==='expenses'?'Other':m==='appointments'?'09:00':''};
}
export function RecordEditor({module,entry,workspace,onClose,onSave,onDelete,onPrint,onConvert}:{module:Module;entry?:Entry;workspace:Workspace;onClose:()=>void;onSave:(entry:Entry)=>void;onDelete?:()=>void;onPrint?:()=>void;onConvert?:()=>void}){
 const [value,setValue]=useState<Entry>(()=>entry??initial(module,workspace));
 const [amount,setAmount]=useState(entry?String(entry.amount/100):'');
 const [error,setError]=useState('');
 const [deleting,setDeleting]=useState(false);
 const set=(key:keyof Entry,v:string|number)=>setValue(p=>({...p,[key]:v}));
 const field=(label:string,key:keyof Entry,opts:{type?:string;placeholder?:string;required?:boolean;list?:string}={})=><label className="field"><span>{label}{opts.required?' *':''}</span><input value={String(value[key])} onChange={e=>set(key,e.target.value)} type={opts.type??'text'} placeholder={opts.placeholder??''} required={opts.required} maxLength={opts.type==='date'?undefined:200} list={opts.list}/></label>;
 const textArea=(label:string,key:keyof Entry,max=500)=><label className="field"><span>{label}</span><textarea rows={module==='notes'?6:3} maxLength={max} value={String(value[key])} onChange={e=>set(key,e.target.value)}/></label>;
 const select=(label:string,key:keyof Entry,options:string[])=><label className="field"><span>{label}</span><select value={String(value[key])} onChange={e=>set(key,e.target.value)}>{options.map(s=><option key={s}>{s}</option>)}</select></label>;
 const statusField=()=>select('Status','status',module==='quotes'?(entry?.status==='Converted'?['Converted']:(statuses[module]??[]).filter(s=>s!=='Converted')):statuses[module]??[]);
 const customerField=()=> <>{field('Customer','detail',{required:module==='invoices'||module==='quotes',placeholder:'Select or enter customer',list:'customers-list'})}<datalist id="customers-list">{workspace.entries.customers.map(c=><option key={c.id} value={c.detail||c.name}/>)}</datalist></>;
 const isDoc=module==='invoices'||module==='quotes';
 const requiredMoney=module==='invoices'||module==='quotes'||module==='expenses';
 function submit(e:FormEvent){
  e.preventDefault();
  try{
   const n=amount===''?0:Number(amount);
   if(!Number.isFinite(n)||n<0||n>1e10||requiredMoney&&n<=0)throw new Error('Enter a valid amount.');
   const record=validateEntry(module,{...value,name:value.name.trim(),detail:value.detail.trim(),extra:value.extra.trim(),amount:Math.round(n*100),id:value.id||crypto.randomUUID()});
   if(isDoc&&workspace.entries[module].some(v=>v.id!==record.id&&v.name.toLowerCase()===record.name.toLowerCase()))throw new Error('This reference already exists.');
   onSave(record);
  }catch(e){setError(e instanceof Error?e.message:'Unable to save record.')}
 }
 const moneyField=<label className="field"><span>{module==='inventory'?'Unit price':module==='projects'?'Budget':'Amount'} ({workspace.currency}) {requiredMoney?'*':''}</span><input type="number" min={requiredMoney?'0.01':'0'} max="10000000000" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="0.00" required={requiredMoney}/></label>;
 const stockField=(label:string,key:'quantity'|'threshold')=><label className="field"><span>{label} *</span><input type="number" min="0" max="1000000000000" step="1" value={value[key]} onChange={e=>set(key,Number(e.target.value))} required/></label>;
 return <Dialog title={entry?'Edit '+moduleNames[module]:'New '+moduleNames[module]} subtitle="Saved only on this device." onClose={onClose}>
 <form onSubmit={submit}><div className="form-grid">
 {module==='customers'&&<>{field('Full name','name',{required:true})}{field('Company','detail')}<div className="span-2">{field('Email or phone','extra')}</div>{statusField()}</>}
 {module==='suppliers'&&<>{field('Supplier name','name',{required:true})}{field('Category / service','detail')}<div className="span-2">{field('Contact','extra')}</div>{statusField()}</>}
 {isDoc&&<>{field(module==='quotes'?'Quotation reference':'Invoice number','name',{required:true})}{customerField()}<div className="span-2">{textArea('Product or service description','extra')}</div>{moneyField}{statusField()}{field('Issue date','date',{type:'date',required:true})}{field(module==='quotes'?'Valid until':'Due date','secondaryDate',{type:'date',required:true})}</>}
 {module==='expenses'&&<><div className="span-2">{field('Expense name','name',{required:true})}</div>{select('Category','detail',expenseCategories)}{moneyField}{field('Date','date',{type:'date',required:true})}{field('Notes','extra')}</>}
 {module==='inventory'&&<>{field('Product name','name',{required:true})}{field('SKU','detail')}{moneyField}{stockField('Stock quantity','quantity')}{stockField('Reorder level','threshold')}</>}
 {module==='projects'&&<>{field('Project name','name',{required:true})}{customerField()}{moneyField}{statusField()}{field('Start date','date',{type:'date',required:true})}{field('End date','secondaryDate',{type:'date',required:true})}<div className="span-2">{textArea('Project notes','extra')}</div></>}
 {module==='appointments'&&<><div className="span-2">{field('Appointment title','name',{required:true})}</div>{field('Date','date',{type:'date',required:true})}{field('Time (local)','detail',{type:'time',required:true})}{statusField()}<div className="span-2">{textArea('Contact / location / notes','extra')}</div></>}
 {module==='tasks'&&<><div className="span-2">{field('Task name','name',{required:true})}</div>{select('Priority','detail',priorities)}{statusField()}{field('Due date','date',{type:'date',required:true})}<div className="span-2">{textArea('Notes','extra')}</div></>}
 {module==='notes'&&<>{field('Title','name',{required:true})}{field('Category','detail')}<div className="span-2">{textArea('Note content','extra',8000)}</div>{statusField()}{field('Date','date',{type:'date',required:true})}</>}
 </div>
 {error&&<p className="error" role="alert">{error}</p>}
 {entry&&isDoc&&<div className="document-actions">{onPrint&&<button type="button" className="btn secondary" onClick={onPrint}><Printer size={16}/>Preview saved {moduleNames[module]}</button>}{module==='quotes'&&entry.status==='Accepted'&&onConvert&&<button type="button" className="btn secondary" onClick={onConvert}>Convert to invoice <ArrowRight size={15}/></button>}</div>}
 <div className="dialog-bottom">{entry&&onDelete&&<button type="button" className="danger-btn" onClick={()=>setDeleting(true)}><Trash2 size={17}/>Delete</button>}<div className="spacer"/><button className="btn secondary" type="button" onClick={onClose}>Cancel</button><button className="btn primary" type="submit"><Save size={17}/>Save record</button></div>
 {deleting&&<div className="delete-confirm"><p>Delete this {moduleNames[module]}? This cannot be undone.</p><button type="button" className="btn secondary" onClick={()=>setDeleting(false)}>Keep record</button><button type="button" className="btn danger" onClick={onDelete}>Delete record</button></div>}
 </form></Dialog>
}
