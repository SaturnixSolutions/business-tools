export const modules = ['customers','suppliers','quotes','invoices','expenses','inventory','projects','appointments','tasks','notes'] as const;
export type Module = typeof modules[number];
export type Entry = {
 id:string;name:string;detail:string;extra:string;date:string;secondaryDate:string;
 status:string;amount:number;quantity:number;threshold:number;
};
export type Currency = 'INR'|'USD'|'EUR'|'GBP'|'AUD'|'CAD'|'SGD'|'AED';
export type Workspace = {
 version:2;business:string;currency:Currency;legacySample:boolean;entries:Record<Module,Entry[]>;
};
export const baseEntry:Omit<Entry,'id'>={name:'',detail:'',extra:'',date:'',secondaryDate:'',status:'',amount:0,quantity:0,threshold:0};
export const currencyOptions:readonly Currency[]=['INR','USD','EUR','GBP','AUD','CAD','SGD','AED'];
const emptyEntries=()=>Object.fromEntries(modules.map(m=>[m,[]])) as unknown as Record<Module,Entry[]>;
export const emptyWorkspace=():Workspace=>({version:2,business:'My business',currency:'INR',legacySample:false,entries:emptyEntries()});
export const statuses:Partial<Record<Module,string[]>>={
 customers:['Lead','Active','Inactive'],suppliers:['Active','Inactive'],
 quotes:['Draft','Sent','Accepted','Declined','Converted'],invoices:['Draft','Unpaid','Paid'],
 projects:['Planned','In progress','On hold','Done'],appointments:['Scheduled','Completed','Cancelled'],
 tasks:['To do','In progress','Done'],notes:['Open','Archived']
};
export const expenseCategories=['Other','Rent & utilities','Software','Travel','Supplies','Marketing','Payroll','Food','Equipment','Insurance','Professional services','Shipping'];
export const priorities=['Low','Medium','High'];
export function isoDate(d=new Date()){
 return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
export function offsetDate(days:number){const d=new Date();d.setDate(d.getDate()+days);return isoDate(d)}
export function money(n:number,currency:Currency){return new Intl.NumberFormat(currency==='INR'?'en-IN':'en',{style:'currency',currency,maximumFractionDigits:2}).format(n/100)}
export function prettyDate(value:string){
 if(!value)return '—';const d=new Date(value+'T12:00:00');return Number.isNaN(d.getTime())?'—':new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short',year:'numeric'}).format(d);
}
export function validDate(s:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s}
export function visibleStatus(module:Module,e:Entry,today=isoDate()){
 if(module==='invoices'&&e.status==='Unpaid'&&e.secondaryDate&&e.secondaryDate<today)return 'Overdue';
 if(module==='quotes'&&e.status==='Sent'&&e.secondaryDate&&e.secondaryDate<today)return 'Expired';
 if(module==='inventory')return e.quantity<=e.threshold?'Low stock':'In stock';return e.status;
}
export function metrics(w:Workspace){
 const paid=w.entries.invoices.filter(e=>e.status==='Paid').reduce((a,b)=>a+b.amount,0);
 const outstanding=w.entries.invoices.filter(e=>e.status==='Unpaid').reduce((a,b)=>a+b.amount,0);
 const expenses=w.entries.expenses.reduce((a,b)=>a+b.amount,0);
 return {paid,outstanding,expenses,net:paid-expenses,customers:w.entries.customers.length,tasks:w.entries.tasks.filter(e=>e.status!=='Done').length};
}
// Issue-date billing trend; not cash flow or formal accounting.
export function monthlyTrend(w:Workspace,now=new Date()){
 return Array.from({length:6},(_,i)=>{const d=new Date(now.getFullYear(),now.getMonth()-5+i,1);const key=isoDate(d).slice(0,7);
 return {label:new Intl.DateTimeFormat('en',{month:'short'}).format(d),billed:w.entries.invoices.filter(e=>e.status!=='Draft'&&e.date.startsWith(key)).reduce((a,b)=>a+b.amount,0),expenses:w.entries.expenses.filter(e=>e.date.startsWith(key)).reduce((a,b)=>a+b.amount,0)};});
}
export function validateEntry(m:Module,e:Entry){
 if(!e||['id','name','detail','extra','date','secondaryDate','status'].some(k=>typeof e[k as keyof Entry]!=='string')||!e.id||!e.name.trim()||
 [e.id,e.name,e.detail].some(s=>s.length>500)||e.extra.length>(m==='notes'?8000:500)||
 [e.amount,e.quantity,e.threshold].some(n=>!Number.isSafeInteger(n)||n<0||n>1e12)||
 [e.date,e.secondaryDate].some(d=>d!==''&&!validDate(d))||
 (statuses[m]&&!statuses[m]?.includes(e.status)))throw new Error('Invalid '+m+' record.');
 if((m==='invoices'||m==='quotes')&&(!e.detail.trim()||!e.date||!e.secondaryDate||e.secondaryDate<e.date||e.amount<=0))throw new Error('Enter a customer, positive amount, issue date and valid due/expiry date.');
 if(m==='expenses'&&(!e.date||e.amount<=0))throw new Error('An expense requires a date and positive amount.');
 if((m==='appointments'||m==='tasks')&&!e.date)throw new Error('A date is required.');
 if(m==='projects'&&(!e.date||!e.secondaryDate||e.secondaryDate<e.date))throw new Error('Enter a start and end date in order.');
 if(m==='appointments'&&(!/^([01]\d|2[0-3]):[0-5]\d$/.test(e.detail)))throw new Error('Enter a valid appointment time.');
 return e;
}
export function validateWorkspace(value:unknown):Workspace {
 if(!value||typeof value!=='object')throw new Error('Invalid backup file.');
 const v=value as Omit<Workspace,'version'> & {demo?:boolean;version:number};
 if(![1,2].includes(v.version)||typeof v.business!=='string'||!v.business.trim()||v.business.length>100||!currencyOptions.includes(v.currency)||!v.entries||typeof v.entries!=='object')throw new Error('Unsupported or malformed workspace backup.');
 const isLegacy=v.version===1;
 if(!isLegacy&&typeof v.legacySample!=='boolean')throw new Error('Invalid workspace metadata.');
 const entries=emptyEntries();
 const legacyModules=['customers','invoices','expenses','inventory','tasks'];
 for(const m of modules){
   const list=v.entries[m]??(isLegacy&&!legacyModules.includes(m)?[]:null);
   if(!Array.isArray(list)||list.length>20000)throw new Error('Invalid '+m+' records.');
   const ids=new Set<string>();
   for(const e of list){
     // V1 permitted missing invoice customer. Preserve such records with an explicit missing-customer label.
     const record=isLegacy&&m==='invoices'&&typeof e?.detail==='string'&&!e.detail.trim()?{...e,detail:'Customer not specified'}:e;
     validateEntry(m,record);if(ids.has(record.id))throw new Error('Duplicate record in '+m+'.');ids.add(record.id);entries[m].push(record);
   }
 }
 return {version:2,business:v.business,currency:v.currency,legacySample:isLegacy?v.demo===true:v.legacySample,entries};
}
export function nextReference(w:Workspace,m:'quotes'|'invoices'){
 const prefix=m==='quotes'?'QUO-':'INV-';const used=new Set(w.entries[m].map(e=>e.name.toUpperCase()));
 let n=1;while(used.has(prefix+String(n).padStart(4,'0')))n++;return prefix+String(n).padStart(4,'0');
}
export function convertQuote(w:Workspace,quoteId:string,id:string,today=isoDate()):Workspace{
 const quote=w.entries.quotes.find(e=>e.id===quoteId);
 if(!quote||quote.status!=='Accepted')throw new Error('Only accepted quotations can become invoices.');
 const invoice=validateEntry('invoices',{...quote,id,name:nextReference(w,'invoices'),status:'Unpaid',date:today,secondaryDate:today});
 return {...w,entries:{...w.entries,quotes:w.entries.quotes.map(q=>q.id===quoteId?{...q,status:'Converted'}:q),invoices:[invoice,...w.entries.invoices]}};
}
function safeCSV(v:string|number){let s=String(v);if(typeof v==='string'&&/^[\s]*[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
export function csvRows(module:Module,entries:Entry[]){
 const documentColumns:[string,(e:Entry)=>string|number][]=[['Reference',e=>e.name],['Customer',e=>e.detail],['Description',e=>e.extra],['Amount',e=>e.amount/100],['Issue date',e=>e.date],['Due / expiry',e=>e.secondaryDate],['Status',e=>visibleStatus(module,e)]];
 const columns:Record<Module,[string,(e:Entry)=>string|number][]>={
  customers:[['Name',e=>e.name],['Company',e=>e.detail],['Contact',e=>e.extra],['Status',e=>e.status]],
  suppliers:[['Name',e=>e.name],['Category',e=>e.detail],['Contact',e=>e.extra],['Status',e=>e.status]],
  quotes:documentColumns,invoices:documentColumns,
  expenses:[['Expense',e=>e.name],['Category',e=>e.detail],['Amount',e=>e.amount/100],['Date',e=>e.date],['Notes',e=>e.extra]],
  inventory:[['Product',e=>e.name],['SKU',e=>e.detail],['Stock',e=>e.quantity],['Reorder level',e=>e.threshold],['Unit price',e=>e.amount/100]],
  projects:[['Project',e=>e.name],['Customer',e=>e.detail],['Notes',e=>e.extra],['Budget',e=>e.amount/100],['Start',e=>e.date],['End',e=>e.secondaryDate],['Status',e=>e.status]],
  appointments:[['Appointment',e=>e.name],['Time',e=>e.detail],['Notes',e=>e.extra],['Date',e=>e.date],['Status',e=>e.status]],
  tasks:[['Task',e=>e.name],['Priority',e=>e.detail],['Due date',e=>e.date],['Status',e=>e.status],['Notes',e=>e.extra]],
  notes:[['Title',e=>e.name],['Category',e=>e.detail],['Content',e=>e.extra],['Date',e=>e.date],['Status',e=>e.status]],
 };
 return [columns[module].map(([h])=>safeCSV(h)).join(','),...entries.map(e=>columns[module].map(([,fn])=>safeCSV(fn(e))).join(','))].join('\r\n');
}
