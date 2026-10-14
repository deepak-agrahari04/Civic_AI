import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react';

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-12">
      <div className="text-center space-y-3">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
          Contact CivicAI Desk
        </h1>
        <p className="text-slate-600 max-w-xl mx-auto text-sm">
          Have feedback on the prototype or want to deploy CivicAI in your municipality? Reach out to our team.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-5 bg-slate-900 text-white p-6 sm:p-8 rounded-2xl space-y-6">
          <h3 className="text-lg font-bold">Municipal Technical Liaison</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            CivicAI research team provides full architectural blueprints and integration sandboxes for civic authorities.
          </p>

          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-civic-400" />
              <span>support@civicai.org</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-civic-400" />
              <span>+91-11-2300-CIVIC (Toll-Free Helpline)</span>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-civic-400" />
              <span>Civic Centre, Metro City, 110001</span>
            </div>
          </div>
        </div>

        <div className="md:col-span-7 bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs">
          {submitted ? (
            <div className="py-8 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
              <h4 className="text-base font-bold text-slate-900">Inquiry Dispatched</h4>
              <p className="text-xs text-slate-600">
                Thank you! Our technical coordinator will respond shortly.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Your Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Aditi Sharma"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-civic-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  placeholder="aditi@example.com"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-civic-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Message</label>
                <textarea
                  rows="4"
                  required
                  placeholder="Provide your query or department collaboration request..."
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-civic-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-civic-600 hover:bg-civic-700 text-white font-bold rounded-lg text-sm transition-colors flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>Send Message</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
