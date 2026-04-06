/* ============================================================
   KINGDOM APPAREL — script.js
   Vanilla JS — no Vue, no dependencies
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {

  /* ============================================================
     1. MOBILE MENU TOGGLE
     ============================================================ */
  var hamburger = document.getElementById('hamburger');
  var mobileMenu = document.getElementById('mobile-menu');
  var closeMenu = document.getElementById('close-menu');
  var overlay = document.querySelector('.mobile-menu-overlay');

  function openMobileMenu() {
    if (mobileMenu) mobileMenu.classList.add('open');
    if (overlay) overlay.classList.add('visible');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileMenu() {
    if (mobileMenu) mobileMenu.classList.remove('open');
    if (overlay) overlay.classList.remove('visible');
    document.body.style.overflow = '';
  }

  if (hamburger) hamburger.addEventListener('click', openMobileMenu);
  if (closeMenu) closeMenu.addEventListener('click', closeMobileMenu);
  if (overlay) overlay.addEventListener('click', closeMobileMenu);

  /* ============================================================
     2. PRODUCT IMAGE SWITCHER (sproduct.html)
     ============================================================ */
  var mainImg = document.getElementById('MainImg');
  var smallImgs = document.querySelectorAll('.small-img-col');

  if (mainImg && smallImgs.length > 0) {
    // Mark first thumbnail as active
    if (smallImgs[0]) smallImgs[0].classList.add('active-thumb');

    smallImgs.forEach(function (col) {
      col.addEventListener('click', function () {
        var img = col.querySelector('img');
        if (img) {
          mainImg.src = img.src;
          smallImgs.forEach(function (c) { c.classList.remove('active-thumb'); });
          col.classList.add('active-thumb');
        }
      });
    });
  }

  /* ============================================================
     3. CART COUNT BADGE
     ============================================================ */
  function getCart() {
    try {
      return JSON.parse(localStorage.getItem('ka_cart') || '[]');
    } catch (e) {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem('ka_cart', JSON.stringify(cart));
  }

  function updateCartCount() {
    var badges = document.querySelectorAll('#cart-count');
    var cart = getCart();
    var total = cart.reduce(function (sum, item) { return sum + (item.qty || 1); }, 0);
    badges.forEach(function (badge) {
      badge.textContent = total;
    });
  }

  updateCartCount();

  /* Toast notification */
  function showToast(msg) {
    var toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(function () { toast.classList.remove('show'); }, 2500);
  }

  /* Add to Cart buttons on product grids */
  var cartBtns = document.querySelectorAll('.cart-btn');
  cartBtns.forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      var pro = btn.closest('.pro');
      var name = pro ? (pro.querySelector('h5') || {}).textContent || 'Product' : 'Product';
      var price = pro ? (pro.querySelector('h4') || {}).textContent || '' : '';
      var img = pro ? (pro.querySelector('img') || {}).src || '' : '';

      var cart = getCart();
      var existing = cart.find(function (i) { return i.name === name; });
      if (existing) {
        existing.qty = (existing.qty || 1) + 1;
      } else {
        cart.push({ name: name, price: price, img: img, qty: 1 });
      }
      saveCart(cart);
      updateCartCount();
      showToast('Added to cart \u2713');
    });
  });

  /* Add to Cart on sproduct.html */
  var addToCartBtn = document.querySelector('.add-to-cart-btn');
  if (addToCartBtn) {
    addToCartBtn.addEventListener('click', function () {
      var name = (document.querySelector('.single-pro-details h2') || {}).textContent || 'Product';
      var price = (document.querySelector('.pro-price') || {}).textContent || '';
      var img = mainImg ? mainImg.src : '';
      var qtyInput = document.getElementById('qty-input');
      var qty = qtyInput ? parseInt(qtyInput.value, 10) : 1;

      var cart = getCart();
      var existing = cart.find(function (i) { return i.name === name; });
      if (existing) {
        existing.qty = (existing.qty || 1) + qty;
      } else {
        cart.push({ name: name, price: price, img: img, qty: qty });
      }
      saveCart(cart);
      updateCartCount();
      showToast('Added to cart \u2713');
    });
  }

  /* Move to Cart on wishlist.html */
  var moveBtns = document.querySelectorAll('.wish-move-btn');
  moveBtns.forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      var pro = btn.closest('.pro');
      var name = pro ? (pro.querySelector('h5') || {}).textContent || 'Product' : 'Product';
      var price = pro ? (pro.querySelector('h4') || {}).textContent || '' : '';
      var img = pro ? (pro.querySelector('img') || {}).src || '' : '';

      var cart = getCart();
      var existing = cart.find(function (i) { return i.name === name; });
      if (existing) {
        existing.qty = (existing.qty || 1) + 1;
      } else {
        cart.push({ name: name, price: price, img: img, qty: 1 });
      }
      saveCart(cart);
      updateCartCount();
      showToast('Moved to cart \u2713');
    });
  });

  /* ============================================================
     4. SHOP PAGE FILTER
     ============================================================ */
  var filterPills = document.querySelectorAll('.filter-pill');
  var productCards = document.querySelectorAll('.pro[data-category]');
  var itemsCountEl = document.querySelector('.items-count');

  function updateItemsCount() {
    if (!itemsCountEl) return;
    var visible = document.querySelectorAll('.pro[data-category]:not([style*="display: none"])').length;
    itemsCountEl.textContent = 'Showing ' + visible + ' items';
  }

  if (filterPills.length > 0) {
    filterPills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        filterPills.forEach(function (p) { p.classList.remove('active'); });
        pill.classList.add('active');

        var cat = pill.getAttribute('data-filter');

        productCards.forEach(function (card) {
          if (cat === 'all' || card.getAttribute('data-category') === cat) {
            card.style.display = '';
          } else {
            card.style.display = 'none';
          }
        });

        updateItemsCount();
      });
    });

    updateItemsCount();
  }

  /* Sort dropdown (basic DOM sort) */
  var sortSelect = document.querySelector('.sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', function () {
      var val = sortSelect.value;
      var container = document.querySelector('.pro-container');
      if (!container) return;

      var cards = Array.from(container.querySelectorAll('.pro[data-category]'));

      cards.sort(function (a, b) {
        if (val === 'price-low') {
          return parseFloat((a.querySelector('h4') || {}).textContent || '0') -
                 parseFloat((b.querySelector('h4') || {}).textContent || '0');
        } else if (val === 'price-high') {
          return parseFloat((b.querySelector('h4') || {}).textContent || '0') -
                 parseFloat((a.querySelector('h4') || {}).textContent || '0');
        }
        return 0;
      });

      cards.forEach(function (card) { container.appendChild(card); });
    });
  }

  /* ============================================================
     5. QUANTITY CONTROLS — sproduct.html
     ============================================================ */
  var qtyMinus = document.getElementById('qty-minus');
  var qtyPlus = document.getElementById('qty-plus');
  var qtyInput = document.getElementById('qty-input');

  if (qtyMinus && qtyPlus && qtyInput) {
    qtyMinus.addEventListener('click', function () {
      var v = parseInt(qtyInput.value, 10);
      if (v > 1) qtyInput.value = v - 1;
    });

    qtyPlus.addEventListener('click', function () {
      var v = parseInt(qtyInput.value, 10);
      qtyInput.value = v + 1;
    });
  }

  /* ============================================================
     5b. QUANTITY CONTROLS + TOTAL UPDATE — cart.html
     ============================================================ */
  function parsePrice(str) {
    return parseFloat((str || '0').replace(/[^0-9.]/g, '')) || 0;
  }

  function formatPrice(num) {
    return '\u00A3' + num.toFixed(2);
  }

  function updateCartTotals() {
    var rows = document.querySelectorAll('.cart-table tbody tr');
    var subtotal = 0;

    rows.forEach(function (row) {
      var priceCell = row.querySelector('.row-price');
      var qtyInp = row.querySelector('.cart-qty-input');
      var totalCell = row.querySelector('.row-total');

      if (priceCell && qtyInp && totalCell) {
        var price = parsePrice(priceCell.textContent);
        var qty = parseInt(qtyInp.value, 10) || 1;
        var lineTotal = price * qty;
        totalCell.textContent = formatPrice(lineTotal);
        subtotal += lineTotal;
      }
    });

    var subtotalEl = document.getElementById('summary-subtotal');
    var totalEl = document.getElementById('summary-total');
    if (subtotalEl) subtotalEl.textContent = formatPrice(subtotal);
    if (totalEl) totalEl.textContent = formatPrice(subtotal);
  }

  /* Cart qty buttons */
  document.querySelectorAll('.cart-qty-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var row = btn.closest('tr');
      if (!row) return;
      var inp = row.querySelector('.cart-qty-input');
      if (!inp) return;
      var v = parseInt(inp.value, 10) || 1;
      if (btn.classList.contains('cart-minus')) {
        if (v > 1) inp.value = v - 1;
      } else {
        inp.value = v + 1;
      }
      updateCartTotals();
    });
  });

  /* Cart remove buttons */
  document.querySelectorAll('.cart-remove-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var row = btn.closest('tr');
      if (row) {
        row.remove();
        updateCartTotals();
      }
    });
  });

  /* Initial cart total calc */
  if (document.querySelector('.cart-table')) {
    updateCartTotals();
  }

  /* ============================================================
     6. CONTACT FORM VALIDATION
     ============================================================ */
  var contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var valid = true;

      // Clear previous errors
      contactForm.querySelectorAll('.field-error').forEach(function (el) {
        el.classList.remove('field-error');
      });
      contactForm.querySelectorAll('.form-error-msg').forEach(function (el) {
        el.classList.remove('visible');
        el.textContent = '';
      });

      function showError(field, msg) {
        field.classList.add('field-error');
        var err = field.parentElement.querySelector('.form-error-msg');
        if (err) { err.textContent = msg; err.classList.add('visible'); }
        valid = false;
      }

      var nameField = document.getElementById('cf-name');
      var emailField = document.getElementById('cf-email');
      var subjectField = document.getElementById('cf-subject');
      var messageField = document.getElementById('cf-message');

      if (nameField && nameField.value.trim() === '') {
        showError(nameField, 'Please enter your full name.');
      }

      if (emailField) {
        if (emailField.value.trim() === '') {
          showError(emailField, 'Please enter your email address.');
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value.trim())) {
          showError(emailField, 'Please enter a valid email address.');
        }
      }

      if (subjectField && subjectField.value === '') {
        showError(subjectField, 'Please select a subject.');
      }

      if (messageField && messageField.value.trim() === '') {
        showError(messageField, 'Please enter a message.');
      }

      if (valid) {
        contactForm.style.display = 'none';
        var success = document.getElementById('form-success');
        if (success) success.classList.add('visible');
      }
    });
  }

  /* ============================================================
     7. FAQ ACCORDION
     ============================================================ */
  var faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(function (item) {
    var question = item.querySelector('.faq-question');
    if (!question) return;

    question.addEventListener('click', function () {
      var isOpen = item.classList.contains('open');

      // Close all
      faqItems.forEach(function (i) { i.classList.remove('open'); });

      // Open clicked if it was closed
      if (!isOpen) item.classList.add('open');
    });
  });

  /* ============================================================
     8. PRODUCT TABS (sproduct.html)
     ============================================================ */
  var tabBtns = document.querySelectorAll('.tab-btn');
  var tabPanels = document.querySelectorAll('.tab-panel');

  tabBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      tabBtns.forEach(function (b) { b.classList.remove('active'); });
      tabPanels.forEach(function (p) { p.classList.remove('active'); });

      btn.classList.add('active');
      var target = document.getElementById(btn.getAttribute('data-tab'));
      if (target) target.classList.add('active');
    });
  });

  /* ============================================================
     9. STICKY HEADER SHADOW
     ============================================================ */
  var header = document.getElementById('header');
  if (header) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 50) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    });
  }

  /* ============================================================
     10. SIZE PILL SELECTION (sproduct.html)
     ============================================================ */
  var sizePills = document.querySelectorAll('.size-pill');
  sizePills.forEach(function (pill) {
    pill.addEventListener('click', function () {
      sizePills.forEach(function (p) { p.classList.remove('selected'); });
      pill.classList.add('selected');
    });
  });

  /* ============================================================
     11. WISHLIST HEART BUTTON (remove item)
     ============================================================ */
  document.querySelectorAll('.wish-heart-btn').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      var card = btn.closest('.pro');
      if (card) {
        card.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        card.style.opacity = '0';
        card.style.transform = 'scale(0.9)';
        setTimeout(function () { card.remove(); }, 300);
      }
    });
  });

  /* ============================================================
     12. FAQ PAGE — Tab switching
     ============================================================ */
  var faqTabBtns = document.querySelectorAll('.faq-tab-btn');
  var faqTabContents = document.querySelectorAll('.faq-tab-content');

  if (faqTabBtns.length > 0) {
    faqTabBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        faqTabBtns.forEach(function (b) { b.classList.remove('active'); });
        faqTabContents.forEach(function (c) { c.classList.remove('active'); });

        btn.classList.add('active');
        var target = document.getElementById(btn.getAttribute('data-tab'));
        if (target) target.classList.add('active');
      });
    });
  }

  /* ============================================================
     13. SIZE GUIDE PAGE — Unit toggle (inches / centimetres)
     ============================================================ */
  var unitBtns = document.querySelectorAll('.unit-btn');

  if (unitBtns.length > 0) {
    unitBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        unitBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');

        var unit = btn.getAttribute('data-unit');
        document.querySelectorAll('.unit-in').forEach(function (el) {
          el.style.display = (unit === 'in') ? '' : 'none';
        });
        document.querySelectorAll('.unit-cm').forEach(function (el) {
          el.style.display = (unit === 'cm') ? '' : 'none';
        });
      });
    });
  }

  /* ============================================================
     14. BACK TO TOP BUTTON
     ============================================================ */
  var backToTop = document.getElementById('back-to-top');
  if (backToTop) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 400) {
        backToTop.classList.add('visible');
      } else {
        backToTop.classList.remove('visible');
      }
    });
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ============================================================
     15. SMOOTH SCROLL for anchor links
     ============================================================ */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var href = anchor.getAttribute('href');
      if (href === '#') return;
      var target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  /* ============================================================
     16. FLASH SALE COUNTDOWN TIMER
     ============================================================ */
  var flashEnd = new Date().getTime() + (7 * 60 * 60 * 1000 + 43 * 60 * 1000 + 20 * 1000);

  function padTwo(n) { return String(n).padStart(2, '0'); }

  function tickFlash() {
    var now = new Date().getTime();
    var diff = flashEnd - now;
    if (diff < 0) { flashEnd = new Date().getTime() + 8 * 3600 * 1000; diff = 8 * 3600 * 1000; }
    var h = Math.floor(diff / 3600000);
    var m = Math.floor((diff % 3600000) / 60000);
    var s = Math.floor((diff % 60000) / 1000);
    var hEl = document.getElementById('timer-h');
    var mEl = document.getElementById('timer-m');
    var sEl = document.getElementById('timer-s');
    if (hEl) hEl.textContent = padTwo(h);
    if (mEl) mEl.textContent = padTwo(m);
    if (sEl) sEl.textContent = padTwo(s);
  }

  if (document.getElementById('timer-h')) {
    tickFlash();
    setInterval(tickFlash, 1000);
  }

  /* ============================================================
     17. MOBILE SUB-NAV ACCORDION
     ============================================================ */
  document.querySelectorAll('.mobile-has-sub > a').forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      var parent = link.parentElement;
      var sub = parent.querySelector('.mobile-sub');
      if (!sub) return;
      var isOpen = parent.classList.contains('sub-open');
      // Close all
      document.querySelectorAll('.mobile-has-sub').forEach(function (li) {
        li.classList.remove('sub-open');
        var s = li.querySelector('.mobile-sub');
        if (s) s.classList.remove('sub-open');
      });
      if (!isOpen) {
        parent.classList.add('sub-open');
        sub.classList.add('sub-open');
      }
    });
  });

  /* ============================================================
     18. SUBCATEGORY TABS (men.html / women.html)
     ============================================================ */
  var subcatBtns = document.querySelectorAll('.subcat-btn');
  var subcatProducts = document.querySelectorAll('.pro[data-subcat]');
  var subcatCount = document.querySelector('.items-count');

  if (subcatBtns.length > 0) {
    subcatBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        subcatBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var cat = btn.getAttribute('data-subcat');
        var visible = 0;
        subcatProducts.forEach(function (card) {
          if (cat === 'all' || card.getAttribute('data-subcat') === cat) {
            card.style.display = '';
            visible++;
          } else {
            card.style.display = 'none';
          }
        });
        if (subcatCount) subcatCount.textContent = 'Showing ' + visible + ' items';
      });
    });

    // Initial count
    if (subcatCount) subcatCount.textContent = 'Showing ' + subcatProducts.length + ' items';
  }

});
