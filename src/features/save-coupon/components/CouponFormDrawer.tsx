import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import type { CouponDto } from '@/entities/coupon';
import { useCan } from '@/entities/session';
import { Alert, Button, Drawer, Select, TextArea, TextField } from '@/shared/core-components';
import { useCreateCoupon, useUpdateCoupon } from '../hooks/useSaveCoupon';
import { applyCouponErrors } from '../model/errors';
import { CouponFormSchema, type CouponFormValues } from '../model/schema';
import { toCreateBody, toFormValues, toUpdateBody } from '../model/toBody';
import { CouponTargetsField } from './CouponTargetsField';

const FORM_ID = 'coupon-form';
const discountOptions = [
  { value: 'PERCENTAGE', label: 'Percentage discount' },
  { value: 'FIXED_AMOUNT', label: 'Fixed amount' },
];

export function CouponFormDrawer({
  coupon,
  onClose,
  onSaved,
}: {
  coupon?: CouponDto;
  onClose: () => void;
  onSaved: (coupon: CouponDto) => void;
}) {
  const create = useCreateCoupon();
  const update = useUpdateCoupon();
  const canReadBrands = useCan('brands:read');
  const canReadCategories = useCan('categories:read');
  const [problem, setProblem] = useState<string>();
  const {
    register,
    control,
    setValue,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CouponFormValues>({
    resolver: zodResolver(CouponFormSchema),
    defaultValues: toFormValues(coupon),
  });
  const discountType = useWatch({ control, name: 'discountType' });
  const scopeType = useWatch({ control, name: 'scopeType' });
  const scopeOptions = [
    { value: 'ALL', label: 'All products' },
    ...(canReadCategories || coupon?.scope.type === 'CATEGORIES'
      ? [{ value: 'CATEGORIES', label: 'Selected categories' }]
      : []),
    ...(canReadBrands || coupon?.scope.type === 'BRANDS'
      ? [{ value: 'BRANDS', label: 'Selected brands' }]
      : []),
  ];
  const saving = create.isPending || update.isPending;
  const showFailure = (failure: Error) => {
    setProblem(applyCouponErrors(failure, setError));
  };

  const onSubmit = handleSubmit((values) => {
    setProblem(undefined);
    if (
      coupon &&
      values.totalUsageLimit !== '' &&
      Number(values.totalUsageLimit) < coupon.redeemedCount + coupon.reservedCount
    ) {
      setError('totalUsageLimit', {
        message: 'The limit must cover all redeemed and reserved uses',
      });
      return;
    }
    const callbacks = {
      onSuccess: (saved: CouponDto) => {
        onSaved(saved);
      },
      onError: showFailure,
    };
    if (coupon)
      update.mutate(
        { id: coupon.id, version: coupon.version, body: toUpdateBody(values, coupon) },
        callbacks,
      );
    else create.mutate(toCreateBody(values), callbacks);
  });

  return (
    <Drawer
      title={coupon ? 'Edit coupon' : 'Add coupon'}
      size="wide"
      onClose={onClose}
      actions={
        <>
          <Button type="button" variant="surface" size="pill" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID} variant="brand" size="pill" loading={saving}>
            {coupon ? 'Save changes' : 'Add coupon'}
          </Button>
        </>
      }
    >
      <form
        id={FORM_ID}
        noValidate
        onSubmit={(event) => {
          void onSubmit(event);
        }}
        className="flex flex-col gap-5"
      >
        {problem && (
          <Alert tone="danger" title="Could not save the coupon">
            {problem}
          </Alert>
        )}
        <TextField
          label="Coupon name"
          placeholder="Welcome Discount"
          autoComplete="off"
          error={errors.name?.message}
          {...register('name')}
        />
        <TextField
          label="Coupon code"
          placeholder="WELCOME20"
          maxLength={32}
          autoComplete="off"
          autoCapitalize="characters"
          readOnly={coupon !== undefined}
          hint={
            coupon ? 'The coupon code is permanent.' : 'Use letters, numbers and single hyphens.'
          }
          error={errors.code?.message}
          {...register('code')}
        />
        <Controller
          control={control}
          name="description"
          render={({ field }) => (
            <TextArea
              label="Description"
              placeholder="Describe the promotion"
              maxLength={1000}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              name={field.name}
            />
          )}
        />
        {errors.description && (
          <p className="-mt-3 text-[13px] text-(--danger-text)">{errors.description.message}</p>
        )}
        <Controller
          control={control}
          name="discountType"
          render={({ field }) => (
            <Select
              label="Discount type"
              options={discountOptions}
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
        {errors.discountType && (
          <p className="-mt-3 text-[13px] text-(--danger-text)">{errors.discountType.message}</p>
        )}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] items-start gap-5">
          <TextField
            label={discountType === 'PERCENTAGE' ? 'Percentage (%)' : 'Discount amount'}
            placeholder={discountType === 'PERCENTAGE' ? '20' : '100.00'}
            inputMode="decimal"
            error={errors.discountValue?.message}
            {...register('discountValue')}
          />
          <TextField
            label="Currency"
            maxLength={3}
            placeholder="INR"
            hint="Used for all monetary amounts."
            error={errors.currency?.message}
            {...register('currency')}
          />
        </div>
        <Controller
          control={control}
          name="scopeType"
          render={({ field }) => (
            <Select
              label="Applies to"
              options={scopeOptions}
              value={field.value}
              onChange={(value) => {
                if (value === field.value) return;
                field.onChange(value);
                setValue(
                  'targetIds',
                  coupon?.scope.type === value && coupon.scope.type !== 'ALL'
                    ? [...coupon.scope.ids]
                    : [],
                  { shouldValidate: true },
                );
              }}
            />
          )}
        />
        {errors.scopeType && (
          <p className="-mt-3 text-[13px] text-(--danger-text)">{errors.scopeType.message}</p>
        )}
        {scopeType !== 'ALL' && (
          <Controller
            control={control}
            name="targetIds"
            render={({ field }) => (
              <CouponTargetsField
                scope={scopeType}
                values={field.value}
                onChange={field.onChange}
                error={errors.targetIds?.message}
              />
            )}
          />
        )}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] items-start gap-5">
          <TextField
            label="Minimum eligible subtotal"
            hint="Leave blank for no minimum."
            placeholder="1000.00"
            inputMode="decimal"
            error={errors.minimumSubtotal?.message}
            {...register('minimumSubtotal')}
          />
          <TextField
            label="Maximum discount"
            hint="Leave blank for no cap."
            placeholder="500.00"
            inputMode="decimal"
            error={errors.maxDiscount?.message}
            {...register('maxDiscount')}
          />
          <TextField
            label="Total usage limit"
            hint="Leave blank for unlimited."
            placeholder="100"
            inputMode="numeric"
            error={errors.totalUsageLimit?.message}
            {...register('totalUsageLimit')}
          />
          <TextField
            label="Per-customer limit"
            hint="Leave blank for unlimited."
            placeholder="1"
            inputMode="numeric"
            error={errors.perCustomerLimit?.message}
            {...register('perCustomerLimit')}
          />
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] items-start gap-5">
          <TextField
            label="Starts at"
            type="datetime-local"
            step="0.001"
            error={errors.startsAt?.message}
            {...register('startsAt')}
          />
          <TextField
            label="Ends at"
            type="datetime-local"
            step="0.001"
            error={errors.endsAt?.message}
            {...register('endsAt')}
          />
        </div>
        <p className="-mt-2 text-[13px] text-muted-foreground">
          Times are shown in your local time zone. The coupon ends at the selected end time.
        </p>
        {!coupon && (
          <p className="text-sm text-muted-foreground">
            New coupons start inactive. Enable the coupon from the list when ready.
          </p>
        )}
      </form>
    </Drawer>
  );
}
