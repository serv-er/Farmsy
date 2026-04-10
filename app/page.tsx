import { redirect } from 'next/navigation';

export default function HomePage() {
  // We want the login page to be the main entry point for now.
  // This server component will automatically redirect any user
  // who lands on the homepage to the login page.
  redirect('/login');
}