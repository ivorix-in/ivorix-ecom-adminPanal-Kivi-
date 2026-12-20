import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useState, type ChangeEvent } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useCategoryTreeQuery, type CategoryDto } from '@/entities/category';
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
import { useCreateCategory, useUpdateCategory } from '../hooks/useSaveCategory';
import { sortProblems } from '../model/errors';
import { parentChoices } from '../model/parents';
import { CategoryFormSchema, type CategoryFormValues } from '../model/schema';
import { toCreateBody, toFormValues, toUpdateBody } from '../model/toBody';
import { ImageField, type UploadedImage } from './ImageField';

const FORM_ID = 'category-form';
const TOP_LEVEL = { value: '', label: 'No parent (top level)' };

/**
 * Add a category, or edit one when `category` is given. Render it only while it is open.
 * `parentId` starts a new category under that parent.
 */
export function CategoryFormDrawer({
  category,
  parentId,
  onClose,
  onSaved,
}: {
  category?: CategoryDto;
  parentId?: string;
  onClose: () => void;
  onSaved: (category: CategoryDto) => void;
}) {
  const isEdit = category !== undefined;
  const create = useCreateCategory();
  const update = useUpdateCategory();
  const saving = create.isPending || update.isPending;
  const canPublish = useCan('categories:publish');
  const tree = useCategoryTreeQuery();

  const [image, setImage] = useState<UploadedImage | null>(category?.image ?? null);
  const [imageError, setImageError] = useState<string>();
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
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(CategoryFormSchema),
    defaultValues: {
      ...toFormValues(category, parentId),
      // Whoever may not make categories visible adds them hidden.
      ...(!isEdit && !canPublish && { isActive: false }),
    },
  });

  const parentOptions = useMemo(() => {
    const choices = parentChoices(tree.data ?? [], category);
    // Until the tree has loaded, still name the parent the category sits under now.
    if (category?.parentId && !choices.some((choice) => choice.value === category.parentId)) {
      choices.unshift({
        value: category.parentId,
        label: category.ancestors.map((parent) => parent.name).join(' › '),
      });
    }
    return [TOP_LEVEL, ...choices];
  }, [tree.data, category]);

  const showFailure = (failure: Error) => {
    if (!(failure instanceof ApiError)) {
      setFormError('Something went wrong. Please try again.');
      return;
    }
    const { fields, other } = sortProblems(failure.details);
    for (const { field, message } of fields) {
      if (field === 'image') setImageError(message);
      else setError(field, { message });
    }
    // A problem that fits no field (for example a stale version) is shown on top.
    if (fields.length === 0 || other.length > 0) {
      setFormError(other[0] ?? failure.message);
    }
  };

  const onSubmit = handleSubmit((values) => {
    setFormError(undefined);
    setImageError(undefined);
    const key = image?.key ?? null;
    if (category) {
      update.mutate(
        { id: category.id, version: category.version, body: toUpdateBody(values, key) },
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
      title={isEdit ? 'Edit category' : 'Add category'}
      size="wide"
      onClose={onClose}
      actions={
        <>
          <Button type="button" variant="surface" size="pill" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={FORM_ID} variant="brand" size="pill" loading={saving}>
            {isEdit ? 'Save changes' : 'Add category'}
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
          <Alert tone="danger" title="Could not save the category">
            {formError}
          </Alert>
        )}

        <TextField
          label="Category name"
          placeholder="Running shoes"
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
          placeholder="running-shoes"
          autoComplete="off"
          hint="Used in links. It does not change when you rename the category."
          error={errors.slug?.message}
          {...register('slug', {
            onChange: (event: ChangeEvent<HTMLInputElement>) => {
              setSlugTyped(event.target.value !== '');
            },
          })}
        />

        <Controller
          control={control}
          name="parentId"
          render={({ field }) => (
            <Select
              label="Parent category"
              options={parentOptions}
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
        {errors.parentId && (
          <p className="-mt-3 text-[13px] text-(--danger-text)">{errors.parentId.message}</p>
        )}

        <Controller
          control={control}
          name="description"
          render={({ field }) => (
            <TextArea
              label="Description"
              placeholder="What shoppers find in this category"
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

        <ImageField
          categoryName={name}
          value={image}
          error={imageError}
          onChange={(next) => {
            setImage(next);
            setImageError(undefined);
          }}
        />

        <TextField
          label="Sort order"
          inputMode="numeric"
          hint="Lower numbers come first"
          error={errors.sortOrder?.message}
          {...register('sortOrder')}
        />

        {!isEdit && canPublish && (
          <div className="flex items-center justify-between gap-3.5 rounded-2xl bg-accent py-3 pr-3 pl-4">
            <div>
              <div className="font-semibold">Active</div>
              <div className="text-[13px] text-muted-foreground">
                Inactive categories are hidden from the store
              </div>
            </div>
            <Controller
              control={control}
              name="isActive"
              render={({ field }) => (
                <Switch
                  label="Active"
                  checked={field.value}
                  onToggle={() => {
                    field.onChange(!field.value);
                  }}
                />
              )}
            />
          </div>
        )}
      </form>
    </Drawer>
  );
}
