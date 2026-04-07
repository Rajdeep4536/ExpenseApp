import firestore, { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import type { CategoryIconId, UserCategory } from '../types/category';
import type { TransactionType } from '../types/expense';
import { deleteGoalsByCategory } from './goalService';

const USERS_COLLECTION = 'users';
const CATEGORIES_SUBCOLLECTION = 'categories';
export const MAX_CUSTOM_CATEGORIES = 4;

type CategoryInput = {
  name: string;
  type: TransactionType;
  icon: CategoryIconId;
};

type FirestoreCategoryDocument = {
  name?: string;
  type?: TransactionType;
  icon?: CategoryIconId;
  createdAt?: FirebaseFirestoreTypes.Timestamp | number | null;
  userId?: string;
};

const getCategoriesRef = (userId: string) =>
  firestore()
    .collection(USERS_COLLECTION)
    .doc(userId)
    .collection(CATEGORIES_SUBCOLLECTION);

const normalizeCreatedAt = (value: FirestoreCategoryDocument['createdAt']) => {
  if (value && typeof value === 'object' && typeof value.toMillis === 'function') {
    return value.toMillis();
  }
  return typeof value === 'number' ? value : Date.now();
};

const sanitizeName = (value: string) => value.trim().replace(/\s+/g, ' ');

const mapCategoryDoc = (
  userId: string,
  doc: FirebaseFirestoreTypes.QueryDocumentSnapshot<FirebaseFirestoreTypes.DocumentData>,
): UserCategory | null => {
  const data = doc.data() as FirestoreCategoryDocument;
  const name = typeof data.name === 'string' ? sanitizeName(data.name) : '';
  const type = data.type;
  const icon = data.icon;
  if (!name || (type !== 'expense' && type !== 'income') || typeof icon !== 'string') {
    return null;
  }
  return {
    id: doc.id,
    userId,
    name,
    type,
    icon,
    createdAt: normalizeCreatedAt(data.createdAt),
  };
};

export const subscribeToUserCategories = (
  userId: string,
  onUpdate: (items: UserCategory[]) => void,
  onError?: (error: Error) => void,
) => {
  if (!userId.trim()) {
    onUpdate([]);
    return () => {};
  }

  return getCategoriesRef(userId)
    .orderBy('createdAt', 'desc')
    .onSnapshot(
      snap => {
        const list = snap.docs
          .map(doc => mapCategoryDoc(userId, doc))
          .filter(Boolean) as UserCategory[];
        onUpdate(list);
      },
      err => {
        onError?.(err instanceof Error ? err : new Error(String(err)));
      },
    );
};

export const addUserCategory = async (userId: string, input: CategoryInput): Promise<UserCategory> => {
  if (!userId.trim()) {
    throw new Error('UNAUTHENTICATED');
  }

  const name = sanitizeName(input.name);
  if (!name) {
    throw new Error('CATEGORY_NAME_REQUIRED');
  }

  const existingCountSnap = await getCategoriesRef(userId).limit(MAX_CUSTOM_CATEGORIES + 1).get();
  if (existingCountSnap.size >= MAX_CUSTOM_CATEGORIES) {
    throw new Error('CATEGORY_LIMIT_REACHED');
  }

  const existing = await getCategoriesRef(userId)
    .where('type', '==', input.type)
    .where('name', '==', name)
    .limit(1)
    .get();
  if (!existing.empty) {
    throw new Error('CATEGORY_ALREADY_EXISTS');
  }

  const ref = getCategoriesRef(userId).doc();
  await ref.set({
    userId,
    name,
    type: input.type,
    icon: input.icon,
    createdAt: firestore.FieldValue.serverTimestamp(),
    updatedAt: firestore.FieldValue.serverTimestamp(),
  });

  return {
    id: ref.id,
    userId,
    name,
    type: input.type,
    icon: input.icon,
    createdAt: Date.now(),
  };
};

export const deleteUserCategory = async (userId: string, categoryId: string): Promise<void> => {
  if (!userId.trim()) {
    throw new Error('UNAUTHENTICATED');
  }
  if (!categoryId.trim()) {
    throw new Error('INVALID_CATEGORY_ID');
  }

  const ref = getCategoriesRef(userId).doc(categoryId);
  const snap = await ref.get();
  if (!snap.exists) {
    throw new Error('CATEGORY_NOT_FOUND');
  }
  const data = snap.data() as FirestoreCategoryDocument | undefined;
  const categoryName = typeof data?.name === 'string' ? sanitizeName(data.name) : '';
  if (categoryName) {
    await deleteGoalsByCategory(userId, categoryName);
  }
  await ref.delete();
};

