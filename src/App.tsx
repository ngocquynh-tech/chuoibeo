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

// Cat assets
import catFolder from './assets/cat_folder.jpg';
import catYawn from './assets/cat_yawn.jpg';
import catBag from './assets/cat_bag.jpg';
import catWatermelon from './assets/cat_watermelon.jpg';
import catYarn from './assets/cat_yarn.jpg';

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

  // Mascot meow bubble text
  const [mascotBubble, setMascotBubble] = useState<string | null>(null);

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

    let textTemplate = `💬 CHUỐI BÉO GỢI Ý HẸN GẶP ĂN UỐNG! 🐱🍔🍕🍻\nAlo alo lũ sen thân thiết ơi! Bé mèo Chuối vừa lướt danh sách quán ngon tụi mình hay ghé, đề xuất mấy quán siêu ngon hợp rơ cho hôm nay nè. Xem và bình chọn lẹ nha:\n\n`;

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

    textTemplate += `🐾 Mèo Chuối béo vote rồi, các sen chốt nhanh đi rồi đi ăn nhen! Chốt lẹ bay ơi!`;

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

  // Map category to styles/colors (Pastel palette compatible with Hello Kitty theme)
  const getCategoryStyles = (category: CategoryType) => {
    switch (category) {
      case 'Bình dân':
        return {
          bg: 'bg-pink-50 text-pink-700 border-pink-100',
          badge: 'bg-pink-500',
          accent: 'pink',
          icon: Coins
        };
      case 'Hơi đắt đắt':
        return {
          bg: 'bg-sky-50 text-sky-700 border-sky-100',
          badge: 'bg-sky-500',
          accent: 'sky',
          icon: Sparkles
        };
      case 'Quán bia':
        return {
          bg: 'bg-purple-50 text-purple-700 border-purple-100',
          badge: 'bg-purple-500',
          accent: 'purple',
          icon: Beer
        };
      case 'Ăn chơi chơi':
        return {
          bg: 'bg-emerald-50 text-emerald-700 border-emerald-100',
          badge: 'bg-emerald-500',
          accent: 'emerald',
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

  // Mascot dialogue generator
  const handleMascotClick = () => {
    const quotes = [
      "Sen ơi đói chưa? Quay vòng quay chốt món đi! 🎡",
      "Hôm nay cho Chuối ăn cá hay ăn gì đây sen? 🐠",
      "Đi ăn nhớ mang quà về cho Chuối béo nhen! 🐱",
      "Meo meo... Quán này ngon nè sen ơi! 🐾",
      "Trùm cuối chốt đơn chính là Chuối béo! 👑",
      "Thèm pate quá đi sen ơi... 🥫",
      "Bấm nút rủ rê lũ bạn đi ăn thôi! 🍻"
    ];
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    setMascotBubble(randomQuote);
    showToast("Chuối béo meo meo! 🐾");
    setTimeout(() => {
      setMascotBubble(null);
    }, 4000);
  };

  return (
    <div className="min-h-screen text-slate-800 font-sans pb-20 relative overflow-x-hidden">
      
      {/* Toast Alert */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-sm px-6 py-3 rounded-full flex items-center gap-3 shadow-xl backdrop-blur-md"
            id="toast-notification"
          >
            <div className="w-2 h-2 rounded-full bg-pink-400 animate-pulse" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FLOATING REAL CAT STICKERS SCATTERED IN THE BACKGROUND */}
      <div className="absolute top-[12%] left-[-40px] sm:left-[1%] rotate-[-12deg] z-0 opacity-85 hover:opacity-100 hover:rotate-[-4deg] transition-all duration-300 pointer-events-auto hidden md:block select-none bg-white p-2.5 pb-5 rounded-2xl shadow-xl border-4 border-white max-w-[130px] hover-wobble">
        <img src={catYarn} alt="Chuối béo nghịch len" className="w-24 h-24 object-cover rounded-xl" />
        <p className="font-bold text-center text-[9px] text-pink-500 mt-1.5 font-mono">Chuối béo 🐾</p>
      </div>
      <div className="absolute top-[32%] right-[-40px] sm:right-[1%] rotate-[15deg] z-0 opacity-85 hover:opacity-100 hover:rotate-[4deg] transition-all duration-300 pointer-events-auto hidden lg:block select-none bg-white p-2.5 pb-5 rounded-2xl shadow-xl border-4 border-white max-w-[130px] hover-wobble">
        <img src={catFolder} alt="Chuối béo ngồi học" className="w-24 h-24 object-cover rounded-xl" />
        <p className="font-bold text-center text-[9px] text-sky-500 mt-1.5 font-mono">Check code 💻</p>
      </div>
      <div className="absolute top-[58%] left-[-45px] sm:left-[1.5%] rotate-[-8deg] z-0 opacity-85 hover:opacity-100 hover:rotate-[2deg] transition-all duration-300 pointer-events-auto hidden lg:block select-none bg-white p-2.5 pb-5 rounded-2xl shadow-xl border-4 border-white max-w-[130px] hover-wobble">
        <img src={catBag} alt="Chuối béo nằm lười" className="w-24 h-24 object-cover rounded-xl" />
        <p className="font-bold text-center text-[9px] text-pink-500 mt-1.5 font-mono">Nằm lười 😴</p>
      </div>
      <div className="absolute top-[78%] right-[-40px] sm:right-[2%] rotate-[-15deg] z-0 opacity-85 hover:opacity-100 hover:rotate-[-5deg] transition-all duration-300 pointer-events-auto hidden md:block select-none bg-white p-2.5 pb-5 rounded-2xl shadow-xl border-4 border-white max-w-[130px] hover-wobble">
        <img src={catWatermelon} alt="Chuối béo dưa hấu" className="w-24 h-24 object-cover rounded-xl" />
        <p className="font-bold text-center text-[9px] text-sky-500 mt-1.5 font-mono">Watermelon 🍉</p>
      </div>

      {/* MAIN CONTAINER */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 relative z-10">
        
        {/* APP BRAND HEADER */}
        <header className="flex flex-col md:flex-row md:items-center md:justify-between py-6 border-b border-pink-100/50 mb-10 gap-6 relative">
          <div className="flex items-start gap-4">
            <span className="p-0.5 bg-gradient-to-r from-pink-400 to-sky-400 rounded-2xl shadow-lg inline-flex items-center justify-center animate-pulse shrink-0 relative hover-wobble">
              <img 
                src={catWatermelon} 
                alt="Chuối béo dưa hấu" 
                className="w-14 h-14 object-cover rounded-[14px] border-2 border-white"
              />
              <span className="absolute -top-2 -right-2 bg-pink-500 text-white rounded-full text-[9px] font-bold px-1 py-0.5 shadow-md">Cute!</span>
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                  Chuối Béo <span className="text-pink-500 relative inline-block">
                    Ăn Gì? 🐱
                    <svg className="absolute left-0 bottom-0 w-full h-1.5 text-sky-300" viewBox="0 0 100 10" preserveAspectRatio="none">
                      <path d="M0,5 Q50,11 100,5" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" />
                    </svg>
                  </span>
                </h1>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-pink-100 text-pink-700 border border-pink-200">
                  Saigon Cat Suggester 🐾
                </span>
              </div>
              <p className="mt-1.5 text-slate-500 text-sm max-w-xl">
                Cùng bé mèo Chuối giải cứu những buổi hẹn hò ăn uống của hội bạn thân. Chọn quán ngon, xoay vòng quay ngẫu nhiên và copy tin nhắn rủ rê siêu tốc!
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 relative">
            {/* Decider feature button */}
            <button
              onClick={handleOpenWheel}
              id="spin-decision-btn"
              className="flex items-center gap-2 px-5 py-3.5 bg-gradient-to-r from-pink-400 to-sky-400 text-white rounded-2xl shadow-md hover:from-pink-500 hover:to-sky-500 transition-all font-semibold hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-pink-400/50 active:scale-95 cursor-pointer relative z-10"
            >
              <Sparkles className="w-5 h-5 animate-pulse" />
              <span>Vòng Quay Ngẫu Nhiên 🎡</span>
            </button>

            {/* Insertion Button */}
            <button
              onClick={handleOpenAddForm}
              id="add-restaurant-btn"
              className="flex items-center gap-2 px-5 py-3.5 bg-slate-955 bg-slate-900 text-white rounded-2xl hover:bg-slate-800 transition-all font-semibold shadow-md active:scale-95 cursor-pointer"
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
              className="overflow-hidden mb-12 relative"
              id="meetup-shortlist-panel"
            >
              {/* Scrapbook Notebook Style Container */}
              <div className="paper-grid rounded-3xl p-6 relative shadow-md">
                
                {/* Washi tapes holding the notebook page */}
                <div className="absolute top-[-10px] left-[10%] w-24 h-5 washi-tape-pink rotate-[-3deg] z-20 border-b border-pink-200/20" />
                <div className="absolute top-[-10px] right-[10%] w-24 h-5 washi-tape-blue rotate-[4deg] z-20 border-b border-sky-200/20" />
                
                {/* Cute corner cat sticker */}
                <div className="absolute bottom-[-15px] right-[5%] z-25 max-w-[65px] rotate-[-5deg] hover-wobble pointer-events-auto">
                  <img src={catWatermelon} alt="Sticker" className="w-12 h-12 object-cover rounded-full border-4 border-white shadow-md" />
                </div>

                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                  <div>
                    <div className="flex items-center gap-2 text-pink-800 font-bold mb-1">
                      <Calendar className="w-5 h-5 text-pink-500" />
                      <h3 className="text-lg">Danh Sách Hẹn Hò Ăn Uống Hôm Nay ({shortlist.length})</h3>
                    </div>
                    <p className="text-xs text-slate-500 max-w-2xl">
                      Bạn đã ghim các quán này cho cuộc hẹn hôm nay. Hãy sao chép tin nhắn mồi chài được biên soạn tự động gửi vào nhóm Zalo/Telegram/Messenger của hội bạn thân để chốt đơn!
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-3 w-full lg:w-auto shrink-0 justify-end relative z-10">
                    <button
                      onClick={handleClearShortlist}
                      className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-red-600 transition-colors bg-white rounded-xl border border-pink-100 shadow-sm cursor-pointer"
                    >
                      Xoá hết ({shortlist.length})
                    </button>
                    
                    <button
                      onClick={handleCopyShortlistText}
                      id="copy-shortlist-btn"
                      className="flex items-center gap-2 px-5 py-2.5 bg-pink-400 text-white text-sm font-bold rounded-2xl hover:bg-pink-500 transition-all shadow-md active:scale-95 cursor-pointer"
                    >
                      <Copy className="w-4 h-4" />
                      <span>Copy Tin Nhắn Rủ Rê 💬</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 mt-5 relative z-10">
                  {restaurants.filter(r => shortlist.includes(r.id)).map(r => {
                    return (
                      <motion.div
                        key={r.id}
                        layout
                        className="bg-white border border-pink-100 rounded-2xl p-2.5 flex items-center gap-3 shadow-sm hover:border-pink-200 transition-all"
                      >
                        <img 
                          src={r.image} 
                          alt={r.name} 
                          className="w-10 h-10 rounded-lg object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <div className="font-bold text-xs text-slate-900">{r.name}</div>
                          <div className="flex items-center gap-2 text-[10px] text-slate-500">
                            <span className="flex items-center gap-0.5"><MapPin className="w-2.5 h-2.5" /> {r.address.split(',')[0]}</span>
                            <span>•</span>
                            <span className="text-pink-500 font-bold">{r.priceRange}</span>
                          </div>
                        </div>
                        <button
                          onClick={(e) => handleToggleShortlist(r.id, e)}
                          title="Gỡ khỏi danh sách"
                          className="p-1 text-slate-400 hover:text-red-500 rounded-full hover:bg-slate-50 transition-colors cursor-pointer"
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
        <section className="paper-grid rounded-3xl shadow-sm p-6 mb-12 relative" id="filtering-section">
          
          {/* Washi tapes holding filters page */}
          <div className="absolute top-[-10px] left-[40%] w-28 h-5 washi-tape-blue rotate-[2deg] z-20 opacity-90" />
          
          {/* Cute Cat sticker overlapping filter edge */}
          <div className="absolute top-[-20px] left-[2%] z-20 max-w-[60px] rotate-[-8deg] hover-wobble pointer-events-auto">
            <img src={catYarn} alt="Sticker" className="w-10 h-10 object-cover rounded-full border-4 border-white shadow-md" />
          </div>

          <div className="flex flex-col gap-6 relative z-10">
            
            {/* SEARCH AND TOGGLE */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="relative md:col-span-8">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-450 text-slate-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Tìm tên quán, món ăn đề xuất, địa chỉ hoặc từ khoá (sủi cảo, nướng, bia, lẩu...)"
                  value={filters.searchQuery}
                  onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
                  id="restaurant-search-input"
                  className="w-full pl-12 pr-4 py-3.5 bg-white border border-pink-100 rounded-2xl focus:ring-2 focus:ring-pink-300 focus:border-pink-300 transition-all text-sm outline-none placeholder:text-slate-400"
                />
                {filters.searchQuery && (
                  <button
                    onClick={() => setFilters({ ...filters, searchQuery: '' })}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Favorites Filter Toggle */}
              <button
                onClick={() => setFilters({ ...filters, isFavoriteOnly: !filters.isFavoriteOnly })}
                id="favorites-toggle-btn"
                className={`py-3 px-4 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-all md:col-span-4 cursor-pointer border shadow-sm ${
                  filters.isFavoriteOnly 
                    ? 'bg-pink-100 text-pink-700 border-pink-200' 
                    : 'bg-white text-slate-600 border-pink-50 hover:bg-slate-50'
                }`}
              >
                <Heart className={`w-4 h-4 ${filters.isFavoriteOnly ? 'fill-pink-500 text-pink-500' : ''}`} />
                <span>Chỉ hiện Yêu Thích ({restaurants.filter(r => r.isFavorite).length})</span>
              </button>
            </div>

            {/* CATEGORY RAIL */}
            <div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Tìm quán ngon theo gu ẩm thực 🐾</div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setFilters({ ...filters, category: 'All' })}
                  id="filter-cat-all"
                  className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border shadow-sm ${
                    filters.category === 'All'
                      ? 'bg-slate-900 text-white border-transparent'
                      : 'bg-white text-slate-600 border-pink-50 hover:bg-slate-50'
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
                      className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border shadow-sm ${
                        isActive
                          ? `${styles.bg} border-2 border-current font-extrabold`
                          : 'bg-white text-slate-600 border-pink-50 hover:bg-slate-50'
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
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-pink-100/30 pt-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Mức giá:</span>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => setFilters({ ...filters, priceLevel: 'All' })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border shadow-sm ${
                      filters.priceLevel === 'All' ? 'bg-pink-100 text-pink-700 border-pink-200 font-extrabold' : 'bg-white text-slate-600 border-pink-50 hover:bg-slate-50'
                    }`}
                  >
                    Tất cả
                  </button>
                  {([1, 2, 3, 4] as (1 | 2 | 3 | 4)[]).map(lvl => (
                    <button
                      key={lvl}
                      onClick={() => setFilters({ ...filters, priceLevel: lvl })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer border shadow-sm ${
                        filters.priceLevel === lvl 
                          ? 'bg-pink-400 text-white border-transparent font-extrabold' 
                          : 'bg-white text-slate-600 border-pink-50 hover:bg-slate-50'
                      }`}
                      title={getPriceLabel(lvl)}
                    >
                      {getPriceIcons(lvl)} ({restaurants.filter(r => r.priceLevel === lvl).length})
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Summary counter info */}
              <div className="text-xs text-slate-505 text-slate-500 font-medium">
                Tìm thấy <span className="font-bold text-pink-500 text-sm">{filteredRestaurants.length}</span> / {restaurants.length} quán phù hợp
              </div>
            </div>

          </div>
        </section>

        {/* MAIN CARDS GRID - REDESIGNED AS POLAROID SHOT PHOTO PRINTS */}
        {filteredRestaurants.length === 0 ? (
          <div className="bg-white rounded-3xl border border-pink-50 p-16 text-center shadow-sm max-w-lg mx-auto my-12 relative">
            <div className="absolute top-[-10px] left-[40%] w-24 h-4 washi-tape-pink rotate-[-3deg]" />
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
              <HeartOff className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Không tìm thấy quán nào!</h3>
            <p className="text-sm text-slate-500 mb-6">
              Không có địa điểm nào khớp với cụm từ tìm kiếm hoặc bộ lọc hiện tại của bạn. Bạn hãy thử mở rộng bộ tìm kiếm nhé.
            </p>
            <button
              onClick={() => {
                setFilters({ searchQuery: '', category: 'All', priceLevel: 'All', isFavoriteOnly: false });
                showToast('Đã đặt lại bộ lọc tìm kiếm');
              }}
              className="px-5 py-2.5 bg-slate-900 text-white rounded-2xl text-sm font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Đặt lại tất cả bộ lọc
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8" id="restaurants-grid">
            {filteredRestaurants.map((r, idx) => {
              const styles = getCategoryStyles(r.category);
              const CatIcon = styles.icon;
              const isIncludedInShortlist = shortlist.includes(r.id);
              // Slight random rotations for realistic hand-pasted polaroid look
              const rotationClass = idx % 3 === 0 ? 'hover:rotate-1 rotate-[-1deg]' : idx % 3 === 1 ? 'hover:rotate-[-1deg] rotate-[1deg]' : 'hover:rotate-2 rotate-[0.5deg]';

              return (
                <motion.div
                  key={r.id}
                  layout
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  id={`restaurant-card-${r.id}`}
                  className={`group polaroid-frame p-4 pb-6 rounded-sm transition-all duration-300 flex flex-col cursor-pointer hover:shadow-2xl hover:scale-[1.01] relative ${rotationClass}`}
                  onClick={() => setSelectedRestaurant(r)}
                >
                  
                  {/* Washi tape chéo dán chóp ảnh */}
                  <div className={`absolute -top-3.5 left-1/2 -translate-x-1/2 w-20 h-5 z-20 opacity-85 ${idx % 2 === 0 ? 'washi-tape-pink rotate-[-2deg]' : 'washi-tape-blue rotate-[2deg]'}`} />

                  {/* POLAROID IMAGE HEADER */}
                  <div className="relative h-48 overflow-hidden bg-slate-50 border border-slate-200/60 rounded-sm">
                    <img
                      src={r.image}
                      alt={r.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-all duration-500 ease-out"
                    />
                    
                    {/* Dark gradient overlap */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10" />

                    {/* Category pill Top-Left */}
                    <div className="absolute top-3 left-3">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-white shadow-md ${styles.badge}`}>
                        <CatIcon className="w-3 h-3" />
                        {r.category}
                      </span>
                    </div>

                    {/* Price level Bottom-Left */}
                    <div className="absolute bottom-3 left-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] font-bold bg-black/60 text-pink-200 backdrop-blur-subtle">
                        <Coins className="w-3 h-3 mr-1" />
                        {r.priceRange} ({getPriceIcons(r.priceLevel)})
                      </span>
                    </div>

                    {/* Favorite heart Top-Right */}
                    <button
                      onClick={(e) => handleToggleFavorite(r.id, e)}
                      id={`favorite-btn-${r.id}`}
                      className="absolute top-3 right-3 p-2 rounded-full bg-white/95 text-slate-500 hover:text-pink-650 hover:scale-110 active:scale-95 transition-all shadow-md cursor-pointer z-10"
                      title={r.isFavorite ? "Gỡ khỏi Yêu thích" : "Yêu thích"}
                    >
                      <Heart className={`w-3.5 h-3.5 ${r.isFavorite ? 'fill-pink-500 text-pink-500' : ''}`} />
                    </button>
                    
                    {/* Planner Shortlist Toggle Bottom-Right */}
                    <button
                      onClick={(e) => handleToggleShortlist(r.id, e)}
                      id={`shortlist-btn-${r.id}`}
                      className={`absolute bottom-3 right-3 p-2 rounded-xl text-[10px] font-bold transition-all shadow-md active:scale-95 flex items-center gap-1 cursor-pointer z-10 ${
                        isIncludedInShortlist
                          ? 'bg-pink-400 text-white'
                          : 'bg-white/95 text-pink-600 hover:bg-pink-50'
                      }`}
                      title={isIncludedInShortlist ? "Đã ghim đề xuất" : "Ghim rủ bạn bè"}
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{isIncludedInShortlist ? "Đã Chọn" : "Rủ Ăn"}</span>
                    </button>
                  </div>

                  {/* POLAROID BODY WRITTEN TEXT CAPTION */}
                  <div className="pt-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-extrabold text-base text-slate-900 group-hover:text-pink-500 transition-colors line-clamp-1 font-sans">
                          {r.name}
                        </h3>
                      </div>

                      <p className="text-xs text-slate-500 line-clamp-2 mb-3.5 leading-relaxed">
                        {r.description}
                      </p>

                      {/* Recommended Dish Section */}
                      {r.recommendedDishes && (
                        <div className="bg-pink-50/40 rounded-xl p-2.5 mb-3 border border-pink-100/30">
                          <span className="text-[9px] font-bold text-pink-700 uppercase tracking-wider block mb-0.5">Món tâm đắc nhất:</span>
                          <span className="text-xs text-pink-950 font-bold line-clamp-1">⭐ {r.recommendedDishes}</span>
                        </div>
                      )}
                    </div>

                    <div>
                      {/* Address bar */}
                      <div className="flex items-center gap-2 text-[11px] text-slate-500 mb-3 bg-slate-50 p-2 rounded-xl border border-slate-100">
                        <MapPin className="text-sky-400 w-3 h-3 shrink-0" />
                        <span className="truncate" title={r.address}>{r.address}</span>
                      </div>

                      {/* Display Tags */}
                      <div className="flex flex-wrap gap-1 pt-2 border-t border-slate-100">
                        {r.tags.slice(0, 3).map((tag, idx) => (
                          <span
                            key={idx}
                            className="inline-flex px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-slate-100 text-slate-500"
                          >
                            #{tag}
                          </span>
                        ))}
                        {r.tags.length > 3 && (
                          <span className="inline-flex px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-slate-50 text-slate-400">
                            +{r.tags.length - 3}
                          </span>
                        )}
                      </div>
                    </div>

                  </div>

                  {/* ACTION FOOTER */}
                  <div className="pt-3 mt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="flex items-center gap-0.5 group-hover:text-pink-500 transition-colors font-bold">
                      Xem & Bản đồ <ChevronRight className="w-3 h-3" />
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={(e) => handleOpenEditForm(r, e)}
                        className="p-1 hover:text-pink-500 transition-colors cursor-pointer"
                        title="Sửa quán"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => handleDeleteRestaurant(r.id, e)}
                        className="p-1 hover:text-red-600 transition-colors cursor-pointer"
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

      {/* FOOTER */}
      <footer className="mt-20 border-t border-pink-100/50 py-10 bg-white relative z-10">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 text-slate-500 mb-3 text-sm">
            <img 
              src={catWatermelon} 
              alt="Chuối béo" 
              className="w-6 h-6 object-cover rounded-full border border-pink-200"
            />
            <span className="font-bold text-pink-500">Chuối Béo Ăn Gì?</span>
            <span>•</span>
            <span>Hỏi Bạn Thân Ăn Chi? 🐾</span>
          </div>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Ứng dụng hỗ trợ lưu trữ mồi nhắm, quán ăn yêu thích dành cho cạ cứng hữu ích. Dữ liệu lưu trữ cá nhân trên thiết bị của riêng bạn (Local Storage).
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
                className="relative transform overflow-hidden rounded-3xl p-6 shadow-2xl transition-all max-w-md w-full paper-grid z-10"
              >
                
                {/* Washi tapes holding the modal page */}
                <div className="absolute top-[-10px] left-[35%] w-28 h-5 washi-tape-pink rotate-[-2deg] z-20" />
                
                {/* Sticker overlapping wheel modal */}
                <div className="absolute top-[-15px] left-3 z-20 max-w-[55px] rotate-[10deg] hover-wobble">
                  <img src={catWatermelon} alt="Sticker" className="w-10 h-10 object-cover rounded-full border-4 border-white shadow-md" />
                </div>

                {/* Header title */}
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-pink-100/30 relative z-10">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 bg-pink-100 text-pink-700 rounded-lg">
                      <RotateCw className="w-4 h-4 text-pink-655 text-pink-600 animate-spin" />
                    </span>
                    <h3 className="font-extrabold text-slate-900 text-base">Vòng Quay Ăn Gì Hôm Nay?</h3>
                  </div>
                  <button
                    onClick={() => setIsWheelOpen(false)}
                    disabled={isSpinning}
                    className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 disabled:opacity-50 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="text-center py-4 bg-white/70 border border-pink-100/30 rounded-2xl mb-6 relative z-10">
                  <p className="text-xs text-slate-500 font-medium px-4">
                    Chọn ngẫu nhiên từ danh sách <strong className="text-pink-500">{filteredRestaurants.length} quán</strong> đang lọc bên dưới!
                  </p>
                </div>

                {/* THE ROTATING INTERACTIVE WHEEL */}
                <div className="relative flex flex-col items-center justify-center py-8 z-10">
                  
                  {/* Outer glowing frame */}
                  <div className="relative w-64 h-64 rounded-full border-8 border-slate-900 shadow-xl bg-slate-800 flex items-center justify-center overflow-hidden">
                    
                    {/* Inside wheel segment rotating */}
                    <motion.div
                      style={{ rotate: spinDeg }}
                      transition={{ duration: 4, ease: [0.15, 0.85, 0.35, 1] }} 
                      className="absolute inset-0 w-full h-full rounded-full bg-pink-400 flex items-center justify-center overflow-hidden"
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
                            className={`absolute inset-x-0 top-0 h-1/2 origin-bottom border-l border-pink-300/40 opacity-90 ${
                              idx % 2 === 0 ? 'bg-pink-400' : 'bg-sky-400'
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
                    <div className="absolute w-12 h-12 bg-white rounded-full border-4 border-slate-900 flex items-center justify-center shadow-lg z-20">
                      <div className="w-3 h-3 rounded-full bg-pink-400" />
                    </div>

                  </div>

                  {/* Wheel Pointer */}
                  <div className="absolute top-5 z-20 -translate-y-1 w-0 h-0 border-l-8 border-r-8 border-t-12 border-t-pink-600 border-l-transparent border-r-transparent drop-shadow-md" />

                  {/* Spinning Trigger Button */}
                  <div className="mt-8">
                    <button
                      onClick={handleStartSpin}
                      disabled={isSpinning}
                      className="px-8 py-3.5 bg-gradient-to-r from-pink-400 to-sky-400 text-white hover:from-pink-500 hover:to-sky-500 text-sm font-extrabold rounded-2xl shadow-lg transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2 cursor-pointer"
                    >
                      <RotateCw className={`w-4 h-4 ${isSpinning ? 'animate-spin' : ''}`} />
                      <span>{isSpinning ? 'Đang xoay...' : 'XOAY NGAY CHỐT MÓN!'}</span>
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
                      className="bg-white/85 rounded-2xl p-4 border border-pink-100/50 text-center relative z-10"
                    >
                      <span className="text-[10px] font-extrabold text-pink-700 bg-pink-50 px-3 py-1 rounded-full uppercase tracking-widest block w-max mx-auto mb-2 border border-pink-100">
                        🎉 ĐÃ CHỌN ĐƯỢC QUÁN ĂN!
                      </span>
                      <h4 className="font-extrabold text-slate-900 text-lg mb-1">{wheelResult.name}</h4>
                      <p className="text-xs text-slate-500 mb-3 flex items-center justify-center gap-1">
                        <MapPin className="w-3 h-3 text-sky-400" /> {wheelResult.address}
                      </p>
                      
                      <div className="bg-white rounded-xl p-3 border border-pink-100/50 text-left mb-4">
                        <div className="text-xs text-slate-500 font-semibold mb-1">Món ngon làm nên thương hiệu:</div>
                        <div className="text-xs text-slate-900 font-bold">🌟 {wheelResult.recommendedDishes || 'Tất cả các món'}</div>
                        <div className="text-[11px] text-slate-400 mt-1">Khoảng giá: {wheelResult.priceRange}</div>
                      </div>

                      <div className="flex gap-2 justify-center">
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(`Quán được chọn ngẫu nhiên: ${wheelResult.name} - ${wheelResult.address}`);
                            showToast('Đã copy tên và địa chỉ quán ăn ✨');
                          }}
                          className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          Copy tên
                        </button>
                        <a
                          href={wheelResult.googleMapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(wheelResult.name + ' ' + wheelResult.address)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-4 py-2 bg-pink-400 text-white hover:bg-pink-500 rounded-xl text-xs font-semibold flex items-center gap-1.5 active:scale-95 transition-all"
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
                className="relative transform overflow-hidden rounded-3xl p-6 shadow-2xl max-w-lg w-full paper-grid z-10"
              >
                
                {/* Washi tapes holding form page */}
                <div className="absolute top-[-10px] left-[35%] w-28 h-5 washi-tape-blue rotate-[2deg] z-20" />
                
                {/* Sticker overlapping corner of the form */}
                <div className="absolute top-[-18px] right-4 z-20 max-w-[55px] rotate-[-5deg] hover-wobble">
                  <img src={catFolder} alt="Sticker" className="w-10 h-10 object-cover rounded-full border-4 border-white shadow-md" />
                </div>

                {/* Header */}
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-pink-100/35 relative z-10">
                  <h3 className="font-extrabold text-slate-900 text-lg">
                    {editingRestaurant ? `Sửa Quán "${editingRestaurant.name}"` : 'Thêm Quán Ngon Vào Sổ Tay 🐱'}
                  </h3>
                  <button
                    onClick={() => setIsAddFormOpen(false)}
                    className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Form Input */}
                <form onSubmit={handleFormSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2 pb-2 relative z-10">
                  
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Tên quán ăn *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Papa Lee's, Bún bò gánh, Phở Hùng..."
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2.5 bg-white border border-pink-100 rounded-xl focus:border-pink-400 focus:ring-2 focus:ring-pink-300 focus:bg-white text-sm outline-none transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Phân khúc *</label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value as CategoryType })}
                        className="w-full px-3 py-2.5 bg-white border border-pink-100 rounded-xl focus:border-pink-400 focus:ring-2 focus:ring-pink-300 focus:bg-white text-sm outline-none transition-all cursor-pointer"
                      >
                        <option value="Bình dân">Bình dân</option>
                        <option value="Hơi đắt đắt">Hơi đắt đắt</option>
                        <option value="Quán bia">Quán bia</option>
                        <option value="Ăn chơi chơi">Ăn chơi chơi</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Xếp hạng giá *</label>
                      <select
                        value={formData.priceLevel}
                        onChange={(e) => setFormData({ ...formData, priceLevel: Number(e.target.value) as 1 | 2 | 3 | 4 })}
                        className="w-full px-3 py-2.5 bg-white border border-pink-100 rounded-xl focus:border-pink-400 focus:ring-2 focus:ring-pink-300 focus:bg-white text-sm outline-none transition-all cursor-pointer"
                      >
                        <option value={1}>₫ (Rất bình dân / Sinh viên)</option>
                        <option value={2}>₫₫ (Vừa tầm trung bình)</option>
                        <option value={3}>₫₫₫ (Khá đắt tiền)</option>
                        <option value={4}>₫₫₫₫ (Sang trọng đắt đỏ)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Địa chỉ quán ăn *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 15 Hẻm 12 CMT8, Quận 3"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className="w-full px-4 py-2.5 bg-white border border-pink-100 rounded-xl focus:border-pink-400 focus:ring-2 focus:ring-pink-300 focus:bg-white text-sm outline-none transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Khoảng giá ước tính</label>
                      <input
                        type="text"
                        placeholder="e.g. 40.000đ - 100.000đ"
                        value={formData.priceRange}
                        onChange={(e) => setFormData({ ...formData, priceRange: e.target.value })}
                        className="w-full px-4 py-2.5 bg-white border border-pink-100 rounded-xl focus:border-pink-400 focus:ring-2 focus:ring-pink-300 focus:bg-white text-sm outline-none transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Hình ảnh món (Link Unsplash)</label>
                      <input
                        type="url"
                        placeholder="Dán link ảnh hoặc để trống tự sinh"
                        value={formData.image}
                        onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                        className="w-full px-4 py-2.5 bg-white border border-pink-100 rounded-xl focus:border-pink-400 focus:ring-2 focus:ring-pink-300 focus:bg-white text-sm outline-none transition-all text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Món ngon tâm đắc (khuyên dùng)</label>
                    <input
                      type="text"
                      placeholder="e.g. Há cảo tôm chiên, Mì trộn sa tế XO cay..."
                      value={formData.recommendedDishes}
                      onChange={(e) => setFormData({ ...formData, recommendedDishes: e.target.value })}
                      className="w-full px-4 py-2.5 bg-white border border-pink-100 rounded-xl focus:border-pink-400 focus:ring-2 focus:ring-pink-300 focus:bg-white text-sm outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Mô tả tóm tắt</label>
                    <textarea
                      rows={2}
                      placeholder="Chia sẻ sơ bộ cảm nhận của bạn về không gian, món ăn, vị trí của quán..."
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full px-4 py-2.5 bg-white border border-pink-100 rounded-xl focus:border-pink-400 focus:ring-2 focus:ring-pink-300 focus:bg-white text-sm outline-none resize-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Tags phân loại (Cách nhau bằng dấu phẩy)</label>
                    <input
                      type="text"
                      placeholder="e.g. Hàn Quốc, Nướng, Máy Lạnh, Nhậu, Phố Cổ"
                      value={formData.tagsString}
                      onChange={(e) => setFormData({ ...formData, tagsString: e.target.value })}
                      className="w-full px-4 py-2.5 bg-white border border-pink-100 rounded-xl focus:border-pink-400 focus:ring-2 focus:ring-pink-300 focus:bg-white text-sm outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Ghi chú cá nhân của tụi mình</label>
                    <textarea
                      rows={2}
                      placeholder="Dành riêng ghi nhớ kỷ niệm của hội bạn..."
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      className="w-full px-4 py-2.5 bg-white border border-pink-100 rounded-xl focus:border-pink-400 focus:ring-2 focus:ring-pink-300 focus:bg-white text-sm outline-none resize-none transition-all"
                    />
                  </div>

                  <div className="pt-4 flex gap-3 justify-end">
                    <button
                      type="button"
                      onClick={() => setIsAddFormOpen(false)}
                      className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer border border-pink-50"
                    >
                      Huỷ bỏ
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-pink-400 text-white hover:bg-pink-500 text-xs font-bold rounded-2xl transition-all shadow-md cursor-pointer"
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
                className="relative transform overflow-hidden rounded-3xl p-5 shadow-2xl max-w-xl w-full paper-grid z-10"
              >
                
                {/* Washi tapes holding detail page */}
                <div className="absolute top-[-10px] left-[35%] w-28 h-5 washi-tape-pink rotate-[-2deg] z-20" />
                
                {/* Sticker overlapping detail view */}
                <div className="absolute bottom-[-10px] left-6 z-25 max-w-[60px] rotate-[15deg] hover-wobble">
                  <img src={catBag} alt="Sticker" className="w-10 h-10 object-cover rounded-full border-4 border-white shadow-md" />
                </div>

                {/* Top Image Splash */}
                <div className="relative h-60 w-full bg-slate-100 rounded-2xl overflow-hidden border border-pink-100/40 relative z-10">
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
                    className="absolute top-4 right-4 p-2 rounded-full bg-black/40 text-white hover:bg-black/60 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>

                  {/* Header overlay on image */}
                  <div className="absolute bottom-5 left-5 right-5 text-white">
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-pink-400 text-white uppercase tracking-wider mb-2">
                      {selectedRestaurant.category}
                    </span>
                    <h2 className="text-2xl font-extrabold text-white leading-tight">
                      {selectedRestaurant.name}
                    </h2>
                  </div>
                </div>

                {/* Body Content Details */}
                <div className="p-4 space-y-5 relative z-10">
                  
                  {/* Quick Info Grid */}
                  <div className="grid grid-cols-2 gap-4 border-b border-pink-100/30 pb-4 text-sm">
                    <div>
                      <div className="text-xs text-slate-400 font-bold uppercase mb-0.5">Mức Giá Ăn</div>
                      <div className="font-extrabold text-pink-500 flex items-center gap-1">
                        <Coins className="w-4 h-4" />
                        <span>{selectedRestaurant.priceRange}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 font-medium">({getPriceLabel(selectedRestaurant.priceLevel)})</div>
                    </div>

                    <div>
                      <div className="text-xs text-slate-400 font-bold uppercase mb-0.5">Xếp hạng túi tiền</div>
                      <div className="font-mono text-xs text-slate-500 pt-0.5 font-bold">
                        {getPriceIcons(selectedRestaurant.priceLevel)}
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Mô tả quán ngon</h4>
                    <p className="text-sm text-slate-600 leading-relaxed bg-white/80 p-3.5 rounded-2xl border border-pink-100/30">
                      {selectedRestaurant.description}
                    </p>
                  </div>

                  {/* Recommended food highlighted */}
                  {selectedRestaurant.recommendedDishes && (
                    <div className="bg-pink-50/50 rounded-2xl p-4 border border-pink-100/50">
                      <h4 className="text-xs font-extrabold text-pink-700 uppercase tracking-wider mb-1.5">🌟 Món đặc trưng nhất định phải ăn:</h4>
                      <p className="text-sm text-pink-950 font-bold">
                        {selectedRestaurant.recommendedDishes}
                      </p>
                    </div>
                  )}

                  {/* Maps & Address */}
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Địa chỉ & Định vị liên hệ</h4>
                    <div className="flex items-center gap-3 bg-white/80 p-3.5 rounded-2xl border border-pink-100/30 flex-wrap sm:flex-nowrap">
                      <div className="flex items-center gap-2 text-sm text-slate-700 font-medium truncate flex-1">
                        <MapPin className="text-sky-400 w-5 h-5 shrink-0" />
                        <span className="truncate">{selectedRestaurant.address}</span>
                      </div>
                      
                      <div className="flex items-center gap-2 gap-shrink-0 w-full sm:w-auto justify-end">
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(selectedRestaurant.address);
                            showToast('Đã copy địa chỉ thành công 👌');
                          }}
                          title="Copy địa chỉ"
                          className="p-2 bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 rounded-xl text-xs font-semibold active:scale-95 transition-all cursor-pointer"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <a
                          href={selectedRestaurant.googleMapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedRestaurant.name + ' ' + selectedRestaurant.address)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-4 py-2 bg-pink-400 hover:bg-pink-500 text-white rounded-2xl text-xs font-bold flex items-center gap-1.5 active:scale-95 transition-all"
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
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">📒 Kỷ niệm / Ghi chú bàn tròn tụi mình</h4>
                      <p className="text-sm text-pink-950/85 italic bg-pink-50/20 p-3.5 rounded-2xl border border-pink-100/20">
                        "{selectedRestaurant.notes}"
                      </p>
                    </div>
                  )}

                  {/* Dynamic Tags list */}
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Gắn thẻ phong vị</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedRestaurant.tags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 text-xs font-medium bg-slate-100 text-slate-600 rounded-full"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Button bar actions */}
                  <div className="pt-4 border-t border-pink-100/30 flex items-center justify-between">
                    <button
                      onClick={() => handleToggleShortlist(selectedRestaurant.id)}
                      className={`px-5 py-2.5 text-xs font-bold rounded-2xl active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer ${
                        shortlist.includes(selectedRestaurant.id)
                          ? 'bg-pink-400 text-white'
                          : 'bg-pink-50 text-pink-600 border border-pink-100 hover:bg-pink-100'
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
                        className="p-2 text-slate-500 hover:text-pink-500 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-all cursor-pointer"
                        title="Chỉnh sửa thông tin"
                      >
                        <Edit3 className="w-5 h-5" />
                      </button>
                      <button
                        onClick={(e) => {
                          setSelectedRestaurant(null);
                          handleDeleteRestaurant(selectedRestaurant.id, e);
                        }}
                        className="p-2 text-slate-500 hover:text-red-600 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-all cursor-pointer"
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

      {/* FLOATING INTERACTIVE MASCOT WIDGET */}
      <div className="fixed bottom-6 right-6 z-45 flex flex-col items-end pointer-events-auto">
        <AnimatePresence>
          {mascotBubble && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 10 }}
              className="bg-white text-slate-800 text-xs font-bold px-4 py-3 rounded-2xl shadow-xl border border-pink-200 mb-3 max-w-xs relative after:content-[''] after:absolute after:bottom-[-8px] after:right-8 after:border-t-8 after:border-t-white after:border-x-8 after:border-x-transparent"
            >
              {mascotBubble}
            </motion.div>
          )}
        </AnimatePresence>
        <button
          onClick={handleMascotClick}
          className="group relative p-0.5 bg-gradient-to-r from-pink-400 to-sky-400 rounded-full shadow-2xl active:scale-95 transition-all cursor-pointer overflow-hidden hover:rotate-6 duration-300"
          title="Nói chuyện với Chuối béo 🐾"
        >
          <div className="relative">
            <img 
              src={catYawn} 
              alt="Chuối béo meo" 
              className="w-16 h-16 object-cover rounded-full border-2 border-white"
            />
            {/* Red notification dot */}
            <span className="absolute top-0 right-0 w-4 h-4 bg-pink-500 border-2 border-white rounded-full animate-ping" />
            <span className="absolute top-0 right-0 w-4 h-4 bg-pink-500 border-2 border-white rounded-full flex items-center justify-center text-[8px] text-white font-extrabold font-mono">1</span>
          </div>
        </button>
      </div>

    </div>
  );
}
