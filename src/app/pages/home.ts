import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

interface MenuItem {
  id: string;
  name: string;
  category: 'main' | 'drink' | 'dessert' | 'side';
  cuisine?: string;
  dietTags?: string[];
  price: number;
  description: string;
  available: boolean;
}

interface CartItem {
  cartItemKey: string;
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  customSummary: string;
}

interface OrderRecord {
  id: string;
  orderNo: string;
  items: CartItem[];
  totalPrice: number;
  pickupTime: string;
  note: string;
  status: string;
  createdAt: string;
}

interface UserPreferences {
  sides: string[];
  temp: string;
  sugar: string;
  dessertOpt: string;
  sideOpt: string;
  note: string;
}

const STORAGE_KEYS = {
  MENU: 'canteen_mvp_menu_v2',
  CART: 'canteen_mvp_cart_v2',
  ORDERS: 'canteen_mvp_orders_v2',
  ORDER_SEQ: 'canteen_mvp_order_seq_v2',
  PREFS: 'canteen_mvp_prefs_v2',
};

const DEFAULT_PREFS: UserPreferences = {
  sides: ['清炒高麗菜', '古早味滷蛋'],
  temp: '少冰',
  sugar: '微糖',
  dessertOpt: '附小叉子／湯匙',
  sideOpt: '標準調味',
  note: '',
};

const INITIAL_MENU: MenuItem[] = [
  { id: 'm001', name: '台式滷雞腿飯', category: 'main', cuisine: '台式', dietTags: ['高蛋白', '人氣招牌'], price: 85, description: '香滷大雞腿搭配自選雙配菜與白飯，午間人氣王。', available: true },
  { id: 'm002', name: '和風蔬菜咖哩飯', category: 'main', cuisine: '日式', dietTags: ['清爽蔬食', '不辣'], price: 75, description: '馬鈴薯、紅蘿蔔與花椰菜慢燉咖哩，可自由選配菜。', available: true },
  { id: 'm003', name: '塔香三杯雞飯', category: 'main', cuisine: '台式', dietTags: ['微辣開胃', '含蒜'], price: 80, description: '九層塔與蒜香醬汁快炒嫩雞丁，下飯首選。', available: true },
  { id: 'm004', name: '日式厚切唐揚雞丼', category: 'main', cuisine: '日式', dietTags: ['現炸酥脆'], price: 95, description: '外酥內多汁炸雞塊淋上照燒美乃滋，搭配自選配菜。', available: true },
  { id: 'm005', name: '義式青醬嫩雞義大利麵', category: 'main', cuisine: '義式', dietTags: ['清爽低脂', '含堅果'], price: 105, description: '羅勒青醬拌炒香煎雞胸與直麵，附自選雙配菜。', available: true },
  { id: 'm006', name: '美式花生培根牛肉堡', category: 'main', cuisine: '美式', dietTags: ['含花生過敏原', '飽足首選'], price: 110, description: '手打純牛肉排搭配香濃花生醬與脆培根，附輕食配菜。', available: true },
  { id: 'm007', name: '韓式泡菜燒肉飯', category: 'main', cuisine: '韓式', dietTags: ['微辣開胃', '酸辣'], price: 90, description: '酸辣韓式泡菜快炒梅花豬肉片，開胃飽足。', available: true },
  { id: 'm008', name: '泰式打拋豬飯', category: 'main', cuisine: '泰式', dietTags: ['中辣重口', '含蒜'], price: 85, description: '九層塔、檸檬葉與豬絞肉大火快炒，微辣下飯。', available: true },
  { id: 'm009', name: '黑松露野菇燉飯', category: 'main', cuisine: '義式', dietTags: ['蛋奶素可', '濃郁奶香'], price: 120, description: '濃郁奶油白醬結合黑松露醬與綜合野菇。', available: false },

  { id: 'd001', name: '莊園美式黑咖啡', category: 'drink', cuisine: '咖啡', dietTags: ['零熱量', '提神首選'], price: 45, description: '中深焙阿拉比卡豆現萃，堅果可可尾韻。', available: true },
  { id: 'd002', name: '經典拿鐵咖啡', category: 'drink', cuisine: '咖啡', dietTags: ['含鮮乳'], price: 60, description: '濃縮咖啡融合香醇鮮乳，滑順濃厚。', available: true },
  { id: 'd003', name: '海鹽焦糖瑪奇朵', category: 'drink', cuisine: '咖啡', dietTags: ['含鮮乳', '甜香風味'], price: 70, description: '香草牛奶與濃縮咖啡交織，淋上微鹹焦糖醬。', available: true },
  { id: 'd004', name: '宇治抹茶拿鐵', category: 'drink', cuisine: '茶拿鐵', dietTags: ['含鮮乳', '日本抹茶'], price: 65, description: '日本抹茶粉現刷搭配鮮奶，茶香回甘。', available: true },
  { id: 'd005', name: '古早味決明子紅茶', category: 'drink', cuisine: '茶飲', dietTags: ['清爽解膩'], price: 25, description: '校園經典茶飲，清爽解膩。', available: true },
  { id: 'd006', name: '鮮榨冬瓜檸檬飲', category: 'drink', cuisine: '特調', dietTags: ['無咖啡因', '維他命C'], price: 35, description: '古早冬瓜露搭配新鮮檸檬汁，酸甜消暑。', available: true },
  { id: 'd007', name: '黑糖珍珠鮮奶茶', category: 'drink', cuisine: '茶拿鐵', dietTags: ['含鮮乳', '咀嚼系'], price: 55, description: '慢熬黑糖波霸搭配錫蘭紅茶與鮮乳。', available: false },

  { id: 's001', name: '巴斯克焦香乳酪蛋糕', category: 'dessert', cuisine: '甜點', dietTags: ['蛋奶素', '濃郁乳酪'], price: 65, description: '外層微焦焦糖香、內餡綿密濃郁重乳酪。', available: true },
  { id: 's002', name: '義式經典提拉米蘇', category: 'dessert', cuisine: '甜點', dietTags: ['含微量咖啡酒'], price: 70, description: '馬斯卡彭起司搭配咖啡酒香手指餅乾。', available: true },
  { id: 's003', name: '法式香草焦糖烤布蕾', category: 'dessert', cuisine: '甜點', dietTags: ['蛋奶素', '現烤脆皮'], price: 55, description: '現烤脆皮焦糖搭配滑順香草籽布丁。', available: true },
  { id: 's004', name: '現烤法國奶油可頌', category: 'dessert', cuisine: '烘焙', dietTags: ['蛋奶素', '含麩質'], price: 45, description: '多層次酥脆外皮與濃郁發酵奶油香氣。', available: true },
  { id: 's005', name: '比利時珍珠糖鬆餅', category: 'dessert', cuisine: '烘焙', dietTags: ['蛋奶素', '含麩質'], price: 50, description: '外脆內Q帶有焦糖脆粒，下午茶首選。', available: false },

  { id: 'v001', name: '蒜香燙青菜', category: 'side', cuisine: '熟食', dietTags: ['清爽低脂', '高纖'], price: 35, description: '當日現燙時蔬，可選原味或加蒜蓉醬。', available: true },
  { id: 'v002', name: '秘製滷蛋與嫩豆腐', category: 'side', cuisine: '熟食', dietTags: ['清爽低脂', '補充蛋白質'], price: 25, description: '古法老滷汁慢滷入味，便當加菜最佳搭檔。', available: true },
  { id: 'v003', name: '今日主廚暖湯', category: 'side', cuisine: '湯品', dietTags: ['暖胃清爽'], price: 25, description: '每日現煮味噌豆腐湯或季節時蔬排骨湯。', available: true },
];

