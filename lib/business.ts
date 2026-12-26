export const modules = ['customers','invoices','expenses','inventory','tasks'] as const;
export type Module = typeof modules[number];
export type Status = 'Lead'|'Active'|'Inactive'|'Draft'|'Unpaid'|'Paid'|'Overdue'|'To do'|'In progress'|'Done';
export type Entry = {
  id: string; name: string; detail: string; extra: string; date: string;
  secondaryDate: string; status: string; amount: number; quantity: number; threshold: number;
};
export type Workspace = {
  version: 1; business: string; currency: 'INR'|'USD'|'EUR'|'GBP'; demo: boolean;
  entries: Record<Module, Entry[]>;
};
export const baseEntry: Omit<Entry,'id'> = { name:'',detail:'',extra:'',date:'',secondaryDate:'',status:'',amount:0,quantity:0,threshold:0 };
export const currencyOptions = ['INR','USD','EUR','GBP'] as const;
export const emptyWorkspace = (): Workspace => ({version:1,business:'My business',currency:'INR',demo:false,entries:{customers:[],invoices:[],expenses:[],inventory:[],tasks:[]}});
export function isoDate(d = new Date()) {
  const y=d.getFullYear(), m=String(d.getMonth()+1).padStart(2,'0'), day=String(d.getDate()).padStart(2,'0');
  return `${y}-${m}-${day}`;
}
export function offsetDate(days:number) {const d=new Date(); d.setDate(d.getDate()+days);return isoDate(d)}
function item(id:string, partial:Partial<Entry>):Entry{return {...baseEntry,id,...partial}}
export function demoWorkspace(): Workspace {
  const w=emptyWorkspace(); w.demo=true; w.business='Studio North';
  w.entries.customers=[
    item('c1',{name:'Aarav Mehta',detail:'Northline Studio',extra:'aarav@example.test',status:'Active'}),
    item('c2',{name:'Priya Shah',detail:'Bloom Collective',extra:'priya@example.test',status:'Active'}),
    item('c3',{name:'Rohan Patel',detail:'Orbit Retail',extra:'rohan@example.test',status:'Lead'}),
    item('c4',{name:'Maya Rao',detail:'Fieldwork',extra:'maya@example.test',status:'Active'}),
  ];
  w.entries.invoices=[
    item('i1',{name:'INV-1004',detail:'Northline Studio',extra:'Brand design project',amount:4800000,date:offsetDate(-4),secondaryDate:offsetDate(10),status:'Paid'}),
    item('i2',{name:'INV-1005',detail:'Bloom Collective',extra:'Monthly service',amount:3200000,date:offsetDate(-2),secondaryDate:offsetDate(14),status:'Unpaid'}),
    item('i3',{name:'INV-1002',detail:'Fieldwork',extra:'Consulting engagement',amount:2650000,date:offsetDate(-28),secondaryDate:offsetDate(-14),status:'Paid'}),
    item('i4',{name:'INV-1001',detail:'Orbit Retail',extra:'Website redesign',amount:3500000,date:offsetDate(-60),secondaryDate:offsetDate(-42),status:'Paid'}),
    item('i5',{name:'INV-1003',detail:'Northline Studio',extra:'Additional revisions',amount:1250000,date:offsetDate(-24),secondaryDate:offsetDate(-5),status:'Unpaid'}),
  ];
  w.entries.expenses=[
    item('e1',{name:'Office rent',detail:'Rent & utilities',amount:1200000,date:offsetDate(-6)}),
    item('e2',{name:'Design subscriptions',detail:'Software',amount:350000,date:offsetDate(-3)}),
    item('e3',{name:'Client meeting',detail:'Travel',amount:185000,date:offsetDate(-1)}),
    item('e4',{name:'Equipment & supplies',detail:'Supplies',amount:910000,date:offsetDate(-32)}),
    item('e5',{name:'Marketing campaign',detail:'Marketing',amount:650000,date:offsetDate(-66)}),
  ];
  w.entries.inventory=[
    item('s1',{name:'Notebook set',detail:'SKU-101',quantity:36,threshold:10,amount:45000}),
    item('s2',{name:'Welcome kit',detail:'SKU-102',quantity:8,threshold:12,amount:125000}),
    item('s3',{name:'Gift box',detail:'SKU-103',quantity:24,threshold:8,amount:80000}),
  ];
  w.entries.tasks=[
    item('t1',{name:'Send proposal to Orbit Retail',detail:'High',date:offsetDate(0),status:'To do'}),
    item('t2',{name:'Follow up on Bloom invoice',detail:'Medium',date:offsetDate(1),status:'In progress'}),
    item('t3',{name:'Review monthly expenses',detail:'Low',date:offsetDate(3),status:'To do'}),
    item('t4',{name:'Update customer records',detail:'Medium',date:offsetDate(-2),status:'Done'}),
  ];
  return w;
}
export function money(n:number, currency:Workspace['currency']) {return new Intl.NumberFormat('en-IN',{style:'currency',currency,maximumFractionDigits:2}).format(n/100)}
export function prettyDate(value:string) {
  if (!value) return '—';
  const d=new Date(value+'T12:00:00');return Number.isNaN(d.getTime())?'—':new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short',year:'numeric'}).format(d);
}
export function visibleStatus(module:Module, e:Entry, today=isoDate()):string {
  if(module==='invoices'&&e.status==='Unpaid'&&e.secondaryDate&&e.secondaryDate<today)return 'Overdue';
  if(module==='inventory')return e.quantity<=e.threshold?'Low stock':'In stock';
  return e.status;
}
export function metrics(w:Workspace) {
  const paid=w.entries.invoices.filter(e=>e.status==='Paid').reduce((a,b)=>a+b.amount,0);
  const outstanding=w.entries.invoices.filter(e=>e.status==='Unpaid').reduce((a,b)=>a+b.amount,0);
  const expenses=w.entries.expenses.reduce((a,b)=>a+b.amount,0);
  return {paid,outstanding,expenses,net:paid-expenses,customers:w.entries.customers.length,tasks:w.entries.tasks.filter(e=>e.status!=='Done').length};
}
// Business trend uses invoice issue dates, excluding drafts. It is not a cash-flow statement.
export function monthlyTrend(w:Workspace, now=new Date()) {
  return Array.from({length:6},(_,i)=>{
    const d=new Date(now.getFullYear(),now.getMonth()-5+i,1);
    const key=isoDate(d).slice(0,7);
    return {label:new Intl.DateTimeFormat('en',{month:'short'}).format(d),billed:w.entries.invoices.filter(e=>e.status!=='Draft'&&e.date.startsWith(key)).reduce((a,b)=>a+b.amount,0),expenses:w.entries.expenses.filter(e=>e.date.startsWith(key)).reduce((a,b)=>a+b.amount,0)};
  });
}
const statusMap: Partial<Record<Module,string[]>> = {customers:['Lead','Active','Inactive'],invoices:['Draft','Unpaid','Paid'],tasks:['To do','In progress','Done']};
export function validateWorkspace(value:unknown):Workspace {
  if(!value||typeof value!=='object')throw new Error('Invalid backup file.');
  const v=value as Workspace;
  if(v.version!==1||typeof v.business!=='string'||!v.business.trim()||v.business.length>100||!currencyOptions.includes(v.currency)||typeof v.demo!=='boolean'||!v.entries)throw new Error('Unsupported or malformed workspace backup.');
  for(const m of modules){
    if(!Array.isArray(v.entries[m])||v.entries[m].length>20000)throw new Error('Invalid '+m+' records.');
    const ids=new Set<string>();
    for(const e of v.entries[m]){
      if(!e||['id','name','detail','extra','date','secondaryDate','status'].some(k=>typeof e[k as keyof Entry]!=='string')||!e.id||!e.name.trim()||ids.has(e.id)||[e.id,e.name,e.detail,e.extra].some(s=>s.length>500)||[e.amount,e.quantity,e.threshold].some(n=>!Number.isSafeInteger(n)||n<0||n>1e12)||[e.date,e.secondaryDate].some(d=>d!==''&&(!/^\d{4}-\d{2}-\d{2}$/.test(d)||Number.isNaN(Date.parse(d))))||(statusMap[m]&&!statusMap[m]?.includes(e.status))||(m==='invoices'&&(!e.date||!e.secondaryDate||e.secondaryDate<e.date||e.amount<=0))||(m==='expenses'&&(!e.date||e.amount<=0))||(m==='tasks'&&!e.date))throw new Error('Invalid record in '+m+'.');
      ids.add(e.id);
    }
  }
  return v;
}
function safeCSV(v:string|number) {let s=String(v); if(typeof v==='string'&&/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
export function csvRows(module:Module, entries:Entry[]) {
  const columns:Record<Module,[string,(e:Entry)=>string|number][]>={
    customers:[['Name',e=>e.name],['Company',e=>e.detail],['Email / phone',e=>e.extra],['Status',e=>e.status]],
    invoices:[['Invoice',e=>e.name],['Customer',e=>e.detail],['Description',e=>e.extra],['Amount',e=>e.amount/100],['Issue date',e=>e.date],['Due date',e=>e.secondaryDate],['Status',e=>visibleStatus('invoices',e)]],
    expenses:[['Expense',e=>e.name],['Category',e=>e.detail],['Amount',e=>e.amount/100],['Date',e=>e.date],['Notes',e=>e.extra]],
    inventory:[['Product',e=>e.name],['SKU',e=>e.detail],['Stock',e=>e.quantity],['Reorder level',e=>e.threshold],['Unit price',e=>e.amount/100]],
    tasks:[['Task',e=>e.name],['Priority',e=>e.detail],['Due date',e=>e.date],['Status',e=>e.status],['Notes',e=>e.extra]],
  };
  return [columns[module].map(([h])=>safeCSV(h)).join(','),...entries.map(e=>columns[module].map(([,fn])=>safeCSV(fn(e))).join(','))].join('\r\n');
}
