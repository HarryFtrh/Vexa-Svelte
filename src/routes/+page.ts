import { redirect } from '@sveltejs/kit';

export function load() {
  throw redirect(307, `${import.meta.env.BASE_URL}dashboards/analytics`);
}
