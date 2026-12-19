import clsx from 'clsx';
import { useSession } from '@/shared/auth';
import { Button, Card } from '@/shared/ui';
import { type AppStatus, mockApps, mockStats } from '../model/apps';

const statusStyles: Record<AppStatus, { label: string; className: string }> = {
  live: { label: 'Live', className: 'bg-[#34c759]/[0.12] text-[#248a3d]' },
  building: { label: 'Building', className: 'bg-accent/[0.1] text-accent' },
  draft: { label: 'Draft', className: 'bg-black/[0.05] text-ink-muted' },
};

export function HomePage() {
  const session = useSession();
  const firstName = session?.user.name.split(' ')[0] ?? 'there';

  return (
    <div className="space-y-10">
      <header className="flex items-end justify-between gap-6">
        <div>
          <h1 className="text-[34px] font-semibold tracking-tight">
            {greeting()}, {firstName}
          </h1>
          <p className="mt-1 text-[17px] text-ink-muted">Here's what's happening with your apps.</p>
        </div>
        <Button>New app</Button>
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {mockStats.map((stat) => (
          <Card key={stat.label} className="p-6">
            <p className="text-[13px] font-medium text-ink-muted">{stat.label}</p>
            <p className="mt-2 text-[32px] font-semibold tracking-tight">{stat.value}</p>
          </Card>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="px-1 text-[20px] font-semibold tracking-tight">Recent apps</h2>
        <Card className="divide-y divide-black/[0.06]">
          {mockApps.map((app) => (
            <div key={app.id} className="flex items-center gap-4 px-6 py-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-b from-accent to-[#0058b0] text-[15px] font-semibold text-white">
                {app.name[0]}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-medium">{app.name}</p>
                <p className="truncate text-[13px] text-ink-muted">{app.description}</p>
              </div>
              <span
                className={clsx(
                  'rounded-full px-2.5 py-0.5 text-[12px] font-medium',
                  statusStyles[app.status].className,
                )}
              >
                {statusStyles[app.status].label}
              </span>
              <span className="hidden w-28 text-right text-[13px] text-ink-muted sm:block">
                {timeAgo(app.updatedAt)}
              </span>
            </div>
          ))}
        </Card>
      </section>
    </div>
  );
}

function greeting() {
  const hour = new Date().getHours();
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
}

function timeAgo(date: Date) {
  const hours = Math.round((Date.now() - date.getTime()) / 3_600_000);
  if (hours < 1) return 'Just now';
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}
