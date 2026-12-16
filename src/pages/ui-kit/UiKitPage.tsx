import { useState } from 'react';
import { PageHeader, Tabs } from '@/shared/core-components';
import { CardsSection } from './components/CardsSection';
import { DatesSection } from './components/DatesSection';
import { FormsSection } from './components/FormsSection';
import { FoundationsSection } from './components/FoundationsSection';
import { OverlaysSection } from './components/OverlaysSection';
import { TablesSection } from './components/TablesSection';

const sections = {
  foundations: { label: 'Foundations', Section: FoundationsSection },
  forms: { label: 'Form controls', Section: FormsSection },
  dates: { label: 'Dates', Section: DatesSection },
  tables: { label: 'Tables and tabs', Section: TablesSection },
  overlays: { label: 'Menus and messages', Section: OverlaysSection },
  cards: { label: 'Cards and charts', Section: CardsSection },
};

type SectionKey = keyof typeof sections;

const tabs = (Object.keys(sections) as SectionKey[]).map((value) => ({
  value,
  label: sections[value].label,
}));

export function UiKitPage() {
  const [active, setActive] = useState<SectionKey>('foundations');
  const { Section } = sections[active];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="UI kit" description="Every shared component, in one place." />
      <Tabs label="Component groups" items={tabs} value={active} onChange={setActive} />
      <div className="flex flex-wrap items-stretch gap-5">
        <Section />
      </div>
    </div>
  );
}
