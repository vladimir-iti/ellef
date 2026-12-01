/* Форма заказа ленты: выбор типа и размеров, несколько позиций, отправка заявки.
   Открывается любой кнопкой [data-order]; data-order="<ключ ленты>"
   сразу выбирает тип ленты (ключи — в tools/products.py). */
(function () {
  'use strict';

  var dialog = document.getElementById('order');
  var tpl = document.getElementById('order-position');
  if (!dialog || !tpl || typeof dialog.showModal !== 'function') return;

  /* Ассортимент — как в таблицах размеров на страницах лент */
  /* TAPES:BEGIN — генерирует tools/products.py, вручную не править */
  var TAPES = {"masking-tape": {"name": "Малярная клейкая лента", "short": "Малярная", "img": "/ellef/images/masking-tape.webp", "group": "masking", "thick": [120], "sizes": [[15, 25], [19, 25], [19, 50], [25, 25], [25, 40], [25, 50], [30, 25], [30, 50], [38, 25], [38, 50], [50, 25], [50, 40], [50, 50], [75, 25], [75, 50], [96, 50]]}, "heat-resistant-masking-tape": {"name": "Термостойкая малярная лента", "short": "Термостойкая малярная", "img": "/ellef/images/heat-resistant-masking-tape.webp", "group": "masking", "thick": [130, 135, 160], "sizes": [[19, 25], [19, 50], [24, 25], [24, 50], [30, 25], [30, 50], [36, 25], [36, 50], [48, 25], [48, 50], [72, 25], [72, 50]]}, "double-sided-fabric-tape": {"name": "Двусторонняя клейкая лента на тканевой основе", "short": "Двусторонняя тканевая", "img": "/ellef/images/double-sided-fabric-tape.webp", "group": "double", "thick": [160], "sizes": [[19, 10], [25, 10], [25, 25], [30, 10], [38, 10], [38, 25], [50, 25]]}, "double-sided-pp-tape": {"name": "Двусторонняя полипропиленовая клейкая лента", "short": "Двусторонняя полипропиленовая", "img": "/ellef/images/double-sided-pp-tape.webp", "group": "double", "thick": [90], "sizes": [[9, 25], [12, 25], [19, 25], [25, 10], [25, 25], [30, 10], [38, 10], [38, 25], [50, 10], [50, 25], [50, 40]]}, "double-sided-paper-tape": {"name": "Двусторонняя клейкая лента на бумажной основе", "short": "Двусторонняя бумажная", "img": "/ellef/images/double-sided-paper-tape.webp", "group": "double", "thick": [90], "sizes": [[36, 25], [36, 50], [48, 25], [48, 50]]}, "double-sided-foam-tape": {"name": "Двусторонняя клейкая лента на вспененной основе", "short": "Двусторонняя вспененная", "img": "/ellef/images/double-sided-foam-tape.webp", "group": "double", "thick": [800], "sizes": [[12, 10], [15, 5], [15, 10], [19, 5], [19, 10], [19, 25], [25, 10], [25, 25], [38, 10], [50, 10]]}, "reinforced": {"name": "Техническая клейкая лента ТПЛ", "short": "Техническая ТПЛ", "img": "/ellef/images/product-reinforced.webp", "group": "special", "thick": [130, 150], "sizes": [[48, 15], [48, 25], [48, 50], [50, 15], [50, 25], [50, 50]]}, "fiberglass": {"name": "Клейкая лента, усиленная стекловолокном", "short": "Усиленная стекловолокном", "img": "/ellef/images/fiberglass-roll.webp", "group": "special", "thick": [140], "sizes": [[48, 15], [48, 25], [48, 50], [50, 15], [50, 25], [50, 50]]}, "aluminium-tape": {"name": "Алюминиевая клейкая лента", "short": "Алюминиевая", "img": "/ellef/images/aluminium-tape.webp", "group": "special", "thick": [50, 60], "sizes": [[50, 10], [50, 25], [50, 50]]}, "reinforced-aluminium-tape": {"name": "Алюминиевая армированная клейкая лента", "short": "Алюминиевая армированная", "img": "/ellef/images/reinforced-aluminium-tape.webp", "group": "special", "thick": [85], "sizes": [[50, 10], [50, 25], [50, 50]]}, "metallized-tape": {"name": "Металлизированная клейкая лента", "short": "Металлизированная", "img": "/ellef/images/metallized-tape.webp", "group": "special", "thick": [45], "sizes": [[50, 25], [50, 50]]}};
  var GROUPS = [["masking", "Малярные ленты"], ["double", "Двусторонние ленты"], ["special", "Специальные ленты"]];
  /* TAPES:END */

  var form = dialog.querySelector('.order__form');
  var list = dialog.querySelector('[data-order-positions]');
  var body = dialog.querySelector('[data-order-body]');
  var done = dialog.querySelector('[data-order-done]');
  var errorBox = dialog.querySelector('[data-order-error]');
  var submitBtn = dialog.querySelector('[data-order-submit]');
  var phone = form.elements.phone;
  var seq = 0;
  var openedAt = 0;

  function pill(name, value, text, checked) {
    var label = document.createElement('label');
    label.className = 'order__pill';
    label.innerHTML = '<input type="radio" name="' + name + '" value="' + value + '"' + (checked ? ' checked' : '') + '><span>' + text + '</span>';
    return label;
  }

  /* Тип ленты — список по группам и фото выбранной ленты */
  function typeSelect(name, current) {
    var wrap = document.createElement('div');
    wrap.className = 'order__type-pick';
    var html = '<img class="order__type-img" src="' + TAPES[current].img + '" alt="" width="64" height="64">' +
      '<span class="order__select-wrap"><select class="order__select" name="' + name + '" aria-label="Тип ленты">';
    GROUPS.forEach(function (g) {
      html += '<optgroup label="' + g[1] + '">';
      Object.keys(TAPES).forEach(function (k) {
        if (TAPES[k].group !== g[0]) return;
        html += '<option value="' + k + '"' + (k === current ? ' selected' : '') + '>' + TAPES[k].short + '</option>';
      });
      html += '</optgroup>';
    });
    wrap.innerHTML = html + '</select></span>';
    return wrap;
  }

  function fillPills(box, name, values, unit, keep) {
    var current = keep && values.indexOf(+keep) !== -1 ? +keep : values[0];
    box.innerHTML = '';
    values.forEach(function (v) { box.appendChild(pill(name, v, v + unit, v === current)); });
  }

  function checked(pos, sel) {
    var el = pos.querySelector(sel + ' input:checked');
    return el && el.value;
  }

  /* Длины — только те, что есть для выбранной ширины */
  function fillLengths(pos, type, keep) {
    var w = +checked(pos, '[data-pos-width]');
    var list = TAPES[type].sizes.filter(function (s) { return s[0] === w; }).map(function (s) { return s[1]; });
    fillPills(pos.querySelector('[data-pos-length]'), pos.dataset.id + '-length', list, ' м', keep);
  }

  function fillType(pos, type) {
    var t = TAPES[type];
    var widths = [];
    t.sizes.forEach(function (s) { if (widths.indexOf(s[0]) === -1) widths.push(s[0]); });
    widths.sort(function (a, b) { return a - b; });
    fillPills(pos.querySelector('[data-pos-thick]'), pos.dataset.id + '-thick', t.thick, ' мкм', checked(pos, '[data-pos-thick]'));
    fillPills(pos.querySelector('[data-pos-width]'), pos.dataset.id + '-width', widths, ' мм', checked(pos, '[data-pos-width]'));
    fillLengths(pos, type, checked(pos, '[data-pos-length]'));
    pos.querySelector('.order__type-img').src = t.img;
  }

  function renumber() {
    var items = list.querySelectorAll('.order__pos');
    items.forEach(function (pos, i) {
      pos.querySelector('[data-pos-title]').textContent = items.length > 1 ? 'Позиция ' + (i + 1) : 'Лента';
      pos.querySelector('[data-pos-remove]').hidden = items.length < 2;
    });
  }

  function addPosition(type) {
    var id = 'pos' + (++seq);
    var pos = tpl.content.firstElementChild.cloneNode(true);
    pos.dataset.id = id;
    type = TAPES[type] ? type : 'reinforced';

    var types = pos.querySelector('[data-pos-types]');
    types.appendChild(typeSelect(id + '-type', type));
    fillType(pos, type);

    types.addEventListener('change', function (e) { fillType(pos, e.target.value); });
    pos.querySelector('[data-pos-width]').addEventListener('change', function () {
      fillLengths(pos, pos.querySelector('[data-pos-types] select').value, checked(pos, '[data-pos-length]'));
    });

    var qty = pos.querySelector('[data-pos-qty]');
    pos.querySelectorAll('[data-qty]').forEach(function (b) {
      b.addEventListener('click', function () {
        qty.value = Math.max(1, (parseInt(qty.value, 10) || 0) + parseInt(b.dataset.qty, 10));
      });
    });
    qty.addEventListener('blur', function () { qty.value = Math.max(1, parseInt(qty.value, 10) || 1); });

    pos.querySelector('[data-pos-remove]').addEventListener('click', function () {
      pos.remove();
      renumber();
    });

    list.appendChild(pos);
    renumber();
    return pos;
  }

  function positions() {
    return Array.prototype.map.call(list.querySelectorAll('.order__pos'), function (pos) {
      function val(sel) { var el = pos.querySelector(sel + ' input:checked'); return el ? el.value : ''; }
      var type = pos.querySelector('[data-pos-types] select').value;
      return {
        type: TAPES[type].name,
        thickness: +val('[data-pos-thick]'),
        width: +val('[data-pos-width]'),
        length: +val('[data-pos-length]'),
        qty: Math.max(1, parseInt(pos.querySelector('[data-pos-qty]').value, 10) || 1)
      };
    });
  }

  function summary(items) {
    return items.map(function (p, i) {
      return (items.length > 1 ? (i + 1) + ') ' : '') + p.type + ', ' + p.thickness + ' мкм, ' +
        p.width + ' мм × ' + p.length + ' м — ' + p.qty + ' рул.';
    }).join('\n');
  }

  /* Телефон: +7 (999) 123-45-67 */
  function formatPhone(v) {
    var d = v.replace(/\D/g, '');
    if (!d) return '';
    if (d[0] === '8') d = '7' + d.slice(1);
    if (d[0] !== '7') d = '7' + d;
    d = d.slice(0, 11);
    var out = '+7';
    if (d.length > 1) out += ' (' + d.slice(1, 4);
    if (d.length >= 4) out += ')';
    if (d.length > 4) out += ' ' + d.slice(4, 7);
    if (d.length > 7) out += '-' + d.slice(7, 9);
    if (d.length > 9) out += '-' + d.slice(9, 11);
    return out;
  }
  phone.addEventListener('input', function () {
    var atEnd = phone.selectionStart === phone.value.length;
    phone.value = formatPhone(phone.value);
    if (atEnd) phone.setSelectionRange(phone.value.length, phone.value.length);
  });

  function showError(text, field) {
    errorBox.textContent = text;
    errorBox.hidden = !text;
    form.querySelectorAll('.is-invalid').forEach(function (el) { el.classList.remove('is-invalid'); });
    if (field) {
      (field.closest('.order__field, .order__consent') || field).classList.add('is-invalid');
      field.focus();
    }
  }

  function validate() {
    var el = form.elements;
    if (!el.name.value.trim()) return showError('Укажите имя.', el.name), false;
    if (el.phone.value.replace(/\D/g, '').length !== 11) return showError('Укажите телефон полностью.', el.phone), false;
    if (!el.consent.checked) return showError('Нужно согласие на обработку персональных данных.', el.consent), false;
    showError('');
    return true;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate()) return;

    var el = form.elements;
    var items = positions();
    var fields = {
      name: el.name.value.trim(),
      phone: el.phone.value,
      order: summary(items),
      comment: el.comment.value.trim()
    };
    var endpoint = form.dataset.endpoint;
    var site = form.dataset.site;
    if (!endpoint || !site) {
      showError('Отправка заявок пока не подключена. Позвоните нам или напишите в мессенджер.');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Отправляем…';
    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ site: site, page_url: location.href, website: el.website.value, form_ts: openedAt, fields: fields })
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok || data.ok === false) throw new Error(data.error || res.status);
      });
    }).then(function () {
      body.hidden = true;
      done.hidden = false;
    }).catch(function () {
      showError('Не удалось отправить заявку. Попробуйте ещё раз или позвоните нам.');
    }).then(function () {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Отправить заявку';
    });
  });

  function reset(type) {
    form.reset();
    list.innerHTML = '';
    addPosition(type);
    showError('');
    body.hidden = false;
    done.hidden = true;
  }

  function open(type) {
    if (!done.hidden || !list.children.length) reset(type);
    else if (type) {
      /* Окно уже заполнялось — добавляем выбранный тип в первую позицию */
      var first = list.querySelector('.order__pos');
      var radio = first.querySelector('[data-pos-types] input[value="' + type + '"]');
      if (radio && !radio.checked) { radio.checked = true; radio.dispatchEvent(new Event('change', { bubbles: true })); }
    }
    openedAt = Date.now();
    dialog.showModal();
    document.documentElement.classList.add('order-open');
  }

  function close() { dialog.close(); }

  dialog.addEventListener('close', function () {
    document.documentElement.classList.remove('order-open');
  });

  /* Клик по затемнению вокруг окна закрывает его */
  dialog.addEventListener('click', function (e) {
    if (e.target === dialog) close();
  });
  dialog.querySelectorAll('[data-order-close]').forEach(function (b) { b.addEventListener('click', close); });
  dialog.querySelector('[data-order-add]').addEventListener('click', function () {
    var pos = addPosition();
    pos.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  document.addEventListener('click', function (e) {
    var trigger = e.target.closest('[data-order]');
    if (!trigger) return;
    e.preventDefault();
    open(trigger.getAttribute('data-order'));
  });
})();