const CATEGORY_LABEL: Record<string, string> = {
  all: '全部品項',
  main: '主食簡餐',
  drink: '咖啡飲品',
  dessert: '甜點輕食',
  side: '配菜湯品',
};

const SIDE_DISH_OPTIONS = ['清炒高麗菜', '古早味滷蛋', '奶油甜玉米', '蒜香花椰菜', '涼拌海帶結', '太陽荷包蛋'];
const TEMP_OPTIONS = ['正常冰', '少冰', '去冰', '溫飲', '熱飲'];
const SUGAR_OPTIONS = ['正常糖', '半糖', '微糖', '無糖'];
const DESSERT_OPTIONS = ['附小叉子／湯匙', '需要切分', '免附餐具'];
const SIDE_SEASONING_OPTIONS = ['標準調味', '清淡少鹽', '不加蔥蒜'];
const PICKUP_SLOTS = ['11:50', '12:00', '12:10', '12:20', '12:30', '12:40'];
const PEAK_SLOTS = ['12:00', '12:10', '12:20'];

@Component({
  selector: 'app-home',
  imports: [CommonModule],
  template: `
    <header class="site-header">
      <div class="header-top">
        <div>
          <h1 class="brand-title">校園智慧點餐系統</h1>
          <p class="brand-sub">免排隊預訂｜肚子餓了嗎 ? 你期待的美味，已可取餐 ～</p>
        </div>
        <div class="toolbar-tools">
          <button type="button" class="btn btn-secondary btn-sm" (click)="simulateLoading()">模擬載入中</button>
          <button type="button" class="btn btn-secondary btn-sm" (click)="simulateError()">模擬錯誤狀態</button>
          <button type="button" class="btn btn-secondary btn-sm" (click)="resetDemoData()">重設初始菜單</button>
        </div>
      </div>

      <nav class="main-nav" aria-label="主要功能導覽">
        <button
          type="button"
          class="nav-tab"
          [class.active]="route() === 'menu' || route() === 'detail'"
          (click)="navigate('menu')"
        >
          ① 今日菜單
        </button>
        <button
          type="button"
          class="nav-tab"
          [class.active]="route() === 'order'"
          (click)="navigate('order')"
        >
          ② 購物車 (<span>{{ getCartTotalQty() }}</span>)
        </button>
        <button
          type="button"
          class="nav-tab"
          [class.active]="route() === 'submit' || route() === 'done'"
          (click)="navigate('submit')"
        >
          ③ 預約送出
        </button>
        <button
          type="button"
          class="nav-tab"
          [class.active]="route() === 'history'"
          (click)="navigate('history')"
        >
          ④ 已存訂單查詢 (<span>{{ orders().length }}</span>)
        </button>
      </nav>
    </header>

    <main class="container" id="appMain">
      @if (errorMessage()) {
        <div class="error-banner" role="alert">⚠️ {{ errorMessage() }}</div>
      }

      <section class="anim-enter" aria-live="polite">
        @if (isLoading()) {
          <div class="card">
            <div class="section-head">
              <h2 class="section-title">載入中（Loading）｜正在讀取今日多元菜單...</h2>
              <span style="font-size:0.85rem; color:var(--muted);">約需 1 秒，請稍候</span>
            </div>
            <div class="skeleton-grid">
              <div class="skeleton-item"></div>
              <div class="skeleton-item"></div>
              <div class="skeleton-item"></div>
            </div>
          </div>
        } @else if (route() === 'menu') {
          <div class="card">
            <div class="section-head">
              <h2 class="section-title">今日多元菜單（共 {{ getFilteredMenu().length }} 道餐點）</h2>
              <span style="font-size:0.85rem; color:var(--muted);">已自動記住你的口味偏好（{{ prefs().temp }}／{{ prefs().sugar }}）</span>
            </div>

            <div class="filter-bar">
              <input
                type="search"
                class="input"
                placeholder="搜尋餐點、風格或飲食標籤（例如：低脂、不辣、無咖啡因、雞腿）..."
                [value]="searchKeyword()"
                (input)="searchKeyword.set($any($event.target).value)"
              />
              <div class="chips">
                @for (entry of categoryEntries; track entry[0]) {
                  <button
                    type="button"
                    class="chip"
                    [class.active]="category() === entry[0]"
                    (click)="category.set(entry[0])"
                  >
                    {{ entry[1] }}
                  </button>
                }
              </div>
            </div>

            <div class="menu-grid">
              @for (item of getFilteredMenu(); track item.id) {
                <article
                  class="dish-card"
                  [class.sold-out]="!item.available"
                  tabindex="0"
                  (click)="navigate('detail', item.id)"
                  (keydown.enter)="navigate('detail', item.id)"
                >
                  <div>
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
                      <div style="display:flex; gap:4px; flex-wrap:wrap;">
                        <span class="badge badge-cat">{{ categoryLabel[item.category] }}</span>
                        @if (item.cuisine) {
                          <span class="badge badge-tag">{{ item.cuisine }}</span>
                        }
                      </div>
                      <span class="badge" [class.badge-ok]="item.available" [class.badge-soldout]="!item.available">
                        {{ item.available ? '供應中' : '已售完' }}
                      </span>
                    </div>
                    <h3 style="margin:10px 0 6px; font-size:1.05rem;">{{ item.name }}</h3>
                    <p style="margin:0 0 8px; font-size:0.88rem; color:var(--muted);">{{ item.description }}</p>
                    @if (item.dietTags && item.dietTags.length > 0) {
                      <div style="display:flex; flex-wrap:wrap; gap:4px;">
                        @for (tag of item.dietTags; track tag) {
                          <span style="font-size:0.75rem; padding:2px 7px; border-radius:6px; background:var(--surface-alt); border:1px solid var(--border); color:var(--muted);">
                            #{{ tag }}
                          </span>
                        }
                      </div>
                    }
                  </div>
                  <div style="display:flex; justify-content:space-between; align-items:center; padding-top:8px; border-top:1px solid var(--border);">
                    <span class="price">\${{ item.price }}</span>
                    <span style="font-size:0.85rem; color:var(--primary); font-weight:600;">選配／詳情 ➜</span>
                  </div>
                </article>
              } @empty {
                <div class="state-box" style="grid-column: 1 / -1;">
                  <p style="margin:0 0 10px; font-weight:700;">查無符合條件的餐點（Empty 狀態）</p>
                  <p style="margin:0 0 14px; color:var(--muted); font-size:0.9rem;">
                    目前沒有符合「{{ searchKeyword() || categoryLabel[category()] }}」的餐點。
                  </p>
                  <button type="button" class="btn btn-secondary btn-sm" (click)="clearMenuFilters()">
                    清除篩選條件
                  </button>
                </div>
              }
            </div>
          </div>
        } @else if (route() === 'detail') {
          @if (getSelectedDish(); as dish) {
            <div class="card">
              <div class="section-head">
                <button type="button" class="btn btn-secondary btn-sm" (click)="navigate('menu')">← 返回今日菜單</button>
                <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                  <button type="button" class="btn btn-secondary btn-sm" (click)="resetPreferences()">重設慣用偏好</button>
                  <span class="badge badge-cat">{{ categoryLabel[dish.category] }}</span>
                  @if (dish.cuisine) {
                    <span class="badge badge-tag">{{ dish.cuisine }}</span>
                  }
                  <span class="badge" [class.badge-ok]="dish.available" [class.badge-soldout]="!dish.available">
                    {{ dish.available ? '供應中' : '已售完' }}
                  </span>
                </div>
              </div>

              <h2 style="margin:8px 0; font-size:1.5rem;">{{ dish.name }}</h2>
              @if (dish.dietTags && dish.dietTags.length > 0) {
                <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:10px;">
                  @for (tag of dish.dietTags; track tag) {
                    <span style="font-size:0.8rem; padding:3px 9px; border-radius:6px; background:var(--surface-alt); border:1px solid var(--border); color:var(--ink);">
                      #{{ tag }}
                    </span>
                  }
                </div>
              }
              <div class="price" style="font-size:1.3rem; margin-bottom:10px;">\${{ dish.price }}</div>
              <p style="color:var(--muted); margin:0 0 16px;">{{ dish.description }}</p>

              @if (dish.category === 'main') {
                <div class="custom-panel">
                  <div class="custom-group">
                    <span class="custom-label">選擇主食配菜（必選 2 樣，目前已選 {{ detailSides().length }}/2 樣；加入後自動記住偏好）：</span>
                    <div class="option-pills">
                      @for (side of sideDishOptions; track side) {
                        <button
                          type="button"
                          class="opt-pill"
                          [class.selected]="detailSides().includes(side)"
                          [disabled]="!dish.available"
                          (click)="toggleDetailSide(side)"
                        >
                          {{ detailSides().includes(side) ? '✓ ' : '' }}{{ side }}
                        </button>
                      }
                    </div>
                  </div>
                </div>
              } @else if (dish.category === 'drink') {
                <div class="custom-panel">
                  <div class="custom-group">
                    <span class="custom-label">1. 選擇飲品溫度（冰／溫／熱，已套用你的偏好）：</span>
                    <div class="option-pills">
                      @for (t of tempOptions; track t) {
                        <button
                          type="button"
                          class="opt-pill"
                          [class.selected]="detailTemp() === t"
                          [disabled]="!dish.available"
                          (click)="detailTemp.set(t)"
                        >
                          {{ t }}
                        </button>
                      }
                    </div>
                  </div>
                  <div class="custom-group">
                    <span class="custom-label">2. 選擇甜度調整（已套用你的偏好）：</span>
                    <div class="option-pills">
                      @for (s of sugarOptions; track s) {
                        <button
                          type="button"
                          class="opt-pill"
                          [class.selected]="detailSugar() === s"
                          [disabled]="!dish.available"
                          (click)="detailSugar.set(s)"
                        >
                          {{ s }}
                        </button>
                      }
                    </div>
                  </div>
                </div>
              } @else if (dish.category === 'dessert') {
                <div class="custom-panel">
                  <div class="custom-group">
                    <span class="custom-label">甜點享用與餐具需求（已套用你的偏好）：</span>
                    <div class="option-pills">
                      @for (opt of dessertOptions; track opt) {
                        <button
                          type="button"
                          class="opt-pill"
                          [class.selected]="detailDessertOpt() === opt"
                          [disabled]="!dish.available"
                          (click)="detailDessertOpt.set(opt)"
                        >
                          {{ opt }}
                        </button>
                      }
                    </div>
                  </div>
                </div>
              } @else {
                <div class="custom-panel">
                  <div class="custom-group">
                    <span class="custom-label">熟食調味偏好（已套用你的偏好）：</span>
                    <div class="option-pills">
                      @for (opt of sideSeasoningOptions; track opt) {
                        <button
                          type="button"
                          class="opt-pill"
                          [class.selected]="detailSideOpt() === opt"
                          [disabled]="!dish.available"
                          (click)="detailSideOpt.set(opt)"
                        >
                          {{ opt }}
                        </button>
                      }
                    </div>
                  </div>
                </div>
              }

              @if (detailError()) {
                <div class="error-banner" role="alert">⚠️ {{ detailError() }}</div>
              }

              <div style="display:flex; flex-wrap:wrap; align-items:center; gap:14px;">
                <div class="qty-box">
                  <button
                    type="button"
                    class="btn btn-secondary btn-sm"
                    [disabled]="!dish.available || detailQty() <= 1"
                    (click)="decreaseDetailQty()"
                  >
                    －
                  </button>
                  <span class="qty-val">{{ detailQty() }}</span>
                  <button
                    type="button"
                    class="btn btn-secondary btn-sm"
                    [disabled]="!dish.available"
                    (click)="detailQty.set(detailQty() + 1)"
                  >
                    ＋
                  </button>
                </div>

                <button
                  type="button"
                  class="btn btn-primary"
                  [disabled]="!dish.available"
                  (click)="confirmAddDetailToCart(dish)"
                >
                  {{ dish.available ? '加入訂單（小計 $' + (dish.price * detailQty()) + '）' : '已售完，無法加入訂單' }}
                </button>
              </div>
            </div>
          }
        } @else if (route() === 'order') {
          <div class="card">
            <div class="section-head">
              <h2 class="section-title">訂單確認與客製明細</h2>
              <div style="display:flex; gap:8px; flex-wrap:wrap;">
                @if (cart().length > 0) {
                  <button type="button" class="btn btn-danger btn-sm" (click)="clearCart()">清空購物車</button>
                }
                <button type="button" class="btn btn-secondary btn-sm" (click)="navigate('menu')">+ 繼續點餐</button>
              </div>
            </div>

            @for (item of cart(); track item.cartItemKey) {
              <div class="order-row">
                <div>
                  <strong>{{ item.name }}</strong>
                  @if (item.customSummary) {
                    <div><span class="custom-summary-tag">{{ item.customSummary }}</span></div>
                  }
                  <div style="font-size:0.88rem; color:var(--muted); margin-top:4px;">
                    單價 \${{ item.price }}｜小計 <strong style="color:var(--ink);">\${{ item.price * item.quantity }}</strong>
                  </div>
                </div>
                <div class="qty-box">
                  <button type="button" class="btn btn-secondary btn-sm" (click)="updateCartQty(item.cartItemKey, -1)">－</button>
                  <span class="qty-val">{{ item.quantity }}</span>
                  <button type="button" class="btn btn-secondary btn-sm" (click)="updateCartQty(item.cartItemKey, 1)">＋</button>
                </div>
              </div>
            } @empty {
              <div class="state-box">
                <p style="margin:0 0 8px; font-weight:700;">目前訂單為空（Empty 狀態）</p>
                <p style="margin:0 0 14px; color:var(--muted); font-size:0.9rem;">尚未挑選任何餐點，請先前往今日菜單加入餐點。</p>
                <button type="button" class="btn btn-primary btn-sm" (click)="navigate('menu')">前往瀏覽今日菜單</button>
              </div>
            }

            <div style="display:flex; justify-content:space-between; align-items:center; margin-top:16px; padding-top:12px; border-top:2px solid var(--border);">
              <span style="font-size:1.05rem; font-weight:700;">訂單總金額</span>
              <span class="price" style="font-size:1.4rem;">\${{ getCartTotalPrice() }}</span>
            </div>

            <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:16px;">
              <button
                type="button"
                class="btn btn-primary"
                [disabled]="cart().length === 0"
                (click)="navigate('submit')"
              >
                下一步：選取餐時間 ➜
              </button>
            </div>
          </div>
        } @else if (route() === 'submit') {
          <div class="card">
            <div class="section-head">
              <h2 class="section-title">預約取餐時間與送出訂單</h2>
              <button type="button" class="btn btn-secondary btn-sm" (click)="navigate('order')">← 返回訂單確認</button>
            </div>

            <form (submit)="submitOrder($event)" novalidate>
              <fieldset style="border:none; padding:0; margin:0 0 16px;">
                <legend style="font-weight:700; margin-bottom:6px;">1. 選擇預計取餐時間（必填，含尖峰／離峰預估）*</legend>
                <div class="time-slots">
                  @for (slot of pickupSlots; track slot) {
                    <button
                      type="button"
                      class="slot-btn"
                      [class.selected]="selectedPickupTime() === slot"
                      (click)="selectPickupTime(slot)"
                    >
                      <div>{{ slot }}</div>
                      <div style="font-size:0.72rem; font-weight:500; opacity:0.85; margin-top:2px;">
                        {{ isPeakSlot(slot) ? '尖峰｜約20分' : '離峰｜約12分' }}
                      </div>
                    </button>
                  }
                </div>
              </fieldset>

              <div style="margin-bottom:16px;">
                <label for="noteInput" style="display:block; font-weight:700; margin-bottom:6px;">2. 整筆訂單補充備註（選填，送出會記住您的慣用備註）</label>
                <input
                  id="noteInput"
                  type="text"
                  class="input"
                  maxlength="40"
                  placeholder="例如：需要提袋、準時 12:20 到店"
                  [value]="customerNote()"
                  (input)="customerNote.set($any($event.target).value)"
                />
              </div>

              @if (formError()) {
                <div class="error-banner" role="alert">⚠️ {{ formError() }}</div>
              } @else {
                <p style="font-size:0.88rem; color:var(--muted); margin:0 0 14px;">
                  @if (selectedPickupTime()) {
                    已選取餐時間：<strong>{{ selectedPickupTime() }}</strong>（{{ getWaitEstimateText(selectedPickupTime()) }}）｜現場付款金額：<strong>\${{ getCartTotalPrice() }}</strong>
                  } @else {
                    尚未選擇取餐時間，請先點選上方時段以啟用送出按鈕（12:00–12:20 為午間尖峰）。
                  }
                </p>
              }

              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
                <div>應付金額（現場付款）：<strong class="price">\${{ getCartTotalPrice() }}</strong></div>
                <button
                  type="submit"
                  class="btn btn-primary"
                  [disabled]="!selectedPickupTime() || cart().length === 0"
                >
                  確認送出訂單
                </button>
              </div>
            </form>
          </div>
        } @else if (route() === 'done') {
          @if (lastCompletedOrder(); as order) {
            <div class="card">
              <div class="voucher-box">
                <div style="font-weight:700; color:var(--primary);">✓ 預約完成｜請憑編號取餐</div>
                <div class="voucher-code">{{ order.orderNo }}</div>
                <div style="font-size:1.15rem; font-weight:700;">預計取餐時間：{{ order.pickupTime }}</div>
                <div style="margin-top:6px; color:var(--muted);">{{ getWaitEstimateText(order.pickupTime) }}｜現場付款總金額：<strong>\${{ order.totalPrice }}</strong></div>
              </div>

              <p style="margin:0 0 8px;"><strong>餐點與客製明細：</strong>{{ formatOrderItems(order) }}</p>
              @if (order.note) {
                <p style="margin:0 0 14px;"><strong>補充備註：</strong>{{ order.note }}</p>
              }

              <div style="display:flex; flex-wrap:wrap; gap:10px; margin-top:16px;">
                <button type="button" class="btn btn-primary" (click)="navigate('history')">
                  查詢已存訂單（測試重新整理保存）
                </button>
                <button type="button" class="btn btn-secondary" (click)="navigate('menu')">
                  回首頁繼續瀏覽
                </button>
              </div>
            </div>
          } @else {
            <div class="card state-box">
              <p style="margin:0 0 12px; font-weight:700;">尚無剛送出的訂單</p>
              <button type="button" class="btn btn-primary btn-sm" (click)="navigate('menu')">前往點餐</button>
            </div>
          }
        } @else if (route() === 'history') {
          <div class="card">
            <div class="section-head">
              <h2 class="section-title">已存訂單查詢與管理（localStorage 持久化）</h2>
              <button type="button" class="btn btn-primary btn-sm" (click)="navigate('menu')">+ 新增訂單</button>
            </div>

            <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap:10px; margin-bottom:14px;">
              <input
                type="search"
                class="input"
                placeholder="搜尋單號、餐點或客製（如 A-042、少冰、拿鐵）..."
                [value]="historySearch()"
                (input)="historySearch.set($any($event.target).value)"
              />
              <select
                class="select"
                [value]="historyTimeFilter()"
                (change)="historyTimeFilter.set($any($event.target).value)"
              >
                <option value="all">全部取餐時段</option>
                @for (s of pickupSlots; track s) {
                  <option [value]="s">{{ s }}</option>
                }
              </select>
              <select
                class="select"
                [value]="historySort()"
                (change)="historySort.set($any($event.target).value)"
              >
                <option value="newest">排序：最新建立優先</option>
                <option value="oldest">排序：最早建立優先</option>
                <option value="priceDesc">排序：金額由高到低</option>
                <option value="priceAsc">排序：金額由低到高</option>
              </select>
            </div>

            @for (o of getFilteredSortedOrders(); track o.id) {
              <article class="history-card">
                <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px;">
                  <div>
                    <strong style="font-size:1.15rem; color:var(--primary);">{{ o.orderNo }}</strong>
                    <span class="badge badge-ok" style="margin-left:6px;">{{ o.status }}</span>
                  </div>
                  <div class="price">\${{ o.totalPrice }}</div>
                </div>

                <p style="margin:8px 0 6px; font-size:0.92rem;"><strong>品項與客製：</strong>{{ formatOrderItems(o) }}</p>
                @if (o.note) {
                  <p style="margin:0 0 6px; font-size:0.88rem; color:var(--muted);"><strong>備註：</strong>{{ o.note }}</p>
                }

                @if (editingOrderId() === o.id) {
                  <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin-top:10px;">
                    <label style="font-size:0.88rem; font-weight:600;">修改取餐時間：</label>
                    <select
                      class="select"
                      style="width:auto;"
                      [value]="editPickupTime()"
                      (change)="editPickupTime.set($any($event.target).value)"
                    >
                      @for (s of pickupSlots; track s) {
                        <option [value]="s">{{ s }}</option>
                      }
                    </select>
                    <button type="button" class="btn btn-primary btn-sm" (click)="saveEditedOrder(o.id)">儲存修改</button>
                    <button type="button" class="btn btn-secondary btn-sm" (click)="cancelEditOrder()">取消</button>
                  </div>
                } @else {
                  <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; margin-top:10px;">
                    <span style="font-size:0.9rem;">預計取餐：<strong>{{ o.pickupTime }}</strong></span>
                    <div style="display:flex; flex-wrap:wrap; gap:8px;">
                      <button type="button" class="btn btn-primary btn-sm" (click)="reorderFromHistory(o)">再點一次</button>
                      <button type="button" class="btn btn-secondary btn-sm" (click)="startEditOrder(o)">修改時間</button>
                      <button type="button" class="btn btn-danger btn-sm" (click)="deleteOrder(o.id)">刪除訂單</button>
                    </div>
                  </div>
                }
              </article>
            } @empty {
              <div class="state-box">
                <p style="margin:0 0 8px; font-weight:700;">查無符合的已存訂單（Empty 狀態）</p>
                <p style="margin:0 0 14px; color:var(--muted); font-size:0.9rem;">您可先建立一筆新訂單，或清除目前的搜尋與篩選條件。</p>
                <button type="button" class="btn btn-primary btn-sm" (click)="resetHistoryFilters()">
                  重設查詢條件
                </button>
              </div>
            }
          </div>
        }
      </section>
    </main>

    <aside class="bottom-cart-bar" aria-label="目前訂單摘要">
      <div class="bottom-cart-inner">
        <div>
          <strong>目前訂單：{{ getCartTotalQty() }} 件｜\${{ getCartTotalPrice() }}</strong>
          <div style="font-size: 0.8rem; color: #94a3b8;">已記住口味偏好，自動儲存於 localStorage</div>
        </div>
        <button
          type="button"
          class="btn btn-primary btn-sm"
          [disabled]="getCartTotalQty() === 0"
          (click)="navigate('order')"
        >
          查看訂單 ➜
        </button>
      </div>
    </aside>

    <div class="toast" [class.show]="toastVisible()" role="status" aria-live="polite">
      {{ toastMessage() }}
    </div>
  `,
})
export class HomePage implements OnInit {
  readonly categoryLabel = CATEGORY_LABEL;
  readonly categoryEntries = Object.entries(CATEGORY_LABEL);
  readonly sideDishOptions = SIDE_DISH_OPTIONS;
  readonly tempOptions = TEMP_OPTIONS;
  readonly sugarOptions = SUGAR_OPTIONS;
  readonly dessertOptions = DESSERT_OPTIONS;
  readonly sideSeasoningOptions = SIDE_SEASONING_OPTIONS;
  readonly pickupSlots = PICKUP_SLOTS;

