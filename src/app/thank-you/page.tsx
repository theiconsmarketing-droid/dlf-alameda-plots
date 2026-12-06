import type { Metadata } from 'next';
import ThankYouClient from '@/components/ThankYouClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Thank You | DLF Alameda Plots, Sector 73 Gurugram',
  robots: {
    index: false,
    follow: false,
  },
};

export default function ThankYouPage() {
  return <ThankYouClient />;
}
