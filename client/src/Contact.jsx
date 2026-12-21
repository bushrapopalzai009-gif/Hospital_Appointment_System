import React, { useState } from 'react';
import axios from 'axios';
import { ArrowRight, CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  function update(event) {
    setForm(current => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setSending(true);
    try {
      await api.post('/contact', form);
      setSent(true);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'We could not send your message. Please try again.');
    } finally {
      setSending(false);
    }
  }

  return <div className="page-shell contact-page">
    <div className="page-heading"><div className="eyebrow">WE’RE HERE FOR YOU</div><h1>Let’s talk <em>care.</em></h1><p>Questions about booking or your visit? Our patient support team is happy to help.</p></div>
    <div className="contact-grid">
      <div className="contact-info"><h2>Get in touch.</h2><p>Reach our team using any of the options below. For a medical emergency, call your local emergency number.</p>
        {[[MapPin, 'Visit us', '24 Garden Avenue, Lahore, Pakistan'], [Phone, 'Call us', '+92 42 111 222 333'], [Mail, 'Email us', 'hello@carepoint.health'], [Clock, 'Opening hours', 'Mon–Sat, 8:00 am – 8:00 pm']].map(([Icon, title, detail]) => <div className="contact-item" key={title}><span><Icon size={19}/></span><p><b>{title}</b><small>{detail}</small></p></div>)}
        <div className="map-placeholder"><MapPin size={23}/><b>Carepoint Medical Center</b><span>24 Garden Avenue · Lahore</span></div>
      </div>
      <form className="contact-form panel" onSubmit={submit}>
        <h2>Send us a message.</h2><p>Our care team will follow up with you.</p>
        {error && <div className="error-banner" role="alert">{error}</div>}
        {sent ? <div className="success-note" role="status"><CheckCircle2/> Your message is with our care team. Thank you for reaching out.</div> : <>
          <label className="field-label">Your name<input name="name" autoComplete="name" required minLength={2} maxLength={100} placeholder="Full name" value={form.name} onChange={update}/></label>
          <label className="field-label">Email address<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" value={form.email} onChange={update}/></label>
          <label className="field-label">How can we help?<textarea name="message" required minLength={10} maxLength={2000} rows="4" placeholder="Write your message…" value={form.message} onChange={update}/></label>
          <button className="button primary" disabled={sending}>{sending ? 'Sending…' : 'Send message'} <ArrowRight size={16}/></button>
        </>}
      </form>
    </div>
  </div>;
}