  menu = signal<MenuItem[]>([]);
  prefs = signal<UserPreferences>({ ...DEFAULT_PREFS, sides: [...DEFAULT_PREFS.sides] });
  route = signal<'menu' | 'detail' | 'order' | 'submit' | 'done' | 'history'>('menu');
  selectedDishId = signal<string | null>(null);
  category = signal<string>('all');
  searchKeyword = signal<string>('');
  isLoading = signal<boolean>(false);
  errorMessage = signal<string>('');
  cart = signal<CartItem[]>([]);
  selectedPickupTime = signal<string>('');
  customerNote = signal<string>('');
  formError = signal<string>('');
  lastCompletedOrder = signal<OrderRecord | null>(null);
  orders = signal<OrderRecord[]>([]);
  historySearch = signal<string>('');
  historyTimeFilter = signal<string>('all');
  historySort = signal<'newest' | 'oldest' | 'priceDesc' | 'priceAsc'>('newest');
  editingOrderId = signal<string | null>(null);
  editPickupTime = signal<string>('');

  detailQty = signal<number>(1);
  detailSides = signal<string[]>([...DEFAULT_PREFS.sides]);
  detailTemp = signal<string>(DEFAULT_PREFS.temp);
  detailSugar = signal<string>(DEFAULT_PREFS.sugar);
  detailDessertOpt = signal<string>(DEFAULT_PREFS.dessertOpt);
  detailSideOpt = signal<string>(DEFAULT_PREFS.sideOpt);
  detailError = signal<string>('');

