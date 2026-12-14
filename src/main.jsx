import React, { useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { createClient } from '@supabase/supabase-js'
import { Activity, ArrowDownRight, ArrowUpRight, CalendarDays, Check, ChevronRight, ClipboardList, Dumbbell, FileUp, HeartPulse, Home, LockKeyhole, LogOut, Menu, Plus, Scale, Settings, ShieldCheck, Sparkles, Target, TrendingUp, X } from 'lucide-react'
import './styles.css'

const envUrl = import.meta.env.VITE_SUPABASE_URL
const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY
export const supabase = envUrl && envKey ? createClient(envUrl, envKey) : null

const initial = {
  weight: null, waist: null, sleep: null, mood: 'Regular',
  workouts: [
    { day: 'SEG', name: 'Força A', detail: 'Agachamento, flexão na parede, ponte de glúteos, bird dog e panturrilha', duration: '20 min', done: false },
    { day: 'TER', name: 'Caminhada', detail: 'Ritmo confortável, mantendo a respiração controlada', duration: '20 min', done: false },
    { day: 'QUA', name: 'Força B', detail: 'Sentar e levantar, flexão na parede, remada isométrica, dead bug e panturrilha', duration: '20 min', done: false },
    { day: 'QUI', name: 'Caminhada', detail: 'Caminhada leve a moderada', duration: '20 min', done: false },
    { day: 'SEX', name: 'Força A', detail: 'Repetir treino A com técnica controlada', duration: '20 min', done: false },
  ],
  notes: [], exams: []
}
const exercises = [
  {name:'Agachamento até a cadeira', sets:'2 séries × 10 repetições', how:'Afaste os pés na largura dos ombros. Leve o quadril para trás, toque levemente a cadeira e levante empurrando o chão. Mantenha os joelhos alinhados aos pés.', caution:'Use uma cadeira firme encostada na parede. Reduza a amplitude se houver dor.'},
  {name:'Flexão na parede', sets:'2 séries × 10 repetições', how:'Apoie as mãos na parede na altura do peito. Flexione os cotovelos aproximando o tronco e empurre para voltar, mantendo o corpo alinhado.', caution:'Quanto mais longe os pés da parede, maior a dificuldade. Não force ombros ou punhos.'},
  {name:'Elevação de quadril', sets:'2 séries × 12 repetições', how:'Deite de barriga para cima, joelhos dobrados e pés no chão. Contraia glúteos e eleve o quadril até alinhar tronco e coxas. Desça devagar.', caution:'Não hiperestenda a lombar; interrompa se provocar dor.'},
  {name:'Bird dog', sets:'2 séries × 8 por lado', how:'Em quatro apoios, estenda braço e perna opostos sem girar o quadril. Faça uma pausa curta e retorne com controle.', caution:'Comece com amplitude pequena. Evite arquear a lombar.'},
  {name:'Panturrilha em pé', sets:'2 séries × 12 repetições', how:'Segure em uma superfície firme, eleve os calcanhares e desça lentamente.', caution:'Não use móveis instáveis para apoio.'},
  {name:'Sentar e levantar', sets:'2 séries × 10 repetições', how:'Sente e levante de uma cadeira firme, controlando a descida e mantendo os pés apoiados.', caution:'Use apoio das mãos se necessário. Sem impulso ou dor.'},
  {name:'Remada isométrica com toalha', sets:'2 séries × 15–20 segundos', how:'Segure uma toalha firme com as duas mãos e tente afastá-las, criando tensão controlada como se fosse puxar os cotovelos para trás.', caution:'Não prenda a toalha em portas, maçanetas ou estruturas. Evite prender a respiração.'},
  {name:'Dead bug', sets:'2 séries × 8 por lado', how:'Deite de barriga para cima, braços para o alto e joelhos flexionados. Estenda lentamente braço e perna opostos sem perder o contato da lombar com o chão.', caution:'Encurte o movimento se a lombar arquear.'},
]
function App(){
  const [tab,setTab]=useState('Visão geral')
  const [data,setData]=useState(()=>{try{const saved=JSON.parse(localStorage.getItem('tp-demo')||'{}');return {...initial,...saved,workouts:Array.isArray(saved.workouts)?saved.workouts:initial.workouts,notes:Array.isArray(saved.notes)?saved.notes:[],exams:Array.isArray(saved.exams)?saved.exams:[]}}catch{return initial}})
  const [modal,setModal]=useState('')
  const [note,setNote]=useState('')
  const [weight,setWeight]=useState(data.weight == null ? '' : String(data.weight))
  const [waist,setWaist]=useState(data.waist == null ? '' : String(data.waist))
  const [sleep,setSleep]=useState(data.sleep == null ? '' : String(data.sleep))
  const [mood,setMood]=useState(data.mood)
  const [selected,setSelected]=useState(exercises[0])
  const [fileName,setFileName]=useState('')
  const [notice,setNotice]=useState('')
  const [mobileMenu,setMobileMenu]=useState(false)
  const save=(next)=>{setData(next);localStorage.setItem('tp-demo',JSON.stringify(next))}
  const completed=data.workouts.filter(w=>w.done).length
  const weekPct=Math.round(completed/5*100)
  const nav=[['Visão geral',Home],['Treinos',Dumbbell],['Minha saúde',HeartPulse],['Exames',FileUp],['Feedbacks',ClipboardList]]
  const saveMeasures=()=>{const n={...data,weight:weight.trim()?Number(weight):null,waist:waist.trim()?Number(waist):null,sleep:sleep.trim()?Number(sleep):null,mood};save(n);setModal('');setNotice('Registro atualizado neste dispositivo.')}
  const addNote=()=>{if(!note.trim())return;save({...data,notes:[{text:note,date:new Date().toLocaleDateString('pt-BR')},...data.notes]});setNote('');setModal('');setNotice('Feedback salvo neste dispositivo.')}
  const toggleWorkout=(idx)=>{const workouts=data.workouts.map((w,i)=>i===idx?{...w,done:!w.done}:w);save({...data,workouts})}
  const exportData=()=>{const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='theo-pai-relatorio.json';a.click();URL.revokeObjectURL(url)}
  const uploadExam=(e)=>{const f=e.target.files?.[0];if(!f)return;setFileName(f.name);setNotice('Arquivo selecionado. O envio seguro será ativado após configurar o Supabase. Não há upload neste protótipo.');}
  return <div className="app-shell">
    <aside className={`sidebar ${mobileMenu?'open':''}`}>
      <div className="brand"><div className="brand-mark">✦</div><div><strong>Theo&Pai</strong><span>A LENDA</span></div><button className="close-menu" onClick={()=>setMobileMenu(false)}><X size={18}/></button></div>
      <div className="profile"><div className="avatar">F</div><div><b>Meu espaço</b><small>Conta privada</small></div><LockKeyhole size={15} className="lock"/></div>
      <small className="nav-label">MENU PRINCIPAL</small>
      <nav>{nav.map(([name,Icon])=><button key={name} className={tab===name?'active':''} onClick={()=>{setTab(name);setMobileMenu(false)}}><Icon size={18}/>{name}{name==='Treinos'&&<span className="nav-count">{completed}/5</span>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="privacy"><ShieldCheck size={17}/><div><b>Área privada</b><small>Modo demonstração local</small></div></div><button className="settings" onClick={()=>setTab('Configurações')}><Settings size={17}/> Configurações</button></div>
    </aside>
    <main className="main">
      <header className="topbar"><button className="menu-btn" onClick={()=>setMobileMenu(true)}><Menu/></button><div className="breadcrumb">Meu espaço <ChevronRight size={14}/> <b>{tab}</b></div><div className="top-right"><span className="today"><CalendarDays size={15}/> {new Date().toLocaleDateString('pt-BR',{day:'2-digit',month:'short',year:'numeric'})}</span><div className="avatar small">F</div></div></header>
      <div className="content">
        {notice&&<div className="notice"><span>{notice}</span><button onClick={()=>setNotice('')}><X size={15}/></button></div>}
        {tab==='Visão geral'&&<>
          <section className="welcome"><div><div className="eyebrow"><Sparkles size={14}/> SUA JORNADA, SEUS DADOS</div><h1>Consistência acima de intensidade.</h1><p>Um passo de cada vez. Registre, acompanhe e ajuste sua evolução com responsabilidade.</p></div><div className="welcome-icon"><Activity size={42}/></div></section>
          <div className="section-heading"><div><h2>Seu painel</h2><p>Indicadores registrados manualmente</p></div><button className="outline-btn" onClick={()=>setModal('medidas')}><Plus size={16}/> Atualizar dados</button></div>
          <div className="metrics">
            <Metric icon={<Scale/>} label="Peso atual" value={data.weight == null ? '—' : `${data.weight} kg`} sub="Último registro" trend="—"/>
            <Metric icon={<Target/>} label="Circunferência abdominal" value={data.waist == null ? '—' : `${data.waist} cm`} sub="Medida na altura do umbigo" trend="—"/>
            <Metric icon={<HeartPulse/>} label="Sono médio informado" value={data.sleep == null ? '—' : `${data.sleep} h`} sub="Meta geral: 7–9 horas" trend={data.sleep>=7?'Dentro da meta':'Abaixo da meta'} good={data.sleep>=7}/>
            <Metric icon={<TrendingUp/>} label="Treinos concluídos" value={`${completed}/5`} sub="Nesta semana de demonstração" trend={`${weekPct}%`}/>
          </div>
          <div className="dashboard-grid"><section className="panel"><div className="panel-head"><div><h3>Plano desta semana</h3><p>Rotina inicial de adaptação</p></div><button className="text-btn" onClick={()=>setTab('Treinos')}>Ver plano <ChevronRight size={15}/></button></div><div className="progress-wrap"><div className="progress-label"><b>Progresso semanal</b><span>{completed} de 5 concluídos</span></div><div className="progress"><i style={{width:`${weekPct}%`}}/></div></div><div className="workout-list">{data.workouts.map((w,i)=><div className={`workout-row ${w.done?'done':''}`} key={i}><div className="day-pill">{w.day}</div><div className="workout-info"><b>{w.name}</b><small>{w.duration} · {w.detail}</small></div><button className={`check-btn ${w.done?'checked':''}`} onClick={()=>toggleWorkout(i)} aria-label="Marcar treino">{w.done?<Check size={16}/>:<Plus size={16}/>}</button></div>)}</div></section>
          <section className="panel focus-panel"><div className="panel-head"><div><h3>Foco de hoje</h3><p>Pequenas ações sustentáveis</p></div><div className="focus-icon"><Target size={19}/></div></div><div className="focus-card"><span className="focus-tag">PRIORIDADE</span><h4>Movimento seguro e progressivo</h4><p>Comece com esforço moderado. A técnica e a recuperação importam mais do que acelerar o ritmo.</p></div><div className="focus-tip"><b>Não ignore sinais de alerta</b><p>Interrompa o exercício e procure avaliação se houver dor no peito, tontura importante ou falta de ar desproporcional.</p></div><button className="primary-btn full" onClick={()=>setTab('Treinos')}>Abrir meus treinos <ChevronRight size={16}/></button></section></div>
          <div className="disclaimer"><ShieldCheck size={17}/><span>Este painel organiza registros pessoais. Não realiza diagnóstico, não substitui acompanhamento médico e não ajusta medicamentos.</span></div>
        </>}
        {tab==='Treinos'&&<><div className="page-title"><div className="eyebrow">MOVIMENTO E FORÇA</div><h1>Treinos</h1><p>Plano inicial adaptável. Faça os movimentos com controle e sem dor.</p></div><div className="training-layout"><section className="panel"><div className="panel-head"><div><h3>Agenda semanal</h3><p>Marque a sessão após concluí-la</p></div><span className="soft-chip">{completed}/5 feitos</span></div>{data.workouts.map((w,i)=><div className="training-item" key={i}><div className="day-pill">{w.day}</div><div className="workout-info"><b>{w.name}</b><small>{w.duration} · {w.detail}</small></div><button className={`check-btn ${w.done?'checked':''}`} onClick={()=>toggleWorkout(i)}>{w.done?<Check size={16}/>:<Plus size={16}/>}</button></div>)}</section><section className="panel exercise-panel"><div className="panel-head"><div><h3>Biblioteca de exercícios</h3><p>Orientações escritas da versão inicial</p></div></div><div className="exercise-list">{exercises.map((ex,i)=><button key={i} className={selected.name===ex.name?'exercise-choice selected':'exercise-choice'} onClick={()=>setSelected(ex)}><span className="exercise-num">{String(i+1).padStart(2,'0')}</span><span><b>{ex.name}</b><small>{ex.sets}</small></span><ChevronRight size={16}/></button>)}</div><div className="exercise-detail"><span className="focus-tag">COMO FAZER</span><h4>{selected.name}</h4><p>{selected.how}</p><div className="caution"><b>Atenção</b><span>{selected.caution}</span></div></div></section></div><div className="disclaimer"><Activity size={17}/><span>Não há vídeos demonstrativos nesta versão. Os exercícios devem ser adaptados à sua capacidade; evite treinar até a falha.</span></div></>}
        {tab==='Minha saúde'&&<><div className="page-title"><div className="eyebrow">ACOMPANHAMENTO</div><h1>Minha saúde</h1><p>Registre medidas e hábitos para acompanhar tendências ao longo do tempo.</p></div><div className="metrics"><Metric icon={<Scale/>} label="Peso" value={data.weight == null ? '—' : `${data.weight} kg`} sub="Registro atual"/><Metric icon={<Target/>} label="Abdômen" value={data.waist == null ? '—' : `${data.waist} cm`} sub="Altura do umbigo"/><Metric icon={<Activity/>} label="Sono" value={data.sleep == null ? '—' : `${data.sleep} h`} sub="Último valor informado"/><Metric icon={<HeartPulse/>} label="Disposição" value={data.mood} sub="Autoavaliação"/></div><section className="panel form-panel"><div className="panel-head"><div><h3>Atualizar indicadores</h3><p>Registre sem tentar alterar vários hábitos de uma vez.</p></div></div><div className="form-grid"><Field label="Peso (kg)" value={weight} set={setWeight} type="number"/><Field label="Abdômen (cm)" value={waist} set={setWaist} type="number"/><Field label="Horas de sono" value={sleep} set={setSleep} type="number"/><label className="field"><span>Disposição geral</span><select value={mood} onChange={e=>setMood(e.target.value)}><option>Baixa</option><option>Regular</option><option>Boa</option><option>Alta</option></select></label></div><button className="primary-btn" onClick={saveMeasures}>Salvar registro <Check size={16}/></button></section></>}
        {tab==='Exames'&&<><div className="page-title"><div className="eyebrow">DOCUMENTOS DE SAÚDE</div><h1>Exames</h1><p>Área preparada para organizar arquivos e resultados laboratoriais.</p></div><section className="panel upload-panel"><div className="upload-icon"><FileUp size={28}/></div><h3>Adicionar exame</h3><p>Selecione um PDF ou imagem. Nesta versão, o arquivo não será enviado nem armazenado.</p><label className="upload-btn">Selecionar arquivo<input type="file" accept=".pdf,image/*" onChange={uploadExam}/></label>{fileName&&<div className="file-picked">{fileName}</div>}<div className="caution"><b>Privacidade</b><span>Não selecione exames reais até que o armazenamento privado e a autenticação Supabase estejam configurados e testados.</span></div></section><div className="disclaimer"><LockKeyhole size={17}/><span>O armazenamento seguro de exames é uma etapa pendente de integração; não há upload ativo nesta demonstração.</span></div></>}
        {tab==='Feedbacks'&&<><div className="page-title"><div className="eyebrow">PERCEPÇÃO E RECUPERAÇÃO</div><h1>Feedbacks</h1><p>Relate como foi sua semana. O objetivo é identificar padrões, não buscar perfeição.</p></div><section className="panel feedback-panel"><div className="panel-head"><div><h3>Novo feedback</h3><p>Registre disposição, sono, dificuldade ou sintomas.</p></div></div><textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="Ex.: Caminhei por 20 minutos. Esforço moderado, sem dor. Dormi 6h30..."/><button className="primary-btn" onClick={addNote} disabled={!note.trim()}>Salvar feedback <Plus size={16}/></button></section><section className="panel"><div className="panel-head"><div><h3>Histórico</h3><p>Registros neste dispositivo</p></div></div>{data.notes.length?data.notes.map((n,i)=><div className="note-row" key={i}><span>{n.date}</span><p>{n.text}</p></div>):<div className="empty-state">Ainda não há feedbacks registrados.</div>}</section></>}
        {tab==='Configurações'&&<><div className="page-title"><div className="eyebrow">CONTA E DADOS</div><h1>Configurações</h1><p>Privacidade, exportação e estado da integração.</p></div><section className="panel settings-panel"><div className="setting-row"><div><b>Conexão Supabase</b><small>{supabase?'Variáveis encontradas':'Ainda não configurada'}</small></div><span className={`status ${supabase?'ok':''}`}>{supabase?'Configurada':'Pendente'}</span></div><div className="setting-row"><div><b>Armazenamento de dados</b><small>Protótipo local neste navegador; não é armazenamento seguro para dados clínicos.</small></div><span className="status warn">Demonstração</span></div><div className="setting-row"><div><b>Exportar registros</b><small>Baixe os dados de demonstração em JSON.</small></div><button className="outline-btn" onClick={exportData}>Exportar <ArrowDownRight size={15}/></button></div><div className="setting-row"><div><b>Limpar dados locais</b><small>Apaga os registros salvos neste navegador.</small></div><button className="danger-btn" onClick={()=>{localStorage.removeItem('tp-demo');setData(initial);setNotice('Dados locais removidos.')}}>Limpar</button></div></section></>}
      </div>
      <footer>THEO&PAI A LENDA <span>·</span> VERSÃO 0.1.0 <span>·</span> PROTÓTIPO PRIVADO</footer>
    </main>
    {modal==='medidas'&&<div className="modal-backdrop" onClick={()=>setModal('')}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><h3>Atualizar indicadores</h3><button onClick={()=>setModal('')}><X size={18}/></button></div><div className="form-grid"><Field label="Peso (kg)" value={weight} set={setWeight} type="number"/><Field label="Abdômen (cm)" value={waist} set={setWaist} type="number"/><Field label="Horas de sono" value={sleep} set={setSleep} type="number"/></div><button className="primary-btn full" onClick={saveMeasures}>Salvar <Check size={16}/></button></div></div>}
  </div>
}
function Metric({icon,label,value,sub,trend,good}){return <div className="metric-card"><div className="metric-top"><span className="metric-icon">{icon}</span><span className="metric-trend">{trend}</span></div><small>{label}</small><strong>{value}</strong><span className="metric-sub">{sub}</span></div>}
function Field({label,value,set,type='text'}){return <label className="field"><span>{label}</span><input type={type} value={value} onChange={e=>set(e.target.value)} min="0" step="any"/></label>}

createRoot(document.getElementById('root')).render(<App/>);
