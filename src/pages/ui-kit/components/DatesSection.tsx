import { useState } from 'react';
import {
  DatePicker,
  DateRangePicker,
  EventCalendar,
  Legend,
  TimeSlots,
  type DateRange,
} from '@/shared/core-components';
import { addDays, toIso, toneSolid, type Tone } from '@/shared/lib';
import { Block } from './Block';

const today = toIso(new Date());

const events: Record<string, { label: string; tone: Tone }> = {
  [addDays(today, -7)]: { label: 'Weekend offer', tone: 'violet' },
  [today]: { label: 'Beanies arrive', tone: 'green' },
  [addDays(today, 2)]: { label: 'Reorder backpacks', tone: 'orange' },
  [addDays(today, 8)]: { label: 'Last dispatch', tone: 'green' },
};

const slots = [
  '9:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '2:00 PM',
  '3:00 PM',
  '4:00 PM',
  '5:00 PM',
].map((label) => ({ label, full: label === '12:00 PM' }));

export function DatesSection() {
  const [date, setDate] = useState(() => addDays(today, 2));
  const [range, setRange] = useState<DateRange>(() => ({ start: addDays(today, -15), end: today }));
  const [slot, setSlot] = useState('11:00 AM');

  return (
    <>
      <Block title="Date picker" className="flex-[1_1_300px]">
        <DatePicker label="Delivery date" value={date} onChange={setDate} />
      </Block>
      <Block title="Date range picker" className="flex-[999_1_640px]">
        <DateRangePicker value={range} onChange={setRange} />
      </Block>
      <Block title="Month calendar">
        <Legend
          items={[
            { label: 'Offer', color: toneSolid.violet },
            { label: 'Delivery', color: toneSolid.green },
            { label: 'Reorder', color: toneSolid.orange },
          ]}
        />
        <EventCalendar events={events} />
      </Block>
      <Block title="Time slots">
        <TimeSlots slots={slots} value={slot} onChange={setSlot} />
      </Block>
    </>
  );
}