  toastMessage = signal<string>('');
  toastVisible = signal<boolean>(false);
  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.menu.set(this.loadMenuItems());
    const loadedPrefs = this.loadPreferences();
    this.prefs.set(loadedPrefs);
    this.applyPrefsToDetail(loadedPrefs);
    this.customerNote.set(loadedPrefs.note);
    this.cart.set(this.loadCart());
    this.orders.set(this.loadOrders());
  }

  private applyPrefsToDetail(p: UserPreferences): void {
    this.detailSides.set([...p.sides]);
    this.detailTemp.set(p.temp);
    this.detailSugar.set(p.sugar);
    this.detailDessertOpt.set(p.dessertOpt);
    this.detailSideOpt.set(p.sideOpt);
  }

  private loadPreferences(): UserPreferences {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PREFS);
      if (!raw) {
        return { ...DEFAULT_PREFS, sides: [...DEFAULT_PREFS.sides] };
      }
      const parsed = JSON.parse(raw);
      return {
        sides: Array.isArray(parsed.sides) && parsed.sides.length === 2 ? parsed.sides : [...DEFAULT_PREFS.sides],
        temp: parsed.temp || DEFAULT_PREFS.temp,
        sugar: parsed.sugar || DEFAULT_PREFS.sugar,
        dessertOpt: parsed.dessertOpt || DEFAULT_PREFS.dessertOpt,
        sideOpt: parsed.sideOpt || DEFAULT_PREFS.sideOpt,
        note: typeof parsed.note === 'string' ? parsed.note : DEFAULT_PREFS.note,
      };
    } catch {
      return { ...DEFAULT_PREFS, sides: [...DEFAULT_PREFS.sides] };
    }
  }

  private savePreferences(nextPrefs: UserPreferences): void {
    try {
      localStorage.setItem(STORAGE_KEYS.PREFS, JSON.stringify(nextPrefs));
      this.prefs.set({ ...nextPrefs, sides: [...nextPrefs.sides] });
    } catch {
      this.showError('無法儲存點餐偏好至 localStorage。');
    }
  }

  resetPreferences(): void {
    const clean: UserPreferences = { ...DEFAULT_PREFS, sides: [...DEFAULT_PREFS.sides] };
    this.savePreferences(clean);
    this.applyPrefsToDetail(clean);
    this.customerNote.set('');
    this.showToast('已重設為預設口味偏好');
  }

  private loadMenuItems(): MenuItem[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.MENU);
      if (!raw) {
        localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(INITIAL_MENU));
        return [...INITIAL_MENU];
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [...INITIAL_MENU];
      return parsed.map((item) => {
        const fallback = INITIAL_MENU.find((m) => m.id === item.id);
        return {
          ...item,
          dietTags: Array.isArray(item.dietTags) ? item.dietTags : (fallback?.dietTags ?? []),
        };
      });
    } catch {
      this.showError('讀取菜單資料發生異常，已自動切換為內建預設菜單快照。');
      return [...INITIAL_MENU];
    }
  }

  private saveCart(nextCart: CartItem[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(nextCart));
    } catch {
      this.showError('無法將購物車暫存寫入 localStorage。');
    }
  }

  private loadCart(): CartItem[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.CART);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  private saveOrders(nextOrders: OrderRecord[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(nextOrders));
    } catch {
      this.showError('無法儲存訂單至 localStorage，請檢查瀏覽器儲存空間。');
    }
  }

  private loadOrders(): OrderRecord[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.ORDERS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  private nextOrderNo(): string {
    const current = Number(localStorage.getItem(STORAGE_KEYS.ORDER_SEQ) || '41');
    const next = current + 1;
    localStorage.setItem(STORAGE_KEYS.ORDER_SEQ, String(next));
    return 'A-' + String(next).padStart(3, '0');
  }

  showToast(msg: string): void {
    this.toastMessage.set(msg);
    this.toastVisible.set(true);
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toastVisible.set(false), 2400);
  }

  showError(msg: string): void {
    this.errorMessage.set(msg);
  }

  clearError(): void {
    this.errorMessage.set('');
  }

  simulateLoading(): void {
    this.clearError();
    this.isLoading.set(true);
    setTimeout(() => {
      this.isLoading.set(false);
      this.showToast('24 道豐富菜單資料載入完成');
    }, 700);
  }

  simulateError(): void {
    this.showError('模擬網路／API 逾時：已自動保留本地快取資料，您仍可正常點餐與查詢訂單。');
  }

  resetDemoData(): void {
    localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(INITIAL_MENU));
    this.menu.set([...INITIAL_MENU]);
    this.clearError();
    this.showToast('已重設 24 道多國簡餐與咖啡甜點菜單');
  }

  getCartTotalQty(): number {
    return this.cart().reduce((sum, item) => sum + item.quantity, 0);
  }

  getCartTotalPrice(): number {
    return this.cart().reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  getFilteredMenu(): MenuItem[] {
    const kw = this.searchKeyword().trim().toLowerCase();
    const cat = this.category();
    return this.menu().filter((item) => {
      const matchCat = cat === 'all' || item.category === cat;
      const tagsStr = (item.dietTags ?? []).join(' ').toLowerCase();
      const matchKw =
        !kw ||
        item.name.toLowerCase().includes(kw) ||
        item.description.toLowerCase().includes(kw) ||
        tagsStr.includes(kw) ||
        Boolean(item.cuisine && item.cuisine.toLowerCase().includes(kw));
      return matchCat && matchKw;
    });
  }

  clearMenuFilters(): void {
    this.category.set('all');
    this.searchKeyword.set('');
  }

  getSelectedDish(): MenuItem | undefined {
    const id = this.selectedDishId();
    return this.menu().find((m) => m.id === id) || this.menu()[0];
  }

  navigate(nextRoute: 'menu' | 'detail' | 'order' | 'submit' | 'done' | 'history', payload: string | null = null): void {
    this.route.set(nextRoute);
    this.formError.set('');
    if (nextRoute === 'detail' && payload) {
      this.selectedDishId.set(payload);
      this.detailQty.set(1);
      this.applyPrefsToDetail(this.prefs());
      this.detailError.set('');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  toggleDetailSide(sideName: string): void {
    const current = [...this.detailSides()];
    const idx = current.indexOf(sideName);
    if (idx > -1) {
      current.splice(idx, 1);
      this.detailSides.set(current);
      this.detailError.set('');
      return;
    }
    if (current.length >= 2) {
      this.detailError.set('主食配菜最多選擇 2 樣，若要更換請先取消其中一項。');
      return;
    }
    current.push(sideName);
    this.detailSides.set(current);
    this.detailError.set('');
  }

  decreaseDetailQty(): void {
    if (this.detailQty() > 1) {
      this.detailQty.set(this.detailQty() - 1);
    }
  }

  private buildCustomSummary(dish: MenuItem): string {
    if (dish.category === 'main') {
      return `配菜：${this.detailSides().join('、')}`;
    }
    if (dish.category === 'drink') {
      return `${this.detailTemp()}／${this.detailSugar()}`;
    }
    if (dish.category === 'dessert') {
      return `需求：${this.detailDessertOpt()}`;
    }
    return `口味：${this.detailSideOpt()}`;
  }

  confirmAddDetailToCart(dish: MenuItem): void {
    if (!dish || !dish.available) return;

    if (dish.category === 'main' && this.detailSides().length !== 2) {
      this.detailError.set(`請選擇 2 樣配菜（目前已選 ${this.detailSides().length} 樣）。`);
      return;
    }

    const updatedPrefs: UserPreferences = {
      ...this.prefs(),
      sides: dish.category === 'main' ? [...this.detailSides()] : this.prefs().sides,
      temp: dish.category === 'drink' ? this.detailTemp() : this.prefs().temp,
      sugar: dish.category === 'drink' ? this.detailSugar() : this.prefs().sugar,
      dessertOpt: dish.category === 'dessert' ? this.detailDessertOpt() : this.prefs().dessertOpt,
      sideOpt: dish.category === 'side' ? this.detailSideOpt() : this.prefs().sideOpt,
    };
    this.savePreferences(updatedPrefs);

    const customSummary = this.buildCustomSummary(dish);
    const cartItemKey = `${dish.id}__${customSummary}`;
    const qty = Math.max(1, Number(this.detailQty()) || 1);

    const nextCart = this.cart().map((i) => ({ ...i }));
    const existing = nextCart.find((item) => item.cartItemKey === cartItemKey);
    if (existing) {
      existing.quantity += qty;
    } else {
      nextCart.push({
        cartItemKey,
        menuItemId: dish.id,
        name: dish.name,
        price: dish.price,
        quantity: qty,
        customSummary,
      });
    }

    this.cart.set(nextCart);
    this.saveCart(nextCart);
    this.showToast(`已加入並記住偏好：「${dish.name}（${customSummary}）」× ${qty}`);
    this.navigate('order');
  }

  updateCartQty(cartItemKey: string, delta: number): void {
    const nextCart = this.cart().map((i) => ({ ...i }));
    const idx = nextCart.findIndex((item) => item.cartItemKey === cartItemKey);
    if (idx === -1) return;

    const nextQty = nextCart[idx].quantity + delta;
    if (nextQty <= 0) {
      const removedName = nextCart[idx].name;
      nextCart.splice(idx, 1);
      this.showToast(`已從訂單移除「${removedName}」`);
    } else {
      nextCart[idx].quantity = nextQty;
    }

    this.cart.set(nextCart);
    this.saveCart(nextCart);
  }

  clearCart(): void {
    this.cart.set([]);
    this.saveCart([]);
    this.showToast('已清空目前購物車');
  }

  isPeakSlot(slot: string): boolean {
    return PEAK_SLOTS.includes(slot);
  }

  getWaitEstimateText(slot: string): string {
    return this.isPeakSlot(slot)
      ? '午間尖峰時段，預估備餐約 20–25 分鐘，建議提早 5 分鐘到場'
      : '離峰時段，預估備餐約 10–15 分鐘，到點即可快速取餐';
  }

  selectPickupTime(slot: string): void {
    this.selectedPickupTime.set(slot);
    this.formError.set('');
  }

  submitOrder(event: Event): void {
    event.preventDefault();
    if (this.cart().length === 0) {
      this.formError.set('目前訂單沒有任何餐點，請先返回菜單挑選餐點。');
      return;
    }
    if (!this.selectedPickupTime()) {
      this.formError.set('請先選擇預計取餐時間（例如 12:20），否則無法送出訂單。');
      return;
    }

    const trimmedNote = this.customerNote().trim();
    this.savePreferences({
      ...this.prefs(),
      note: trimmedNote,
    });

    const newOrder: OrderRecord = {
      id: 'ord_' + Date.now(),
      orderNo: this.nextOrderNo(),
      items: this.cart().map((i) => ({ ...i })),
      totalPrice: this.getCartTotalPrice(),
      pickupTime: this.selectedPickupTime(),
      note: trimmedNote,
      status: '已預約取餐',
      createdAt: new Date().toISOString(),
    };

    const nextOrders = [newOrder, ...this.orders()];
    this.orders.set(nextOrders);
    this.saveOrders(nextOrders);

    this.lastCompletedOrder.set(newOrder);
    this.cart.set([]);
    this.selectedPickupTime.set('');
    this.formError.set('');
    this.saveCart([]);

    this.showToast(`訂單 ${newOrder.orderNo} 已建立並儲存`);
    this.navigate('done');
  }

  formatOrderItems(order: OrderRecord): string {
    return order.items
      .map((i) => `${i.name}${i.customSummary ? `（${i.customSummary}）` : ''} ×${i.quantity}（$${i.price * i.quantity}）`)
      .join('、');
  }

  reorderFromHistory(order: OrderRecord): void {
    const nextCart = this.cart().map((i) => ({ ...i }));
    let addedCount = 0;
    const soldOutNames: string[] = [];

    for (const oldItem of order.items) {
      const menuDish = this.menu().find((m) => m.id === oldItem.menuItemId);
      if (menuDish && !menuDish.available) {
        soldOutNames.push(oldItem.name);
        continue;
      }

      const unitPrice = menuDish ? menuDish.price : oldItem.price;
      const existing = nextCart.find((c) => c.cartItemKey === oldItem.cartItemKey);
      if (existing) {
        existing.quantity += oldItem.quantity;
      } else {
        nextCart.push({
          ...oldItem,
          price: unitPrice,
        });
      }
      addedCount += oldItem.quantity;
    }

    if (addedCount === 0) {
      this.showToast(`「${soldOutNames.join('、')}」目前已售完，無法重新加入`);
      return;
    }

    this.cart.set(nextCart);
    this.saveCart(nextCart);
    if (order.note) {
      this.customerNote.set(order.note);
    }

    const soldOutHint = soldOutNames.length > 0 ? `（略過已售完：${soldOutNames.join('、')}）` : '';
    this.showToast(`已將訂單 ${order.orderNo} 的 ${addedCount} 件餐點加入購物車${soldOutHint}`);
    this.navigate('order');
  }

  getFilteredSortedOrders(): OrderRecord[] {
    const kw = this.historySearch().trim().toLowerCase();
    const timeFilter = this.historyTimeFilter();
    const sortType = this.historySort();

    const list = this.orders().filter((o) => {
      const matchTime = timeFilter === 'all' || o.pickupTime === timeFilter;
      const itemsStr = o.items.map((i) => `${i.name} ${i.customSummary || ''}`).join(' ').toLowerCase();
      const matchKw =
        !kw ||
        o.orderNo.toLowerCase().includes(kw) ||
        itemsStr.includes(kw) ||
        Boolean(o.note && o.note.toLowerCase().includes(kw));
      return matchTime && matchKw;
    });

    return [...list].sort((a, b) => {
      if (sortType === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      if (sortType === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      if (sortType === 'priceDesc') return b.totalPrice - a.totalPrice;
      return a.totalPrice - b.totalPrice;
    });
  }

  resetHistoryFilters(): void {
    this.historySearch.set('');
    this.historyTimeFilter.set('all');
  }

  startEditOrder(order: OrderRecord): void {
    this.editingOrderId.set(order.id);
    this.editPickupTime.set(order.pickupTime);
  }

  saveEditedOrder(orderId: string): void {
    const nextTime = this.editPickupTime();
    if (!nextTime) {
      this.showToast('請選擇新的取餐時間');
      return;
    }
    let updatedNo = '';
    const nextOrders = this.orders().map((o) => {
      if (o.id === orderId) {
        updatedNo = o.orderNo;
        return { ...o, pickupTime: nextTime };
      }
      return o;
    });
    this.orders.set(nextOrders);
    this.saveOrders(nextOrders);
    this.editingOrderId.set(null);
    if (updatedNo) {
      this.showToast(`已更新訂單 ${updatedNo} 取餐時間為 ${nextTime}`);
    }
  }

  cancelEditOrder(): void {
    this.editingOrderId.set(null);
  }

  deleteOrder(orderId: string): void {
    const target = this.orders().find((o) => o.id === orderId);
    const nextOrders = this.orders().filter((o) => o.id !== orderId);
    this.orders.set(nextOrders);
    this.saveOrders(nextOrders);
    this.showToast(target ? `已刪除訂單 ${target.orderNo}` : '已刪除訂單');
  }
}