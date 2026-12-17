import { keepPreviousData, useQuery } from '@tanstack/react-query';
import {
  getAdminCategories,
  getAdminCategoriesById,
  getAdminCategoriesSummary,
  getAdminCategoriesTree,
} from '@/shared/api';
import type { CategoryListQuery } from '../model/types';

export const categoryKeys = {
  all: ['categories'] as const,
  lists: () => [...categoryKeys.all, 'list'] as const,
  list: (query: CategoryListQuery) => [...categoryKeys.lists(), query] as const,
  details: () => [...categoryKeys.all, 'detail'] as const,
  detail: (id: string) => [...categoryKeys.details(), id] as const,
  summary: () => [...categoryKeys.all, 'summary'] as const,
  tree: () => [...categoryKeys.all, 'tree'] as const,
};

/** One page of categories; the previous page stays on screen while the next one loads. */
export function useCategoriesQuery(query: CategoryListQuery) {
  return useQuery({
    queryKey: categoryKeys.list(query),
    queryFn: () => getAdminCategories({ query }),
    placeholderData: keepPreviousData,
  });
}

/** One category, for its own page. */
export function useCategoryQuery(id: string) {
  return useQuery({
    queryKey: categoryKeys.detail(id),
    queryFn: () => getAdminCategoriesById({ path: { id } }),
  });
}

/** Category counts per state, for the filter tabs. */
export function useCategorySummaryQuery() {
  return useQuery({ queryKey: categoryKeys.summary(), queryFn: getAdminCategoriesSummary });
}

/** Every category in tree order, for the parent pickers and the parent filter. */
export function useCategoryTreeQuery() {
  return useQuery({ queryKey: categoryKeys.tree(), queryFn: getAdminCategoriesTree });
}
