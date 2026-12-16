import { Link } from 'react-router';
import { cn } from '@/shared/lib';
import { Button, Icon, Panel, PanelHeader, type IconName } from '@/shared/core-components';
import data from '../model/dashboard.json';

const tones: Record<string, { icon: IconName; className: string }> = {
  danger: {
    icon: 'warning',
    className:
      'from-[#fdeaea] to-[#f9d7d7] text-[#a93232] dark:from-[#46202a] dark:to-[#3a1a22] dark:text-[#ff9b9b]',
  },
  warning: {
    icon: 'clock',
    className:
      'from-[#fdf1d2] to-[#fae4ae] text-[#8a5f00] dark:from-[#43361a] dark:to-[#372c13] dark:text-[#f0c463]',
  },
  neutral: {
    icon: 'layers',
    className:
      'from-[#eff0f5] to-[#e2e4ec] text-[#565d73] dark:from-[#2c3044] dark:to-[#252839] dark:text-[#b4bbd0]',
  },
};

export function AlertsPanel() {
  return (
    <Panel className="flex flex-[1_1_360px] flex-col">
      <PanelHeader title="Needs a decision" icon="warning" />
      <ul className="mt-3.5 mb-4">
        {data.alerts.map((alert) => {
          const tone = tones[alert.tone];
          return (
            <li key={alert.title} className="border-t">
              <Link to="/products" className="flex min-h-[82px] items-center gap-3.5">
                <span
                  className={cn(
                    'grid size-[42px] flex-none place-items-center rounded-[13px] bg-linear-to-b',
                    tone?.className,
                  )}
                >
                  <Icon name={tone?.icon ?? 'warning'} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-semibold">{alert.title}</span>
                  <span className="block text-[13px] text-muted-foreground">{alert.detail}</span>
                </span>
                <Icon name="chevronRight" size={16} />
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="mt-auto flex items-center justify-between gap-3 rounded-[18px] bg-muted px-4 py-3.5">
        <span>{data.readyToReorder} products are ready to reorder from your suppliers.</span>
        <Button asChild variant="brand" size="pill">
          <Link to="/products">Review</Link>
        </Button>
      </div>
    </Panel>
  );
}
