import { zodResolver } from '@hookform/resolvers/zod';
import { useState, type ChangeEvent } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import type { BrandDto } from '@/entities/brand';
import { useCan } from '@/entities/session';
import { ApiError } from '@/shared/api';
import {
  Alert,
  Button,
  Drawer,
  Select,
  Switch,
  TextArea,
  TextField,
} from '@/shared/core-components';
import { slugify } from '@/shared/lib';
import { useCreateBrand, useUpdateBrand } from '../hooks/useSaveBrand';
import { sortProblems } from '../model/errors';
import { BrandFormSchema, type BrandFormValues } from '../model/schema';
import { toCreateBody, toFormValues, toUpdateBody } from '../model/toBody';
import { LogoField, type UploadedLogo } from './LogoField';

const FORM_ID = 'brand-form';

const startingStatuses = [
  { value: 'UNLISTED', label: 'Unlisted (hidden until you list it)', dot: '#7d8499' },
  { value: 'LISTED', label: 'Listed (shown in the store)', dot: '#2c8f6b' },
];

/** Add a brand, or edit one when `brand` is given. Render it only while it is open. */
export function BrandFormDrawer({
  brand,
  onClose,
  onSaved,
}: {
  brand?: BrandDto;
  onClose: () => void;
  onSaved: (brand: BrandDto) => void;
}) {
  const isEdit = brand !== undefined;
  const create = useCreateBrand();
  const update = useUpdateBrand();
  const saving = create.isPending || update.isPending;
  // Without it a new brand starts unlisted, which is already the default.
  const canPublish = useCan('brands:publish');

  const [logo, setLogo] = useState<UploadedLogo | null>(brand?.logo ?? null);
  const [logoError, setLogoError] = useState<string>();
  const [formError, setFormError] = useState<string>();
  // While the slug has not been typed by hand, it follows the name.
  const [slugTyped, setSlugTyped] = useState(isEdit);

  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm<BrandFormValues>({
    resolver: zodResolver(BrandFormSchema),
    defaultValues: toFormValues(brand),
  });

  const showFailure = (failure: Error) => {
    if (!(failure instanceof ApiError)) {
      setFormError('Something went wrong. Please try again.');
      return;
    }
    const { fields, other } = sortProblems(failure.details);
    for (const { field, message } of fields) {
      if (field === 'logo') setLogoError(message);
      else setError(field, { message });
    }
    // A problem that fits no field (for example a stale version) is shown on top.
    if (fields.length === 0 || other.length > 0) {
      setFormError(other[0] ?? failure.message);
    }
  };

  const onSubmit = handleSubmit((values) => {
    setFormError(undefined);
    setLogoError(undefined);
    const key = logo?.key ?? null;
    if (brand) {
      update.mutate(
        { id: brand.id, version: brand.version, body: toUpdateBody(values, key) },
        {
          onSuccess: (result) => {
            onSaved(result);
          },
          onError: showFailure,
        },
      );
    } else {
      create.mutate(toCreateBody(values, key), {
        onSuccess: (result) => {
          onSaved(result);
        },
        onError: showFailure,
      });
    }
  });

  const name = useWatch({ control, name: 'name' });

  return (
    <Drawer
      title={isEdit ? 'Edit brand' : 'Add brand'}
      size="wide"
      onClose={onClose}
      actions={
        <>
          <Button type="button" variant="surface" size="pill" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID} variant="brand" size="pill" loading={saving}>
            {isEdit ? 'Save changes' : 'Add brand'}
          </Button>
        </>
      }
    >
      <form
        id={FORM_ID}
        noValidate
        onSubmit={(event) => void onSubmit(event)}
        className="flex flex-col gap-5"
      >
        {formError && (
          <Alert tone="danger" title="Could not save the brand">
            {formError}
          </Alert>
        )}

        <TextField
          label="Brand name"
          placeholder="Acme Sports"
          autoComplete="off"
          error={errors.name?.message}
          {...register('name', {
            onChange: (event: ChangeEvent<HTMLInputElement>) => {
              if (!slugTyped) setValue('slug', slugify(event.target.value));
            },
          })}
        />
        <TextField
          label="Slug"
          placeholder="acme-sports"
          autoComplete="off"
          hint="Used in links. It does not change when you rename the brand."
          error={errors.slug?.message}
          {...register('slug', {
            onChange: (event: ChangeEvent<HTMLInputElement>) => {
              setSlugTyped(event.target.value !== '');
            },
          })}
        />

        <Controller
          control={control}
          name="description"
          render={({ field }) => (
            <TextArea
              label="Description"
              placeholder="What the brand makes and why shoppers know it"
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

        <LogoField
          brandName={name}
          value={logo}
          error={logoError}
          onChange={(next) => {
            setLogo(next);
            setLogoError(undefined);
          }}
        />

        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] items-start gap-5">
          <TextField
            label="Website"
            type="url"
            placeholder="https://acme.example.com"
            autoComplete="off"
            error={errors.websiteUrl?.message}
            {...register('websiteUrl')}
          />
          <TextField
            label="Country of origin"
            placeholder="India"
            autoComplete="off"
            error={errors.origin?.message}
            {...register('origin')}
          />
        </div>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] items-start gap-5">
          <TextField
            label="Sort order"
            inputMode="numeric"
            hint="Lower numbers come first"
            error={errors.sortOrder?.message}
            {...register('sortOrder')}
          />
          {!isEdit && canPublish && (
            <Controller
              control={control}
              name="status"
              render={({ field }) => (
                <Select
                  label="Starting status"
                  options={startingStatuses}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          )}
        </div>

        <div className="flex items-center justify-between gap-3.5 rounded-2xl bg-accent py-3 pr-3 pl-4">
          <div>
            <div className="font-semibold">Featured brand</div>
            <div className="text-[13px] text-muted-foreground">
              Highlight this brand where the store shows featured brands
            </div>
          </div>
          <Controller
            control={control}
            name="isFeatured"
            render={({ field }) => (
              <Switch
                label="Featured brand"
                checked={field.value}
                onToggle={() => {
                  field.onChange(!field.value);
                }}
              />
            )}
          />
        </div>
      </form>
    </Drawer>
  );
}
