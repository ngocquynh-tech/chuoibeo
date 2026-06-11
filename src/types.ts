export type CategoryType = 'Bình dân' | 'Hơi đắt đắt' | 'Quán bia' | 'Ăn chơi chơi';

export interface Restaurant {
  id: string;
  name: string;
  category: CategoryType;
  address: string;
  priceRange: string; // e.g., "50.000đ - 100.000đ"
  priceLevel: 1 | 2 | 3 | 4; // 1: Rất rẻ, 2: Bình dân, 3: Đắt, 4: Rất đắt
  image: string;
  description: string;
  recommendedDishes?: string; // Các món nên gọi
  tags: string[]; // e.g., ["Nhật Bản", "Mì", "Nướng", "Lẩu", "Trưa", "Nhậu"]
  isFavorite?: boolean;
  googleMapsUrl?: string;
  notes?: string; // Personal notes/memories with friends
}

export interface FilterState {
  searchQuery: string;
  category: 'All' | CategoryType;
  priceLevel: 'All' | 1 | 2 | 3 | 4;
  isFavoriteOnly: boolean;
}
