import type { Metadata } from 'next';

export const metadata: Metadata = { robots: { index: false } };

const layout = ({ children }: { children: React.ReactNode }) => children;

export default layout;
