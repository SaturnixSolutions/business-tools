'use client';
import {useEffect,useRef,useState,type FormEvent,type ReactNode} from 'react';
import {X,Save,Trash2} from 'lucide-react';
import {baseEntry,isoDate,type Entry,type Module,type Workspace} from '@/lib/business';

export const moduleNames:Record<Module,string>={customers:'customer',invoices:'invoice',expenses:'expense',inventory:'product',tasks:'task'};
export function Dialog({title,subtitle,children,onClose}:{title:string;subtitle?:string;children:ReactNode;onClose:()=>void}){
  const ref=useRef<HTMLDialogElement>(null);
  useEffect(()=>{const el=ref.current;el?.showModal();return()=>{if(el?.open)el.close()}},[]);
  return <dialog ref={ref} className="dialog" onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===e.currentTarget)onClose()}}>
    <div className="dialog-inner"><header className="dialog-header"><div><h2>{title}</h2>{subtitle&&<p>{subtitle}</p>}</div><button className="icon-btn" aria-label="Close dialog" onClick={onClose}><X size={20}/></button></header>{children}</div>
  </dialog>
}
export function RecordEditor({module,entry,workspace,onClose,onSave,onDelete}:{module:Module;entry?:Entry;workspace:Workspace;onClose:()=>void;onSave:(entry:Entry)=>void;onDelete?:()=>void}){
  const [value,setValue]=useState<Entry>(()=>entry??{...baseEntry,id:'',date:isoDate(),secondaryDate:isoDate(),status:module==='customers'?'Lead':module==='invoices'?'Unpaid':module==='tasks'?'To do':'',detail:module==='tasks'?'Medium':module==='expenses'?'Other':''});
  const [amount,setAmount]=useState(entry?String(entry.amount/100):'');
  const [error,setError]=useState('');
  const [deleting,setDeleting]=useState(false);
  const set=(key:keyof Entry,v:string|number)=>setValue(p=>({...p,[key]:v}));
  const field=(label:string,key:keyof Entry,opts:{type?:string;placeholder?:string;required?:boolean;list?:string}={})=><label className="field"><span>{label}{opts.required?' *':''}</span><input value={String(value[key])} onChange={e=>set(key,e.target.value)} type={opts.type??'text'} placeholder={opts.placeholder??''} required={opts.required} maxLength={opts.type==='date'?undefined:200} list={opts.list}/></label>;
  const select=(label:string,key:keyof Entry,options:string[])=><label className="field"><span>{label}</span><select value={String(value[key])} onChange={e=>set(key,e.target.value)}>{options.map(s=><option key={s}>{s}</option>)}</select></label>;
  function submit(e:FormEvent){e.preventDefault(); if(!value.name.trim()){setError('Enter a name.');return}
    const n=amount===''?0:Number(amount);
    if(!Number.isFinite(n)||n<0||n>1e10||((module==='invoices'||module==='expenses')&&n<=0)){setError('Enter a valid amount.');return}
    if(module==='invoices'&&value.secondaryDate<value.date){setError('Due date cannot be before the issue date.');return}
    if(module==='inventory'&&(!Number.isSafeInteger(value.quantity)||!Number.isSafeInteger(value.threshold)||value.quantity<0||value.threshold<0||value.quantity>1e12||value.threshold>1e12)){setError('Stock and reorder level must be non-negative whole numbers.');return}
    onSave({...value,name:value.name.trim(),detail:value.detail.trim(),extra:value.extra.trim(),amount:Math.round(n*100),id:value.id||crypto.randomUUID()});
  }
  const moneyField=<label className="field"><span>{module==='inventory'?'Unit price':'Amount'} ({workspace.currency}) {module!=='inventory'?'*':''}</span><input type="number" min={module==='inventory'?'0':'0.01'} max="10000000000" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="0.00" required={module!=='inventory'}/></label>;
  return <Dialog title={entry?'Edit '+moduleNames[module]:'New '+moduleNames[module]} subtitle="Changes are saved on this device." onClose={onClose}>
    <form onSubmit={submit}>
      <div className="form-grid">
        {module==='customers'&&<>{field('Full name','name',{required:true,placeholder:'e.g. Priya Shah'})}{field('Company','detail',{placeholder:'Company name'})}<div className="span-2">{field('Email or phone','extra',{placeholder:'Contact information'})}</div>{select('Status','status',['Lead','Active','Inactive'])}</>}
        {module==='invoices'&&<>{field('Invoice number','name',{required:true,placeholder:'INV-1001'})}{field('Customer','detail',{required:true,placeholder:'Select or enter customer',list:'customers-list'})}<datalist id="customers-list">{workspace.entries.customers.map(c=><option key={c.id} value={c.detail||c.name}/>)}</datalist><div className="span-2">{field('Description','extra',{placeholder:'Product or service'})}</div>{moneyField}{select('Status','status',['Draft','Unpaid','Paid'])}{field('Issue date','date',{type:'date',required:true})}{field('Due date','secondaryDate',{type:'date',required:true})}</>}
        {module==='expenses'&&<><div className="span-2">{field('Expense name','name',{required:true,placeholder:'e.g. Office rent'})}</div>{select('Category','detail',['Other','Rent & utilities','Software','Travel','Supplies','Marketing','Payroll','Food','Equipment'])}{moneyField}{field('Date','date',{type:'date',required:true})}{field('Notes','extra',{placeholder:'Optional'})}</>}
        {module==='inventory'&&<>{field('Product name','name',{required:true,placeholder:'Product name'})}{field('SKU','detail',{placeholder:'SKU-001'})}{moneyField}<label className="field"><span>Stock quantity *</span><input type="number" min="0" max="1000000000000" step="1" value={value.quantity} onChange={e=>set('quantity',Number(e.target.value))} required/></label><label className="field"><span>Reorder level *</span><input type="number" min="0" max="1000000000000" step="1" value={value.threshold} onChange={e=>set('threshold',Number(e.target.value))} required/></label></>}
        {module==='tasks'&&<><div className="span-2">{field('Task name','name',{required:true,placeholder:'What needs to happen?'})}</div>{select('Priority','detail',['Low','Medium','High'])}{select('Status','status',['To do','In progress','Done'])}{field('Due date','date',{type:'date',required:true})}{field('Notes','extra',{placeholder:'Optional'})}</>}
      </div>
      {error&&<p className="error" role="alert">{error}</p>}
      <div className="dialog-bottom">{entry&&onDelete&&<button type="button" className="danger-btn" onClick={()=>setDeleting(true)}><Trash2 size={17}/>Delete</button>}<div className="spacer"/><button className="btn secondary" type="button" onClick={onClose}>Cancel</button><button className="btn primary" type="submit"><Save size={17}/>Save record</button></div>
      {deleting&&<div className="delete-confirm"><p>Delete this {moduleNames[module]}? This cannot be undone.</p><button type="button" className="btn secondary" onClick={()=>setDeleting(false)}>Keep record</button><button type="button" className="btn danger" onClick={onDelete}>Delete record</button></div>}
    </form>
  </Dialog>
}
