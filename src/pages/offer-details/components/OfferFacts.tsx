import { formatOfferDate, type OfferDto } from '@/entities/offer';

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-[13px] text-muted-foreground">{label}</dt>
      <dd className="text-[15px] font-medium break-words">{value}</dd>
    </div>
  );
}

export function OfferFacts({ offer }: { offer: OfferDto }) {
  return (
    <dl className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-x-5 gap-y-4">
      <Fact label="Starts at" value={formatOfferDate(offer.startsAt)} />
      <Fact label="Ends at" value={formatOfferDate(offer.endsAt)} />
      <Fact label="Enabled" value={offer.isEnabled ? 'Yes' : 'No'} />
      <Fact label="Added" value={formatOfferDate(offer.createdAt)} />
      <Fact label="Last changed" value={formatOfferDate(offer.updatedAt)} />
    </dl>
  );
}
