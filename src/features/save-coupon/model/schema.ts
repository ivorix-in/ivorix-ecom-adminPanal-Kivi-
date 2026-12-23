import { z } from 'zod';
import { parseMinorUnits } from '@/shared/lib';

const optionalAmount = z
  .string()
  .trim()
  .refine(
    (value) => value === '' || parseMinorUnits(value) !== undefined,
    'Enter a positive amount with up to two decimal places',
  );

const optionalLimit = z
  .string()
  .trim()
  .refine(
    (value) =>
      value === '' ||
      (/^\d+$/.test(value) && Number.isSafeInteger(Number(value)) && Number(value) > 0),
    'Enter a positive whole number or leave blank for unlimited',
  );

const localTime = z
  .string()
  .refine(
    (value) =>
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?$/.test(value) &&
      Number.isFinite(new Date(value).getTime()),
    'Choose a valid date and time',
  );

export const CouponFormSchema = z
  .object({
    name: z.string().trim().min(2, 'Enter at least 2 characters').max(80),
    code: z
      .string()
      .trim()
      .min(3, 'Enter at least 3 characters')
      .max(32)
      .regex(/^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/, 'Use letters, numbers and single hyphens')
      .toUpperCase(),
    description: z.string().trim().max(1000),
    discountType: z.enum(['PERCENTAGE', 'FIXED_AMOUNT']),
    discountValue: z.string().trim(),
    currency: z.string().trim().toUpperCase(),
    scopeType: z.enum(['ALL', 'CATEGORIES', 'BRANDS']),
    targetIds: z.array(z.string()).max(100, 'Choose at most 100 targets'),
    minimumSubtotal: optionalAmount,
    maxDiscount: optionalAmount,
    totalUsageLimit: optionalLimit,
    perCustomerLimit: optionalLimit,
    startsAt: localTime,
    endsAt: localTime,
  })
  .superRefine((values, context) => {
    if (values.discountType === 'PERCENTAGE') {
      const percent = Number(values.discountValue);
      if (
        !/^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(values.discountValue) ||
        !Number.isFinite(percent) ||
        percent <= 0 ||
        percent > 100
      ) {
        context.addIssue({
          code: 'custom',
          path: ['discountValue'],
          message: 'Enter a percentage greater than 0 and at most 100',
        });
      }
    } else if (parseMinorUnits(values.discountValue) === undefined) {
      context.addIssue({
        code: 'custom',
        path: ['discountValue'],
        message: 'Enter a positive amount with up to two decimal places',
      });
    }
    if (
      (values.discountType === 'FIXED_AMOUNT' || values.minimumSubtotal || values.maxDiscount) &&
      !/^[A-Z]{3}$/.test(values.currency)
    ) {
      context.addIssue({
        code: 'custom',
        path: ['currency'],
        message: 'Enter a 3-letter currency code, for example INR',
      });
    }
    if (
      values.totalUsageLimit &&
      values.perCustomerLimit &&
      Number(values.perCustomerLimit) > Number(values.totalUsageLimit)
    ) {
      context.addIssue({
        code: 'custom',
        path: ['perCustomerLimit'],
        message: 'The per-customer limit must not exceed the total limit',
      });
    }
    if (
      values.scopeType !== 'ALL' &&
      (values.targetIds.length === 0 ||
        new Set(values.targetIds).size !== values.targetIds.length ||
        values.targetIds.some((id) => !/^[0-9a-f]{24}$/.test(id)))
    ) {
      context.addIssue({
        code: 'custom',
        path: ['targetIds'],
        message: 'Select valid targets, each only once',
      });
    }
    if (new Date(values.endsAt) <= new Date(values.startsAt)) {
      context.addIssue({
        code: 'custom',
        path: ['endsAt'],
        message: 'End time must be after the start time',
      });
    }
  });

export type CouponFormValues = z.infer<typeof CouponFormSchema>;
