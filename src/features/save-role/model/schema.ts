import { z } from 'zod';
import { permissionLabels, type RolePermission } from '@/entities/role';

const keys = Object.keys(permissionLabels) as [RolePermission, ...RolePermission[]];

export const RoleFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Enter at least 2 characters')
    .max(50, 'Use 50 characters or fewer'),
  /** Empty means no description. */
  description: z.string().trim().max(200, 'Use 200 characters or fewer'),
  permissions: z.array(z.enum(keys)).min(1, 'Choose at least one permission'),
});

export type RoleFormValues = z.infer<typeof RoleFormSchema>;
