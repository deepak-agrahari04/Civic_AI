import React, { useState } from 'react';
import api from '../../services/api';
import PageHeader from '../../components/PageHeader';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/contact', formData);
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not send message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="CIVICAI"
        title="Contact us"
        subtitle="Questions about the project"
        variant="civic"
      />

      <div className="px-4 sm:px-0">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-2xs max-w-xl">
          {submitted ? (
            <div className="py-6 text-center space-y-3">
              <CheckCircle2 className="w-9 h-9 text-civic-700 mx-auto" />
              <h2 className="text-base font-bold text-slate-900">Message sent</h2>
              <p className="text-xs text-slate-500">
                Thank you for reaching out. Your inquiry has been logged.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setFormData({ name: '', email: '', subject: '', message: '' });
                }}
                className="px-4 py-2 text-xs font-bold text-civic-700 bg-civic-50 rounded-xl hover:bg-civic-100"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="civic-field">
                <label htmlFor="contact-name" className="block text-xs font-bold text-slate-700 mb-1">
                  Full name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  enterKeyHint="next"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter name"
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300"
                />
                <div className="error-msg">Error: Please enter your full name.</div>
              </div>

              <div className="civic-field">
                <label htmlFor="contact-email" className="block text-xs font-bold text-slate-700 mb-1">
                  Email
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  spellCheck={false}
                  enterKeyHint="next"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300"
                />
                <div className="error-msg">Error: Enter an email address like you@example.com.</div>
              </div>

              <div className="civic-field">
                <label htmlFor="contact-subject" className="block text-xs font-bold text-slate-700 mb-1">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  required
                  enterKeyHint="next"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="How can we help?"
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300"
                />
              </div>

              <div className="civic-field">
                <label htmlFor="contact-message" className="block text-xs font-bold text-slate-700 mb-1">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows="4"
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Write your message"
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-civic-700 hover:bg-civic-800 text-white font-bold text-sm rounded-xl transition-colors active-press"
              >
                {loading ? 'Sending...' : 'Send message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
