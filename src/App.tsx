import { useEffect, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';

type Operation = { id: string; name: string; amount: number; time: string; score: number; reasons: string[]; status: string; holder: boolean; family: boolean; expires: number; kind: string };
type Family = { id: string; name: string; email: string; relation: string; active: boolean };
type Rules = { limit: number; start: string; end: string; level: string; minutes: number };
type Store = { operations: Operation[]; families: Family[]; rules: Rules; name: string; logs: string[] };
const money = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const date = (s: string) => new Date(s).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
const initial: Store = {
  name: 'Helena', rules: { limit: 1000, start: '07:00', end: '21:00', level: 'Equilibrado', minutes: 15 },
  families: [
    { id: 'f1', name: 'Mariana Oliveira', email: 'mariana@exemplo.com', relation: 'Filha', active: true },
    { id: 'f2', name: 'Ricardo Oliveira', email: 'ricardo@exemplo.com', relation: 'Filho', active: true },
  ],
  operations: [
    { id: 'op1', name: 'Carlos dos Santos', amount: 2500, time: new Date().toISOString(), score: 75, reasons: ['Valor acima do limite', 'Destinatário desconhecido'], status: 'Pendente', holder: true, family: false, expires: Date.now() + 900000, kind: 'Pix' },
    { id: 'op2', name: 'Farmácia Bem Viver', amount: 148.9, time: new Date(Date.now() - 3600000).toISOString(), score: 0, reasons: [], status: 'Concluída', holder: true, family: false, expires: 0, kind: 'Pix' },
    { id: 'op3', name: 'Central de Atendimento', amount: 3800, time: new Date(Date.now() - 86400000).toISOString(), score: 90, reasons: ['Valor acima do limite', 'Destinatário desconhecido', 'Horário não habitual'], status: 'Recusada', holder: true, family: false, expires: 0, kind: 'Boleto' },
    { id: 'op4', name: 'Mercado da Praça', amount: 286.5, time: new Date(Date.now() - 90000000).toISOString(), score: 0, reasons: [], status: 'Concluída', holder: true, family: false, expires: 0, kind: 'Pix' },
  ],
  logs: [],
};
function load(): Store {
  try { const value = localStorage.getItem('escudo-prototype-v1'); return value ? JSON.parse(value) : initial; } catch { return initial; }
}
const icons: Record<string, ReactNode> = {
  shield: <><path d="m12 3 8 3v6c0 5-8 9-8 9S4 17 4 12V6l8-3Z" /><path d="m8 12 3 3 5-6" /></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
  transfer: <><path d="M4 8h16l-4-4M20 16H4l4 4" /></>,
  check: <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>,
  people: <><circle cx="9" cy="8" r="3" /><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6M17 15c3 0 4 2 4 5" /></>,
  settings: <><path d="M4 6h16M4 12h16M4 18h16" /><circle cx="9" cy="6" r="2" fill="currentColor" /><circle cx="15" cy="12" r="2" fill="currentColor" /><circle cx="9" cy="18" r="2" fill="currentColor" /></>,
  chart: <><path d="M4 3v18h17M9 16v-5M14 16V6M19 16V9" /></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
  arrow: <path d="M4 12h16m-6-6 6 6-6 6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  warning: <><path d="m12 3 10 18H2L12 3Z" /><path d="M12 9v5M12 17h.01" /></>,
  help: <><circle cx="12" cy="12" r="9" /><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 5M12 17h.01" /></>,
  download: <><path d="M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5" /></>,
  lock: <><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" /></>,
};
function Icon({ name, className = '' }: { name: string; className?: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={`h-5 w-5 shrink-0 ${className}`} aria-hidden="true">{icons[name] || icons.shield}</svg>;
}
const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#231b2d] disabled:cursor-not-allowed disabled:bg-[#3a3045] disabled:text-slate-300';
const primary = `${button} bg-[#c4a5fb] text-[#24132f] hover:bg-[#d8bfff]`;
const secondary = `${button} border border-[#40344f] bg-[#231b2d] text-slate-200 hover:bg-[#33283f]`;
const input = 'min-h-11 w-full rounded-lg border border-[#493a59] bg-[#231b2d] px-3 text-sm text-slate-100 outline-none focus:border-violet-300 focus:ring-2 focus:ring-violet-500/30';
const panel = 'rounded-xl border border-[#382e44] bg-[#231b2d]';
function Badge({ status }: { status: string }) {
  const style = status === 'Pendente' ? 'bg-[#3a2b18] text-amber-200' : status === 'Concluída' ? 'bg-[#19362d] text-emerald-200' : 'bg-[#3e202e] text-rose-200';
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${style}`}><span className="h-1.5 w-1.5 rounded-full bg-current" />{status}</span>;
}
function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="flex flex-col gap-2 text-sm font-medium text-slate-200">{label}{children}</label>;
}
const nav = [
  ['Visão geral', 'grid'], ['Operações', 'transfer'], ['Aprovações', 'check'],
  ['Minha família', 'people'], ['Regras de proteção', 'settings'], ['Relatórios', 'chart'],
];
export default function App() {
  const [store, setStore] = useState<Store>(load);
  const [page, setPage] = useState('Visão geral');
  const [role, setRole] = useState('Titular');
  const [filter, setFilter] = useState('Todas');
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState('');
  const [storageError, setStorageError] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [form, setForm] = useState({ name: '', amount: '', hour: new Date().toTimeString().slice(0, 5), known: false, kind: 'Pix' });
  const [draftRules, setDraftRules] = useState(store.rules);
  const [invite, setInvite] = useState(false);
  const [detail, setDetail] = useState<string | null>(null);
  useEffect(() => { try { localStorage.setItem('escudo-prototype-v1', JSON.stringify(store)); } catch { setStorageError(true); } }, [store]);
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  useEffect(() => {
    if (store.operations.some(o => o.status === 'Pendente' && o.expires <= now)) {
      setStore(s => ({ ...s, operations: s.operations.map(o => o.status === 'Pendente' && o.expires <= now ? { ...o, status: 'Expirada' } : o), logs: [`${new Date().toISOString()} | Prazo de aprovação expirado`, ...s.logs] }));
    }
  }, [now, store.operations]);
  useEffect(() => { if (!notice) return; const timer = setTimeout(() => setNotice(''), 6000); return () => clearTimeout(timer); }, [notice]);
  const operations = store.operations;
  const pending = operations.filter(o => o.status === 'Pendente');
  const suspicious = operations.filter(o => o.score > 0);
  const blocked = operations.filter(o => o.status === 'Recusada' || o.status === 'Expirada');
  const activeFamily = store.families.filter(f => f.active);
  const protectedAmount = blocked.reduce((sum, o) => sum + o.amount, 0);
  const completed = operations.filter(o => o.status === 'Concluída');
  function log(message: string) { return `${new Date().toISOString()} | ${message}`; }
  function go(value: string) { setPage(value); setDetail(null); setSearch(''); setFilter('Todas'); }
  function simulate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (role !== 'Titular') return;
    const amount = Number(form.amount);
    const rules = store.rules;
    const reasons: string[] = [];
    if (amount > rules.limit) reasons.push('Valor acima do limite');
    const habitual = rules.start <= rules.end ? form.hour >= rules.start && form.hour <= rules.end : form.hour >= rules.start || form.hour <= rules.end;
    if (!habitual) reasons.push('Horário não habitual');
    const known = form.known || completed.some(o => o.name.toLowerCase() === form.name.trim().toLowerCase());
    if (!known) reasons.push('Destinatário desconhecido');
    if (rules.level === 'Máximo' && !reasons.length) reasons.push('Revisão obrigatória do nível máximo');
    const score = Math.min(100, (amount > rules.limit ? 45 : 0) + (!habitual ? 25 : 0) + (!known ? 30 : 0) + (rules.level === 'Máximo' ? 20 : 0));
    const protectedOp = reasons.length > 0;
    const op: Operation = { id: crypto.randomUUID(), name: form.name.trim(), amount, time: new Date().toISOString(), kind: form.kind, reasons, score, status: protectedOp ? 'Pendente' : 'Concluída', holder: !protectedOp, family: false, expires: Date.now() + rules.minutes * 60000 };
    setStore(s => ({ ...s, operations: [op, ...s.operations], logs: [log(`Simulação ${op.kind}: ${op.name} — ${op.status}`), ...s.logs] }));
    setForm({ ...form, name: '', amount: '', known: false });
    setDetail(op.id); setPage('Operações');
    setNotice(protectedOp ? 'Proteção acionada. A operação precisa de duas confirmações.' : 'Operação simulada concluída. Nenhum dinheiro foi movimentado.');
  }
  function decide(id: string, approve: boolean) {
    const op = operations.find(o => o.id === id);
    if (!op || op.status !== 'Pendente' || op.expires <= Date.now()) return;
    if (role === 'Familiar' && !activeFamily.length) { setNotice('Nenhum familiar autorizado. Ative um vínculo com consentimento.'); return; }
    if (approve && (role === 'Titular' ? op.holder : op.family)) return;
    setStore(s => ({ ...s, operations: s.operations.map(o => {
      if (o.id !== id) return o;
      const holder = o.holder || (approve && role === 'Titular');
      const family = o.family || (approve && role === 'Familiar');
      return { ...o, holder, family, status: !approve ? 'Recusada' : holder && family ? 'Concluída' : 'Pendente' };
    }), logs: [log(`${role} ${approve ? 'confirmou' : 'recusou'} a operação ${op.name}`), ...s.logs] }));
    setNotice(approve ? 'Confirmação registrada. A conclusão exige as duas aprovações.' : 'Operação recusada e encerrada, sem movimentação.');
  }
  function exportReport() {
    const rows = [['Data', 'Destinatário', 'Valor', 'Risco', 'Status'], ...operations.map(o => [date(o.time), o.name, o.amount.toFixed(2), String(o.score), o.status])];
    const csv = '\uFEFF' + rows.map(row => row.map(v => `"${v.replace(/"/g, '""')}"`).join(';')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = 'escudo-relatorio-simulado.csv'; a.click(); URL.revokeObjectURL(url);
    setNotice('Relatório das operações simuladas exportado.');
  }
  function familySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const data = new FormData(event.currentTarget);
    setStore(s => ({ ...s, families: [...s.families, { id: crypto.randomUUID(), name: String(data.get('name')), email: String(data.get('email')), relation: String(data.get('relation')), active: false }], logs: [log('Convite demonstrativo criado, aguardando consentimento local'), ...s.logs] }));
    setInvite(false); setNotice('Convite local criado. Nenhum e-mail foi enviado.');
  }
  const selectedOp = operations.find(o => o.id === detail);
  function operationDetails(op: Operation) {
    return <section className={`${panel} mb-6 p-5`}>
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="text-lg font-semibold">{op.name} · {money(op.amount)}</h3><p className="mt-1 text-sm text-slate-300">{op.kind} simulado · {date(op.time)} · Risco {op.score}/100</p></div><button onClick={() => setDetail(null)} className={secondary}>Fechar detalhes</button></div>
      <div className="mt-4 flex flex-wrap gap-2">{op.reasons.length ? op.reasons.map(r => <span key={r} className="rounded-md bg-[#3a2b18] px-3 py-2 text-sm text-amber-200">{r}</span>) : <span className="text-sm text-emerald-200">Operação dentro dos padrões definidos.</span>}</div>
      {op.score > 0 && <div className="mt-5 flex flex-wrap items-center gap-4 text-sm"><span className={op.holder ? 'text-emerald-200' : 'text-slate-300'}>1. Titular {op.holder ? 'confirmou' : 'aguardando'}</span><Icon name="arrow" /><span className={op.family ? 'text-emerald-200' : 'text-slate-300'}>2. Familiar {op.family ? 'confirmou' : 'aguardando'}</span></div>}
      {op.status === 'Pendente' ? <div className="mt-5 flex flex-wrap items-center gap-3"><button className={primary} disabled={role === 'Titular' ? op.holder : op.family || !activeFamily.length} onClick={() => decide(op.id, true)}>Confirmar como {role.toLowerCase()}</button><button className={`${secondary} text-rose-200`} onClick={() => decide(op.id, false)}>Recusar operação</button><span className="text-sm text-slate-300">Expira em {Math.max(0, Math.ceil((op.expires - now) / 60000))} min</span></div> : <div className="mt-5"><Badge status={op.status} /></div>}
      <p className="mt-4 text-xs text-slate-300">Demonstração: alterne o perfil no topo para testar a dupla aprovação. Não é autenticação real.</p>
    </section>;
  }
  function operationTable(list: Operation[], compact = false) {
    return <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="border-y border-[#342b40] bg-[#211b2b] text-xs text-slate-300"><tr>{['Destinatário', 'Valor', 'Data', 'Status', ''].map((h, i) => <th key={i} className="px-5 py-3 font-medium">{h}</th>)}</tr></thead><tbody>{list.map(o => <tr key={o.id} className="border-b border-[#342b40] last:border-0 hover:bg-[#30263c]"><td className="px-5 py-4"><div className="flex items-center gap-3"><span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${o.score ? 'bg-[#3a2b18] text-amber-200' : 'bg-[#2d223c] text-emerald-200'}`}><Icon name={o.score ? 'warning' : 'transfer'} className="h-4 w-4" /></span><div className="font-medium">{o.name}<p className="mt-1 text-xs font-normal text-slate-300">{o.kind} simulado</p></div></div></td><td className="px-5 py-4 font-semibold whitespace-nowrap">{money(o.amount)}</td><td className="px-5 py-4 whitespace-nowrap text-slate-300">{date(o.time)}</td><td className="px-5 py-4"><Badge status={o.status} /></td><td className="pr-3"><button aria-label={`Ver operação de ${o.name}`} onClick={() => { setDetail(o.id); if (compact) setPage('Operações'); }} className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-300 hover:bg-[#19362d] focus-visible:ring-2 focus-visible:ring-violet-300"><Icon name="arrow" className="h-4 w-4" /></button></td></tr>)}</tbody></table>{!list.length && <p className="p-10 text-center text-sm text-slate-300">Nenhuma operação encontrada.</p>}</div>;
  }
  return (
    <div className="min-h-screen overflow-x-hidden bg-[#141018] [color-scheme:dark] font-sans text-[#f1eaf8]">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[238px] flex-col border-r border-[#342a40] bg-[#1b1522] px-4 py-7 lg:flex">
        <a href="#" onClick={() => go('Visão geral')} className="flex min-h-11 items-center gap-3 px-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#c4a5fb] text-[#24132f]"><Icon name="shield" className="h-6 w-6" /></span><span className="text-[19px] leading-5 font-bold tracking-tight">escudo<span className="mt-1 block text-xs font-medium tracking-[.12em] text-slate-300">DIGITAL FAMILIAR</span></span></a>
        <p className="mt-12 mb-3 px-4 text-xs font-semibold tracking-wider text-slate-300">SEU ESPAÇO SEGURO</p>
        <nav className="space-y-1">{nav.map(([label, icon]) => <button key={label} onClick={() => go(label)} aria-current={page === label ? 'page' : undefined} className={`flex min-h-12 w-full items-center gap-3 rounded-lg px-4 text-sm font-medium transition focus-visible:ring-2 focus-visible:ring-violet-300 ${page === label ? 'bg-[#38264d] text-[#dfc7ff]' : 'text-slate-300 hover:bg-[#2a2036]'}`}><Icon name={icon} />{label}{label === 'Aprovações' && pending.length > 0 && <span className="ml-auto rounded-md bg-[#52366c] px-2 py-0.5 text-xs">{pending.length}</span>}</button>)}</nav>
        <div className="mt-auto rounded-xl border border-[#433251] bg-[#291e36] p-4"><Icon name="shield" className="mb-3 text-[#c8a3f2]" /><p className="text-sm font-semibold">Cuidar é estar por perto.</p><p className="mt-2 text-xs leading-5 text-slate-300">Mais tranquilidade para você e para quem faz parte da sua vida.</p></div>
        <button onClick={() => go('Central de ajuda')} className="mt-4 flex min-h-11 items-center gap-3 px-4 text-sm text-slate-300 focus-visible:ring-2 focus-visible:ring-violet-300"><Icon name="help" />Central de ajuda</button>
        <div className="mt-4 border-t border-[#342a40] pt-4"><button onClick={() => go('Meu perfil')} className="flex min-h-11 w-full items-center gap-3 rounded-lg px-2 text-left focus-visible:ring-2 focus-visible:ring-violet-300"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#3b294f] text-sm font-semibold text-[#dfc3ff]">{store.name.slice(0, 1)}O</span><span className="text-sm font-semibold">{role === 'Titular' ? store.name + ' Oliveira' : 'Mariana Oliveira'}<span className="mt-1 block text-xs font-normal text-slate-300">{role === 'Titular' ? 'Titular da proteção' : 'Familiar de confiança'}</span></span></button></div>
      </aside>
      <div className="lg:ml-[238px]">
        <header className="flex min-h-20 flex-wrap items-center justify-between gap-3 border-b border-[#342a40] bg-[#231b2d] px-5 py-3 md:px-8"><div className="flex items-center gap-2 text-sm text-slate-300"><Icon name="shield" className="text-[#c7a1f4]" /><span className="hidden sm:inline">Sua tranquilidade em primeiro lugar</span><span className="font-semibold sm:hidden">Escudo Familiar</span></div><div className="flex items-center gap-3"><span className="hidden rounded-full border border-[#54452b] bg-[#2b241b] px-3 py-1.5 text-xs font-medium text-[#e7ca8b] md:block">Ambiente de demonstração</span><select aria-label="Alternar perfil de demonstração" value={role} onChange={e => { setRole(e.target.value); setNotice(`Perfil ${e.target.value.toLowerCase()} ativado para demonstração.`); }} className="min-h-11 rounded-lg border border-[#382e44] bg-[#231b2d] px-2 text-sm"><option>Titular</option><option>Familiar</option></select><button onClick={() => go('Aprovações')} aria-label={`${pending.length} aprovações pendentes`} className="relative flex h-11 w-11 items-center justify-center rounded-full border border-[#382e44] focus-visible:ring-2 focus-visible:ring-violet-300"><Icon name="bell" />{pending.length > 0 && <span className="absolute top-2 right-2 h-2 w-2 rounded-full border border-[#231b2d] bg-[#edb56f]" />}</button></div></header>
        <nav aria-label="Navegação móvel" className="flex gap-2 overflow-x-auto border-b border-[#382e44] bg-[#231b2d] px-4 py-2 lg:hidden">{nav.map(([label]) => <button key={label} onClick={() => go(label)} className={`min-h-11 shrink-0 rounded-lg px-3 text-sm ${page === label ? 'bg-[#3b2850] font-semibold text-violet-200' : 'text-slate-300'} focus-visible:ring-2 focus-visible:ring-violet-300`}>{label}</button>)}</nav>
        <main className="mx-auto max-w-[1500px] px-5 py-8 md:px-8">
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4"><div><div className="mb-2 flex items-center gap-2 text-xs text-slate-300"><span className="h-1.5 w-1.5 rounded-full bg-[#b98aef]" />{new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</div><h1 className="text-[28px] font-semibold tracking-[-.8px]">{page === 'Visão geral' ? `Olá, ${role === 'Titular' ? store.name : 'Mariana'}. Tudo sob cuidado.` : page}</h1><p className="mt-2 text-sm leading-6 text-slate-300">{page === 'Visão geral' ? 'Acompanhe sua proteção e cuide do que mais importa.' : 'Sua segurança, com clareza, autonomia e participação da família.'}</p></div><button onClick={() => go('Nova operação')} disabled={role !== 'Titular'} className={primary}><Icon name="plus" className="h-4 w-4" />Simular operação</button></div>
          {storageError && <p role="alert" className="mb-4 rounded-lg bg-[#3a2b18] p-4 text-sm text-amber-200">Não foi possível salvar no navegador. Os dados desta sessão podem ser perdidos.</p>}
          {notice && <div role="status" className="mb-5 flex items-center justify-between gap-3 rounded-lg border border-[#4c365f] bg-[#2d213b] px-4 py-3 text-sm text-violet-200">{notice}<button onClick={() => setNotice('')} aria-label="Fechar aviso" className="min-h-11 min-w-11 text-lg">×</button></div>}
          {page === 'Visão geral' && <>
            <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[
              { title: 'Proteção da conta', value: activeFamily.length ? 'Ativa' : 'Sem familiar', sub: activeFamily.length ? 'Sua rede está conectada' : 'Adicione um familiar autorizado', icon: 'shield', green: true },
              { title: 'Operações analisadas', value: operations.length, sub: `${completed.length} concluídas com segurança`, icon: 'transfer' },
              { title: 'Aguardando aprovação', value: pending.length.toString().padStart(2, '0'), sub: 'Precisam de um olhar de cuidado', icon: 'clock' },
              { title: 'Valor preservado', value: money(protectedAmount), sub: `${blocked.length} operações encerradas`, icon: 'lock' },
            ].map(item => <div key={item.title} className={`${panel} px-5 py-5`}><div className="flex items-center justify-between"><p className="text-sm text-slate-300">{item.title}</p><span className={`flex h-8 w-8 items-center justify-center rounded-lg ${item.green ? 'bg-[#3b2850] text-violet-200' : 'bg-[#2f243c] text-[#cdb7de]'}`}><Icon name={item.icon} className="h-4 w-4" /></span></div><p className={`mt-4 text-[27px] font-semibold tracking-[-1px] ${item.green ? 'text-[#c4a5fb]' : ''}`}>{item.value}</p><p className="mt-2 text-xs text-slate-300">{item.sub}</p></div>)}</div>
            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
              <div className="min-w-0 space-y-6">
                <section className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#3c2455] via-[#352047] to-[#24192f] p-6 md:p-7"><div className="relative z-10 max-w-[80%]"><span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-[#231b2d] px-2.5 py-1 text-xs font-medium text-[#dfc1ff]"><span className="h-1.5 w-1.5 rounded-full bg-[#c49aef]" />PROTEÇÃO COMPARTILHADA</span><h2 className="text-[24px] leading-8 font-semibold tracking-[-.6px]">Mais segurança.<br />Mais tempo para viver.</h2><p className="mt-3 max-w-[340px] text-sm leading-6 text-[#d4c3e3]">Sua família por perto nas decisões importantes. Sem abrir mão da sua autonomia.</p><button className="mt-4 flex min-h-11 items-center gap-2 text-sm font-semibold text-[#e1c6ff] focus-visible:ring-2 focus-visible:ring-violet-300" onClick={() => go('Regras de proteção')}>Conhecer minha proteção<Icon name="arrow" className="h-4 w-4" /></button></div><div className="absolute top-12 -right-7 flex h-48 w-48 items-center justify-center rounded-full border border-[#583d70] md:right-4"><div className="flex h-36 w-36 items-center justify-center rounded-full border border-[#664481] bg-[#472e61]"><div className="flex h-24 w-24 rotate-[-9deg] items-center justify-center rounded-[28px] bg-[#ad7be2] text-[#21142f] shadow-[8px_12px_0_#372146]"><Icon name="shield" className="h-16 w-16" /></div></div></div></section>
                {pending.length > 0 && <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#59452a] bg-[#292218] p-5"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#44341f] text-[#f0cd87]"><Icon name="clock" /></span><div><h3 className="text-sm font-semibold text-[#f2d49c]">{pending.length} {pending.length === 1 ? 'operação precisa' : 'operações precisam'} de atenção</h3><p className="mt-1 text-xs text-[#e0c79c]">Uma pausa para conferir faz toda a diferença.</p></div></div><button onClick={() => go('Aprovações')} className={`${button} border border-[#6d5431] text-[#f1ce8c]`}>Revisar agora<Icon name="arrow" className="h-4 w-4" /></button></section>}
                <section className={`${panel} overflow-hidden`}><div className="flex items-center justify-between gap-2 p-5"><div><h2 className="font-semibold">Últimas operações</h2><p className="mt-1 text-xs text-slate-300">Transparência em cada movimentação simulada.</p></div><button onClick={() => go('Operações')} className="min-h-11 rounded px-2 text-sm font-medium text-[#d4adff] focus-visible:ring-2 focus-visible:ring-violet-300">Ver todas →</button></div>{operationTable(operations.slice(0, 4), true)}</section>
              </div>
              <div className="min-w-0 space-y-6"><section className={`${panel} p-5`}><div className="flex items-center justify-between"><h2 className="font-semibold">Sua rede de cuidado</h2><Icon name="people" className="text-slate-300" /></div><p className="mt-2 text-xs leading-5 text-slate-300">Pessoas de confiança, ao seu lado.</p><div className="mt-5 space-y-5">{store.families.slice(0, 3).map((f, i) => <div key={f.id} className="flex items-center gap-3"><span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${i % 2 ? 'bg-[#352746] text-[#d9c1f7]' : 'bg-[#432640] text-[#ecc0ed]'}`}>{f.name.split(' ').map(n => n[0]).slice(0, 2).join('')}</span><div className="min-w-0"><p className="truncate text-sm font-medium">{f.name}</p><p className="mt-1 text-xs text-slate-300">{f.relation} · {f.active ? 'Vínculo autorizado' : 'Aguardando consentimento'}</p></div></div>)}</div><button onClick={() => go('Minha família')} className={`${secondary} mt-6 w-full`}><Icon name="plus" className="h-4 w-4" />Gerenciar familiares</button></section>
                <section className={`${panel} p-5`}><h2 className="font-semibold">Sua proteção, do seu jeito</h2><div className="mt-5 space-y-4">{[['Limite por operação', money(store.rules.limit)], ['Horário habitual', `${store.rules.start} às ${store.rules.end}`], ['Nível de proteção', store.rules.level]].map(([a, b]) => <div key={a} className="flex items-center justify-between gap-2 text-xs"><span className="text-slate-300">{a}</span><span className="font-semibold">{b}</span></div>)}</div><button onClick={() => go('Regras de proteção')} className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 border-t border-[#3a2d47] pt-3 text-sm font-semibold text-[#d4adff] focus-visible:ring-2 focus-visible:ring-violet-300"><Icon name="settings" className="h-4 w-4" />Ajustar proteção</button></section>
                <section className="rounded-xl border border-[#473155] bg-[#2d223c] p-5"><div className="mb-3 flex items-center gap-2 text-[#d4b2ee]"><Icon name="help" className="h-4 w-4" /><span className="text-xs font-semibold tracking-wider">DICA DE SEGURANÇA</span></div><h3 className="text-sm font-semibold">Pediram dinheiro com urgência?</h3><p className="mt-2 text-sm leading-6 text-slate-300">Respire. Ligue para a pessoa por um número que você já conhece antes de transferir.</p><button onClick={() => go('Central de ajuda')} className="mt-3 min-h-11 text-sm font-semibold text-[#ddbcf5] focus-visible:ring-2 focus-visible:ring-violet-300">Saiba como se proteger →</button></section>
              </div>
            </div>
          </>}
          {(page === 'Operações' || page === 'Aprovações') && <>
            {selectedOp && operationDetails(selectedOp)}
            {page === 'Aprovações' && <div className="mb-5 rounded-xl border border-[#6b502d] bg-[#3a2b18] p-4 text-sm leading-6 text-amber-200">Você está no perfil <strong>{role}</strong>. Confira o destinatário por um canal conhecido antes de confirmar. As duas aprovações são obrigatórias; uma recusa encerra a operação.</div>}
            <section className={`${panel} overflow-hidden`}><div className="flex flex-wrap items-center justify-between gap-3 p-5"><h2 className="font-semibold">{page === 'Aprovações' ? 'Solicitações pendentes' : 'Histórico de operações'}</h2><div className="flex flex-wrap gap-3"><input aria-label="Buscar destinatário" value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar destinatário..." className={`${input} !w-52`} />{page === 'Operações' && <select aria-label="Filtrar status" value={filter} onChange={e => setFilter(e.target.value)} className={`${input} !w-auto`}>{['Todas', 'Pendente', 'Concluída', 'Recusada', 'Expirada'].map(s => <option key={s}>{s}</option>)}</select>}</div></div>{operationTable(operations.filter(o => (page !== 'Aprovações' || o.status === 'Pendente') && (filter === 'Todas' || o.status === filter) && o.name.toLowerCase().includes(search.toLowerCase())))}</section>
          </>}
          {page === 'Nova operação' && <div className="grid gap-6 lg:grid-cols-[minmax(0,650px)_1fr]"><form onSubmit={simulate} className={`${panel} space-y-5 p-6`}><div><h2 className="text-lg font-semibold">Simular uma operação</h2><p className="mt-2 text-sm leading-6 text-slate-300">Teste a análise de valor, horário e destinatário. Nenhum valor será transferido.</p></div><Field label="Tipo de operação"><select className={input} value={form.kind} onChange={e => setForm({ ...form, kind: e.target.value })}><option>Pix</option><option>Boleto</option></select></Field><Field label="Nome do destinatário"><input required maxLength={80} className={input} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Ex.: Maria da Silva" /></Field><div className="grid gap-4 sm:grid-cols-2"><Field label="Valor (R$)"><input required type="number" min="0.01" max="1000000" step="0.01" className={input} value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} placeholder="0,00" /></Field><Field label="Horário da simulação"><input required type="time" className={input} value={form.hour} onChange={e => setForm({ ...form, hour: e.target.value })} /></Field></div><label className="flex min-h-11 items-center gap-3 text-sm text-slate-200"><input type="checkbox" checked={form.known} onChange={e => setForm({ ...form, known: e.target.checked })} className="h-5 w-5 accent-violet-300" />Destinatário já conhecido (cenário de teste)</label><button disabled={role !== 'Titular'} className={primary}><Icon name="shield" />Analisar e simular</button>{role !== 'Titular' && <p className="text-sm text-amber-200">Alterne para Titular para iniciar operações.</p>}</form><aside className="text-sm leading-7 text-slate-300"><h3 className="mb-3 font-semibold text-slate-100">Como a proteção funciona</h3><p>1. O sistema compara a operação com suas regras.</p><p>2. Uma operação fora do padrão fica pendente.</p><p>3. Titular e familiar precisam confirmar.</p><p>4. Recusa ou prazo expirado impedem a conclusão.</p><p className="mt-5 rounded-lg bg-[#3a2b18] p-4 text-amber-200">Não há bloqueio de Pix em aplicativos bancários. Este ambiente demonstra apenas operações simuladas.</p></aside></div>}
          {page === 'Minha família' && <>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-slate-300">{activeFamily.length} familiares autorizados. A autorização pode ser revogada a qualquer momento.</p><button className={primary} disabled={role !== 'Titular'} onClick={() => setInvite(!invite)}><Icon name="plus" />Convidar familiar</button></div>
            {invite && <form onSubmit={familySubmit} className={`${panel} mb-6 grid gap-4 p-5 md:grid-cols-2`}><Field label="Nome completo"><input name="name" required maxLength={80} className={input} /></Field><Field label="E-mail (somente demonstração)"><input name="email" type="email" required className={input} /></Field><Field label="Parentesco ou vínculo"><input name="relation" required placeholder="Ex.: Filha, amigo" className={input} /></Field><div className="flex items-end gap-3"><button className={primary}>Criar convite local</button><button type="button" onClick={() => setInvite(false)} className={secondary}>Cancelar</button></div></form>}
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{store.families.map(f => <section key={f.id} className={`${panel} p-6`}><span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#3b2850] text-lg font-semibold text-[#ddbcf7]">{f.name[0]}</span><h2 className="font-semibold">{f.name}</h2><p className="mt-2 text-sm text-slate-300">{f.relation}</p><p className="mt-1 break-all text-sm text-slate-300">{f.email}</p><p className={`mt-4 text-sm ${f.active ? 'text-emerald-200' : 'text-amber-200'}`}>{f.active ? 'Vínculo autorizado' : 'Sem autorização ativa'}</p><button disabled={role !== 'Titular'} className={`${secondary} mt-5 w-full`} onClick={() => { setStore(s => ({ ...s, families: s.families.map(a => a.id === f.id ? { ...a, active: !a.active } : a), logs: [log(`${f.active ? 'Revogada' : 'Simulado consentimento para'} autorização: ${f.name}`), ...s.logs] })); setNotice(f.active ? 'Permissão revogada neste protótipo.' : 'Consentimento simulado localmente. Nenhum convite externo enviado.'); }}>{f.active ? 'Revogar permissão' : 'Simular consentimento'}</button></section>)}</div>
          </>}
          {page === 'Regras de proteção' && <form className={`${panel} max-w-3xl space-y-6 p-6`} onSubmit={e => { e.preventDefault(); if (role !== 'Titular') return; setStore(s => ({ ...s, rules: draftRules, logs: [log('Regras de proteção atualizadas'), ...s.logs] })); setNotice('Regras salvas neste navegador. Aplicáveis às próximas simulações.'); }}><h2 className="text-lg font-semibold">Você escolhe como quer se proteger</h2><p className="text-sm leading-6 text-slate-300">As regras são opcionais e configuráveis. Operações fora dos padrões exigem dupla aprovação. Alterações não afetam operações já registradas.</p><Field label="Limite por operação (R$)"><input disabled={role !== 'Titular'} required type="number" min="1" max="1000000" className={input} value={draftRules.limit} onChange={e => setDraftRules({ ...draftRules, limit: Number(e.target.value) })} /></Field><div className="grid gap-4 sm:grid-cols-2"><Field label="Início do horário habitual"><input required type="time" className={input} value={draftRules.start} onChange={e => setDraftRules({ ...draftRules, start: e.target.value })} /></Field><Field label="Fim do horário habitual"><input required type="time" className={input} value={draftRules.end} onChange={e => setDraftRules({ ...draftRules, end: e.target.value })} /></Field></div><Field label="Nível de proteção"><select className={input} value={draftRules.level} onChange={e => setDraftRules({ ...draftRules, level: e.target.value })}><option>Equilibrado</option><option>Máximo</option></select></Field><p className="text-sm text-slate-300">{draftRules.level === 'Máximo' ? 'Máximo: todas as operações exigem revisão dos dois perfis.' : 'Equilibrado: analisa limite, horário e destinatário.'}</p><Field label="Prazo de aprovação"><select className={input} value={draftRules.minutes} onChange={e => setDraftRules({ ...draftRules, minutes: Number(e.target.value) })}>{[1, 5, 15, 30, 60].map(n => <option key={n} value={n}>{n} minutos</option>)}</select></Field><button disabled={role !== 'Titular'} className={primary}>Salvar regras de proteção</button></form>}
          {page === 'Relatórios' && <div className="space-y-6"><div className="flex flex-wrap justify-between gap-3"><p className="text-sm text-slate-300">Dados das simulações salvas neste dispositivo.</p><button className={secondary} onClick={exportReport}><Icon name="download" />Exportar CSV</button></div><div className="grid gap-5 md:grid-cols-3">{[['Operações suspeitas', suspicious.length], ['Taxa de alertas', `${operations.length ? Math.round(suspicious.length / operations.length * 100) : 0}%`], ['Valor preservado', money(protectedAmount)]].map(([label, value]) => <div key={label} className={`${panel} p-6`}><p className="text-sm text-slate-300">{label}</p><p className="mt-3 text-3xl font-semibold">{value}</p></div>)}</div><section className={`${panel} p-6`}><h2 className="mb-5 font-semibold">Distribuição das operações</h2><div className="space-y-5">{['Concluída', 'Pendente', 'Recusada', 'Expirada'].map(s => { const count = operations.filter(o => o.status === s).length; return <div key={s}><div className="mb-2 flex justify-between text-sm"><span>{s}</span><span>{count} de {operations.length}</span></div><div role="meter" aria-label={s} aria-valuenow={count} aria-valuemin={0} aria-valuemax={operations.length || 1} className="h-3 overflow-hidden rounded-full bg-[#33253f]"><div className={`h-full rounded-full ${s === 'Recusada' ? 'bg-[#bf765b]' : s === 'Pendente' ? 'bg-[#c5a451]' : 'bg-[#b487df]'}`} style={{ width: `${operations.length ? count / operations.length * 100 : 0}%` }} /></div></div>; })}</div></section><section className={`${panel} p-6`}><h2 className="mb-4 font-semibold">Registro de decisões desta demonstração</h2><div className="space-y-3">{store.logs.length ? store.logs.slice(0, 20).map((item, index) => <p key={index} className="border-b border-[#382e44] pb-3 text-sm leading-6 text-slate-300">{item}</p>) : <p className="text-sm text-slate-300">As novas ações e decisões aparecerão aqui com data e hora.</p>}</div></section></div>}
          {page === 'Central de ajuda' && <div className="max-w-3xl space-y-4">{[
            ['Falso familiar', 'Desconfie de mensagens de um número novo pedindo dinheiro. Ligue para o contato que você já tem salvo.'],
            ['Falsa central bancária', 'Bancos não pedem senha, código de segurança ou transferência para uma “conta segura”. Encerre a ligação e procure os canais oficiais.'],
            ['Boleto adulterado', 'Confira beneficiário, CPF ou CNPJ, banco e valor na tela de confirmação antes de pagar.'],
            ['Falso sequestro e Pix sob coerção', 'Em caso de ameaça, priorize sua integridade e procure ajuda das autoridades assim que for seguro. Não confronte o agressor.'],
            ['Como funciona a dupla aprovação?', 'Operações de risco ficam pendentes até a confirmação do titular e de um familiar autorizado. Uma recusa ou o fim do prazo encerra a simulação.'],
            ['O protótipo acessa meu banco?', 'Não. Este protótipo web não acessa contas bancárias, não movimenta dinheiro nem envia notificações externas. Perfis e consentimentos são simulados no navegador.'],
          ].map(([title, text]) => <details key={title} className={`${panel} p-5`}><summary className="min-h-11 cursor-pointer text-base font-semibold focus-visible:ring-2 focus-visible:ring-violet-300">{title}</summary><p className="mt-3 text-sm leading-7 text-slate-300">{text}</p></details>)}</div>}
          {page === 'Meu perfil' && <form className={`${panel} max-w-xl space-y-5 p-6`} onSubmit={e => { e.preventDefault(); const data = new FormData(e.currentTarget); setStore(s => ({ ...s, name: String(data.get('name')).trim() || s.name })); setNotice('Nome de exibição atualizado localmente.'); }}><h2 className="text-lg font-semibold">Perfil demonstrativo</h2><Field label="Primeiro nome"><input name="name" required maxLength={40} defaultValue={store.name} className={input} /></Field><p className="text-sm leading-6 text-slate-300">Não há cadastro, login ou recuperação de senha reais neste protótipo. Não informe credenciais ou dados financeiros. O seletor de perfis serve apenas para testar os fluxos.</p><button className={primary}>Salvar nome</button></form>}
          <footer className="mt-9 flex flex-wrap items-center justify-between gap-3 border-t border-[#382d44] pt-5 text-xs text-slate-300"><span className="flex items-center gap-2"><Icon name="lock" className="h-3.5 w-3.5" />Sua autonomia é parte da proteção.</span><span>Protótipo acadêmico · Dados locais · Sem transações reais</span><button className="min-h-11 rounded px-2 focus-visible:ring-2 focus-visible:ring-violet-300" onClick={() => go('Central de ajuda')}>Privacidade e ajuda</button></footer>
        </main>
      </div>
    </div>
  );
}
