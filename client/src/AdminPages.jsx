import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Activity, ArrowRight, Check, ChevronRight, CircleAlert, Hospital, LayoutDashboard, Plus, RefreshCw, ShieldCheck, Stethoscope, Users, X } from 'lucide-react';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });
api.interceptors.request.use(config => { const token = localStorage.getItem('carepoint-token'); if (token) config.headers.Authorization = `Bearer ${token}`; return config; });
const menu = [['Overview', '/admin/dashboard', LayoutDashboard], ['Doctors', '/admin/doctors', Stethoscope], ['Patients', '/admin/patients', Users], ['Appointments', '/admin/appointments', Activity], ['Messages', '/admin/messages', CircleAlert], ['Departments', '/admin/departments', Hospital]];
const messageOf = error => error.response?.data?.message || 'Something went wrong. Please try again.';

export default function AdminPages() {
  const location = useLocation(), navigate = useNavigate();
  const [user, setUser] = useState(null), [records, setRecords] = useState([]), [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true), [error, setError] = useState(''), [notice, setNotice] = useState('');
  const [showAdd, setShowAdd] = useState(false), [busyId, setBusyId] = useState('');
  const page = location.pathname.split('/').filter(Boolean)[1] || 'dashboard';

  const load = async () => {
    setLoading(true); setError('');
    try {
      const [me] = await Promise.all([api.get('/auth/me')]);
      setUser(me.data.user);
      if (me.data.user.role !== 'admin') { navigate('/login'); return; }
      if (page === 'dashboard') { const r = await api.get('/admin/overview'); setStats(r.data.stats); }
      else if (page === 'doctors') { const r = await api.get('/admin/doctors'); setRecords(r.data.doctors); }
      else if (page === 'patients') { const r = await api.get('/admin/users', { params: { role: 'patient' } }); setRecords(r.data.users); }
      else if (page === 'appointments') { const r = await api.get('/admin/appointments'); setRecords(r.data.appointments); }
      else if (page === 'messages') { const r = await api.get('/admin/messages'); setRecords(r.data.messages); }
      else if (page === 'departments') { const r = await api.get('/departments'); setRecords(r.data.departments); }
    } catch (e) { setError(messageOf(e)); if (e.response?.status === 401) navigate('/login'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [page]);

  async function updateDoctor(id, status) {
    setBusyId(id); setError('');
    try { await api.patch(`/admin/doctors/${id}`, { status }); setNotice(`Doctor ${status}.`); await load(); }
    catch (e) { setError(messageOf(e)); }
    finally { setBusyId(''); }
  }
  async function updateUser(id, active) {
    setBusyId(id); setError('');
    try { await api.patch(`/admin/users/${id}`, { active }); setNotice(`Patient ${active ? 'activated' : 'deactivated'}.`); await load(); }
    catch (e) { setError(messageOf(e)); }
    finally { setBusyId(''); }
  }
  async function updateAppointment(id, status) {
    setBusyId(id); setError('');
    try { await api.patch(`/appointments/${id}`, { status }); setNotice(`Appointment ${status.toLowerCase()}.`); await load(); }
    catch (e) { setError(messageOf(e)); }
    finally { setBusyId(''); }
  }

  const title = menu.find(item => item[1].endsWith(page))?.[0] || 'Admin';
  return <div className="dashboard-layout">
    <aside className="dashboard-sidebar"><Link to="/" className="brand"><span className="brand-icon"><Plus size={19}/></span><span>carepoint<span className="brand-dot">.</span><small>MEDICAL CENTER</small></span></Link>
      <div className="sidebar-user"><span className="user-avatar">{user?.name?.[0] || 'A'}</span><span><b>{user?.name || 'Administrator'}</b><small>Admin account</small></span></div>
      <span className="sidebar-label">SYSTEM MANAGEMENT</span>
      {menu.map(([label, href, Icon]) => <Link key={href} to={href} className={'sidebar-link' + (location.pathname === href ? ' active' : '')}><Icon size={18}/>{label}</Link>)}
      <div className="sidebar-help"><ShieldCheck size={18}/><b>Administrator access</b><p>Changes apply across the Carepoint system.</p></div>
    </aside>
    <div className="dashboard-main"><header className="dashboard-top"><span className="breadcrumb">Carepoint <ChevronRight size={14}/><b>Administration / {title}</b></span><span className="top-user">{user?.name}</span></header>
      <div className="dashboard-content"><div className="dash-welcome"><div><div className="eyebrow">SYSTEM MANAGEMENT</div><h1>{page === 'dashboard' ? 'System overview' : title}</h1><p>{page === 'doctors' ? 'Review applications and manage specialist profiles.' : page === 'patients' ? 'Manage patient accounts and access.' : page === 'appointments' ? 'Review and update appointments across the hospital.' : page === 'departments' ? 'Organize specialties and departments.' : 'Monitor Carepoint activity and key service metrics.'}</p></div>{page === 'doctors' && <button className="button primary" onClick={() => setShowAdd(x => !x)}><Plus size={16}/>{showAdd ? 'Close form' : 'Add doctor'}</button>}</div>
        {error && <div className="error-banner"><CircleAlert size={16}/>{error}</div>}{notice && <div className="inline-note"><Check size={16}/>{notice}<button className="text-button" onClick={() => setNotice('')}>Dismiss</button></div>}
        {showAdd && page === 'doctors' && <AddDoctor onCreated={async () => { setShowAdd(false); setNotice('Doctor added successfully.'); await load(); }} onError={setError}/>}
        {loading ? <div className="app-loading"><span className="loader"/>Loading {title.toLowerCase()}</div> : page === 'dashboard' ? <Overview stats={stats || {}}/> : page === 'doctors' ? <DoctorTable records={records} busyId={busyId} update={updateDoctor}/> : page === 'patients' ? <PatientTable records={records} busyId={busyId} update={updateUser}/> : page === 'appointments' ? <AppointmentTable records={records} busyId={busyId} update={updateAppointment}/> : page === 'messages' ? <MessageTable records={records} busyId={busyId} update={async(id,status)=>{setBusyId(id);try{await api.patch(`/admin/messages/${id}`,{status});await load()}catch(e){setError(messageOf(e))}finally{setBusyId('')}}}/> : page === 'departments' ? <DepartmentTable records={records} onChanged={load} onError={setError}/> : <div className="panel"><h3>Choose a section</h3><p>Use the administration menu to manage Carepoint.</p></div>}
      </div>
    </div>
  </div>;
}

function Overview({ stats }) {
  const cards = [['Patients', stats.patients, Users], ['Doctors', stats.doctors, Stethoscope], ['Appointments', stats.appointments, Activity], ["Today's visits", stats.today, Hospital]];
  return <><div className="stat-grid">{cards.map(([label, value, Icon], i) => <div className="stat-card" key={label}><span className={'stat-icon '+['blue','green','purple','orange'][i]}><Icon size={19}/></span><small>{label}</small><b>{value ?? 0}</b><span className="stat-foot">Current total</span></div>)}</div><div className="admin-grid"><section className="panel"><h3>Appointment status</h3><p>Current distribution of hospital appointments.</p><div className="status-chart">{[['Pending', stats.pending], ['Completed', stats.completed], ['Cancelled', stats.cancelled]].map(([label, value]) => <div key={label}><span className="status-dot"/><span>{label}</span><b>{value ?? 0}</b></div>)}</div><Link className="text-link" to="/admin/appointments">Review appointments <ArrowRight size={15}/></Link></section><section className="panel"><h3>Administration shortcuts</h3><p>Frequently used system management pages.</p><div className="quick-actions">{menu.slice(1).map(([label, href, Icon]) => <Link to={href} key={href}><Icon/><span>{label}</span><ArrowRight/></Link>)}</div></section></div></>;
}

function AddDoctor({ onCreated, onError }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', specialization: '', qualification: '', department: '' }), [saving, setSaving] = useState(false);
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) { e.preventDefault(); onError(''); setSaving(true); try { await api.post('/admin/doctors', form); await onCreated(); } catch (error) { onError(messageOf(error)); } finally { setSaving(false); } }
  return <form className="panel admin-form" onSubmit={submit}><div className="panel-heading"><div><h3>New doctor account</h3><p>Doctor accounts created here are approved immediately.</p></div></div><div className="admin-form-grid">{[['name','Full name','text'],['email','Email address','email'],['password','Temporary password','password'],['specialization','Specialization','text'],['qualification','Qualifications','text'],['department','Department','text']].map(([name,label,type])=><label className="field-label" key={name}>{label}<input name={name} type={type} required minLength={name==='password'?8:undefined} value={form[name]} onChange={change}/></label>)}</div><button className="button primary" disabled={saving}>{saving?'Adding…':'Create doctor'} <ArrowRight size={15}/></button></form>;
}

function DoctorTable({ records, busyId, update }) { return <section className="panel admin-table-panel"><div className="panel-heading"><div><h3>Doctors</h3><p>{records.length} doctor profiles</p></div><button className="icon-button" title="Refresh" onClick={() => location.reload()}><RefreshCw size={16}/></button></div>{records.length ? <div className="admin-record-list">{records.map(d=><div className="admin-record" key={d._id}><span className="user-avatar">{d.userId?.name?.[0]||'D'}</span><span className="record-primary"><b>{d.userId?.name||'Doctor'}</b><small>{d.userId?.email}</small></span><span className="record-detail">{d.specialization}<small>{d.qualification||'Qualifications not added'}</small></span><span className={'status-badge '+d.status}>{d.status}</span><span className="record-actions">{d.status==='pending'&&<><button className="mini-action approve" disabled={busyId===d._id} onClick={()=>update(d._id,'approved')}><Check size={14}/> Approve</button><button className="mini-action reject" disabled={busyId===d._id} onClick={()=>update(d._id,'inactive')}><X size={14}/> Decline</button></>}{d.status==='approved'&&<button className="text-button" disabled={busyId===d._id} onClick={()=>update(d._id,'inactive')}>Deactivate</button>}{d.status==='inactive'&&<button className="text-button" disabled={busyId===d._id} onClick={()=>update(d._id,'approved')}>Reactivate</button>}</span></div>)}</div> : <Empty text="No doctor profiles yet."/>}</section>; }
function PatientTable({ records, busyId, update }) { const [query,setQuery]=useState('');const visible=records.filter(u=>`${u.name} ${u.email}`.toLowerCase().includes(query.toLowerCase()));return <section className="panel admin-table-panel"><div className="panel-heading"><div><h3>Patient accounts</h3><p>{records.length} registered patients</p></div><input className="admin-search" placeholder="Search patients" value={query} onChange={e=>setQuery(e.target.value)}/></div>{visible.length ? <div className="admin-record-list">{visible.map(u=><div className="admin-record" key={u._id}><span className="user-avatar">{u.name?.[0]||'P'}</span><span className="record-primary"><b>{u.name}</b><small>{u.email}</small></span><span className="record-detail">{u.phone||'Phone not provided'}</span><span className={'status-badge '+(u.active?'approved':'inactive')}>{u.active?'Active':'Inactive'}</span><span className="record-actions"><button className="text-button" disabled={busyId===u._id} onClick={()=>update(u._id,!u.active)}>{u.active?'Deactivate':'Reactivate'}</button></span></div>)}</div> : <Empty text={query?'No patients match your search.':'No patient accounts yet.'}/>}</section>; }
function AppointmentTable({ records, busyId, update }) { const [status,setStatus]=useState('All');const [query,setQuery]=useState('');const filtered=records.filter(a=>(status==='All'||a.status===status)&&`${a.patientId?.name} ${a.doctorId?.userId?.name} ${a.reason}`.toLowerCase().includes(query.toLowerCase()));return <section className="panel admin-table-panel"><div className="panel-heading"><div><h3>All appointments</h3><p>{filtered.length} matching appointments</p></div><div className="admin-filter-row"><input className="admin-search" placeholder="Search patient, doctor, reason" value={query} onChange={e=>setQuery(e.target.value)}/><select value={status} onChange={e=>setStatus(e.target.value)}><option>All</option>{['Pending','Confirmed','Completed','Cancelled','Rescheduled','No-Show'].map(s=><option key={s}>{s}</option>)}</select></div></div>{filtered.length ? <div className="admin-record-list">{filtered.map(a=><div className="admin-record" key={a._id}><span className="appt-date"><b>{new Date(a.date).toLocaleDateString(undefined,{day:'2-digit'})}</b><small>{new Date(a.date).toLocaleDateString(undefined,{month:'short'})}</small></span><span className="record-primary"><b>{a.patientId?.name||'Patient'}</b><small>{a.patientId?.email||''}</small></span><span className="record-detail">{a.doctorId?.userId?.name||'Doctor'} · {a.time}<small>{a.reason}</small></span><span className={'status-badge '+a.status.toLowerCase()}>{a.status}</span><span className="record-actions">{a.status==='Pending'&&<button className="text-button" disabled={busyId===a._id} onClick={()=>update(a._id,'Confirmed')}>Confirm</button>}{['Pending','Confirmed','Rescheduled'].includes(a.status)&&<button className="text-button danger-text" disabled={busyId===a._id} onClick={()=>update(a._id,'Cancelled')}>Cancel</button>}{a.status==='Confirmed'&&<button className="text-button" disabled={busyId===a._id} onClick={()=>update(a._id,'Completed')}>Complete</button>}</span></div>)}</div> : <Empty text="No appointments match these filters."/>}</section>; }
function DepartmentTable({ records, onChanged, onError }) { const [name,setName]=useState(''),[description,setDescription]=useState(''),[saving,setSaving]=useState(false);async function add(e){e.preventDefault();onError('');setSaving(true);try{await api.post('/admin/departments',{name,description});setName('');setDescription('');await onChanged()}catch(error){onError(messageOf(error))}finally{setSaving(false)}}return <><form className="panel admin-form department-form" onSubmit={add}><div className="panel-heading"><div><h3>Add a department</h3><p>Departments are used to organize doctor specialties.</p></div></div><div className="department-form-row"><label className="field-label">Department name<input required value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Cardiology"/></label><label className="field-label">Description<input value={description} onChange={e=>setDescription(e.target.value)} placeholder="Short description"/></label><button className="button primary" disabled={saving}>{saving?'Saving…':'Add department'} <Plus size={15}/></button></div></form><section className="panel admin-table-panel"><div className="panel-heading"><div><h3>Departments</h3><p>{records.length} departments</p></div></div>{records.length?<div className="department-grid">{records.map(d=><article key={d._id}><span className="value-icon"><Hospital size={18}/></span><b>{d.name}</b><p>{d.description||'Specialist care at Carepoint Medical Center.'}</p></article>)}</div>:<Empty text="No departments yet."/>}</section></>; }
function MessageTable({records,busyId,update}) { return <section className="panel admin-table-panel"><div className="panel-heading"><div><h3>Patient inquiries</h3><p>{records.filter(m=>m.status==='new').length} new messages · {records.length} total</p></div></div>{records.length?<div className="admin-record-list">{records.map(m=><article className="admin-record contact-record" key={m._id}><span className="record-primary"><b>{m.name}</b><small>{m.email}</small></span><span className="contact-message-text">{m.message}</span><span className={'status-badge '+(m.status==='resolved'?'approved':m.status==='read'?'pending':'inactive')}>{m.status}</span><span className="record-actions">{m.status==='new'&&<button className="text-button" disabled={busyId===m._id} onClick={()=>update(m._id,'read')}>Mark read</button>}{m.status!=='resolved'&&<button className="text-button" disabled={busyId===m._id} onClick={()=>update(m._id,'resolved')}>Resolve</button>}</span></article>)}</div>:<Empty text="No patient messages yet."/>}</section>; }
function Empty({text}) { return <div className="empty-inline"><Users size={22}/><b>{text}</b></div>; }
