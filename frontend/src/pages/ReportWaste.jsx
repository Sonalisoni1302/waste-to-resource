import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const CATEGORIES = ['E-waste', 'Metal', 'Plastics', 'Glass', 'Furniture', 'Wood', 'Other'];

const ReportWaste = () => {
  const [form, setForm] = useState({
    title: '',
    category: '',
    location: '',
    description: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-green-20 text-ink font-sans">
      <Navbar />

      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-primary-700 bg-primary-50 px-3 py-1.5 rounded-full mb-5">
          <span className="w-1.5 h-1.5 rounded-full bg-primary-500 animate-pulse"></span>
          report waste
        </div>
        <h1 className="font-display text-3xl md:text-4xl font-bold mb-3">Report something to recycle</h1>
        <p className="text-ink-soft mb-10 max-w-xl">
          Tell us what you have. We match it to the nearest center that accepts that material,
          based on your location.
        </p>

        {submitted ? (
          <div className="bg-white border border-ink/10 rounded-2xl p-8 text-center">
            <div className="w-12 h-12 rounded-full bg-primary-50 text-primary-700 flex items-center justify-center mx-auto mb-4 font-display text-xl">
              ✓
            </div>
            <h2 className="text-xl font-semibold mb-2">Report submitted</h2>
            <p className="text-ink-soft mb-6">
              We're matching "{form.title}" to nearby centers that take {form.category || 'this material'}.
            </p>
            <button
              onClick={() => {
                setSubmitted(false);
                setForm({ title: '', category: '', location: '', description: '' });
              }}
              className="text-primary-600 hover:text-primary-700 font-semibold text-sm"
            >
              Report another item
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-white border border-ink/10 rounded-2xl p-8 space-y-6">
            <div>
              <label className="block text-sm font-medium text-ink mb-2">What is it?</label>
              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                required
                placeholder="e.g. Old router and cables"
                className="w-full border border-ink/15 rounded-lg px-4 py-3 text-sm bg-green-20 focus:outline-none focus:ring-2 focus:ring-primary-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink mb-2">Category</label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    type="button"
                    key={cat}
                    onClick={() => setForm({ ...form, category: cat })}
                    className={`px-3 py-1.5 rounded-full text-sm font-mono border transition-colors ${
                      form.category === cat
                        ? 'bg-primary-500 text-white border-primary-500'
                        : 'bg-green-20 text-ink-soft border-ink/15 hover:border-primary-400'
                    }`}
                  >
                    {cat.toLowerCase()}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-ink mb-2">Pickup location</label>
              <input
                type="text"
                name="location"
                value={form.location}
                onChange={handleChange}
                required
                placeholder="Area, city or pincode"
                className="w-full border border-ink/15 rounded-lg px-4 py-3 text-sm bg-green-20 focus:outline-none focus:ring-2 focus:ring-primary-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink mb-2">Details (optional)</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={3}
                placeholder="Condition, quantity, anything a center should know"
                className="w-full border border-ink/15 rounded-lg px-4 py-3 text-sm bg-green-20 focus:outline-none focus:ring-2 focus:ring-primary-400"
              />
            </div>

            <div className="border border-dashed border-ink/20 rounded-lg px-4 py-6 text-center text-sm text-ink-soft">
              <span className="font-mono text-xs text-slate">photo upload</span>
              <p className="mt-1">Drag a photo here, or click to browse (coming soon)</p>
            </div>

            <button
              type="submit"
              className="w-full bg-green-700 hover:bg-green-700 text-white font-semibold py-3.5 rounded-lg transition-colors"
            >
              Submit report
            </button>
          </form>
        )}
      </section>

      <Footer />
    </div>
  );
};

export default ReportWaste;