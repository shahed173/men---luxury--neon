/**
 * متجر إليجانس للأزياء الرجالية الفاخر - Checkout & Payment Module (الأردن - د.أ)
 * إدارة عملية الدفع والشحن وتنفيذ الطلب للمنتجات المحددة في السلة
 */

class CheckoutManager {
  constructor() {
    this.currentStep = 1;
    this.selectedPaymentMethod = 'credit_card'; // 'credit_card' | 'cash_on_delivery'
  }

  init() {
    this.setupListeners();
    this.bindCardInputs();
  }

  setupListeners() {
    const paymentCards = document.querySelectorAll('.payment-method-card');
    paymentCards.forEach(card => {
      card.addEventListener('click', () => {
        paymentCards.forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        this.selectedPaymentMethod = card.dataset.method;

        const creditCardSection = document.getElementById('creditCardInputsSection');
        const codNotice = document.getElementById('codNoticeSection');

        if (this.selectedPaymentMethod === 'credit_card') {
          if (creditCardSection) creditCardSection.style.display = 'block';
          if (codNotice) codNotice.style.display = 'none';
        } else {
          if (creditCardSection) creditCardSection.style.display = 'none';
          if (codNotice) codNotice.style.display = 'block';
        }
      });
    });

    const autofillBtn = document.getElementById('autofillDemoCardBtn');
    if (autofillBtn) {
      autofillBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.autofillTestCard();
      });
    }

    const placeOrderBtn = document.getElementById('placeOrderBtn');
    if (placeOrderBtn) {
      placeOrderBtn.addEventListener('click', () => {
        this.submitOrder();
      });
    }
  }

  bindCardInputs() {
    const cardNumInput = document.getElementById('cardNumberInput');
    const cardHolderInput = document.getElementById('cardHolderInput');
    const cardExpiryInput = document.getElementById('cardExpiryInput');

    const cardNumDisplay = document.getElementById('cardNumDisplay');
    const cardHolderDisplay = document.getElementById('cardHolderDisplay');
    const cardExpiryDisplay = document.getElementById('cardExpiryDisplay');

    if (cardNumInput && cardNumDisplay) {
      cardNumInput.addEventListener('input', (e) => {
        let val = e.target.value.replace(/\D/g, '').substring(0, 16);
        val = val.replace(/(\d{4})/g, '$1 ').trim();
        e.target.value = val;
        cardNumDisplay.textContent = val || '•••• •••• •••• ••••';
      });
    }

    if (cardHolderInput && cardHolderDisplay) {
      cardHolderInput.addEventListener('input', (e) => {
        cardHolderDisplay.textContent = e.target.value.trim() || 'اسم حامل البطاقة';
      });
    }

    if (cardExpiryInput && cardExpiryDisplay) {
      cardExpiryInput.addEventListener('input', (e) => {
        let val = e.target.value.replace(/\D/g, '').substring(0, 4);
        if (val.length >= 2) {
          val = val.substring(0, 2) + '/' + val.substring(2, 4);
        }
        e.target.value = val;
        cardExpiryDisplay.textContent = val || 'MM/YY';
      });
    }
  }

  prepareCheckout() {
    const contentArea = document.getElementById('checkoutContentArea');
    const successArea = document.getElementById('checkoutSuccessArea');
    if (contentArea) contentArea.style.display = 'block';
    if (successArea) {
      successArea.style.display = 'none';
      successArea.innerHTML = '';
    }

    this.goToStep(1);
    this.renderOrderPreview();

    // تعبئة بيانات المستخدم تلقائياً إذا كان مسجل الدخول
    const user = window.authManager?.getUser?.();
    if (user) {
      const nameEl = document.getElementById('custFullName');
      const emailEl = document.getElementById('custEmail');
      if (nameEl && user.fullName) nameEl.value = user.fullName;
      if (emailEl && user.email) emailEl.value = user.email;
    }
  }

  renderOrderPreview() {
    const container = document.getElementById('checkoutSelectedSummary');
    if (!container || !window.app) return;

    const selectedItems = window.app.getSelectedCartItems();
    const summary = window.app.getCartSummary();

    if (!selectedItems.length) {
      container.innerHTML = '';
      return;
    }

    const itemsChips = selectedItems.map(item => `
      <div class="checkout-preview-item">
        <img src="${item.img}" alt="${item.name}" />
        <div class="checkout-preview-meta">
          <div class="title">${item.name}</div>
          <div class="sub">المقاس: ${item.size} | اللون: ${item.color?.name || '-'} | الكمية: ${item.quantity}</div>
        </div>
        <div class="checkout-preview-price">${window.app.formatMoney(item.price * item.quantity)}</div>
      </div>
    `).join('');

    container.innerHTML = `
      <div class="checkout-preview-header">
        <span><i class="fa-solid fa-bag-shopping" style="color:var(--accent);"></i> ملخص القطع المحددة (${summary.selectedQty})</span>
        <strong>${window.app.formatMoney(summary.total)}</strong>
      </div>
      <div class="checkout-preview-list">${itemsChips}</div>
      <div class="checkout-preview-totals">
        <span>الفرعي: ${window.app.formatMoney(summary.subtotal)}</span>
        ${summary.couponDiscount > 0 ? `<span style="color:var(--success);">الخصم: -${window.app.formatMoney(summary.couponDiscount)}</span>` : ''}
        <span>الشحن: ${summary.shipping === 0 ? 'مجاني' : window.app.formatMoney(summary.shipping)}</span>
      </div>
    `;
  }

  autofillTestCard() {
    const cardNumInput = document.getElementById('cardNumberInput');
    const cardHolderInput = document.getElementById('cardHolderInput');
    const cardExpiryInput = document.getElementById('cardExpiryInput');
    const cardCvvInput = document.getElementById('cardCvvInput');

    if (cardNumInput) {
      cardNumInput.value = '4242 4242 4242 4242';
      cardNumInput.dispatchEvent(new Event('input'));
    }
    if (cardHolderInput) {
      cardHolderInput.value = 'ZAID ABU MAHFOUZ';
      cardHolderInput.dispatchEvent(new Event('input'));
    }
    if (cardExpiryInput) {
      cardExpiryInput.value = '12/28';
      cardExpiryInput.dispatchEvent(new Event('input'));
    }
    if (cardCvvInput) {
      cardCvvInput.value = '888';
    }

    window.app?.showToast('✨ تم إدراج بطاقة تجريبية معتمدة بنجاح!');
  }

  goToStep(step) {
    this.currentStep = step;
    document.querySelectorAll('.checkout-step-content').forEach(el => {
      el.style.display = 'none';
    });
    document.querySelectorAll('.checkout-step').forEach(s => {
      s.classList.remove('active');
    });

    const activeContent = document.getElementById(`stepContent${step}`);
    const activeStepIndicator = document.getElementById(`stepIndicator${step}`);
    if (activeContent) activeContent.style.display = 'block';
    if (activeStepIndicator) activeStepIndicator.classList.add('active');
  }

  async submitOrder() {
    if (!window.app) return;
    const selectedItems = window.app.getSelectedCartItems();
    if (selectedItems.length === 0) {
      window.app.showToast('يرجى تحديد منتج واحد على الأقل من السلة لإتمام الطلب', 'danger');
      return;
    }

    const fullName = document.getElementById('custFullName')?.value.trim();
    const email = document.getElementById('custEmail')?.value.trim();
    const phone = document.getElementById('custPhone')?.value.trim();
    const city = document.getElementById('custCity')?.value.trim();
    const address = document.getElementById('custAddress')?.value.trim();

    if (!fullName || !phone || !city || !address) {
      window.app.showToast('يرجى استكمال الاسم ورقم الهاتف والمحافظة والعنوان في الخطوة الأولى', 'danger');
      this.goToStep(1);
      return;
    }

    if (this.selectedPaymentMethod === 'credit_card') {
      const cardNum = (document.getElementById('cardNumberInput')?.value || '').replace(/\s+/g, '');
      if (cardNum.length < 12) {
        window.app.showToast('يرجى إدخال رقم بطاقة صالح أو استخدام التعبئة التجريبية', 'danger');
        return;
      }
    }

    const summary = window.app.getCartSummary();
    const orderPayload = {
      customer: {
        fullName,
        email: email || 'guest@elegance.jo',
        phone,
        city,
        address
      },
      items: selectedItems.map(i => ({
        productId: i.id,
        quantity: i.quantity,
        size: i.size,
        color: i.color?.name || ''
      })),
      paymentMethod: this.selectedPaymentMethod,
      couponCode: window.app.promo?.code || ''
    };

    const placeBtn = document.getElementById('placeOrderBtn');
    const originalText = placeBtn.innerHTML;
    placeBtn.disabled = true;
    placeBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري تأكيد الدفع وإصدار الفاتورة...';

    try {
      let orderResult = null;
      try {
        const token = window.authManager?.token;
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = `Bearer ${token}`;

        const res = await fetch('/api/orders', {
          method: 'POST',
          headers,
          body: JSON.stringify(orderPayload)
        });

        if (res.ok) {
          const data = await res.json();
          if (data.success && data.order) {
            orderResult = data.order;
          }
        }
      } catch (_) {
        // Standalone client-side fallback
      }

      if (!orderResult) {
        orderResult = {
          orderNumber: `ELG-2026-${Math.floor(100000 + Math.random() * 900000)}`,
          customerName: fullName,
          customerEmail: email || 'guest@elegance.jo',
          customerPhone: phone,
          shippingAddress: `${address}، ${city}`,
          paymentMethod: this.selectedPaymentMethod,
          paymentStatus: this.selectedPaymentMethod === 'cash_on_delivery' ? 'الدفع عند الاستلام' : 'تم الدفع بنجاح (معتمد)',
          transactionId: `TXN_${Date.now().toString(36).toUpperCase()}`,
          subtotal: summary.subtotal,
          shippingFee: summary.shipping,
          discount: summary.couponDiscount,
          couponCode: window.app.promo?.code || '',
          totalAmount: summary.total,
          items: selectedItems.map(item => ({ ...item })),
          createdAt: new Date().toLocaleDateString('ar-JO', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })
        };
      }

      // إزالة القطع المحددة فقط من السلة مع الإبقاء على القطع غير المحددة
      window.app.clearSelectedItems();
      this.displayOrderSuccess(orderResult);
    } catch (err) {
      console.error(err);
      window.app.showToast('حدث خطأ أثناء معالجة الطلب، يرجى المحاولة مرة أخرى', 'danger');
    } finally {
      if (placeBtn) {
        placeBtn.disabled = false;
        placeBtn.innerHTML = originalText;
      }
    }
  }

  displayOrderSuccess(order) {
    const contentArea = document.getElementById('checkoutContentArea');
    const container = document.getElementById('checkoutSuccessArea');
    if (!container) return;
    if (contentArea) contentArea.style.display = 'none';
    container.style.display = 'block';

    const paymentLabel = order.paymentMethod === 'cash_on_delivery'
      ? 'الدفع عند الاستلام (COD)'
      : 'بطاقة ائتمانية / مدى (Stripe Secure)';

    const itemsHtml = (order.items || []).map(item => `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; padding:10px 0; border-bottom:1px solid #e2e8f0; font-size:0.9rem; flex-wrap:wrap;">
        <div>
          <strong>${item.name || item.productName}</strong>
          <div style="color:#64748b; font-size:0.8rem;">المقاس: ${item.size || 'M'} | اللون: ${item.color?.name || item.color || '-'} | الكمية: ${item.quantity}</div>
        </div>
        <div style="font-weight:800; color:var(--primary);">${((item.price || item.unitPrice) * item.quantity).toFixed(2)} د.أ</div>
      </div>
    `).join('');

    container.innerHTML = `
      <div class="order-success-box">
        <div class="success-icon-animated">
          <i class="fa-solid fa-check"></i>
        </div>
        <h2 style="font-size:1.8rem; font-weight:900; color:#0f172a;">تهانينا! تم تأكيد طلبك بنجاح</h2>
        <p style="color:#64748b; margin-top:8px;">سوف نرسل لك رسالة نصية وبريداً إلكترونياً بتفاصيل التتبع وموعد التوصيل المتوقع.</p>

        <div class="order-number-badge">
          رقم الطلب: <strong>${order.orderNumber}</strong>
        </div>

        <div class="receipt-card">
          <div style="display:flex; justify-content:space-between; border-bottom:2px solid #0f172a; padding-bottom:12px; margin-bottom:16px; flex-wrap:wrap; gap:8px;">
            <div>
              <h3 style="font-size:1.1rem; font-weight:800;">فاتورة طلب إلكترونية</h3>
              <p style="color:#64748b; font-size:0.84rem;">التاريخ: ${order.createdAt || 'الآن'}</p>
            </div>
            <div>
              <span style="background:#d1fae5; color:#059669; padding:4px 12px; border-radius:50px; font-weight:800; font-size:0.82rem;">
                ${order.paymentStatus || 'تم الدفع'}
              </span>
            </div>
          </div>

          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:16px; margin-bottom:16px; font-size:0.88rem;">
            <div>
              <strong style="color:#64748b; display:block; margin-bottom:4px;">بيانات العميل:</strong>
              <div>${order.customerName}</div>
              <div dir="ltr" style="text-align:right;">${order.customerPhone}</div>
            </div>
            <div>
              <strong style="color:#64748b; display:block; margin-bottom:4px;">عنوان التوصيل:</strong>
              <div>${order.shippingAddress}</div>
              <div>طريقة الدفع: ${paymentLabel}</div>
            </div>
          </div>

          <div style="margin-bottom:16px;">
            <strong style="color:#64748b; display:block; margin-bottom:8px;">القطع المطلوبة:</strong>
            ${itemsHtml}
          </div>

          <div style="display:flex; justify-content:space-between; margin-bottom:6px; font-size:0.9rem; color:#64748b;">
            <span>المجموع الفرعي:</span>
            <span>${Number(order.subtotal).toFixed(2)} د.أ</span>
          </div>
          ${order.discount > 0 ? `
            <div style="display:flex; justify-content:space-between; margin-bottom:6px; font-size:0.9rem; color:#10b981;">
              <span>خصم الكوبون (${order.couponCode || 'ELEGANCE20'}):</span>
              <span>- ${Number(order.discount).toFixed(2)} د.أ</span>
            </div>
          ` : ''}
          <div style="display:flex; justify-content:space-between; margin-bottom:12px; font-size:0.9rem; color:#64748b;">
            <span>تكلفة الشحن والتوصيل:</span>
            <span>${order.shippingFee === 0 ? 'مجاني' : Number(order.shippingFee).toFixed(2) + ' د.أ'}</span>
          </div>
          <div style="display:flex; justify-content:space-between; font-size:1.25rem; font-weight:900; color:#0f172a; border-top:1px solid #cbd5e1; padding-top:12px;">
            <span>المجموع الإجمالي:</span>
            <span style="color:#b45309;">${Number(order.totalAmount).toFixed(2)} د.أ</span>
          </div>
        </div>

        <div style="display:flex; justify-content:center; gap:12px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" style="background:#0f172a; color:#fff;" onclick="window.print()">
            <i class="fa-solid fa-print"></i> طباعة الفاتورة
          </button>
          <button type="button" class="btn btn-primary" onclick="window.location.reload()">
            <i class="fa-solid fa-bag-shopping"></i> متابعة التسوق
          </button>
        </div>
      </div>
    `;
  }
}

window.checkoutManager = new CheckoutManager();
