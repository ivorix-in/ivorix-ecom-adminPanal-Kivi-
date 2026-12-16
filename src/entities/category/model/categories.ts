import data from './categories.json';
import type { Category } from './types';

export const categories = data as Category[];

export const countProducts = (category: Category) =>
  category.subcategories.reduce((total, sub) => total + sub.productCount, 0);
