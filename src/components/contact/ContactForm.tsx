'use client';

import { useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const GOOGLE_FORM_ACTION =
  'https://docs.google.com/forms/d/e/1FAIpQLSfqWOc9zWGOBXC_U4fqknmhaYu4OAD2P83KS0M6KvrdclQHMw/formResponse';

const ENTRY_IDS = {
  email: 'entry.1832407109',
  phone: 'entry.420911470',
  name: 'entry.1634930124',
  reason: 'entry.2009561971',
  message: 'entry.1427964070',
} as const;

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const COUNTRY_CODES = [
  { code: '+1', flag: '🇺🇸' },
  { code: '+44', flag: '🇬🇧' },
  { code: '+91', flag: '🇮🇳' },
  { code: '+33', flag: '🇫🇷' },
  { code: '+49', flag: '🇩🇪' },
  { code: '+81', flag: '🇯🇵' },
  { code: '+86', flag: '🇨🇳' },
  { code: '+61', flag: '🇦🇺' },
  { code: '+55', flag: '🇧🇷' },
  { code: '+52', flag: '🇲🇽' },
  { code: '+82', flag: '🇰🇷' },
  { code: '+39', flag: '🇮🇹' },
  { code: '+34', flag: '🇪🇸' },
  { code: '+971', flag: '🇦🇪' },
  { code: '+65', flag: '🇸🇬' },
];

function formatUSPhone(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 10);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
}

function emailError(email: string): string | undefined {
  return EMAIL_REGEX.test(email) ? undefined : 'Please enter a valid email address.';
}

function phoneError(phone: string, countryCode: string): string | undefined {
  const digits = phone.replace(/\D/g, '').length;
  if (countryCode === '+1') {
    return digits === 10 ? undefined : 'US phone numbers must be 10 digits.';
  }
  return digits >= 6 ? undefined : 'Please enter a valid phone number.';
}

const inputBase =
  'w-full rounded-xl bg-transparent border px-4 py-3 text-foreground focus:outline-none focus:ring-1 transition-colors';
const inputClass = `${inputBase} border-border focus:border-primary focus:ring-primary`;
const errorInputClass = `${inputBase} border-red-500 focus:border-red-500 focus:ring-red-500`;

export default function ContactForm() {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [countryCode, setCountryCode] = useState('+1');
  const [touched, setTouched] = useState({ email: false, phone: false });
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');

  const errors = {
    email: touched.email && email ? emailError(email) : undefined,
    phone: touched.phone && phone ? phoneError(phone, countryCode) : undefined,
  };

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setTouched({ email: true, phone: true });
    if (emailError(email) || phoneError(phone, countryCode)) return;

    const fields = new URLSearchParams();
    new FormData(e.currentTarget).forEach((value, key) => fields.append(key, String(value)));

    setStatus('sending');
    try {
      // Google Forms doesn't allow reading the reply, so this only catches
      // network failures.
      await fetch(GOOGLE_FORM_ACTION, { method: 'POST', mode: 'no-cors', body: fields });
      setStatus('sent');
    } catch {
      setStatus('failed');
    }
  }

  return (
    <div className="min-h-screen max-w-xl mx-auto px-6 py-12">
      <AnimatePresence mode="wait">
        {status === 'sent' ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' as const }}
            className="text-center py-20"
          >
            <h2 className="text-2xl font-heading font-bold mb-4">Message sent!</h2>
            <p className="text-muted">Thanks for reaching out — I&apos;ll get back to you soon.</p>
          </motion.div>
        ) : (
          <motion.div
            key="form"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <h1 className="text-4xl font-heading font-bold mb-3">Get in Touch</h1>
            <p className="text-muted mb-10">
              Have a question or want to connect? Drop me a message.
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium mb-2">
                  Name (First and Last) <span className="text-primary">*</span>
                </label>
                <input
                  id="name"
                  name={ENTRY_IDS.name}
                  type="text"
                  required
                  minLength={2}
                  className={inputClass}
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-2">
                  Email <span className="text-primary">*</span>
                </label>
                <input
                  id="email"
                  name={ENTRY_IDS.email}
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                  className={errors.email ? errorInputClass : inputClass}
                  placeholder="you@example.com"
                />
                {errors.email && <p className="text-red-400 text-xs mt-1.5">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium mb-2">
                  Phone Number <span className="text-primary">*</span>
                </label>
                <div className="flex gap-2">
                  <select
                    aria-label="Country code"
                    value={countryCode}
                    onChange={(e) => {
                      setCountryCode(e.target.value);
                      setPhone('');
                    }}
                    className="rounded-xl bg-transparent border border-border px-2 py-3 text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors text-sm w-20 shrink-0 appearance-none"
                  >
                    {COUNTRY_CODES.map((cc) => (
                      <option key={cc.code} value={cc.code} className="bg-surface">
                        {cc.flag} {cc.code}
                      </option>
                    ))}
                  </select>
                  <input
                    id="phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) =>
                      setPhone(
                        countryCode === '+1'
                          ? formatUSPhone(e.target.value)
                          : e.target.value.replace(/[^\d\s-]/g, ''),
                      )
                    }
                    onBlur={() => setTouched((t) => ({ ...t, phone: true }))}
                    className={errors.phone ? errorInputClass : inputClass}
                    placeholder={countryCode === '+1' ? '555-123-4567' : 'Phone number'}
                  />
                </div>
                {errors.phone && <p className="text-red-400 text-xs mt-1.5">{errors.phone}</p>}
                {/* Hidden input sends the full phone with country code to Google Forms */}
                <input type="hidden" name={ENTRY_IDS.phone} value={`${countryCode} ${phone}`} />
              </div>

              <div>
                <label htmlFor="reason" className="block text-sm font-medium mb-2">
                  How did you hear about me or know me? <span className="text-primary">*</span>
                </label>
                <input
                  id="reason"
                  name={ENTRY_IDS.reason}
                  type="text"
                  required
                  minLength={2}
                  className={inputClass}
                  placeholder="Networking, collaboration, etc."
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium mb-2">
                  Message <span className="text-primary">*</span>
                </label>
                <textarea
                  id="message"
                  name={ENTRY_IDS.message}
                  required
                  minLength={10}
                  rows={5}
                  className={inputClass + ' resize-none'}
                  placeholder="Your message..."
                />
              </div>

              {status === 'failed' && (
                <p role="alert" className="text-red-400 text-sm">
                  That didn&apos;t send. Check your connection and try again.
                </p>
              )}

              <button
                type="submit"
                disabled={status === 'sending'}
                className="w-full rounded-xl bg-primary text-white font-medium py-3 px-6 hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer"
              >
                {status === 'sending' ? (
                  <span className="inline-flex items-center gap-2">
                    <svg
                      className="animate-spin h-4 w-4"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      />
                    </svg>
                    Sending...
                  </span>
                ) : (
                  'Send Message'
                )}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
