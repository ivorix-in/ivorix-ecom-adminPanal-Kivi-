import { z } from 'zod';

/** Converts a positive amount in major units into integer minor units without floating-point rounding. */
export function parseMinorUnits(value: string): number | undefined {
  if (!/^\d+(?:\.\d{1,2})?$/.test(value)) return undefined;
  const [whole = '', fraction = ''] = value.split('.');
  const amount = Number(`${whole}${fraction.padEnd(2, '0')}`);
  return Number.isSafeInteger(amount) && amount > 0 ? amount : undefined;
}

const localTime = z
  .string()
  .refine(
    (value) =>
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?$/.test(value) &&
      Number.isFinite(new Date(value).getTime()),
    'Choose a valid date and time',
  );

export const OfferFormSchema = z
  .object({
    name: z.string().trim().min(2, 'Enter at least 2 characters').max(80),
    description: z.string().trim().max(1000),
    discountType: z.enum(['PERCENTAGE', 'FIXED_AMOUNT']),
    discountValue: z.string().trim(),
    currency: z.string().trim().toUpperCase(),
    scopeType: z.enum(['ALL', 'CATEGORIES', 'BRANDS']),
    targetIds: z.array(z.string()).max(100, 'Choose at most 100 targets'),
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
    } else {
      if (parseMinorUnits(values.discountValue) === undefined) {
        context.addIssue({
          code: 'custom',
          path: ['discountValue'],
          message: 'Enter a positive amount with up to two decimal places',
        });
      }
      if (!/^[A-Z]{3}$/.test(values.currency)) {
        context.addIssue({
          code: 'custom',
          path: ['currency'],
          message: 'Enter a 3-letter currency code, for example INR',
        });
      }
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

export type OfferFormValues = z.infer<typeof OfferFormSchema>;
