'use client';
import {Printer} from 'lucide-react';
import {money,prettyDate,type Entry,type Workspace} from '@/lib/business';
import {Dialog} from './record-editor';
export function DocumentPreview({module,entry,w,onClose}:{module:'quotes'|'invoices';entry:Entry;w:Workspace;onClose:()=>void}){
 const quote=module==='quotes';
 return <Dialog title={quote?'Quotation preview':'Invoice preview'} subtitle="Print or save as a PDF using your browser." onClose={onClose}>
  <article className="print-document">
   <header><div><h2>{quote?'QUOTATION':'INVOICE'}</h2><p className="doc-ref">{entry.name}</p></div><div className="doc-business"><strong>{w.business}</strong><small>{entry.status}</small></div></header>
   <div className="doc-details"><div><small>{quote?'Prepared for':'Bill to'}</small><strong>{entry.detail}</strong></div><div><small>Issued</small><strong>{prettyDate(entry.date)}</strong></div><div><small>{quote?'Valid until':'Due date'}</small><strong>{prettyDate(entry.secondaryDate)}</strong></div></div>
   <table><thead><tr><th>Description</th><th>Amount ({w.currency})</th></tr></thead><tbody><tr><td>{entry.extra||'Services / products'}</td><td>{money(entry.amount,w.currency)}</td></tr></tbody></table>
   <div className="doc-total"><span>Total</span><strong>{money(entry.amount,w.currency)}</strong></div>
   <p className="doc-disclaimer">Business record generated from information entered by the user. Tax and legal invoice requirements must be verified separately.</p>
  </article>
  <div className="dialog-bottom"><button className="btn secondary" onClick={onClose}>Close</button><button className="btn primary" onClick={()=>window.print()}><Printer size={18}/>Print / save PDF</button></div>
 </Dialog>
}
