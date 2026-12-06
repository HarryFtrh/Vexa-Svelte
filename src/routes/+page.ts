import { redirect } from '@sveltejs/kit';
import { withBase } from '#lib/utils/paths';

export function load() {
  throw redirect(307, withBase('/dashboards/analytics'));
}
