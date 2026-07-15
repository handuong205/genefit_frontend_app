export type FoodSearchItem = {
  foodId: number;
  foodName: string;
  calories?: number | null;
  protein?: number | null;
  carbs?: number | null;
  fat?: number | null;
  nutritionInfo?: string | null;
  isPublic?: boolean | null;
  approvalStatus?: string | null;
  createdByUserId?: number | null;
};

export type PageInfo = {
    pageNum?: number;
    pageSize?: number;
    totalPage?: number;
    totalItem?: number;
}
export type FoodSearchRequest = {
  searchCondition: {
    foodId?: number;
    keyword?: string;
    calories?: number;
    caloriesFrom?: number;
    caloriesTo?: number;
    proteinFrom?: number;
    proteinTo?: number;
    carbsFrom?: number;
    carbsTo?: number;
    fatFrom?: number;
    fatTo?: number;
    isPublic?: boolean;
    isDeleted?: boolean;
  };
  pageInfo: PageInfo;
};

export type SearchFoodResult = {
  content: FoodSearchItem[];
  pageInfo: PageInfo;
};
