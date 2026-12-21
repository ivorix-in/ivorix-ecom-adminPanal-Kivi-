import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import type { OfferDto } from '@/entities/offer';
import { useCan } from '@/entities/session';
import { Alert, Button, Drawer, Select, TextArea, TextField } from '@/shared/core-components';
import { useCreateOffer, useUpdateOffer } from '../hooks/useSaveOffer';
import { applyOfferErrors } from '../model/errors';
import { OfferFormSchema, type OfferFormValues } from '../model/schema';
import { toCreateBody, toFormValues, toUpdateBody } from '../model/toBody';
import { OfferTargetsField } from './OfferTargetsField';

const FORM_ID = 'offer-form';
const discountOptions = [
  { value: 'PERCENTAGE', label: 'Percentage discount' },
  { value: 'FIXED_AMOUNT', label: 'Fixed amount' },
];

export function OfferFormDrawer({
  offer,
  onClose,
  onSaved,
}: {
  offer?: OfferDto;
  onClose: () => void;
  onSaved: (offer: OfferDto) => void;
}) {
  const create = useCreateOffer();
  const update = useUpdateOffer();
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
  } = useForm<OfferFormValues>({
    resolver: zodResolver(OfferFormSchema),
    defaultValues: toFormValues(offer),
  });
  const discountType = useWatch({ control, name: 'discountType' });
  const scopeType = useWatch({ control, name: 'scopeType' });
  const scopeOptions = [
    { value: 'ALL', label: 'All products' },
    ...(canReadCategories || offer?.scope.type === 'CATEGORIES'
      ? [{ value: 'CATEGORIES', label: 'Selected categories' }]
      : []),
    ...(canReadBrands || offer?.scope.type === 'BRANDS'
      ? [{ value: 'BRANDS', label: 'Selected brands' }]
      : []),
  ];
  const saving = create.isPending || update.isPending;
  const showFailure = (failure: Error) => {
    setProblem(applyOfferErrors(failure, setError));
  };

  const onSubmit = handleSubmit((values) => {
    setProblem(undefined);
    const callbacks = {
      onSuccess: (saved: OfferDto) => {
        onSaved(saved);
      },
      onError: showFailure,
    };
    if (offer)
      update.mutate(
        { id: offer.id, version: offer.version, body: toUpdateBody(values, offer) },
        callbacks,
      );
    else create.mutate(toCreateBody(values), callbacks);
  });

  return (
    <Drawer
      title={offer ? 'Edit offer' : 'Add offer'}
      size="wide"
      onClose={onClose}
      actions={
        <>
          <Button type="button" variant="surface" size="pill" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID} variant="brand" size="pill" loading={saving}>
            {offer ? 'Save changes' : 'Add offer'}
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
          <Alert tone="danger" title="Could not save the offer">
            {problem}
          </Alert>
        )}
        <TextField
          label="Offer name"
          placeholder="Weekend Sale"
          autoComplete="off"
          error={errors.name?.message}
          {...register('name')}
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
          {discountType === 'FIXED_AMOUNT' && (
            <TextField
              label="Currency"
              maxLength={3}
              placeholder="INR"
              error={errors.currency?.message}
              {...register('currency')}
            />
          )}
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
                  offer?.scope.type === value && offer.scope.type !== 'ALL'
                    ? [...offer.scope.ids]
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
              <OfferTargetsField
                scope={scopeType}
                values={field.value}
                onChange={field.onChange}
                error={errors.targetIds?.message}
              />
            )}
          />
        )}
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
          Times are shown in your local time zone. The offer ends at the selected end time.
        </p>
        {!offer && (
          <p className="text-sm text-muted-foreground">
            New offers start inactive. Enable the offer from the list when ready.
          </p>
        )}
      </form>
    </Drawer>
  );
}
