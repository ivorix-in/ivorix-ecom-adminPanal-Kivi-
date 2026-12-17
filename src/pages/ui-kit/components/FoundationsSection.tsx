import {
  Avatar,
  AvatarStack,
  Button,
  CountBadge,
  Icon,
  StatusPill,
  type IconName,
} from '@/shared/core-components';
import { Block, Group } from './Block';

const colours = [
  ['Primary', '#4a48cc'],
  ['Primary tint', '#eeeefc'],
  ['Ink', '#1b1d2a'],
  ['Muted text', '#62687c'],
  ['Border', '#dfe2ec'],
  ['Surface', '#f5f6fa'],
  ['White', '#ffffff'],
  ['Success', '#17694a'],
  ['Success tint', '#e6f5ee'],
  ['Warning', '#7d5600'],
  ['Warning tint', '#fdf3d9'],
  ['Danger', '#a93232'],
  ['Danger tint', '#fdeaea'],
  ['Accent', '#d9703a'],
];

const type = [
  ['Page title', 'text-[29px] leading-9 font-semibold tracking-tight', '29 / 37, 600'],
  ['₹3,68,000 figure', 'text-[29px] leading-9 tracking-tight', '29 / 38, 400'],
  ['Card title', 'text-lg font-semibold tracking-tight', '18 / 25, 600'],
  ['Body and table text', 'text-[15px]', '15 / 21, 400'],
  ['Label and button', 'text-sm font-semibold', '14 / 20, 600'],
  ['Helper text', 'text-[13px]', '13 / 18, 400'],
];

const corners = [
  [12, 'Icons, rows'],
  [18, 'Tiles, menus'],
  [22, 'Buttons'],
  [24, 'Cards'],
] as const;

const icons: IconName[] = [
  'home',
  'bag',
  'box',
  'grid',
  'user',
  'tag',
  'report',
  'settings',
  'store',
  'bell',
  'search',
  'calendar',
  'plus',
  'minus',
  'download',
  'upload',
  'pencil',
  'copy',
  'trash',
  'close',
  'check',
  'more',
  'info',
  'warning',
  'clock',
  'layers',
  'percent',
  'rupee',
  'eye',
  'eyeOff',
  'ban',
  'award',
  'star',
  'logout',
  'menu',
];

export function FoundationsSection() {
  return (
    <>
      <Block title="Buttons">
        <Group title="Types">
          <Button variant="brand" size="pill">
            <Icon name="plus" />
            Add product
          </Button>
          <Button variant="surface" size="pill">
            <Icon name="download" />
            Import
          </Button>
          <Button variant="soft" size="pill">
            Duplicate
          </Button>
          <Button variant="plain" size="pill">
            Cancel
          </Button>
          <Button variant="danger" size="pill">
            <Icon name="trash" />
            Delete
          </Button>
          <Button variant="warning" size="pill">
            <Icon name="eyeOff" />
            Deactivate
          </Button>
          <Button variant="success" size="pill">
            <Icon name="eye" />
            Activate
          </Button>
        </Group>
        <Group title="Sizes">
          <Button variant="brand" size="pill-sm">
            Small
          </Button>
          <Button variant="brand" size="pill">
            Medium
          </Button>
          <Button variant="brand" size="pill-lg">
            Large
          </Button>
        </Group>
        <Group title="States">
          <Button variant="brand" size="pill">
            Default
          </Button>
          <Button variant="brand" size="pill" loading>
            Saving
          </Button>
          <Button variant="brand" size="pill" disabled>
            Disabled
          </Button>
        </Group>
        <Group title="Icon buttons">
          <Button variant="surface" size="round" aria-label="Notifications">
            <Icon name="bell" />
          </Button>
          <Button variant="surface" size="round" aria-label="Edit">
            <Icon name="pencil" />
          </Button>
          <Button variant="surface" size="round" aria-label="More actions">
            <Icon name="more" />
          </Button>
          <Button variant="brand" size="round" aria-label="Add">
            <Icon name="plus" />
          </Button>
          <Button variant="danger" size="round" aria-label="Delete">
            <Icon name="trash" />
          </Button>
        </Group>
      </Block>

      <Block title="Colours">
        <div className="grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-3.5">
          {colours.map(([name, hex]) => (
            <div key={name}>
              <div className="h-18 rounded-2xl border" style={{ background: hex }} />
              <div className="mt-2 font-semibold">{name}</div>
              <div className="text-[13px] text-muted-foreground">{hex}</div>
            </div>
          ))}
        </div>
      </Block>

      <Block title="Type, Instrument Sans" className="flex-[1_1_420px]">
        <div>
          {type.map(([sample, className, spec]) => (
            <div
              key={sample}
              className="flex flex-wrap items-baseline justify-between gap-x-4 border-t py-2.5"
            >
              <span className={className}>{sample}</span>
              <span className="text-[13px] text-muted-foreground">{spec}</span>
            </div>
          ))}
        </div>
      </Block>

      <div className="flex flex-[1_1_420px] flex-col gap-5">
        <Block title="Corners" className="flex-none">
          <div className="flex flex-wrap gap-3.5">
            {corners.map(([radius, use]) => (
              <div key={radius} className="flex-[1_1_90px] text-center">
                <div className="h-19 border bg-muted" style={{ borderRadius: radius }} />
                <div className="mt-2 font-semibold">{radius}px</div>
                <div className="text-[13px] text-muted-foreground">{use}</div>
              </div>
            ))}
          </div>
        </Block>
        <Block title="Shadows" className="flex-none">
          <div className="flex flex-wrap gap-4 font-semibold">
            <div className="flex-[1_1_130px] rounded-[18px] bg-card py-6 text-center shadow-[0_1px_2px_rgba(30,34,70,.06),0_8px_24px_rgba(30,34,70,.05)]">
              Card
            </div>
            <div className="flex-[1_1_130px] rounded-[18px] bg-card py-6 text-center shadow-[0_2px_6px_rgba(30,34,70,.06),0_18px_44px_rgba(30,34,70,.14)]">
              Menu
            </div>
          </div>
        </Block>
      </div>

      <Block title="Icons" className="flex-[1_1_420px]">
        <div className="flex flex-wrap gap-2.5">
          {icons.map((name) => (
            <span
              key={name}
              title={name}
              className="grid size-[46px] place-items-center rounded-[14px] bg-muted text-(--icon-strong)"
            >
              <Icon name={name} />
            </span>
          ))}
        </div>
      </Block>

      <Block title="Status, counts and avatars" className="flex-[1_1_420px]">
        <div className="flex flex-wrap gap-2.5">
          <StatusPill tone="success" label="Healthy" />
          <StatusPill tone="warning" label="Watch" />
          <StatusPill tone="danger" label="Reorder 60" />
          <StatusPill tone="accent" label="New" />
          <StatusPill tone="neutral" label="Draft" />
          <StatusPill tone="success" label="No dot" dot={false} />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <CountBadge>12</CountBadge>
          <CountBadge tone="danger">3</CountBadge>
          <CountBadge tone="neutral">64</CountBadge>
          <CountBadge tone="soft">New</CountBadge>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Avatar name="Anjali Menon" />
          <Avatar name="Faisal Rahman" />
          <Avatar name="Nikhil Das" />
          <AvatarStack
            names={[
              'Anjali Menon',
              'Faisal Rahman',
              'Nikhil Das',
              'Sara Thomas',
              'Meera Nair',
              'Arjun Pillai',
              'Diya Joseph',
            ]}
          />
        </div>
      </Block>
    </>
  );
}
