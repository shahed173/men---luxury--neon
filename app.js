/**
 * متجر إليجانس للأزياء الرجالية الفاخر - Main Application Controller
 * تجربة مستخدم عصرية ومتجاوبة مع سلة جانبية بأسلوب متجر شي إن (Shein)
 */

(function () {
  const CURRENCY = 'د.أ';
  const SHIPPING_FEE = 5.00;
  const FREE_SHIPPING_MIN = 50.00;
  const PROMO_CODES = {
    ELEGANCE20: 0.20,
    ELEGANCE10: 0.10,
    WELCOME15: 0.15
  };

  const STORAGE_KEYS = {
    CART: 'elegance_cart_v2',
    PROMO: 'elegance_promo_v2',
    WISHLIST: 'elegance_wishlist_v2'
  };

  const CAT_NORMALIZE_MAP = {
    all: 'all',
    suits: 'suits',
    shirts: 'shirts',
    pants: 'pants',
    accessories: 'accessories',
    'بدلات رسمية': 'suits',
    'قمصان فاخرة': 'shirts',
    'بناطيل رجالية': 'pants',
    'إكسسوارات': 'accessories',
    'إكسسوارات وساعات': 'accessories'
  };

  class LuxuryStoreApp {
    constructor() {
      this.products = Array.isArray(window.STORE_PRODUCTS) ? window.STORE_PRODUCTS : [];
      this.cart = [];
      this.promo = null;
      this.wishlist = [];
      this.cardSelections = {}; // { [productId]: { size, colorHex } }

      this.filters = {
        category: 'all',
        size: null,
        maxPrice: 350,
        search: '',
        sort: 'popular'
      };

      this.loadState();
    }

    /* ================= Persistence & Migration ================= */
    loadState() {
      try {
        const savedCart = JSON.parse(localStorage.getItem(STORAGE_KEYS.CART) || 'null');
        if (Array.isArray(savedCart)) {
          this.cart = savedCart.map(item => this.normalizeCartItem(item)).filter(Boolean);
        } else {
          // ترحيل أي سلة قديمة من الإصدار السابق إن وجدت
          const legacyCart = JSON.parse(localStorage.getItem('store_cart_v1') || '[]');
          if (Array.isArray(legacyCart) && legacyCart.length) {
            this.cart = legacyCart.map(item => this.normalizeCartItem({
              ...item,
              quantity: item.qty || item.quantity || 1,
              selected: true
            })).filter(Boolean);
          }
        }
      } catch (_) {
        this.cart = [];
      }

      try {
        this.promo = JSON.parse(localStorage.getItem(STORAGE_KEYS.PROMO) || 'null');
      } catch (_) {
        this.promo = null;
      }

      try {
        const savedWishlist = JSON.parse(localStorage.getItem(STORAGE_KEYS.WISHLIST) || '[]');
        this.wishlist = Array.isArray(savedWishlist) ? savedWishlist : [];
      } catch (_) {
        this.wishlist = [];
      }
    }

    normalizeCartItem(raw) {
      if (!raw) return null;
      const product = this.getProductById(raw.id);
      if (!product) return null;

      const validSize = product.sizes.includes(raw.size) ? raw.size : product.sizes[0];
      let validColor = product.colors[0];
      if (raw.color && typeof raw.color === 'object' && raw.color.hex) {
        validColor = product.colors.find(c => c.hex.toLowerCase() === raw.color.hex.toLowerCase()) || product.colors[0];
      } else if (typeof raw.color === 'string') {
        validColor = product.colors.find(c => c.hex === raw.color || c.name === raw.color) || product.colors[0];
      }

      return {
        uid: raw.uid || this.generateUid(),
        id: product.id,
        name: product.name,
        price: Number(product.price),
        originalPrice: Number(product.original_price || product.price),
        img: product.images[0],
        size: validSize,
        color: validColor,
        quantity: Math.max(1, Number(raw.quantity || raw.qty) || 1),
        selected: raw.selected !== false
      };
    }

    saveState() {
      try {
        localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(this.cart));
        localStorage.setItem(STORAGE_KEYS.PROMO, JSON.stringify(this.promo));
        localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(this.wishlist));
      } catch (_) {}
    }

    generateUid() {
      return 'ci_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
    }

    /* ================= Helpers ================= */
    formatMoney(amount) {
      return `${(Number(amount) || 0).toFixed(2)} ${CURRENCY}`;
    }

    getProductById(id) {
      return this.products.find(p => Number(p.id) === Number(id)) || null;
    }

    normalizeCategory(cat) {
      if (!cat) return 'all';
      return CAT_NORMALIZE_MAP[cat] || 'all';
    }

    getCardSelection(product) {
      if (!this.cardSelections[product.id]) {
        this.cardSelections[product.id] = {
          size: product.sizes[0],
          colorHex: product.colors[0]?.hex || '#0f172a'
        };
      }
      return this.cardSelections[product.id];
    }

    setCardSize(productId, size) {
      const product = this.getProductById(productId);
      if (!product) return;
      const sel = this.getCardSelection(product);
      sel.size = size;
      document.querySelectorAll(`.card-size-pill[data-pid="${productId}"]`).forEach(btn => {
        btn.classList.toggle('active', btn.dataset.size === size);
      });
    }

    setCardColor(productId, colorHex) {
      const product = this.getProductById(productId);
      if (!product) return;
      const sel = this.getCardSelection(product);
      sel.colorHex = colorHex;
      document.querySelectorAll(`.card-color-dot[data-pid="${productId}"]`).forEach(btn => {
        btn.classList.toggle('active', btn.dataset.color === colorHex);
      });
    }

    showToast(message, type = 'success') {
      const container = document.getElementById('toastContainer');
      if (!container) return;

      const toast = document.createElement('div');
      toast.className = `toast ${type === 'danger' ? 'toast-danger' : 'toast-success'}`;
      const iconClass = type === 'danger' ? 'fa-circle-exclamation' : 'fa-circle-check';
      toast.innerHTML = `
        <i class="fa-solid ${iconClass}" style="font-size:1.1rem; color:${type === 'danger' ? '#fca5a5' : '#fbbf24'};"></i>
        <span style="font-size:0.9rem; font-weight:700;">${message}</span>
      `;
      container.appendChild(toast);

      setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(-20px)';
        toast.style.transition = 'all 0.25s ease';
        setTimeout(() => toast.remove(), 260);
      }, 2800);
    }

    /* ================= Modals & Drawers ================= */
    openModal(modalId) {
      const modal = document.getElementById(modalId);
      if (!modal) return;
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }

    closeModal(modalId) {
      const modal = document.getElementById(modalId);
      if (!modal) return;
      modal.classList.remove('active');
      if (!document.querySelector('.modal-overlay.active') && !document.getElementById('cartDrawer')?.classList.contains('active')) {
        document.body.style.overflow = '';
      }
    }

    openCartDrawer() {
      const drawer = document.getElementById('cartDrawer');
      const backdrop = document.getElementById('cartDrawerBackdrop');
      if (drawer) drawer.classList.add('active');
      if (backdrop) backdrop.classList.add('active');
      document.body.style.overflow = 'hidden';
      this.renderCartDrawer();
    }

    closeCartDrawer() {
      const drawer = document.getElementById('cartDrawer');
      const backdrop = document.getElementById('cartDrawerBackdrop');
      if (drawer) drawer.classList.remove('active');
      if (backdrop) backdrop.classList.remove('active');
      if (!document.querySelector('.modal-overlay.active')) {
        document.body.style.overflow = '';
      }
    }

    openMobileNav() {
      document.getElementById('mainNavLinks')?.classList.add('active');
      document.getElementById('mobileNavBackdrop')?.classList.add('active');
      document.body.style.overflow = 'hidden';
    }

    closeMobileNav() {
      document.getElementById('mainNavLinks')?.classList.remove('active');
      document.getElementById('mobileNavBackdrop')?.classList.remove('active');
      if (!document.querySelector('.modal-overlay.active') && !document.getElementById('cartDrawer')?.classList.contains('active')) {
        document.body.style.overflow = '';
      }
    }

    openMobileFilters() {
      document.getElementById('catalogSidebar')?.classList.add('mobile-open');
      document.getElementById('catalogSidebarBackdrop')?.classList.add('active');
      document.body.style.overflow = 'hidden';
    }

    closeMobileFilters() {
      document.getElementById('catalogSidebar')?.classList.remove('mobile-open');
      document.getElementById('catalogSidebarBackdrop')?.classList.remove('active');
      if (!document.querySelector('.modal-overlay.active') && !document.getElementById('cartDrawer')?.classList.contains('active')) {
        document.body.style.overflow = '';
      }
    }

    /* ================= Cart Core (Shein Style) ================= */
    addToCart(productId, options = {}) {
      const product = this.getProductById(productId);
      if (!product) return;

      const cardSel = this.getCardSelection(product);
      const chosenSize = options.size && product.sizes.includes(options.size) ? options.size : cardSel.size;
      const chosenColorHex = options.colorHex || cardSel.colorHex;
      const chosenColor = product.colors.find(c => c.hex === chosenColorHex) || product.colors[0];
      const qtyToAdd = Math.max(1, Number(options.quantity) || 1);

      const existing = this.cart.find(
        item => Number(item.id) === Number(product.id) &&
          item.size === chosenSize &&
          item.color?.hex === chosenColor.hex
      );

      if (existing) {
        existing.quantity += qtyToAdd;
        existing.selected = true;
      } else {
        this.cart.unshift({
          uid: this.generateUid(),
          id: product.id,
          name: product.name,
          price: Number(product.price),
          originalPrice: Number(product.original_price || product.price),
          img: product.images[0],
          size: chosenSize,
          color: chosenColor,
          quantity: qtyToAdd,
          selected: true
        });
      }

      this.saveState();
      this.updateHeaderBadges();
      this.renderCartDrawer();
      this.showToast(`تمت إضافة "${product.name}" إلى السلة`);

      // فتح السلة الجانبية فوراً عند إضافة أي منتج دون مغادرة الصفحة
      if (options.openDrawer !== false) {
        this.openCartDrawer();
      }
    }

    buyNow(productId, options = {}) {
      this.addToCart(productId, { ...options, openDrawer: false });
      this.openCheckoutFromCart();
    }

    updateCartItemSize(uid, newSize) {
      const itemIndex = this.cart.findIndex(i => i.uid === uid);
      if (itemIndex === -1) return;
      const item = this.cart[itemIndex];
      const product = this.getProductById(item.id);
      if (!product || !product.sizes.includes(newSize) || item.size === newSize) return;

      const duplicate = this.cart.find(
        other => other.uid !== uid &&
          other.id === item.id &&
          other.size === newSize &&
          other.color?.hex === item.color?.hex
      );

      if (duplicate) {
        duplicate.quantity += item.quantity;
        duplicate.selected = duplicate.selected || item.selected;
        this.cart.splice(itemIndex, 1);
      } else {
        item.size = newSize;
      }

      this.saveState();
      this.updateHeaderBadges();
      this.renderCartDrawer();
      this.showToast(`تم تحديث المقاس إلى ${newSize}`);
    }

    updateCartItemColor(uid, newColorHex) {
      const itemIndex = this.cart.findIndex(i => i.uid === uid);
      if (itemIndex === -1) return;
      const item = this.cart[itemIndex];
      const product = this.getProductById(item.id);
      if (!product) return;

      const newColor = product.colors.find(c => c.hex === newColorHex);
      if (!newColor || item.color?.hex === newColor.hex) return;

      const duplicate = this.cart.find(
        other => other.uid !== uid &&
          other.id === item.id &&
          other.size === item.size &&
          other.color?.hex === newColor.hex
      );

      if (duplicate) {
        duplicate.quantity += item.quantity;
        duplicate.selected = duplicate.selected || item.selected;
        this.cart.splice(itemIndex, 1);
      } else {
        item.color = newColor;
      }

      this.saveState();
      this.updateHeaderBadges();
      this.renderCartDrawer();
      this.showToast(`تم تغيير اللون إلى ${newColor.name}`);
    }

    updateCartItemQty(uid, delta) {
      const item = this.cart.find(i => i.uid === uid);
      if (!item) return;
      const nextQty = item.quantity + delta;
      if (nextQty < 1) return;
      item.quantity = nextQty;
      this.saveState();
      this.updateHeaderBadges();
      this.renderCartDrawer();
    }

    removeCartItem(uid) {
      const idx = this.cart.findIndex(i => i.uid === uid);
      if (idx === -1) return;
      this.cart.splice(idx, 1);
      this.saveState();
      this.updateHeaderBadges();
      this.renderCartDrawer();
      this.showToast('تمت إزالة المنتج من السلة');
    }

    toggleItemSelection(uid) {
      const item = this.cart.find(i => i.uid === uid);
      if (!item) return;
      item.selected = !item.selected;
      this.saveState();
      this.renderCartDrawer();
    }

    toggleSelectAll(checked) {
      this.cart.forEach(item => {
        item.selected = !!checked;
      });
      this.saveState();
      this.renderCartDrawer();
    }

    deleteSelectedItems() {
      const selectedCount = this.cart.filter(i => i.selected).length;
      if (!selectedCount) return;
      this.cart = this.cart.filter(i => !i.selected);
      this.saveState();
      this.updateHeaderBadges();
      this.renderCartDrawer();
      this.showToast(`تم حذف ${selectedCount} ${selectedCount === 1 ? 'منتج' : 'منتجات'} من السلة`);
    }

    clearSelectedItems() {
      this.cart = this.cart.filter(i => !i.selected);
      if (this.cart.length === 0) {
        this.promo = null;
      }
      this.saveState();
      this.updateHeaderBadges();
      this.renderCartDrawer();
    }

    clearCart() {
      this.cart = [];
      this.promo = null;
      this.saveState();
      this.updateHeaderBadges();
      this.renderCartDrawer();
    }

    getSelectedCartItems() {
      return this.cart.filter(i => i.selected);
    }

    getCartSubtotal() {
      return this.getSelectedCartItems().reduce((sum, item) => sum + (item.price * item.quantity), 0);
    }

    getCartSummary() {
      const totalCartQty = this.cart.reduce((sum, item) => sum + item.quantity, 0);
      const selectedItems = this.getSelectedCartItems();
      const selectedLineCount = selectedItems.length;
      const selectedQty = selectedItems.reduce((sum, item) => sum + item.quantity, 0);

      const subtotal = selectedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const productSavings = selectedItems.reduce(
        (sum, item) => sum + Math.max(0, (item.originalPrice - item.price) * item.quantity),
        0
      );

      const couponRate = this.promo ? (Number(this.promo.rate) || 0) : 0;
      const couponDiscount = subtotal * couponRate;
      const afterDiscount = Math.max(0, subtotal - couponDiscount);

      const shipping = selectedItems.length === 0 || afterDiscount >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE;
      const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_MIN - afterDiscount);
      const freeShippingPercent = selectedItems.length === 0
        ? 0
        : Math.min(100, (afterDiscount / FREE_SHIPPING_MIN) * 100);

      const total = afterDiscount + shipping;

      return {
        totalCartQty,
        totalLineCount: this.cart.length,
        selectedLineCount,
        selectedQty,
        subtotal,
        productSavings,
        couponDiscount,
        afterDiscount,
        shipping,
        remainingForFreeShipping,
        freeShippingPercent,
        total
      };
    }

    applyCoupon(rawCode) {
      const code = String(rawCode || '').trim().toUpperCase();
      if (!code || !Object.prototype.hasOwnProperty.call(PROMO_CODES, code)) {
        this.showToast('كود الخصم غير صالح. جرّب: ELEGANCE20', 'danger');
        return false;
      }
      this.promo = { code, rate: PROMO_CODES[code] };
      this.saveState();
      this.renderCartDrawer();
      this.showToast(`🎉 تم تفعيل خصم ${Math.round(this.promo.rate * 100)}% بنجاح!`);
      return true;
    }

    removeCoupon() {
      this.promo = null;
      this.saveState();
      const input = document.getElementById('couponCodeInput');
      if (input) input.value = '';
      this.renderCartDrawer();
      this.showToast('تمت إزالة كود الخصم');
    }

    updateCartSummary() {
      this.renderCartDrawer();
    }

    /* ================= Cart Drawer Rendering ================= */
    renderCartDrawer() {
      const summary = this.getCartSummary();
      const itemsContainer = document.getElementById('drawerCartItems');
      const headerCountEl = document.getElementById('drawerHeaderCount');
      const bulkToolbar = document.getElementById('cartBulkToolbar');
      const selectAllCheckbox = document.getElementById('cartSelectAllCheckbox');
      const selectedRatioEl = document.getElementById('selectedItemsRatio');
      const deleteSelectedBtn = document.getElementById('deleteSelectedCartBtn');
      const footerEl = document.getElementById('drawerFooter');

      if (headerCountEl) {
        headerCountEl.textContent = summary.totalCartQty;
      }

      // 1. Free Shipping Progress Bar
      this.renderShippingProgress(summary);

      // 2. Empty vs Populated Cart
      if (!this.cart.length) {
        if (bulkToolbar) bulkToolbar.style.display = 'none';
        if (footerEl) footerEl.style.display = 'none';
        if (itemsContainer) {
          itemsContainer.innerHTML = `
            <div class="cart-empty-box">
              <div class="empty-bag-circle">
                <i class="fa-solid fa-bag-shopping"></i>
              </div>
              <h4>سلة التسوق فارغة حالياً</h4>
              <p>أضف قطعك المفضلة من البدلات والقمصان الفاخرة لتظهر هنا فوراً.</p>
              <button type="button" class="btn btn-primary" onclick="window.app.closeCartDrawer(); document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });">
                <i class="fa-solid fa-compass"></i> استكشف التشكيلة
              </button>
            </div>
          `;
        }
        return;
      }

      if (bulkToolbar) bulkToolbar.style.display = 'flex';
      if (footerEl) footerEl.style.display = 'block';

      if (selectAllCheckbox) {
        const allSelected = summary.selectedLineCount === summary.totalLineCount && summary.totalLineCount > 0;
        const someSelected = summary.selectedLineCount > 0 && summary.selectedLineCount < summary.totalLineCount;
        selectAllCheckbox.checked = allSelected;
        selectAllCheckbox.indeterminate = someSelected;
      }

      if (selectedRatioEl) {
        selectedRatioEl.textContent = `${summary.selectedLineCount}/${summary.totalLineCount}`;
      }

      if (deleteSelectedBtn) {
        deleteSelectedBtn.disabled = summary.selectedLineCount === 0;
      }

      // 3. Render Cart Items with Shein-style Checkbox, Size, Color & Qty controls
      if (itemsContainer) {
        itemsContainer.innerHTML = this.cart.map(item => {
          const product = this.getProductById(item.id);
          const sizes = product ? product.sizes : [item.size];
          const colors = product ? product.colors : [item.color];
          const hasDiscount = item.originalPrice > item.price;

          const sizeOptions = sizes.map(sz =>
            `<option value="${sz}" ${sz === item.size ? 'selected' : ''}>${sz}</option>`
          ).join('');

          const colorOptions = colors.map(col =>
            `<option value="${col.hex}" ${col.hex === item.color?.hex ? 'selected' : ''}>${col.name}</option>`
          ).join('');

          return `
            <div class="cart-item ${item.selected ? 'is-selected' : 'is-unselected'}" data-uid="${item.uid}">
              <!-- Shein Selection Checkbox -->
              <label class="shein-checkbox-label cart-item-checkbox-wrap" aria-label="تحديد ${item.name}">
                <input
                  type="checkbox"
                  class="shein-checkbox-input js-cart-item-check"
                  data-uid="${item.uid}"
                  ${item.selected ? 'checked' : ''}
                />
                <span class="shein-checkbox-custom"><i class="fa-solid fa-check"></i></span>
              </label>

              <!-- Product Image -->
              <img
                src="${item.img}"
                alt="${item.name}"
                class="cart-item-img js-cart-quickview"
                data-pid="${item.id}"
                title="معاينة المنتج"
              />

              <!-- Info & Inline Variant Controls -->
              <div class="cart-item-info">
                <div class="cart-item-top-row">
                  <div class="cart-item-title js-cart-quickview" data-pid="${item.id}">${item.name}</div>
                  <button
                    type="button"
                    class="item-remove-btn js-cart-remove"
                    data-uid="${item.uid}"
                    title="حذف المنتج"
                    aria-label="حذف ${item.name}"
                  >
                    <i class="fa-regular fa-trash-can"></i>
                  </button>
                </div>

                <!-- Inline Size & Color Selectors (Shein Style) -->
                <div class="cart-variant-controls">
                  <div class="cart-variant-pill" title="تعديل المقاس">
                    <span class="variant-label">المقاس:</span>
                    <select class="cart-variant-select js-cart-size-select" data-uid="${item.uid}" aria-label="المقاس">
                      ${sizeOptions}
                    </select>
                    <i class="fa-solid fa-chevron-down variant-chevron"></i>
                  </div>

                  <div class="cart-variant-pill" title="تعديل اللون">
                    <span class="variant-color-dot" style="background:${item.color?.hex || '#0f172a'};"></span>
                    <select class="cart-variant-select js-cart-color-select" data-uid="${item.uid}" aria-label="اللون">
                      ${colorOptions}
                    </select>
                    <i class="fa-solid fa-chevron-down variant-chevron"></i>
                  </div>
                </div>

                <!-- Bottom Row: Price & Quantity Stepper -->
                <div class="cart-item-bottom">
                  <div class="cart-item-price-group">
                    <span class="cart-item-price">${this.formatMoney(item.price * item.quantity)}</span>
                    ${hasDiscount ? `<span class="cart-item-old-price">${this.formatMoney(item.originalPrice * item.quantity)}</span>` : ''}
                  </div>

                  <div class="qty-controller">
                    <button
                      type="button"
                      class="qty-btn js-cart-qty-minus"
                      data-uid="${item.uid}"
                      ${item.quantity <= 1 ? 'disabled' : ''}
                      aria-label="إنقاص الكمية"
                    >−</button>
                    <span class="qty-val">${item.quantity}</span>
                    <button
                      type="button"
                      class="qty-btn js-cart-qty-plus"
                      data-uid="${item.uid}"
                      aria-label="زيادة الكمية"
                    >+</button>
                  </div>
                </div>
              </div>
            </div>
          `;
        }).join('');
      }

      // 4. Footer Coupon & Totals Summary
      this.renderDrawerFooterSummary(summary);
    }

    renderShippingProgress(summary) {
      const wrap = document.getElementById('freeShippingProgressWrap');
      const msgEl = document.getElementById('shippingProgressMessage');
      const fillEl = document.getElementById('shippingProgressFill');
      if (!wrap || !msgEl || !fillEl) return;

      wrap.classList.remove('state-empty', 'state-progress', 'state-unlocked');

      if (summary.selectedLineCount === 0) {
        wrap.classList.add('state-empty');
        msgEl.innerHTML = `حدد منتجات بقيمة <strong>${this.formatMoney(FREE_SHIPPING_MIN)}</strong> للحصول على <strong>شحن مجاني</strong>!`;
        fillEl.style.width = '0%';
      } else if (summary.remainingForFreeShipping > 0) {
        wrap.classList.add('state-progress');
        msgEl.innerHTML = `تبقى لك <strong>${this.formatMoney(summary.remainingForFreeShipping)}</strong> فقط للحصول على <strong>شحن مجاني</strong>!`;
        fillEl.style.width = `${summary.freeShippingPercent.toFixed(1)}%`;
      } else {
        wrap.classList.add('state-unlocked');
        msgEl.innerHTML = `مبروك! لقد حصلت على <strong>شحن مجاني</strong> لطلبك المحدد 🎉`;
        fillEl.style.width = '100%';
      }
    }

    renderDrawerFooterSummary(summary) {
      const summaryQtyEl = document.getElementById('summarySelectedQty');
      const subtotalEl = document.getElementById('drawerSubtotal');
      const savingsRow = document.getElementById('drawerSavingsRow');
      const savingsEl = document.getElementById('drawerSavings');
      const discountRow = document.getElementById('drawerDiscountRow');
      const discountEl = document.getElementById('drawerDiscount');
      const shippingEl = document.getElementById('drawerShipping');
      const totalEl = document.getElementById('drawerTotal');
      const checkoutBtn = document.getElementById('checkoutBtnFromDrawer');
      const checkoutLabel = document.getElementById('checkoutBtnLabel');

      const activeCouponPill = document.getElementById('activeCouponPill');
      const activeCouponName = document.getElementById('activeCouponName');
      const couponHint = document.getElementById('couponQuickHint');
      const couponInput = document.getElementById('couponCodeInput');

      if (summaryQtyEl) summaryQtyEl.textContent = summary.selectedQty;
      if (subtotalEl) subtotalEl.textContent = this.formatMoney(summary.subtotal);

      if (savingsRow && savingsEl) {
        if (summary.productSavings > 0) {
          savingsRow.style.display = 'flex';
          savingsEl.textContent = `-${this.formatMoney(summary.productSavings)}`;
        } else {
          savingsRow.style.display = 'none';
        }
      }

      if (discountRow && discountEl) {
        if (this.promo && summary.couponDiscount > 0) {
          discountRow.style.display = 'flex';
          discountEl.textContent = `-${this.formatMoney(summary.couponDiscount)}`;
        } else {
          discountRow.style.display = 'none';
        }
      }

      if (activeCouponPill && activeCouponName && couponHint) {
        if (this.promo) {
          activeCouponPill.style.display = 'flex';
          activeCouponName.textContent = `${this.promo.code} (-${Math.round(this.promo.rate * 100)}%)`;
          couponHint.style.display = 'none';
          if (couponInput && !couponInput.value) couponInput.value = this.promo.code;
        } else {
          activeCouponPill.style.display = 'none';
          couponHint.style.display = 'flex';
        }
      }

      if (shippingEl) {
        if (summary.selectedLineCount === 0) {
          shippingEl.innerHTML = `<span style="color:var(--text-muted);">0.00 ${CURRENCY}</span>`;
        } else if (summary.shipping === 0) {
          shippingEl.innerHTML = `<span style="color:var(--success); font-weight:800;">مجاني ✓</span>`;
        } else {
          shippingEl.textContent = this.formatMoney(summary.shipping);
        }
      }

      if (totalEl) totalEl.textContent = this.formatMoney(summary.total);

      if (checkoutBtn && checkoutLabel) {
        const disabled = summary.selectedLineCount === 0;
        checkoutBtn.disabled = disabled;
        checkoutLabel.textContent = disabled
          ? 'حدد منتجاً لإتمام الطلب'
          : `إتمام الطلب (${summary.selectedQty}) • ${this.formatMoney(summary.total)}`;
      }
    }

    openCheckoutFromCart() {
      const selected = this.getSelectedCartItems();
      if (!selected.length) {
        this.showToast('يرجى تحديد منتج واحد على الأقل من السلة لإتمام الطلب', 'danger');
        return;
      }
      this.closeCartDrawer();
      window.checkoutManager?.prepareCheckout?.();
      this.openModal('checkoutModal');
    }

    /* ================= Wishlist ================= */
    toggleWishlist(productId) {
      const id = Number(productId);
      const idx = this.wishlist.indexOf(id);
      if (idx === -1) {
        this.wishlist.push(id);
        this.showToast('تمت إضافة القطعة إلى قائمة المفضلة ❤️');
      } else {
        this.wishlist.splice(idx, 1);
        this.showToast('تمت إزالة القطعة من قائمة المفضلة');
      }
      this.saveState();
      this.updateHeaderBadges();
      this.renderAllProductGrids();
      if (document.getElementById('wishlistModal')?.classList.contains('active')) {
        this.renderWishlistModal();
      }
    }

    isWishlisted(productId) {
      return this.wishlist.includes(Number(productId));
    }

    openWishlistModal() {
      this.renderWishlistModal();
      this.openModal('wishlistModal');
    }

    renderWishlistModal() {
      const container = document.getElementById('wishlistContent');
      if (!container) return;

      const items = this.wishlist.map(id => this.getProductById(id)).filter(Boolean);
      if (!items.length) {
        container.innerHTML = `
          <div style="text-align:center; padding:36px 16px; color:var(--text-muted);">
            <i class="fa-regular fa-heart" style="font-size:3rem; color:var(--border); margin-bottom:12px;"></i>
            <p style="font-weight:700; margin-bottom:14px;">قائمة المفضلة فارغة حالياً</p>
            <button type="button" class="btn btn-primary" onclick="window.app.closeModal('wishlistModal'); document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });">
              تصفح التشكيلة
            </button>
          </div>
        `;
        return;
      }

      container.innerHTML = `
        <div class="wishlist-list">
          ${items.map(p => `
            <div class="wishlist-item-row">
              <img src="${p.images[0]}" alt="${p.name}" />
              <div style="flex:1; min-width:0;">
                <div style="font-weight:800; color:var(--primary); font-size:0.95rem; margin-bottom:4px;">${p.name}</div>
                <div style="font-weight:900; color:var(--accent); font-size:0.95rem;">${this.formatMoney(p.price)}</div>
              </div>
              <div style="display:flex; gap:8px; align-items:center;">
                <button type="button" class="btn btn-primary" style="padding:8px 14px; font-size:0.82rem;" onclick="window.app.closeModal('wishlistModal'); window.app.addToCart(${p.id});">
                  <i class="fa-solid fa-bag-shopping"></i> أضف للسلة
                </button>
                <button type="button" class="icon-btn" style="width:36px; height:36px;" onclick="window.app.toggleWishlist(${p.id})" title="إزالة">
                  <i class="fa-solid fa-trash-can" style="color:var(--danger); font-size:0.9rem;"></i>
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    updateHeaderBadges() {
      const totalCartQty = this.cart.reduce((s, i) => s + i.quantity, 0);
      document.querySelectorAll('.cart-badge-count').forEach(badge => {
        badge.textContent = totalCartQty;
        badge.style.display = totalCartQty > 0 ? 'flex' : 'none';
      });

      const wishCount = this.wishlist.length;
      document.querySelectorAll('.wishlist-badge-count').forEach(badge => {
        badge.textContent = wishCount;
        badge.style.display = wishCount > 0 ? 'flex' : 'none';
      });
    }

    /* ================= Quick View Modal ================= */
    openQuickView(productId) {
      const p = this.getProductById(productId);
      const container = document.getElementById('quickViewContent');
      if (!p || !container) return;

      const sel = this.getCardSelection(p);
      const activeColor = p.colors.find(c => c.hex === sel.colorHex) || p.colors[0];
      const discountPct = p.original_price > p.price
        ? Math.round(((p.original_price - p.price) / p.original_price) * 100)
        : 0;
      const wishlisted = this.isWishlisted(p.id);

      container.innerHTML = `
        <div class="quickview-grid">
          <div class="quickview-gallery">
            <img id="qvMainImg" src="${p.images[0]}" alt="${p.name}" class="quickview-main-img" />
            <div class="quickview-thumbs">
              ${p.images.map((imgUrl, idx) => `
                <img
                  src="${imgUrl}"
                  alt="${p.name}"
                  class="quickview-thumb ${idx === 0 ? 'active' : ''}"
                  onclick="document.getElementById('qvMainImg').src='${imgUrl}'; document.querySelectorAll('.quickview-thumb').forEach(t => t.classList.remove('active')); this.classList.add('active');"
                />
              `).join('')}
            </div>
          </div>

          <div class="quickview-details">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
              <span class="product-category" style="margin:0;">${p.category_name}</span>
              <span style="font-size:0.84rem; color:#f59e0b; font-weight:700;">
                <i class="fa-solid fa-star"></i> ${p.rating} <span style="color:var(--text-muted);">(${p.reviews_count} تقييم)</span>
              </span>
            </div>

            <h2>${p.name}</h2>

            <div class="quickview-price-tag" style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
              <span>${this.formatMoney(p.price)}</span>
              ${p.original_price > p.price ? `<span style="font-size:1rem; color:var(--text-light); text-decoration:line-through; font-weight:600;">${this.formatMoney(p.original_price)}</span>` : ''}
              ${discountPct > 0 ? `<span class="badge-tag badge-discount">خصم ${discountPct}%</span>` : ''}
            </div>

            <p class="quickview-desc">${p.description}</p>
            <div style="background:#f8fafc; border:1px solid var(--border); border-radius:8px; padding:10px 14px; font-size:0.82rem; color:var(--text-muted); margin-bottom:18px;">
              ${p.details}
            </div>

            <!-- Color Selector -->
            <div style="margin-bottom:16px;">
              <div class="product-option-label">
                <span>اللون: <strong id="qvColorName" style="color:var(--primary);">${activeColor.name}</strong></span>
              </div>
              <div class="color-swatches">
                ${p.colors.map(col => `
                  <button
                    type="button"
                    class="color-swatch qv-color-btn ${col.hex === sel.colorHex ? 'active' : ''}"
                    style="background:${col.hex};"
                    title="${col.name}"
                    data-color="${col.hex}"
                    data-name="${col.name}"
                    onclick="window.app.setCardColor(${p.id}, '${col.hex}'); document.querySelectorAll('.qv-color-btn').forEach(b => b.classList.remove('active')); this.classList.add('active'); document.getElementById('qvColorName').textContent='${col.name}';"
                  ></button>
                `).join('')}
              </div>
            </div>

            <!-- Size Selector -->
            <div style="margin-bottom:20px;">
              <div class="product-option-label">
                <span>المقاس: <strong id="qvSizeName" style="color:var(--primary);">${sel.size}</strong></span>
                <button type="button" style="background:none; border:none; color:var(--accent); font-weight:700; cursor:pointer; font-family:inherit; text-decoration:underline;" onclick="window.app.openModal('sizeGuideModal')">
                  <i class="fa-solid fa-ruler-horizontal"></i> دليل المقاسات
                </button>
              </div>
              <div class="size-chips">
                ${p.sizes.map(sz => `
                  <button
                    type="button"
                    class="size-chip qv-size-btn ${sz === sel.size ? 'active' : ''}"
                    onclick="window.app.setCardSize(${p.id}, '${sz}'); document.querySelectorAll('.qv-size-btn').forEach(b => b.classList.remove('active')); this.classList.add('active'); document.getElementById('qvSizeName').textContent='${sz}';"
                  >${sz}</button>
                `).join('')}
              </div>
            </div>

            <!-- Quantity & Actions -->
            <div style="display:flex; gap:12px; align-items:center; margin-top:auto; flex-wrap:wrap;">
              <div class="qty-controller" style="height:46px;">
                <button type="button" class="qty-btn" style="height:44px; width:36px;" onclick="const el = document.getElementById('qvQtyVal'); el.textContent = Math.max(1, Number(el.textContent) - 1);">−</button>
                <span id="qvQtyVal" class="qty-val" style="padding:0 12px;">1</span>
                <button type="button" class="qty-btn" style="height:44px; width:36px;" onclick="const el = document.getElementById('qvQtyVal'); el.textContent = Number(el.textContent) + 1;">+</button>
              </div>

              <button
                type="button"
                class="btn btn-primary"
                style="flex:1; min-width:160px; height:46px;"
                onclick="const qty = Number(document.getElementById('qvQtyVal').textContent) || 1; window.app.closeModal('quickViewModal'); window.app.addToCart(${p.id}, { quantity: qty });"
              >
                <i class="fa-solid fa-bag-shopping"></i> أضف للسلة
              </button>

              <button
                type="button"
                class="icon-btn"
                style="width:46px; height:46px; border:1px solid var(--border); background:#fff;"
                onclick="window.app.toggleWishlist(${p.id}); this.querySelector('i').className = window.app.isWishlisted(${p.id}) ? 'fa-solid fa-heart' : 'fa-regular fa-heart'; this.querySelector('i').style.color = window.app.isWishlisted(${p.id}) ? 'var(--danger)' : '';"
                title="إضافة للمفضلة"
              >
                <i class="${wishlisted ? 'fa-solid' : 'fa-regular'} fa-heart" style="${wishlisted ? 'color:var(--danger);' : ''}"></i>
              </button>
            </div>
          </div>
        </div>
      `;

      this.openModal('quickViewModal');
    }

    /* ================= Catalog Filtering & Rendering ================= */
    setCategory(cat) {
      this.filters.category = this.normalizeCategory(cat);
      this.syncFilterUI();
      this.renderCatalogProducts();
    }

    setSize(sz) {
      this.filters.size = this.filters.size === sz ? null : sz;
      this.syncFilterUI();
      this.renderCatalogProducts();
    }

    setMaxPrice(val) {
      this.filters.maxPrice = Number(val) || 350;
      const label = document.getElementById('priceRangeVal');
      if (label) label.textContent = `حتى ${this.filters.maxPrice} ${CURRENCY}`;
      this.renderCatalogProducts();
    }

    setSearch(query) {
      this.filters.search = String(query || '').trim();
      const clearBtn = document.getElementById('clearSearchBtn');
      if (clearBtn) clearBtn.style.display = this.filters.search ? 'flex' : 'none';
      this.renderCatalogProducts();
    }

    setSort(sortVal) {
      this.filters.sort = sortVal || 'popular';
      this.renderCatalogProducts();
    }

    resetFilters() {
      this.filters = {
        category: 'all',
        size: null,
        maxPrice: 350,
        search: '',
        sort: 'popular'
      };

      const slider = document.getElementById('priceRangeSlider');
      const label = document.getElementById('priceRangeVal');
      const searchInput = document.getElementById('catalogSearchInput');
      const clearBtn = document.getElementById('clearSearchBtn');
      const sortSelect = document.getElementById('catalogSortSelect');

      if (slider) slider.value = '350';
      if (label) label.textContent = `حتى 350 ${CURRENCY}`;
      if (searchInput) searchInput.value = '';
      if (clearBtn) clearBtn.style.display = 'none';
      if (sortSelect) sortSelect.value = 'popular';

      this.syncFilterUI();
      this.renderCatalogProducts();
    }

    syncFilterUI() {
      document.querySelectorAll('.catalog-tab-btn[data-cat]').forEach(btn => {
        btn.classList.toggle('active', this.normalizeCategory(btn.dataset.cat) === this.filters.category);
      });

      document.querySelectorAll('.filter-item[data-cat]').forEach(item => {
        item.classList.toggle('active', this.normalizeCategory(item.dataset.cat) === this.filters.category);
      });

      document.querySelectorAll('.filter-size-chip[data-size]').forEach(chip => {
        chip.classList.toggle('active', chip.dataset.size === this.filters.size);
      });
    }

    getFilteredProducts() {
      const q = this.filters.search.toLowerCase();
      const list = this.products.filter(p => {
        const catMatch = this.filters.category === 'all' || p.category_slug === this.filters.category;
        const sizeMatch = !this.filters.size || p.sizes.some(
          sz => sz === this.filters.size || sz.includes(`(${this.filters.size})`)
        );
        const priceMatch = Number(p.price) <= Number(this.filters.maxPrice);
        const searchMatch = !q ||
          p.name.toLowerCase().includes(q) ||
          p.category_name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.colors.some(c => c.name.toLowerCase().includes(q));

        return catMatch && sizeMatch && priceMatch && searchMatch;
      });

      const sorted = [...list];
      switch (this.filters.sort) {
        case 'price_asc':
          sorted.sort((a, b) => a.price - b.price);
          break;
        case 'price_desc':
          sorted.sort((a, b) => b.price - a.price);
          break;
        case 'newest':
          sorted.sort((a, b) => (b.is_new ? 1 : 0) - (a.is_new ? 1 : 0) || b.id - a.id);
          break;
        default:
          sorted.sort((a, b) => (b.is_bestseller ? 1 : 0) - (a.is_bestseller ? 1 : 0) || b.rating - a.rating);
      }
      return sorted;
    }

    buildProductCardHTML(p) {
      const sel = this.getCardSelection(p);
      const wishlisted = this.isWishlisted(p.id);
      const discountPct = p.original_price > p.price
        ? Math.round(((p.original_price - p.price) / p.original_price) * 100)
        : 0;

      return `
        <article class="product-card" data-pid="${p.id}">
          <div class="product-img-box" onclick="window.app.openQuickView(${p.id})">
            <img src="${p.images[0]}" alt="${p.name}" loading="lazy" />

            <div class="product-badges">
              ${discountPct > 0 ? `<span class="badge-tag badge-discount">-${discountPct}%</span>` : ''}
              ${p.is_bestseller ? `<span class="badge-tag badge-bestseller">الأكثر طلباً</span>` : (p.is_new ? `<span class="badge-tag badge-new">جديد</span>` : '')}
            </div>

            <div class="product-actions-hover" onclick="event.stopPropagation()">
              <button
                type="button"
                class="action-circle-btn"
                title="معاينة سريعة"
                onclick="window.app.openQuickView(${p.id})"
              >
                <i class="fa-regular fa-eye"></i>
              </button>
              <button
                type="button"
                class="action-circle-btn ${wishlisted ? 'wishlisted' : ''}"
                title="${wishlisted ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}"
                onclick="window.app.toggleWishlist(${p.id})"
              >
                <i class="${wishlisted ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
              </button>
            </div>
          </div>

          <div class="product-info">
            <div class="product-category">${p.category_name}</div>
            <h3 class="product-title" onclick="window.app.openQuickView(${p.id})">${p.name}</h3>

            <div class="product-rating">
              <i class="fa-solid fa-star"></i>
              <span style="font-weight:800; color:var(--text-dark);">${p.rating}</span>
              <span class="count">(${p.reviews_count})</span>
            </div>

            <!-- Quick Variant Selection Directly on Card -->
            <div class="card-variants-strip">
              <div class="card-colors-row" title="اختر اللون">
                ${p.colors.map(col => `
                  <button
                    type="button"
                    class="card-color-dot ${col.hex === sel.colorHex ? 'active' : ''}"
                    data-pid="${p.id}"
                    data-color="${col.hex}"
                    title="${col.name}"
                    style="background:${col.hex};"
                    onclick="window.app.setCardColor(${p.id}, '${col.hex}')"
                  ></button>
                `).join('')}
              </div>

              <div class="card-sizes-row" title="اختر المقاس">
                ${p.sizes.slice(0, 4).map(sz => {
                  const m = sz.match(/\(([^)]+)\)/);
                  const shortLabel = m ? m[1] : sz;
                  return `
                    <button
                      type="button"
                      class="card-size-pill ${sz === sel.size ? 'active' : ''}"
                      data-pid="${p.id}"
                      data-size="${sz}"
                      onclick="window.app.setCardSize(${p.id}, '${sz}')"
                    >${shortLabel}</button>
                  `;
                }).join('')}
              </div>
            </div>

            <div class="product-price-row">
              <span class="current-price">${this.formatMoney(p.price)}</span>
              ${p.original_price > p.price ? `<span class="old-price">${this.formatMoney(p.original_price)}</span>` : ''}
            </div>

            <button type="button" class="btn-add-cart" onclick="window.app.addToCart(${p.id})">
              <i class="fa-solid fa-bag-shopping"></i>
              <span>أضف للسلة</span>
            </button>
          </div>
        </article>
      `;
    }

    renderFeaturedProducts() {
      const container = document.getElementById('homeFeaturedProducts');
      if (!container) return;
      const featured = this.products.filter(p => p.is_featured).slice(0, 4);
      container.innerHTML = featured.map(p => this.buildProductCardHTML(p)).join('');
    }

    renderCatalogProducts() {
      const grid = document.getElementById('catalogProductsGrid');
      const countEl = document.getElementById('catalogResultsCount');
      if (!grid) return;

      const list = this.getFilteredProducts();
      if (countEl) {
        countEl.textContent = `عرض ${list.length} من أصل ${this.products.length} قطعة`;
      }

      if (!list.length) {
        grid.innerHTML = `
          <div style="grid-column:1/-1; background:#fff; border:1px solid var(--border); border-radius:var(--radius-md); padding:44px 20px; text-align:center;">
            <i class="fa-solid fa-magnifying-glass" style="font-size:2.4rem; color:var(--border); margin-bottom:12px;"></i>
            <h3 style="font-weight:800; color:var(--primary); margin-bottom:6px;">لا توجد قطع مطابقة لخيارات البحث</h3>
            <p style="color:var(--text-muted); font-size:0.9rem; margin-bottom:16px;">جرّب تعديل الفلاتر أو مسح كلمة البحث.</p>
            <button type="button" class="btn btn-primary" onclick="window.app.resetFilters()">إعادة ضبط الفلاتر</button>
          </div>
        `;
        return;
      }

      grid.innerHTML = list.map(p => this.buildProductCardHTML(p)).join('');
    }

    renderAllProductGrids() {
      this.renderFeaturedProducts();
      this.renderCatalogProducts();
    }

    /* ================= Auth Integration ================= */
    openAuthModal() {
      this.syncAuthModalView();
      this.openModal('authModal');
    }

    syncAuthModalView() {
      const isLoggedIn = window.authManager?.isLoggedIn?.();
      const user = window.authManager?.getUser?.();
      const profileBox = document.getElementById('loggedInProfileBox');
      const formsWrap = document.getElementById('authFormsWrapper');

      if (profileBox && formsWrap) {
        if (isLoggedIn && user) {
          profileBox.style.display = 'block';
          formsWrap.style.display = 'none';
          const nameEl = document.getElementById('profileUserName');
          const emailEl = document.getElementById('profileUserEmail');
          if (nameEl) nameEl.textContent = user.fullName;
          if (emailEl) emailEl.textContent = user.email;
        } else {
          profileBox.style.display = 'none';
          formsWrap.style.display = 'block';
        }
      }
      window.authManager?.updateUI?.();
    }

    /* ================= Event Bindings ================= */
    bindEvents() {
      // Navbar Cart, Wishlist, Auth, Search & Mobile Nav
      document.getElementById('openCartBtn')?.addEventListener('click', () => this.openCartDrawer());
      document.getElementById('closeCartDrawerBtn')?.addEventListener('click', () => this.closeCartDrawer());
      document.getElementById('cartDrawerBackdrop')?.addEventListener('click', () => this.closeCartDrawer());

      document.getElementById('openWishlistBtn')?.addEventListener('click', () => this.openWishlistModal());
      document.getElementById('userBtn')?.addEventListener('click', () => this.openAuthModal());

      document.getElementById('navSearchBtn')?.addEventListener('click', () => {
        document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => document.getElementById('catalogSearchInput')?.focus(), 300);
      });

      document.getElementById('hamburgerBtn')?.addEventListener('click', () => this.openMobileNav());
      document.getElementById('closeMobileNavBtn')?.addEventListener('click', () => this.closeMobileNav());
      document.getElementById('mobileNavBackdrop')?.addEventListener('click', () => this.closeMobileNav());

      // Navigation & Category Jump Links
      document.querySelectorAll('[data-nav-cat]').forEach(link => {
        link.addEventListener('click', (e) => {
          const cat = link.dataset.navCat;
          this.closeMobileNav();
          document.querySelectorAll('.nav-link').forEach(n => n.classList.remove('active'));
          link.classList.add('active');
          if (cat !== 'home') {
            e.preventDefault();
            this.setCategory(cat);
            document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
          }
        });
      });

      document.querySelectorAll('[data-jump-cat]').forEach(el => {
        el.addEventListener('click', (e) => {
          e.preventDefault();
          const cat = el.dataset.jumpCat;
          this.setCategory(cat);
          document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
        });
      });

      // Promo Banner Quick Copy & Apply
      document.getElementById('copyPromoBannerBtn')?.addEventListener('click', () => {
        navigator.clipboard?.writeText('ELEGANCE20');
        const input = document.getElementById('couponCodeInput');
        if (input) input.value = 'ELEGANCE20';
        this.applyCoupon('ELEGANCE20');
      });

      // Catalog Filters
      document.querySelectorAll('.catalog-tab-btn[data-cat], .filter-item[data-cat]').forEach(el => {
        el.addEventListener('click', (e) => {
          e.preventDefault();
          this.setCategory(el.dataset.cat);
        });
      });

      document.querySelectorAll('.filter-size-chip[data-size]').forEach(chip => {
        chip.addEventListener('click', (e) => {
          e.preventDefault();
          this.setSize(chip.dataset.size);
        });
      });

      document.getElementById('priceRangeSlider')?.addEventListener('input', (e) => {
        this.setMaxPrice(e.target.value);
      });

      document.getElementById('catalogSearchInput')?.addEventListener('input', (e) => {
        this.setSearch(e.target.value);
      });

      document.getElementById('clearSearchBtn')?.addEventListener('click', () => {
        const searchInput = document.getElementById('catalogSearchInput');
        if (searchInput) searchInput.value = '';
        this.setSearch('');
      });

      document.getElementById('catalogSortSelect')?.addEventListener('change', (e) => {
        this.setSort(e.target.value);
      });

      document.getElementById('resetFiltersBtn')?.addEventListener('click', () => {
        this.resetFilters();
      });

      // Mobile Catalog Filter Drawer
      document.getElementById('mobileFilterToggleBtn')?.addEventListener('click', () => this.openMobileFilters());
      document.getElementById('closeCatalogFilterBtn')?.addEventListener('click', () => this.closeMobileFilters());
      document.getElementById('catalogSidebarBackdrop')?.addEventListener('click', () => this.closeMobileFilters());
      document.getElementById('applyMobileFiltersBtn')?.addEventListener('click', () => this.closeMobileFilters());

      // Cart Drawer Event Delegation (Checkboxes, Size, Color, Qty, Remove)
      const drawerBody = document.getElementById('drawerCartItems');
      if (drawerBody) {
        drawerBody.addEventListener('click', (e) => {
          const minusBtn = e.target.closest('.js-cart-qty-minus');
          if (minusBtn) {
            this.updateCartItemQty(minusBtn.dataset.uid, -1);
            return;
          }

          const plusBtn = e.target.closest('.js-cart-qty-plus');
          if (plusBtn) {
            this.updateCartItemQty(plusBtn.dataset.uid, 1);
            return;
          }

          const removeBtn = e.target.closest('.js-cart-remove');
          if (removeBtn) {
            this.removeCartItem(removeBtn.dataset.uid);
            return;
          }

          const qvTrigger = e.target.closest('.js-cart-quickview');
          if (qvTrigger) {
            this.closeCartDrawer();
            this.openQuickView(Number(qvTrigger.dataset.pid));
          }
        });

        drawerBody.addEventListener('change', (e) => {
          const checkInput = e.target.closest('.js-cart-item-check');
          if (checkInput) {
            this.toggleItemSelection(checkInput.dataset.uid);
            return;
          }

          const sizeSelect = e.target.closest('.js-cart-size-select');
          if (sizeSelect) {
            this.updateCartItemSize(sizeSelect.dataset.uid, sizeSelect.value);
            return;
          }

          const colorSelect = e.target.closest('.js-cart-color-select');
          if (colorSelect) {
            this.updateCartItemColor(colorSelect.dataset.uid, colorSelect.value);
          }
        });
      }

      // Bulk Select All & Bulk Delete
      document.getElementById('cartSelectAllCheckbox')?.addEventListener('change', (e) => {
        this.toggleSelectAll(e.target.checked);
      });

      document.getElementById('deleteSelectedCartBtn')?.addEventListener('click', () => {
        this.deleteSelectedItems();
      });

      // Coupon in Cart Drawer
      document.getElementById('applyCouponBtn')?.addEventListener('click', () => {
        const input = document.getElementById('couponCodeInput');
        this.applyCoupon(input?.value || '');
      });

      document.getElementById('couponCodeInput')?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          this.applyCoupon(e.target.value);
        }
      });

      document.getElementById('quickApplyEleganceBtn')?.addEventListener('click', () => {
        const input = document.getElementById('couponCodeInput');
        if (input) input.value = 'ELEGANCE20';
        this.applyCoupon('ELEGANCE20');
      });

      document.getElementById('removeCouponBtn')?.addEventListener('click', () => {
        this.removeCoupon();
      });

      // Checkout CTA from Cart Drawer
      document.getElementById('checkoutBtnFromDrawer')?.addEventListener('click', () => {
        this.openCheckoutFromCart();
      });

      // Backdrop click to close modals & Escape key
      document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
          if (e.target === overlay) {
            this.closeModal(overlay.id);
          }
        });
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          this.closeCartDrawer();
          this.closeMobileNav();
          this.closeMobileFilters();
          document.querySelectorAll('.modal-overlay.active').forEach(m => this.closeModal(m.id));
        }
      });

      // Auth Forms & Demo Buttons
      document.getElementById('demoAdminLoginBtn')?.addEventListener('click', () => {
        document.getElementById('loginEmail').value = 'admin@mensluxury.com';
        document.getElementById('loginPass').value = 'Password123!';
        document.getElementById('loginForm')?.dispatchEvent(new Event('submit', { cancelable: true }));
      });

      document.getElementById('demoCustomerLoginBtn')?.addEventListener('click', () => {
        document.getElementById('loginEmail').value = 'customer@example.com';
        document.getElementById('loginPass').value = 'Password123!';
        document.getElementById('loginForm')?.dispatchEvent(new Event('submit', { cancelable: true }));
      });

      document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail')?.value.trim();
        const pass = document.getElementById('loginPass')?.value;
        if (!window.authManager) return;
        const res = await window.authManager.login(email, pass);
        if (res.success) {
          this.showToast(`مرحباً ${res.user.fullName}!`);
          this.syncAuthModalView();
          this.closeModal('authModal');
        } else {
          this.showToast(res.message, 'danger');
        }
      });

      document.getElementById('registerForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('regName')?.value.trim();
        const email = document.getElementById('regEmail')?.value.trim();
        const pass = document.getElementById('regPass')?.value;
        if (!window.authManager) return;
        const res = await window.authManager.register(name, email, pass);
        if (res.success) {
          this.showToast('تم إنشاء الحساب وتسجيل الدخول بنجاح!');
          this.syncAuthModalView();
          this.closeModal('authModal');
        } else {
          this.showToast(res.message, 'danger');
        }
      });

      document.getElementById('logoutBtn')?.addEventListener('click', () => {
        window.authManager?.logout?.();
        this.syncAuthModalView();
        this.showToast('تم تسجيل الخروج');
      });
    }

    init() {
      if (window.__pendingCategory) {
        this.filters.category = this.normalizeCategory(window.__pendingCategory);
        window.__pendingCategory = null;
      }
      this.bindEvents();
      this.syncFilterUI();
      this.renderAllProductGrids();
      this.updateHeaderBadges();
      this.renderCartDrawer();
      this.syncAuthModalView();
      window.checkoutManager?.init?.();
    }
  }

  const app = new LuxuryStoreApp();
  window.app = app;
  window.store = app;
  window.luxuryApp = app;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => app.init());
  } else {
    app.init();
  }
})();
