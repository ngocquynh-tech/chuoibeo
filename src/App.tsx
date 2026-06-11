import React, { useState, useEffect } from 'react';
import { 
  MapPin, 
  Search, 
  Plus, 
  Heart, 
  Sparkles, 
  Share2, 
  ExternalLink, 
  Copy, 
  X, 
  Check, 
  RotateCw, 
  Beer, 
  Utensils, 
  Cookie, 
  Coins, 
  Trash2, 
  Edit3, 
  ChevronRight, 
  MessageCircle, 
  Calendar,
  Layers,
  HeartOff,
  Filter
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Restaurant, CategoryType, FilterState } from './types';
import { INITIAL_RESTAURANTS } from './initialData';

export default function App() {
  // --- STATE ---
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [filters, setFilters] = useState<FilterState>({
    searchQuery: '',
    category: 'All',
    priceLevel: 'All',
    isFavoriteOnly: false,
  });

  // Shortlist for today's meetup planner
  const [shortlist, setShortlist] = useState<string[]>([]);
  
  // Modals & UI States
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const [editingRestaurant, setEditingRestaurant] = useState<Restaurant | null>(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [isWheelOpen, setIsWheelOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  
  // Wheel Decision States
  const [isSpinning, setIsSpinning] = useState(false);
  const [wheelResult, setWheelResult] = useState<Restaurant | null>(null);
  const [spinDeg, setSpinDeg] = useState(0);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    category: 'Bình dân' as CategoryType,
    address: '',
    priceRange: '',
    priceLevel: 2 as 1 | 2 | 3 | 4,
    image: '',
    description: '',
    recommendedDishes: '',
    tagsString: '',
    notes: '',
  });

  // --- LOCAL STORAGE SYNC ---
  useEffect(() => {
    const saved = localStorage.getItem('saigon_food_suggester_list');
    if (saved) {
      try {
        setRestaurants(JSON.parse(saved));
      } catch (e) {
        setRestaurants(INITIAL_RESTAURANTS);
      }
    } else {
      setRestaurants(INITIAL_RESTAURANTS);
      localStorage.setItem('saigon_food_suggester_list', JSON.stringify(INITIAL_RESTAURANTS));
    }

    const savedShortlist = localStorage.getItem('saigon_food_shortlist');
    if (savedShortlist) {
      try {
        setShortlist(JSON.parse(savedShortlist));
      } catch (e) {
        setShortlist([]);
      }
    }
  }, []);

  const saveRestaurantsToStorage = (updatedList: Restaurant[]) => {
    setRestaurants(updatedList);
    localStorage.setItem('saigon_food_suggester_list', JSON.stringify(updatedList));
  };

  const saveShortlistToStorage = (updatedShortlist: string[]) => {
    setShortlist(updatedShortlist);
    localStorage.setItem('saigon_food_shortlist', JSON.stringify(updatedShortlist));
  };

  // --- TOAST HELPER ---
  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // --- MUTATIONS ---
  const handleToggleFavorite = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const updated = restaurants.map(r => {
      if (r.id === id) {
        const nextFav = !r.isFavorite;
        showToast(nextFav ? `Đã thêm "${r.name}" vào Yêu thích ❤️` : `Đã bỏ "${r.name}" khỏi Yêu thích`);
        return { ...r, isFavorite: nextFav };
      }
      return r;
    });
    saveRestaurantsToStorage(updated);
  };

  const handleDeleteRestaurant = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const rName = restaurants.find(r => r.id === id)?.name || '';
    if (window.confirm(`Bạn có chắc muốn xoá quán "${rName}" khỏi danh sách tụ họp không?`)) {
      const updated = restaurants.filter(r => r.id !== id);
      const updatedShortlist = shortlist.filter(sid => sid !== id);
      saveRestaurantsToStorage(updated);
      saveShortlistToStorage(updatedShortlist);
      showToast(`Đã xoá quán "${rName}"`);
      if (selectedRestaurant?.id === id) setSelectedRestaurant(null);
    }
  };

  const handleOpenAddForm = () => {
    setEditingRestaurant(null);
    setFormData({
      name: '',
      category: 'Bình dân',
      address: '',
      priceRange: '50.000đ - 100.000đ',
      priceLevel: 2,
      image: '',
      description: '',
      recommendedDishes: '',
      tagsString: '',
      notes: '',
    });
    setIsAddFormOpen(true);
  };

  const handleOpenEditForm = (restaurant: Restaurant, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingRestaurant(restaurant);
    setFormData({
      name: restaurant.name,
      category: restaurant.category,
      address: restaurant.address,
      priceRange: restaurant.priceRange,
      priceLevel: restaurant.priceLevel,
      image: restaurant.image,
      description: restaurant.description,
      recommendedDishes: restaurant.recommendedDishes || '',
      tagsString: restaurant.tags.join(', '),
      notes: restaurant.notes || '',
    });
    setIsAddFormOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    // Use placeholder unsplash if empty
    let finalImage = formData.image.trim();
    if (!finalImage) {
      if (formData.category === 'Bình dân') {
        finalImage = 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&q=80&w=600'; // Dimsum/Noodles
      } else if (formData.category === 'Hơi đắt đắt') {
        finalImage = 'https://images.unsplash.com/photo-1615937657715-bc7b4b7962c1?auto=format&fit=crop&q=80&w=600'; // BBQ
      } else if (formData.category === 'Quán bia') {
        finalImage = 'https://images.unsplash.com/photo-1571613316887-6f8d5cbf7ef7?auto=format&fit=crop&q=80&w=600'; // Beer
      } else {
        finalImage = 'https://images.unsplash.com/photo-1601050690597-df056fb4ce78?auto=format&fit=crop&q=80&w=600'; // Streetfood
      }
    }

    const tagsArray = formData.tagsString
      ? formData.tagsString.split(',').map(tag => tag.trim()).filter(Boolean)
      : [formData.category];

    if (editingRestaurant) {
      // Edit mode
      const updated = restaurants.map(r => {
        if (r.id === editingRestaurant.id) {
          return {
            ...r,
            name: formData.name.trim(),
            category: formData.category,
            address: formData.address.trim(),
            priceRange: formData.priceRange.trim(),
            priceLevel: formData.priceLevel,
            image: finalImage,
            description: formData.description.trim(),
            recommendedDishes: formData.recommendedDishes.trim(),
            tags: tagsArray,
            notes: formData.notes.trim(),
            googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(formData.name.trim() + ' ' + formData.address.trim())}`
          };
        }
        return r;
      });
      saveRestaurantsToStorage(updated);
      showToast(`Đã cập nhật thông tin "${formData.name}" ✨`);
    } else {
      // New item mode
      const newRestaurant: Restaurant = {
        id: 'user-' + Date.now().toString(),
        name: formData.name.trim(),
        category: formData.category,
        address: formData.address.trim(),
        priceRange: formData.priceRange.trim(),
        priceLevel: formData.priceLevel,
        image: finalImage,
        description: formData.description.trim(),
        recommendedDishes: formData.recommendedDishes.trim(),
        tags: tagsArray,
        isFavorite: false,
        notes: formData.notes.trim(),
        googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(formData.name.trim() + ' ' + formData.address.trim())}`
      };
      saveRestaurantsToStorage([newRestaurant, ...restaurants]);
      showToast(`Đã thêm quán mới "${formData.name}" thành công 🎉`);
    }

    setIsAddFormOpen(false);
    setEditingRestaurant(null);
  };

  // --- TODAY'S MEETUP PLANNER SHORTLIST ---
  const handleToggleShortlist = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (shortlist.includes(id)) {
      const updated = shortlist.filter(sid => sid !== id);
      saveShortlistToStorage(updated);
      showToast('Đã rút quán khỏi danh sách đề xuất hôm nay');
    } else {
      const updated = [...shortlist, id];
      saveShortlistToStorage(updated);
      showToast('Đã thêm vào danh sách rủ rê đi ăn 🍻');
    }
  };

  const handleClearShortlist = () => {
    if (window.confirm('Xoá tất cả danh sách đề nghị hôm nay chứ?')) {
      saveShortlistToStorage([]);
      showToast('Đã làm sạch danh sách đề xuất');
    }
  };

  const handleCopyShortlistText = () => {
    const selectedRestaurants = restaurants.filter(r => shortlist.includes(r.id));
    if (selectedRestaurants.length === 0) {
      showToast('Vui lòng thêm ít nhất 1 quán vào danh sách rủ rê!');
      return;
    }

    let textTemplate = `💬 HẸN GẶP NHAU THÌ ĂN GÌ? 🍔🍕🍻\nAlo alo lũ bạn thân thiết ơi! Tao vừa lướt danh sách quán ngon tụi mình hay lưu lại, thấy mấy quán này hợp rơ rủ nhau đi ăn hôm nay nè. Bình luận chốt hạ nhanh nhen:\n\n`;

    selectedRestaurants.forEach((r, idx) => {
      textTemplate += `📍 ĐỀ XUẤT ${idx + 1}: ${r.name.toUpperCase()} (${r.category})\n`;
      textTemplate += `🔹 Địa chỉ: ${r.address}\n`;
      textTemplate += `🔹 Tầm giá: ${r.priceRange}\n`;
      if (r.recommendedDishes) {
        textTemplate += `⭐ Món tâm đắc nên gọi: ${r.recommendedDishes}\n`;
      }
      if (r.notes) {
        textTemplate += `📝 Ghi chú tụi mình: "${r.notes}"\n`;
      }
      textTemplate += `🔗 Hỏi chị Google: https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.name + ' ' + r.address)}\n`;
      textTemplate += `\n`;
    });

    textTemplate += `🍻 Vote nhanh đi rồi tao đặt bàn! Chốt lẹ nhen bay oi!`;

    navigator.clipboard.writeText(textTemplate);
    showToast('Đã sao chép tin nhắn rủ rê siêu hay ho! Gửi Zalo/Messenger ngay thôi 🚀');
  };

  // --- FILTERED LIST ---
  const filteredRestaurants = restaurants.filter(r => {
    const query = filters.searchQuery.toLowerCase().trim();
    const matchSearch = 
      r.name.toLowerCase().includes(query) || 
      r.address.toLowerCase().includes(query) || 
      r.tags.some(t => t.toLowerCase().includes(query)) ||
      (r.recommendedDishes && r.recommendedDishes.toLowerCase().includes(query));

    const matchCategory = filters.category === 'All' || r.category === filters.category;
    const matchPrice = filters.priceLevel === 'All' || r.priceLevel === filters.priceLevel;
    const matchFav = !filters.isFavoriteOnly || r.isFavorite;

    return matchSearch && matchCategory && matchPrice && matchFav;
  });

  // --- RANDOMIZER SPINNER WHEEL ---
  // We will spin with a magnificent animation selecting from active parsed pool
  const handleStartSpin = () => {
    if (filteredRestaurants.length === 0) {
      showToast('Danh sách trống rỗng, không thể quay được bạn ơi!');
      return;
    }
    if (isSpinning) return;

    setIsSpinning(true);
    setWheelResult(null);

    // Spin multiple rounds + choose a random index
    const randomIndex = Math.floor(Math.random() * filteredRestaurants.length);
    const selected = filteredRestaurants[randomIndex];
    const itemDegree = 360 / Math.max(filteredRestaurants.length, 1);
    
    // We target to spin at least 5 rounds (1800 deg) plus landing on the exact wedge
    const extraDeg = 360 - (randomIndex * itemDegree) - (itemDegree / 2);
    const totalRotation = spinDeg + 1800 + extraDeg;

    setSpinDeg(totalRotation);

    setTimeout(() => {
      setIsSpinning(false);
      setWheelResult(selected);
    }, 4000); // Duration match matching transitions
  };

  const handleOpenWheel = () => {
    if (filteredRestaurants.length === 0) {
      showToast('Danh sách trống rỗng! Hãy chọn bộ lọc rộng hơn để có quán quay nhé!');
      return;
    }
    setWheelResult(null);
    setIsWheelOpen(true);
  };

  // Map category to styles/colors
  const getCategoryStyles = (category: CategoryType) => {
    switch (category) {
      case 'Bình dân':
        return {
          bg: 'bg-emerald-50 text-emerald-700 border-emerald-100',
          badge: 'bg-emerald-600',
          accent: 'emerald',
          icon: Coins
        };
      case 'Hơi đắt đắt':
        return {
          bg: 'bg-rose-50 text-rose-700 border-rose-100',
          badge: 'bg-rose-600',
          accent: 'rose',
          icon: Sparkles
        };
      case 'Quán bia':
        return {
          bg: 'bg-amber-50 text-amber-700 border-amber-100',
          badge: 'bg-amber-600',
          accent: 'amber',
          icon: Beer
        };
      case 'Ăn chơi chơi':
        return {
          bg: 'bg-sky-50 text-sky-700 border-sky-100',
          badge: 'bg-sky-600',
          accent: 'sky',
          icon: Cookie
        };
    }
  };

  const getPriceIcons = (level: 1 | 2 | 3 | 4) => {
    return '₫'.repeat(level) + ' '.repeat(4 - level);
  };

  const getPriceLabel = (level: 1 | 2 | 3 | 4) => {
    switch (level) {
      case 1: return 'Rất sinh viên';
      case 2: return 'Giá vừa phải';
      case 3: return 'Hơi đắt đỏ';
      case 4: return 'Sang chảnh';
    }
  };

  return (
    <div className="min-h-screen bg-[#faf9f6]/90 text-gray-800 font-sans selection:bg-amber-100 selection:text-amber-900 pb-20">
      
      {/* Toast Alert */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-gray-900 text-white text-sm px-6 py-3 rounded-full flex items-center gap-3 shadow-xl backdrop-blur-md"
            id="toast-notification"
          >
            <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* BACKGROUND GRAPHIC ACCENTS */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-amber-100/40 rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute top-2/3 left-0 w-80 h-80 bg-sky-100/30 rounded-full blur-3xl -z-10 pointer-events-none" />

      {/* MAIN CONTAINER */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
        
        {/* APP BRAND HEADER */}
        <header className="flex flex-col md:flex-row md:items-center md:justify-between py-6 border-b border-gray-200/50 mb-10 gap-6">
          <div className="flex items-start gap-4">
            <span className="p-3 bg-amber-500 text-white rounded-2xl shadow-lg shadow-amber-500/10 inline-flex items-center justify-center animate-bounce">
              <Utensils className="w-8 h-8" />
            </span>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
                  Hôm Nay <span className="text-amber-600 relative inline-block">
                    Ăn Gì?
                    <svg className="absolute left-0 bottom-0 w-full h-1 text-amber-300" viewBox="0 0 100 10" preserveAspectRatio="none">
                      <path d="M0,5 Q50,11 100,5" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" />
                    </svg>
                  </span>
                </h1>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                  Sài Gòn Food List 🛵
                </span>
              </div>
              <p className="mt-1 text-gray-500 text-sm max-w-xl">
                Giải cứu những buổi tụ tập hẹn bạn bè cực kì đau đầu vì không biết chọn món gì. Hãy chọn quán, xoay vòng quay và chia sẻ đề xuất tinh tế!
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Decider feature button */}
            <button
              onClick={handleOpenWheel}
              id="spin-decision-btn"
              className="flex items-center gap-2 px-5 py-3.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl shadow-md hover:from-amber-600 hover:to-orange-600 transition-all font-semibold hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 active:scale-95"
            >
              <Sparkles className="w-5 h-5 animate-pulse" />
              <span>Vòng Quay Ngẫu Nhiên 🎡</span>
            </button>

            {/* Insertion Button */}
            <button
              onClick={handleOpenAddForm}
              id="add-restaurant-btn"
              className="flex items-center gap-2 px-5 py-3.5 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-all font-semibold shadow-md active:scale-95"
            >
              <Plus className="w-5 h-5" />
              <span>Thêm Quán Mới</span>
            </button>
          </div>
        </header>

        {/* TODAY SHORTLIST / PLANNER AREA */}
        <AnimatePresence>
          {shortlist.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden mb-8"
              id="meetup-shortlist-panel"
            >
              <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 border-2 border-amber-200/50 rounded-3xl p-6 relative">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                  <div>
                    <div className="flex items-center gap-2 text-amber-800 font-bold mb-1">
                      <Calendar className="w-5 h-5 text-amber-600" />
                      <h3 className="text-lg">Danh Sách Hẹn Hò Ăn Uống Hôm Nay ({shortlist.length})</h3>
                    </div>
                    <p className="text-xs text-gray-500 max-w-2xl">
                      Bạn đã ghim các quán này cho cuộc hẹn hôm nay. Hãy sao chép tin nhắn mồi chài được biên soạn tự động gửi vào nhóm Zalo/Telegram/Messenger của hội bạn thân để chốt đơn!
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-3 w-full lg:w-auto shrink-0 justify-end">
                    <button
                      onClick={handleClearShortlist}
                      className="px-4 py-2 text-xs font-semibold text-gray-500 hover:text-red-600 transition-colors bg-white rounded-lg border border-gray-200"
                    >
                      Xoá hết ({shortlist.length})
                    </button>
                    
                    <button
                      onClick={handleCopyShortlistText}
                      id="copy-shortlist-btn"
                      className="flex items-center gap-2 px-5 py-2.5 bg-amber-600 text-white text-sm font-bold rounded-xl hover:bg-amber-700 transition-all shadow-md active:scale-95"
                    >
                      <Copy className="w-4 h-4" />
                      <span>Copy Tin Nhắn Rủ Rê 💬</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 mt-4">
                  {restaurants.filter(r => shortlist.includes(r.id)).map(r => {
                    const styles = getCategoryStyles(r.category);
                    const CatIcon = styles.icon;
                    return (
                      <motion.div
                        key={r.id}
                        layout
                        className="bg-white border border-amber-200 rounded-xl p-3 flex items-center gap-3 shadow-sm hover:border-amber-300 transition-all"
                      >
                        <img 
                          src={r.image} 
                          alt={r.name} 
                          className="w-10 h-10 rounded-lg object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <div className="font-bold text-xs text-gray-900">{r.name}</div>
                          <div className="flex items-center gap-2 text-[10px] text-gray-500">
                            <span className="flex items-center gap-0.5"><MapPin className="w-2.5 h-2.5" /> {r.address.split(',')[0]}</span>
                            <span>•</span>
                            <span className="text-amber-700 font-medium">{r.priceRange}</span>
                          </div>
                        </div>
                        <button
                          onClick={(e) => handleToggleShortlist(r.id, e)}
                          title="Gỡ khỏi danh sách"
                          className="p-1 text-gray-400 hover:text-red-500 rounded-full hover:bg-gray-50 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* EXPLORE & FILTER CONTROLS */}
        <section className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 mb-8" id="filtering-section">
          <div className="flex flex-col gap-6">
            
            {/* SEARCH AND TOGGLE */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="relative md:col-span-8">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Tìm tên quán, món ăn đề xuất, địa chỉ hoặc từ khoá (sủi cảo, nướng, bia, lẩu...)"
                  value={filters.searchQuery}
                  onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
                  id="restaurant-search-input"
                  className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-0 rounded-2xl focus:ring-2 focus:ring-amber-500 focus:bg-white transition-all text-sm outline-none placeholder:text-gray-400"
                />
                {filters.searchQuery && (
                  <button
                    onClick={() => setFilters({ ...filters, searchQuery: '' })}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Favorites Filter Toggle */}
              <button
                onClick={() => setFilters({ ...filters, isFavoriteOnly: !filters.isFavoriteOnly })}
                id="favorites-toggle-btn"
                className={`py-3 px-4 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 transition-all md:col-span-4 ${
                  filters.isFavoriteOnly 
                    ? 'bg-rose-50 text-rose-600 border border-rose-200' 
                    : 'bg-gray-50 text-gray-600 border border-transparent hover:bg-gray-100'
                }`}
              >
                <Heart className={`w-4 h-4 ${filters.isFavoriteOnly ? 'fill-rose-500 text-rose-500' : ''}`} />
                <span>Chỉ hiện Yêu Thích ({restaurants.filter(r => r.isFavorite).length})</span>
              </button>
            </div>

            {/* CATEGORY RAIL */}
            <div>
              <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Phân loại phân khúc nhắm quán</div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setFilters({ ...filters, category: 'All' })}
                  id="filter-cat-all"
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    filters.category === 'All'
                      ? 'bg-gray-900 text-white shadow-md'
                      : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Tất cả ({restaurants.length})</span>
                </button>

                {(['Bình dân', 'Hơi đắt đắt', 'Quán bia', 'Ăn chơi chơi'] as CategoryType[]).map(cat => {
                  const styles = getCategoryStyles(cat);
                  const CatIcon = styles.icon;
                  const count = restaurants.filter(r => r.category === cat).length;
                  const isActive = filters.category === cat;
                  
                  return (
                    <button
                      key={cat}
                      id={`filter-cat-${cat}`}
                      onClick={() => setFilters({ ...filters, category: cat })}
                      className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                        isActive
                          ? `${styles.bg} border-2 border-current shadow-sm font-extrabold`
                          : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      <CatIcon className="w-3.5 h-3.5" />
                      <span>{cat} ({count})</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* PRICE CLASSIFICATION */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-gray-100 pt-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Mức giá:</span>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => setFilters({ ...filters, priceLevel: 'All' })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      filters.priceLevel === 'All' ? 'bg-amber-100 text-amber-800 font-extrabold' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    Tất cả
                  </button>
                  {([1, 2, 3, 4] as (1 | 2 | 3 | 4)[]).map(lvl => (
                    <button
                      key={lvl}
                      onClick={() => setFilters({ ...filters, priceLevel: lvl })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        filters.priceLevel === lvl 
                          ? 'bg-amber-600 text-white font-extrabold shadow-sm' 
                          : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                      }`}
                      title={getPriceLabel(lvl)}
                    >
                      {getPriceIcons(lvl)} ({restaurants.filter(r => r.priceLevel === lvl).length})
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Summary counter info */}
              <div className="text-xs text-gray-500">
                Tìm thấy <span className="font-bold text-amber-600 text-sm">{filteredRestaurants.length}</span> / {restaurants.length} quán phù hợp
              </div>
            </div>

          </div>
        </section>

        {/* MAIN CARDS GRID */}
        {filteredRestaurants.length === 0 ? (
          <div className="bg-white rounded-3xl border border-gray-100 p-16 text-center shadow-sm max-w-lg mx-auto my-12">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
              <HeartOff className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Không tìm thấy quán nào!</h3>
            <p className="text-sm text-gray-500 mb-6">
              Không có địa điểm nào khớp với cụm từ tìm kiếm hoặc bộ lọc hiện tại của bạn. Bạn hãy thử mở rộng bộ tìm kiếm nhé.
            </p>
            <button
              onClick={() => {
                setFilters({ searchQuery: '', category: 'All', priceLevel: 'All', isFavoriteOnly: false });
                showToast('Đã đặt lại bộ lọc tìm kiếm');
              }}
              className="px-5 py-2.5 bg-gray-900 text-white rounded-xl text-sm font-semibold hover:bg-gray-800 transition-colors"
            >
              Đặt lại tất cả bộ lọc
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" id="restaurants-grid">
            {filteredRestaurants.map(r => {
              const styles = getCategoryStyles(r.category);
              const CatIcon = styles.icon;
              const isIncludedInShortlist = shortlist.includes(r.id);

              return (
                <motion.div
                  key={r.id}
                  layout
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  id={`restaurant-card-${r.id}`}
                  className="group bg-white rounded-3xl overflow-hidden border border-gray-150/50 shadow-sm hover:shadow-xl hover:border-amber-200/50 transition-all duration-300 flex flex-col cursor-pointer"
                  onClick={() => setSelectedRestaurant(r)}
                >
                  
                  {/* CARD IMAGE HEADER */}
                  <div className="relative h-48 overflow-hidden bg-gray-100">
                    <img
                      src={r.image}
                      alt={r.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500 ease-out"
                    />
                    
                    {/* Dark gradient overlap */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10" />

                    {/* Category pill Top-Left */}
                    <div className="absolute top-4 left-4">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-white shadow-md ${styles.badge}`}>
                        <CatIcon className="w-3 h-3" />
                        {r.category}
                      </span>
                    </div>

                    {/* Price level Bottom-Left */}
                    <div className="absolute bottom-4 left-4">
                      <span className="inline-flex items-center px-2 py-1 rounded-lg text-[11px] font-bold bg-black/50 text-amber-300 backdrop-blur-subtle">
                        <Coins className="w-3 h-3 mr-1" />
                        {r.priceRange} ({getPriceIcons(r.priceLevel)})
                      </span>
                    </div>

                    {/* Favorite hearth Top-Right */}
                    <button
                      onClick={(e) => handleToggleFavorite(r.id, e)}
                      id={`favorite-btn-${r.id}`}
                      className="absolute top-4 right-4 p-2.5 rounded-full bg-white/95 text-gray-500 hover:text-rose-600 hover:scale-110 active:scale-95 transition-all shadow-md"
                      title={r.isFavorite ? "Gỡ khỏi Yêu thích" : "Yêu thích"}
                    >
                      <Heart className={`w-4 h-4 ${r.isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
                    </button>
                    
                    {/* Planner Shortlist Toggle Bottom-Right */}
                    <button
                      onClick={(e) => handleToggleShortlist(r.id, e)}
                      id={`shortlist-btn-${r.id}`}
                      className={`absolute bottom-4 right-4 p-2.5 rounded-xl text-xs font-bold transition-all shadow-md active:scale-95 flex items-center gap-1 cursor-pointer ${
                        isIncludedInShortlist
                          ? 'bg-amber-500 text-white'
                          : 'bg-white/95 text-amber-700 hover:bg-amber-50'
                      }`}
                      title={isIncludedInShortlist ? "Đã ghim đề xuất" : "Ghim rủ bạn bè"}
                    >
                      <Calendar className="w-4 h-4" />
                      <span>{isIncludedInShortlist ? "Đã Chọn" : "Rủ Ăn"}</span>
                    </button>
                  </div>

                  {/* CARD BODY CONTENT */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-extrabold text-lg text-gray-900 group-hover:text-amber-750 transition-colors line-clamp-1">
                          {r.name}
                        </h3>
                      </div>

                      <p className="text-sm text-gray-500 line-clamp-2 mb-4">
                        {r.description}
                      </p>

                      {/* Recommended Dish Section */}
                      {r.recommendedDishes && (
                        <div className="bg-amber-50/70 rounded-xl p-3 mb-4 border border-amber-100/40">
                          <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block mb-0.5">Món tâm đắc nhất:</span>
                          <span className="text-xs text-amber-950 font-medium line-clamp-1">⭐ {r.recommendedDishes}</span>
                        </div>
                      )}
                    </div>

                    <div>
                      {/* Address bar */}
                      <div className="flex items-center gap-2 text-xs text-gray-500 mb-4 bg-gray-50 p-2 rounded-xl border border-gray-100">
                        <MapPin className="text-amber-500 w-3.5 h-3.5 shrink-0" />
                        <span className="truncate" title={r.address}>{r.address}</span>
                      </div>

                      {/* Display Tags */}
                      <div className="flex flex-wrap gap-1.5 pt-3 border-t border-gray-100">
                        {r.tags.slice(0, 3).map((tag, idx) => (
                          <span
                            key={idx}
                            className="inline-flex px-2 py-0.5 rounded-md text-[10px] font-semibold bg-gray-100 text-gray-600"
                          >
                            #{tag}
                          </span>
                        ))}
                        {r.tags.length > 3 && (
                          <span className="inline-flex px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-gray-50 text-gray-400">
                            +{r.tags.length - 3}
                          </span>
                        )}
                      </div>
                    </div>

                  </div>

                  {/* HOVER BOTTOM DRAWER ACTION FOOTER */}
                  <div className="px-5 py-3 border-t border-gray-100 bg-gray-50 flex items-center justify-between text-xs text-gray-400">
                    <span className="flex items-center gap-1 group-hover:text-amber-600 transition-colors">
                      Xem chi tiết & Bản đồ <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => handleOpenEditForm(r, e)}
                        className="p-1 hover:text-amber-600 transition-colors"
                        title="Sửa quán"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => handleDeleteRestaurant(r.id, e)}
                        className="p-1 hover:text-red-600 transition-colors"
                        title="Xoá quán"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                </motion.div>
              );
            })}
          </div>
        )}

      </div>

      {/* FOOTER BRUTALIST & ARCHITECTURAL */}
      <footer className="mt-20 border-t border-gray-200/50 py-10 bg-white">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 text-gray-500 mb-3 text-sm">
            <Utensils className="w-4 h-4 text-amber-500" />
            <span className="font-bold">Hôm Nay Ăn Gì?</span>
            <span>•</span>
            <span>Hỏi Bạn Thân Ăn Chi?</span>
          </div>
          <p className="text-xs text-gray-400 max-w-md mx-auto">
            Ứng dụng hỗ trợ lưu trữ mồi nhắm, quán ăn yêu thích dành cho cạ cứng hữu ích. Dữ liệu lưu trữ cá hân trên thiết bị của riêng bạn (Local Storage).
          </p>
        </div>
      </footer>


      {/* ================= MODAL: SPINNER WHEEL ================= */}
      <AnimatePresence>
        {isWheelOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => { if (!isSpinning) setIsWheelOpen(false); }}
              className="fixed inset-0 bg-black backdrop-blur-sm"
            />

            <div className="flex min-h-full items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative transform overflow-hidden rounded-3xl bg-white p-6 shadow-2xl transition-all max-w-md w-full border border-gray-100 z-10"
              >
                
                {/* Header title */}
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 bg-amber-100 text-amber-700 rounded-lg">
                      <RotateCw className="w-4 h-4 text-amber-600 animate-spin" />
                    </span>
                    <h3 className="font-extrabold text-gray-900 text-base">Vòng Quay Ăn Gì Hôm Nay?</h3>
                  </div>
                  <button
                    onClick={() => setIsWheelOpen(false)}
                    disabled={isSpinning}
                    className="p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 disabled:opacity-50"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="text-center py-4 bg-gray-50 rounded-2xl mb-6">
                  <p className="text-xs text-gray-500 font-medium px-4">
                    Chọn ngẫu nhiên từ danh sách <strong className="text-amber-600">{filteredRestaurants.length} quán</strong> đang lọc bên dưới!
                  </p>
                </div>

                {/* THE ROTATING INTERACTIVE WHEEL visual representation */}
                <div className="relative flex flex-col items-center justify-center py-8">
                  
                  {/* Outer glowing frame */}
                  <div className="relative w-64 h-64 rounded-full border-8 border-gray-900 shadow-xl bg-gray-800 flex items-center justify-center overflow-hidden">
                    
                    {/* Inside wheel segment rotating */}
                    <motion.div
                      style={{ rotate: spinDeg }}
                      transition={{ duration: 4, ease: [0.15, 0.85, 0.35, 1] }} 
                      className="absolute inset-0 w-full h-full rounded-full bg-amber-500 flex items-center justify-center overflow-hidden"
                    >
                      {/* Segment partitions */}
                      {filteredRestaurants.map((res, idx) => {
                        const deg = 360 / Math.max(filteredRestaurants.length, 1);
                        const rotation = idx * deg;
                        return (
                          <div
                            key={res.id}
                            style={{ 
                              transform: `rotate(${rotation}deg)`,
                              transformOrigin: '50% 50%',
                              clipPath: filteredRestaurants.length > 2 ? `polygon(50% 50%, 48% 0, 52% 0)` : undefined, 
                            }}
                            className={`absolute inset-x-0 top-0 h-1/2 origin-bottom border-l border-amber-400/40 opacity-90 ${
                              idx % 2 === 0 ? 'bg-amber-600' : 'bg-orange-500'
                            }`}
                          >
                            <span 
                              style={{ transform: 'translateX(-50%)' }}
                              className="absolute top-4 left-1/2 text-[9px] text-white font-extrabold rotate-90 origin-center whitespace-nowrap overflow-hidden max-w-[90px] text-ellipsis"
                            >
                              {res.name}
                            </span>
                          </div>
                        );
                      })}

                      {/* Fallback pattern for 1-2 elements */}
                      {filteredRestaurants.length <= 2 && (
                        <div className="absolute inset-x-0 inset-y-0 flex items-center justify-center text-xs text-white/80 font-bold px-10 text-center">
                          🎡 {filteredRestaurants.length} lựa chọn
                        </div>
                      )}

                    </motion.div>

                    {/* Central Button Cover */}
                    <div className="absolute w-12 h-12 bg-white rounded-full border-4 border-gray-900 flex items-center justify-center shadow-lg z-20">
                      <div className="w-3 h-3 rounded-full bg-amber-500" />
                    </div>

                  </div>

                  {/* Wheel Pointer Pointer Indicator on top */}
                  <div className="absolute top-5 z-20 -translate-y-1 w-0 h-0 border-l-8 border-r-8 border-t-12 border-t-red-600 border-l-transparent border-r-transparent drop-shadow-md" />

                  {/* Spinning Trigger Button */}
                  <div className="mt-8">
                    <button
                      onClick={handleStartSpin}
                      disabled={isSpinning}
                      className="px-8 py-3.5 bg-gradient-to-r from-gray-900 to-black text-white hover:from-amber-600 hover:to-orange-600 text-sm font-extrabold rounded-xl shadow-lg transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2"
                    >
                      <RotateCw className={`w-4 h-4 ${isSpinning ? 'animate-spin' : ''}`} />
                      <span>{isSpinning ? 'Đang xoay ngon mắt...' : 'XOAY NGAY CHỐT MÓN!'}</span>
                    </button>
                  </div>

                </div>

                {/* SPIN RESULT PRESENTATION */}
                <AnimatePresence>
                  {wheelResult && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9, y: 10 }}
                      className="bg-amber-50 rounded-2xl p-4 border border-amber-200 text-center"
                    >
                      <span className="text-[10px] font-extrabold text-amber-700 bg-amber-100 px-3 py-1 rounded-full uppercase tracking-widest block w-max mx-auto mb-2">
                        🎉 ĐÃ CHỌN ĐƯỢC QUÁN ĂN!
                      </span>
                      <h4 className="font-extrabold text-gray-900 text-lg mb-1">{wheelResult.name}</h4>
                      <p className="text-xs text-gray-500 mb-3 flex items-center justify-center gap-1">
                        <MapPin className="w-3 h-3 text-amber-500" /> {wheelResult.address}
                      </p>
                      
                      <div className="bg-white rounded-xl p-3 border border-amber-100 text-left mb-4">
                        <div className="text-xs text-gray-500 font-semibold mb-1">Món ngon làm nên thương hiệu:</div>
                        <div className="text-xs text-gray-900 font-bold">🌟 {wheelResult.recommendedDishes || 'Tất cả các món'}</div>
                        <div className="text-[11px] text-gray-400 mt-1">Khoảng giá: {wheelResult.priceRange}</div>
                      </div>

                      <div className="flex gap-2 justify-center">
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(`Quán được chọn ngẫu nhiên: ${wheelResult.name} - ${wheelResult.address}`);
                            showToast('Đã copy tên và địa chỉ quán ăn ✨');
                          }}
                          className="px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 active:scale-95 transition-all"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          Copy tên
                        </button>
                        <a
                          href={wheelResult.googleMapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(wheelResult.name + ' ' + wheelResult.address)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-4 py-2 bg-amber-600 text-white hover:bg-amber-750 rounded-lg text-xs font-semibold flex items-center gap-1.5 active:scale-95 transition-all"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          Chỉ đường Maps
                        </a>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>


      {/* ================= MODAL: ADD / EDIT RESTAURANT ================= */}
      <AnimatePresence>
        {isAddFormOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddFormOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            />

            <div className="flex min-h-full items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative transform overflow-hidden rounded-3xl bg-white p-6 shadow-2xl border border-gray-100 max-w-lg w-full z-10"
              >
                
                {/* Header */}
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
                  <h3 className="font-extrabold text-gray-900 text-lg">
                    {editingRestaurant ? `Sửa Quán "${editingRestaurant.name}"` : 'Thêm Quán Ăn Tự Thu Thập 📝'}
                  </h3>
                  <button
                    onClick={() => setIsAddFormOpen(false)}
                    className="p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Form Input */}
                <form onSubmit={handleFormSubmit} className="space-y-4 max-h-[75vh] overflow-y-auto pr-2 pb-2">
                  
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Tên quán ăn *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Papa Lee's, Bún bò gánh, Phở Hùng..."
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 border border-transparent rounded-xl focus:border-amber-500 focus:bg-white text-sm outline-none transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Phân khúc *</label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value as CategoryType })}
                        className="w-full px-3 py-2.5 bg-gray-50 border border-transparent rounded-xl focus:border-amber-500 focus:bg-white text-sm outline-none transition-all"
                      >
                        <option value="Bình dân">Bình dân</option>
                        <option value="Hơi đắt đắt">Hơi đắt đắt</option>
                        <option value="Quán bia">Quán bia</option>
                        <option value="Ăn chơi chơi">Ăn chơi chơi</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Xếp hạng giá *</label>
                      <select
                        value={formData.priceLevel}
                        onChange={(e) => setFormData({ ...formData, priceLevel: Number(e.target.value) as 1 | 2 | 3 | 4 })}
                        className="w-full px-3 py-2.5 bg-gray-50 border border-transparent rounded-xl focus:border-amber-500 focus:bg-white text-sm outline-none transition-all"
                      >
                        <option value={1}>₫ (Rất bình dân / Sinh viên)</option>
                        <option value={2}>₫₫ (Vừa tầm trung bình)</option>
                        <option value={3}>₫₫₫ (Khá đắt tiền)</option>
                        <option value={4}>₫₫₫₫ (Sang trọng đắt đỏ)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Địa chỉ quán ăn *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 15 Hẻm 12 CMT8, Quận 3"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 border border-transparent rounded-xl focus:border-amber-500 focus:bg-white text-sm outline-none transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Khoảng giá ước tính</label>
                      <input
                        type="text"
                        placeholder="e.g. 40.000đ - 100.000đ"
                        value={formData.priceRange}
                        onChange={(e) => setFormData({ ...formData, priceRange: e.target.value })}
                        className="w-full px-4 py-2.5 bg-gray-50 border border-transparent rounded-xl focus:border-amber-500 focus:bg-white text-sm outline-none transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Hình ảnh món (Link Unsplash)</label>
                      <input
                        type="url"
                        placeholder="Dán link ảnh hoặc để trống tự sinh"
                        value={formData.image}
                        onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                        className="w-full px-4 py-2.5 bg-gray-50 border border-transparent rounded-xl focus:border-amber-500 focus:bg-white text-sm outline-none transition-all text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Món ngon tâm đắc (khuyên dùng)</label>
                    <input
                      type="text"
                      placeholder="e.g. Há cảo tôm chiên, Mì trộn sa tế XO cay..."
                      value={formData.recommendedDishes}
                      onChange={(e) => setFormData({ ...formData, recommendedDishes: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 border border-transparent rounded-xl focus:border-amber-500 focus:bg-white text-sm outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Mô tả tóm tắt</label>
                    <textarea
                      rows={2}
                      placeholder="Chia sẻ sơ bộ cảm nhận của bạn về không gian, món ăn, vị trí của quán..."
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 border border-transparent rounded-xl focus:border-amber-500 focus:bg-white text-sm outline-none resize-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Tags phân loại (Cách nhau bằng dấu phẩy)</label>
                    <input
                      type="text"
                      placeholder="e.g. Hàn Quốc, Nướng, Máy Lạnh, Nhậu, Phố Cổ"
                      value={formData.tagsString}
                      onChange={(e) => setFormData({ ...formData, tagsString: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 border border-transparent rounded-xl focus:border-amber-500 focus:bg-white text-sm outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Ghi chú cá nhân của tụi mình</label>
                    <textarea
                      rows={2}
                      placeholder="Dành riêng ghi nhớ kỷ niệm của hội bạn..."
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 border border-transparent rounded-xl focus:border-amber-500 focus:bg-white text-sm outline-none resize-none transition-all"
                    />
                  </div>

                  <div className="pt-4 flex gap-3 justify-end">
                    <button
                      type="button"
                      onClick={() => setIsAddFormOpen(false)}
                      className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
                    >
                      Huỷ bỏ
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-amber-600 text-white hover:bg-amber-700 text-xs font-bold rounded-xl transition-all shadow-md cursor-pointer"
                    >
                      {editingRestaurant ? 'Cập Nhật' : 'Lưu Quán 💾'}
                    </button>
                  </div>

                </form>

              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>


      {/* ================= MODAL: RESTAURANT DETAIL VIEW ================= */}
      <AnimatePresence>
        {selectedRestaurant && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedRestaurant(null)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />

            <div className="flex min-h-full items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative transform overflow-hidden rounded-3xl bg-white shadow-2xl border border-gray-100 max-w-xl w-full z-10"
              >
                {/* Top Image Splash */}
                <div className="relative h-60 w-full bg-gray-100">
                  <img
                    src={selectedRestaurant.image}
                    alt={selectedRestaurant.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />
                  
                  {/* Close button inside image */}
                  <button
                    onClick={() => setSelectedRestaurant(null)}
                    className="absolute top-4 right-4 p-2 rounded-full bg-black/40 text-white hover:bg-black/60 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>

                  {/* Header overlay on image */}
                  <div className="absolute bottom-5 left-5 right-5 text-white">
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500 text-white uppercase tracking-wider mb-2">
                      {selectedRestaurant.category}
                    </span>
                    <h2 className="text-2xl font-extrabold text-white leading-tight">
                      {selectedRestaurant.name}
                    </h2>
                  </div>
                </div>

                {/* Body Content Details */}
                <div className="p-6 space-y-6">
                  
                  {/* Quick Info Grid */}
                  <div className="grid grid-cols-2 gap-4 border-b border-gray-100 pb-4 text-sm">
                    <div>
                      <div className="text-xs text-gray-400 font-bold uppercase mb-0.5">Mức Giá Ăn</div>
                      <div className="font-extrabold text-orange-600 flex items-center gap-1">
                        <Coins className="w-4 h-4" />
                        <span>{selectedRestaurant.priceRange}</span>
                      </div>
                      <div className="text-[11px] text-gray-400 font-medium">({getPriceLabel(selectedRestaurant.priceLevel)})</div>
                    </div>

                    <div>
                      <div className="text-xs text-gray-400 font-bold uppercase mb-0.5">Xếp hạng túi tiền</div>
                      <div className="font-mono text-xs text-gray-500 pt-0.5 font-bold">
                        {getPriceIcons(selectedRestaurant.priceLevel)}
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Mô tả quán ngon</h4>
                    <p className="text-sm text-gray-600 leading-relaxed bg-gray-50 p-3.5 rounded-2xl border border-gray-100">
                      {selectedRestaurant.description}
                    </p>
                  </div>

                  {/* Recommended food highlighted */}
                  {selectedRestaurant.recommendedDishes && (
                    <div className="bg-amber-50/60 rounded-2xl p-4 border border-amber-100/50">
                      <h4 className="text-xs font-extrabold text-amber-800 uppercase tracking-wider mb-1.5">🌟 Món đặc trưng nhất định phải ăn:</h4>
                      <p className="text-sm text-amber-950 font-bold">
                        {selectedRestaurant.recommendedDishes}
                      </p>
                    </div>
                  )}

                  {/* Maps & Address */}
                  <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Địa chỉ & Định vị liên hệ</h4>
                    <div className="flex items-center gap-3 bg-gray-50 p-3.5 rounded-2xl border border-gray-100 flex-wrap sm:flex-nowrap">
                      <div className="flex items-center gap-2 text-sm text-gray-700 font-medium truncate flex-1">
                        <MapPin className="text-amber-500 w-5 h-5 shrink-0" />
                        <span className="truncate">{selectedRestaurant.address}</span>
                      </div>
                      
                      <div className="flex items-center gap-2 gap-shrink-0 w-full sm:w-auto justify-end">
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(selectedRestaurant.address);
                            showToast('Đã copy địa chỉ thành công 👌');
                          }}
                          title="Copy địa chỉ"
                          className="p-2 bg-white hover:bg-gray-100 text-gray-600 border border-gray-200 rounded-lg text-xs font-semibold active:scale-95 transition-all"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <a
                          href={selectedRestaurant.googleMapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedRestaurant.name + ' ' + selectedRestaurant.address)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 active:scale-95 transition-all"
                        >
                          <ExternalLink className="w-4 h-4" />
                          Xem bản đồ
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Notes / Memories */}
                  {selectedRestaurant.notes && (
                    <div>
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">📒 Kỷ niệm / Ghi chú bàn tròn tụi mình</h4>
                      <p className="text-sm text-amber-950/85 italic bg-amber-50/30 p-3.5 rounded-2xl border border-amber-100/30">
                        "{selectedRestaurant.notes}"
                      </p>
                    </div>
                  )}

                  {/* Dynamic Tags list */}
                  <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Gắn thẻ phong vị</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedRestaurant.tags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 text-xs font-medium bg-gray-100 text-gray-600 rounded-full"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Button bar actions */}
                  <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                    <button
                      onClick={() => handleToggleShortlist(selectedRestaurant.id)}
                      className={`px-5 py-2.5 text-xs font-bold rounded-xl active:scale-95 transition-all flex items-center gap-1.5 ${
                        shortlist.includes(selectedRestaurant.id)
                          ? 'bg-amber-500 text-white'
                          : 'bg-amber-50 text-amber-700 border border-amber-100 hover:bg-amber-100'
                      }`}
                    >
                      <Calendar className="w-4 h-4" />
                      <span>{shortlist.includes(selectedRestaurant.id) ? 'Bỏ Ghim Khỏi Nhóm' : 'Ghim Đề Xuất Đi Ăn'}</span>
                    </button>

                    <div className="flex gap-2">
                      <button
                        onClick={(e) => {
                          setSelectedRestaurant(null);
                          handleOpenEditForm(selectedRestaurant, e);
                        }}
                        className="p-2 text-gray-500 hover:text-amber-600 bg-gray-50 hover:bg-gray-100 rounded-xl transition-all"
                        title="Chỉnh sửa thông tin"
                      >
                        <Edit3 className="w-5 h-5" />
                      </button>
                      <button
                        onClick={(e) => {
                          setSelectedRestaurant(null);
                          handleDeleteRestaurant(selectedRestaurant.id, e);
                        }}
                        className="p-2 text-gray-500 hover:text-red-600 bg-gray-50 hover:bg-gray-100 rounded-xl transition-all"
                        title="Xoá quán"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                </div>

              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>


    </div>
  );
}
