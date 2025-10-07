import { Category } from '../config/database.js';

export const createCategory = async (userId, name) => {
  const existing = await Category.findOne({ userId, name });
  if (existing) {
    return { id: existing._id.toString(), name: existing.name };
  }
  
  const category = await Category.create({ userId, name });
  return { id: category._id.toString(), name: category.name };
};

export const getCategories = async (userId) => {
  const categories = await Category.find({ userId }).sort({ name: 1 });
  return categories.map(c => ({ id: c._id.toString(), name: c.name }));
};

export const deleteCategory = async (userId, categoryId) => {
  await Category.findOneAndDelete({ _id: categoryId, userId });
};

