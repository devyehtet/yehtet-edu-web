import { FunnelPlanner } from '@/components/FunnelPlanner';

export const metadata = {
  title: 'Client goals, objectives & funnels',
  description: 'Turn a client brief into an advertising objective, customer funnel, creative plan and measurable results.',
};

export default function Page() {
  return <FunnelPlanner lang="en" />;
}
