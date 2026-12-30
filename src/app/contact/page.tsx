import type { Metadata } from 'next';
import ContactForm from '@/components/contact/ContactForm';
import PageTransition from '@/components/layout/PageTransition';

export const metadata: Metadata = {
  title: 'Contact — Swapnil Napuri',
  description: 'Get in touch.',
};

export default function ContactPage() {
  return (
    <PageTransition>
      <ContactForm />
    </PageTransition>
  );
}
