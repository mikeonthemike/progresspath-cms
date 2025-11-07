import { redirect } from 'next/navigation'

export default function HomePage() {
  // Redirect all frontend traffic to the primary ProgressPath application; admin access remains at /admin.
  redirect('https://progresspath.io')
}
