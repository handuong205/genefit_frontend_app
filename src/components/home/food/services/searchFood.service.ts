import { axiosClient } from '@/api/axios';

import type {
  FoodSearchItem,
  FoodSearchRequest,
  SearchFoodResult,
} from '../models/searchFoodBody.model';

type SearchFoodApiResponse =
  | SearchFoodResult
  | FoodSearchItem[]
  | {
      data?: SearchFoodResult | FoodSearchItem[];
    };

const normalizeSearchResponse = (
  payload: SearchFoodApiResponse,
  requestPageInfo: FoodSearchRequest['pageInfo']
): SearchFoodResult => {
  const data = !Array.isArray(payload) && 'data' in payload && payload.data ? payload.data : payload;

  if (Array.isArray(data)) {
    const pageNum = requestPageInfo.pageNum ?? 1;
    const pageSize = requestPageInfo.pageSize ?? data.length;
    const startIndex = (pageNum - 1) * pageSize;

    return {
      content: data.slice(startIndex, startIndex + pageSize),
      pageInfo: {
        pageNum,
        pageSize,
        totalPage: Math.ceil(data.length / pageSize),
        totalItem: data.length,
      },
    };
  }

  const result = data as SearchFoodResult;

  return {
    content: result.content ?? [],
    pageInfo: {
      pageNum: result.pageInfo?.pageNum ?? requestPageInfo.pageNum,
      pageSize: result.pageInfo?.pageSize ?? requestPageInfo.pageSize,
      totalPage: result.pageInfo?.totalPage,
      totalItem: result.pageInfo?.totalItem,
    },
  };
};

export const searchFoodService = async ({
  searchCondition,
  pageInfo,
}: FoodSearchRequest): Promise<SearchFoodResult> => {
  try {
    const response = await axiosClient.post<SearchFoodApiResponse>('/api/foods/search', {
      searchCondition: {
        ...searchCondition,
        keyword: searchCondition.keyword?.trim() ?? '',
      },
      pageInfo,
    });

    return normalizeSearchResponse(response.data, pageInfo);
  } catch (error) {
    console.error('Error searching food:', error);
    throw error;
  }
};
