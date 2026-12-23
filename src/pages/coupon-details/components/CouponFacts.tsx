import { formatCouponDate, type CouponDto } from '@/entities/coupon';
import { formatMoney } from '@/shared/lib';

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-[13px] text-muted-foreground">{label}</dt>
      <dd className="text-[15px] font-medium break-words">{value}</dd>
    </div>
  );
}

export function CouponFacts({ coupon }: { coupon: CouponDto }) {
  return (
    <dl className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-x-5 gap-y-4">
      <Fact label="Coupon code" value={coupon.code} />
      <Fact
        label="Minimum eligible subtotal"
        value={coupon.minimumSubtotal ? formatMoney(coupon.minimumSubtotal) : 'None'}
      />
      <Fact
        label="Maximum discount"
        value={coupon.maxDiscount ? formatMoney(coupon.maxDiscount) : 'None'}
      />
      <Fact label="Total usage limit" value={String(coupon.totalUsageLimit ?? 'Unlimited')} />
      <Fact label="Per-customer limit" value={String(coupon.perCustomerLimit ?? 'Unlimited')} />
      <Fact label="Redeemed" value={String(coupon.redeemedCount)} />
      <Fact label="Reserved" value={String(coupon.reservedCount)} />
      <Fact label="Remaining uses" value={String(coupon.remainingUses ?? 'Unlimited')} />
      <Fact label="Starts at" value={formatCouponDate(coupon.startsAt)} />
      <Fact label="Ends at" value={formatCouponDate(coupon.endsAt)} />
      <Fact label="Enabled" value={coupon.isEnabled ? 'Yes' : 'No'} />
      <Fact label="Added" value={formatCouponDate(coupon.createdAt)} />
      <Fact label="Last changed" value={formatCouponDate(coupon.updatedAt)} />
    </dl>
  );
}
