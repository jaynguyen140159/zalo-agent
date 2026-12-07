// Đơn đặt hàng, đợt giao và 4 mẫu văn bản NCC (bản tạm, chờ mẫu công ty). Tránh dấu backslash trong script.
export const VENDOR_ORDER_SCRIPT = `<script>
  var vendorOrders = [];
  var orderCostIds = [];
  var vendorProjects = [];
  var vendorDoc = { order: null, delivery: null, vendor: null };
  var KM_PARTY = {
    name: 'CÔNG TY CỔ PHẦN TƯ VẤN, DỊCH VỤ VÀ THƯƠNG MẠI KHỞI MINH',
    address: 'Tầng 6, Tòa Nhà Đa Năng Icon 4, Số 243A Đê La Thành, Phường Láng, TP Hà Nội',
    tax_code: '0109185207', phone: '079.338.1666', representative: 'Trần Quý Văn', position: 'Tổng Giám Đốc',
    bank_account: '6699666366666', bank_name: 'Ngân hàng TMCP Quân Đội, Chi nhánh Hoàn Kiếm'
  };

  function orderApi(url, method, body) {
    var options = method ? { method: method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) } : undefined;
    return fetch('/portal/api/vendor-orders' + url, options).then(function(r) { return r.json(); }).then(function(d) {
      if (!d.ok) throw new Error(d.error || 'Có lỗi xảy ra');
      return d;
    }).catch(function(e) { showToast(e.message, true); throw e; });
  }
  function viDate(iso) { return iso ? iso.split('-').reverse().join('/') : ''; }
  function vendorQty(n) { return Number(n || 0).toLocaleString('vi-VN'); }
  function orderTotals(items, quantityOf) {
    var sub = 0, vat = 0;
    items.forEach(function(i) {
      var line = Math.round((quantityOf ? quantityOf(i) : i.quantity) * i.unit_price);
      sub += line;
      vat += Math.round(line * i.vat_rate / 100);
    });
    return { sub: sub, vat: vat, total: sub + vat };
  }
  function findOrder(id) { return vendorOrders.find(function(o) { return o.id === id; }); }
  // Freelancer dùng chung dữ liệu đơn: vat_rate là % thuế TNCN khấu trừ, đợt giao là đợt nghiệm thu
  function isFreelancer() { return vendorDetail.vendor.partner_type === 'freelancer'; }

  function loadVendorOrders(vendorId) {
    return orderApi('?vendor_id=' + vendorId).then(function(d) {
      vendorOrders = d.orders;
      vendorProjects = d.projects;
      renderVendorOrders();
    });
  }
  function renderVendorOrders() {
    var box = document.getElementById('vendor-orders');
    if (!box) return;
    var free = isFreelancer();
    var rows = vendorOrders.map(function(o) {
      var ordered = o.items.reduce(function(s, i) { return s + i.quantity; }, 0);
      var done = o.items.reduce(function(s, i) { return s + i.delivered; }, 0);
      var full = o.items.every(function(i) { return i.delivered >= i.quantity; });
      var state = done <= 0 ? (free ? 'Chưa nghiệm thu' : 'Chưa giao') : (full ? (free ? 'Nghiệm thu đủ' : 'Giao đủ') : (free ? 'Đã nghiệm thu ' : 'Đã giao ') + vendorQty(done) + '/' + vendorQty(ordered));
      return '<tr><td><strong>' + esc(o.code) + '</strong></td><td>' + viDate(o.order_date) + '</td><td>' + esc(o.project_name || '—') +
        '</td><td>' + state + '</td><td class="num">' + vendorMoney(free ? orderTotals(o.items).sub : orderTotals(o.items).total) + '</td><td><div class="row-actions" style="flex-wrap:wrap; justify-content:flex-end;">' +
        (free ? '' : '<button class="btn btn-sm" onclick="openVendorDoc(' + o.id + ', 0, ' + "'vendor_po'" + ')">Đơn hàng</button>') +
        '<button class="btn btn-sm" onclick="openVendorDoc(' + o.id + ', 0, ' + "'vendor_contract'" + ')">Hợp đồng</button>' +
        '<button class="btn btn-sm" onclick="openDeliveries(' + o.id + ')">' + (free ? 'Nghiệm thu' : 'Giao hàng') + '</button>' +
        '<button class="btn btn-sm" onclick="openOrderForm(' + o.id + ')">Sửa</button>' +
        '<button class="btn btn-sm" onclick="deleteOrder(' + o.id + ')">Xoá</button></div></td></tr>';
    }).join('') || '<tr><td colspan="6">Chưa có ' + (free ? 'hợp đồng' : 'đơn đặt hàng') + ' nào.</td></tr>';
    box.innerHTML = '<div class="section-head"><div><div class="section-title">' + (free ? 'Hợp đồng &amp; Nghiệm thu' : 'Đơn đặt hàng &amp; Giao hàng') + '</div>' +
      '<div class="section-hint">Văn bản đang là bản tạm, sẽ chỉnh theo mẫu công ty.</div></div><div class="section-actions">' +
      '<button class="btn btn-primary btn-sm" onclick="openOrderForm(0)">' + (free ? '+ Tạo hợp đồng' : '+ Tạo đơn đặt hàng') + '</button></div></div>' +
      '<div class="table-scroll"><table class="grid-table"><colgroup><col style="width:9%"><col style="width:11%"><col style="width:11%"><col style="width:13%"><col style="width:13%"><col style="width:43%"></colgroup>' +
      '<thead><tr><th>' + (free ? 'Số HĐ' : 'Số đơn') + '</th><th>' + (free ? 'Ngày ký' : 'Ngày đặt') + '</th><th>Dự án</th><th>' + (free ? 'Nghiệm thu' : 'Giao hàng') + '</th><th class="num">' + (free ? 'Thù lao' : 'Tổng tiền') + '</th><th class="num">Thao tác</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  function openModal(html, width) {
    var box = document.getElementById('vendor-modal-box');
    box.style.maxWidth = width + 'px';
    box.innerHTML = html;
    document.getElementById('vendor-modal').style.display = 'flex';
    box.scrollTop = 0;
  }
  function field(label, id, value, type, wide) {
    return '<div class="field"' + (wide ? ' style="grid-column:1 / -1;"' : '') + '><label>' + label + '</label><input class="input" type="' + (type || 'text') + '" id="' + id + '" value="' + esc(value || '') + '"></div>';
  }
  function orderItemRow(i) {
    function cell(cls, value, type) {
      var money = type === 'money'; // ô tiền: gõ tới đâu tự chấm hàng nghìn tới đó
      return '<td><input class="input ' + cls + '" ' + (money ? 'type="text" inputmode="numeric"' : 'type="' + type + '" min="0" step="any"') + ' style="width:100%;" value="' + esc(value) + '" oninput="' + (money ? 'formatVndInputLive(this); ' : '') + 'updateOrderTotal()"></td>';
    }
    return '<tr>' + cell('oi-name', i.name || '', 'text') + cell('oi-unit', i.unit || 'cái', 'text') + cell('oi-qty', i.quantity || '', 'number') +
      cell('oi-price', i.unit_price ? Number(i.unit_price).toLocaleString('vi-VN') : '', 'money') + cell('oi-vat', i.vat_rate === undefined ? (isFreelancer() ? 10 : 8) : i.vat_rate, 'number') +
      '<td class="num oi-total"></td><td class="mid"><button class="btn btn-sm" aria-label="Xoá dòng" onclick="this.closest(' + "'tr'" + ').remove(); updateOrderTotal()">✕</button></td></tr>';
  }
  function readOrderItems() {
    return Array.prototype.map.call(document.querySelectorAll('#order-items tr'), function(tr) {
      function v(c) { return tr.querySelector(c).value; }
      return { name: v('.oi-name'), unit: v('.oi-unit'), quantity: Number(v('.oi-qty')), unit_price: parseVndNumber(v('.oi-price')), vat_rate: Number(v('.oi-vat')) };
    });
  }
  function updateOrderTotal() {
    var items = readOrderItems();
    document.querySelectorAll('#order-items tr').forEach(function(tr, k) {
      var line = orderTotals([items[k]]);
      tr.querySelector('.oi-total').textContent = vendorMoney(isFreelancer() ? line.sub : line.total);
    });
    var t = orderTotals(items);
    document.getElementById('order-total').textContent = isFreelancer()
      ? 'Thù lao ' + vendorMoney(t.sub) + ' • Khấu trừ TNCN ' + vendorMoney(t.vat) + ' • Thực nhận ' + vendorMoney(t.sub - t.vat)
      : 'Tiền hàng ' + vendorMoney(t.sub) + ' • Thuế ' + vendorMoney(t.vat) + ' • Tổng ' + vendorMoney(t.total);
  }
  function addOrderItem() {
    document.getElementById('order-items').insertAdjacentHTML('beforeend', orderItemRow({}));
    updateOrderTotal();
  }
  function openOrderForm(id, preset) {
    if (!preset) orderCostIds = [];
    var o = id ? findOrder(id) : Object.assign({ order_date: new Date().toLocaleDateString('en-CA'), items: [{}], delivery_address: KM_PARTY.address }, preset || {});
    if (id && o.deliveries.length) { showToast('Đơn đã có đợt giao nên không sửa được. Xoá các đợt giao trước.', true); return; }
    var projects = '<option value="">— Không gắn dự án —</option>' + vendorProjects.map(function(p) {
      return '<option value="' + p.id + '"' + (p.id === o.project_id ? ' selected' : '') + '>' + esc(p.name) + '</option>';
    }).join('');
    var free = isFreelancer();
    var noun = free ? 'hợp đồng' : 'đơn đặt hàng';
    openModal('<div class="section-head"><div class="section-title">' + (id ? 'Sửa ' : 'Tạo ') + noun + '</div></div>' +
      '<div class="form-grid">' + field((free ? 'Số hợp đồng' : 'Số đơn') + ' (để trống sẽ tự đánh)', 'of-code', o.code) +
      '<div class="field"><label>Dự án</label><select class="select" id="of-project">' + projects + '</select></div>' +
      field(free ? 'Ngày ký' : 'Ngày đặt', 'of-date', o.order_date, 'date') + field(free ? 'Hạn hoàn thành' : 'Ngày giao dự kiến', 'of-delivery', o.delivery_date, 'date') +
      field(free ? 'Địa điểm làm việc / bàn giao' : 'Địa điểm giao hàng', 'of-address', o.delivery_address, 'text', true) + field('Điều khoản thanh toán', 'of-terms', o.payment_terms, 'text', true) + '</div>' +
      '<div class="table-scroll" style="margin-top:14px;"><table class="grid-table"><colgroup><col style="width:29%"><col style="width:10%"><col style="width:11%"><col style="width:15%"><col style="width:10%"><col style="width:18%"><col style="width:7%"></colgroup>' +
      '<thead><tr><th>' + (free ? 'Công việc' : 'Tên hàng hoá') + '</th><th>ĐVT</th><th>Số lượng</th><th>Đơn giá</th><th>' + (free ? 'TNCN %' : 'Thuế %') + '</th><th class="num">Thành tiền</th><th></th></tr></thead><tbody id="order-items">' +
      o.items.map(orderItemRow).join('') + '</tbody></table></div>' +
      '<div style="display:flex; justify-content:space-between; gap:10px; margin-top:10px; flex-wrap:wrap;"><button class="btn btn-sm" onclick="addOrderItem()">+ Thêm dòng</button><strong id="order-total"></strong></div>' +
      '<div class="section-actions" style="margin-top:18px; justify-content:flex-end;"><button class="btn btn-sm" onclick="closeVendorModal()">Huỷ</button><button class="btn btn-primary btn-sm" onclick="saveOrder(' + id + ')">Lưu ' + noun + '</button></div>', 920);
    updateOrderTotal();
  }
  function saveOrder(id) {
    function v(k) { return document.getElementById('of-' + k).value; }
    var vendorId = vendorDetail.vendor.id;
    orderApi(id ? '/' + id : '', id ? 'PATCH' : 'POST', {
      vendor_id: vendorId, code: v('code'), project_id: v('project'), order_date: v('date'), delivery_date: v('delivery'),
      delivery_address: v('address'), payment_terms: v('terms'), items: readOrderItems(), cost_ids: id ? [] : orderCostIds
    }).then(function() {
      orderCostIds = [];
      closeVendorModal();
      showToast(isFreelancer() ? 'Đã lưu hợp đồng' : 'Đã lưu đơn đặt hàng');
      loadVendorOrders(vendorId);
      if (activeProjectId) loadCostLinks();
    });
  }
  function deleteOrder(id) {
    var o = findOrder(id);
    if (!confirm('Xoá hẳn đơn ' + o.code + ' cùng ' + o.deliveries.length + ' đợt giao? Không khôi phục được.')) return;
    orderApi('/' + id, 'DELETE').then(function() { loadVendorOrders(vendorDetail.vendor.id); });
  }

  function openDeliveries(orderId) {
    var o = findOrder(orderId);
    var left = o.items.some(function(i) { return i.delivered < i.quantity; });
    var lines = o.items.map(function(i) {
      var remain = Math.round((i.quantity - i.delivered) * 1000) / 1000;
      return '<tr><td>' + esc(i.name) + ' (' + esc(i.unit) + ')</td><td class="num">' + vendorQty(i.quantity) + '</td><td class="num">' + vendorQty(i.delivered) + '</td><td class="num">' + vendorQty(remain) +
        '</td><td><input class="input dl-qty" type="number" min="0" max="' + remain + '" step="any" style="width:100%;" data-item="' + i.id + '" value="' + remain + '"' + (remain <= 0 ? ' disabled' : '') + '></td></tr>';
    }).join('');
    var history = o.deliveries.map(function(d, k) {
      var summary = d.items.map(function(x) {
        var item = o.items.find(function(i) { return i.id === x.item_id; });
        return esc(item.name) + ': ' + vendorQty(x.quantity);
      }).join(', ');
      return '<tr><td>Đợt ' + (k + 1) + '</td><td>' + viDate(d.delivery_date) + '</td><td>' + summary + '</td><td><div class="row-actions" style="justify-content:flex-end; flex-wrap:wrap;">' +
        '<button class="btn btn-sm" onclick="openVendorDoc(' + o.id + ', ' + d.id + ', ' + "'vendor_delivery'" + ')">' + (isFreelancer() ? 'BB nghiệm thu' : 'BB bàn giao') + '</button>' +
        (isFreelancer() ? '' : '<button class="btn btn-sm" onclick="openVendorDoc(' + o.id + ', ' + d.id + ', ' + "'vendor_stockout'" + ')">Phiếu xuất kho</button>') +
        '<button class="btn btn-sm" onclick="deleteDelivery(' + o.id + ', ' + d.id + ')">Xoá</button></div></td></tr>';
    }).join('') || '<tr><td colspan="4">Chưa có đợt giao nào.</td></tr>';
    openModal('<div class="section-head"><div class="section-title">' + (isFreelancer() ? 'Nghiệm thu — hợp đồng ' : 'Giao hàng — đơn ') + esc(o.code) + '</div></div>' +
      '<div class="table-scroll"><table class="grid-table"><colgroup><col style="width:40%"><col style="width:14%"><col style="width:14%"><col style="width:14%"><col style="width:18%"></colgroup>' +
      '<thead><tr><th>' + (isFreelancer() ? 'Công việc' : 'Mặt hàng') + '</th><th class="num">' + (isFreelancer() ? 'Hợp đồng' : 'Đặt') + '</th><th class="num">' + (isFreelancer() ? 'Đã xong' : 'Đã giao') + '</th><th class="num">Còn lại</th><th>Đợt này</th></tr></thead><tbody>' + lines + '</tbody></table></div>' +
      (left ? '<div class="section-actions" style="margin:12px 0; justify-content:flex-end;"><span>Ngày giao</span><input class="input" type="date" id="dl-date" value="' + new Date().toLocaleDateString('en-CA') + '"><button class="btn btn-primary btn-sm" onclick="saveDelivery(' + o.id + ')">Ghi nhận đợt giao</button></div>' : '<div class="section-hint" style="margin:12px 0;">Đơn đã giao đủ.</div>') +
      '<div class="table-scroll"><table class="grid-table"><colgroup><col style="width:10%"><col style="width:14%"><col style="width:34%"><col style="width:42%"></colgroup>' +
      '<thead><tr><th>Đợt</th><th>Ngày</th><th>Số lượng</th><th class="num">Văn bản</th></tr></thead><tbody>' + history + '</tbody></table></div>' +
      '<div class="section-actions" style="margin-top:18px; justify-content:flex-end;"><button class="btn btn-sm" onclick="closeVendorModal()">Đóng</button></div>', 920);
  }
  function reloadDeliveries(orderId) { return loadVendorOrders(vendorDetail.vendor.id).then(function() { openDeliveries(orderId); }); }
  function saveDelivery(orderId) {
    var items = Array.prototype.map.call(document.querySelectorAll('.dl-qty:not(:disabled)'), function(input) {
      return { item_id: Number(input.getAttribute('data-item')), quantity: Number(input.value) };
    });
    orderApi('/' + orderId + '/deliveries', 'POST', { delivery_date: document.getElementById('dl-date').value, items: items })
      .then(function() { showToast('Đã ghi nhận đợt giao'); return reloadDeliveries(orderId); });
  }
  function deleteDelivery(orderId, deliveryId) {
    if (!confirm('Xoá đợt giao này cùng biên bản và phiếu xuất kho của nó?')) return;
    orderApi('/' + orderId + '/deliveries/' + deliveryId, 'DELETE').then(function() { return reloadDeliveries(orderId); });
  }

  /* ===== 4 mẫu văn bản, dùng chung khung xem trước / sửa / in với chứng từ khách hàng ===== */
  function isVendorDocType() { return String(activePreviewDocType).indexOf('vendor_') === 0; }
  function vendorDocKey() { return 'vendor:' + vendorDoc.order.id + ':' + activePreviewDocType + ':' + (vendorDoc.delivery ? vendorDoc.delivery.id : 0); }
  function vendorDocFileName() { return activePreviewDocType + '_' + vendorDoc.order.code; }
  function openVendorDoc(orderId, deliveryId, type) {
    var order = findOrder(orderId);
    vendorDoc = { order: order, vendor: vendorDetail.vendor, delivery: order.deliveries.find(function(d) { return d.id === deliveryId; }) || null };
    activePreviewDocType = type;
    renderActivePreviewSheet();
    document.getElementById('doc-preview-modal').style.display = 'flex';
  }

  function docBlank(value) { return value ? esc(value) : '........................'; }
  function docDay(iso) {
    var p = String(iso || '').split('-');
    return p.length === 3 ? 'ngày ' + p[2] + ' tháng ' + p[1] + ' năm ' + p[0] : 'ngày ..... tháng ..... năm .........';
  }
  function docNation(title, sub) {
    return '<div style="text-align:center;font-weight:bold;white-space:nowrap;">CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>' +
      '<div style="text-align:center;font-weight:bold;"><u>Độc lập - Tự do - Hạnh phúc</u></div>' +
      '<div style="text-align:center;font-weight:bold;font-size:16pt;margin-top:18px;">' + title + '</div>' +
      '<div style="text-align:center;font-style:italic;margin-bottom:14px;">' + sub + '</div>';
  }
  function docParty(label, p) {
    return '<p style="margin:10px 0 2px;font-weight:bold;">' + label + ': ' + esc(String(p.name).toUpperCase()) + '</p>' +
      '<p style="margin:2px 0;">Địa chỉ: ' + docBlank(p.address) + '</p>' +
      '<p style="margin:2px 0;">' + (p.tax_code || !p.id_number ? 'Mã số thuế: ' + docBlank(p.tax_code) : 'CCCD: ' + esc(p.id_number)) + ' &nbsp; Điện thoại: ' + docBlank(p.phone) + '</p>' +
      '<p style="margin:2px 0;">Đại diện: ' + docBlank(p.representative) + ' &nbsp; Chức vụ: ' + docBlank(p.position) + '</p>' +
      '<p style="margin:2px 0;">Số tài khoản: ' + docBlank(p.bank_account) + ' tại ' + docBlank(p.bank_name) + '</p>';
  }
  function docTable(heads, rows) {
    var td = 'border:1px solid #000;padding:4px 6px;';
    return '<table style="width:100%;border-collapse:collapse;margin:10px 0;"><thead><tr>' + heads.map(function(h) {
      return '<th style="' + td + 'text-align:center;background:none;color:#000;font-size:11pt;text-transform:none;">' + h + '</th>';
    }).join('') + '</tr></thead><tbody>' + rows.map(function(r) {
      return '<tr>' + r.map(function(cell, k) {
        var align = k === 0 ? 'center' : (typeof cell === 'number' || String(cell).slice(-1) === '%' ? 'right' : 'left');
        return '<td style="' + td + 'color:#000;text-align:' + align + ';">' + (typeof cell === 'number' ? vendorQty(cell) : cell) + '</td>';
      }).join('') + '</tr>';
    }).join('') + '</tbody></table>';
  }
  function docMoneyTable(items) {
    return docTable(['STT', 'Tên hàng hoá', 'ĐVT', 'Số lượng', 'Đơn giá', 'Thuế suất', 'Thành tiền'], items.map(function(i, k) {
      return [k + 1, esc(i.name), esc(i.unit), i.quantity, i.unit_price, vendorQty(i.vat_rate) + '%', Math.round(i.quantity * i.unit_price)];
    })) + docSums(orderTotals(items));
  }
  function docSums(t) {
    return '<p style="text-align:right;margin:2px 0;">Cộng tiền hàng: ' + vendorQty(t.sub) + ' đ</p><p style="text-align:right;margin:2px 0;">Tiền thuế GTGT: ' + vendorQty(t.vat) + ' đ</p>' +
      '<p style="text-align:right;margin:2px 0;font-weight:bold;">Tổng thanh toán: ' + vendorQty(t.total) + ' đ</p>' +
      '<p style="margin:4px 0;font-style:italic;">Bằng chữ: ' + vndToVietnameseWords(t.total) + '</p>';
  }
  function docSign(labels) {
    return '<table style="width:100%;border:none;border-collapse:collapse;margin-top:24px;"><tr>' + labels.map(function(l) {
      return '<td style="border:none;text-align:center;vertical-align:top;width:' + Math.floor(100 / labels.length) + '%;height:110px;color:#000;"><strong>' + l + '</strong><br><em>(Ký, ghi rõ họ tên)</em></td>';
    }).join('') + '</tr></table>';
  }

  function freelancerParty(p) {
    return '<p style="margin:10px 0 2px;font-weight:bold;">BÊN A (BÊN CUNG CẤP DỊCH VỤ): ' + esc(String(p.name).toUpperCase()) + '</p>' +
      '<p style="margin:2px 0;">Số CCCD: ' + docBlank(p.id_number) + ' &nbsp; Mã số thuế: ' + docBlank(p.tax_code) + '</p>' +
      '<p style="margin:2px 0;">Địa chỉ: ' + docBlank(p.address) + '</p>' +
      '<p style="margin:2px 0;">Điện thoại: ' + docBlank(p.phone) + ' &nbsp; Email: ' + docBlank(p.email) + '</p>' +
      '<p style="margin:2px 0;">Số tài khoản: ' + docBlank(p.bank_account) + ' tại ' + docBlank(p.bank_name) + '</p>';
  }
  function freelancerSums(t) {
    return '<p style="text-align:right;margin:2px 0;">Tổng thù lao: ' + vendorQty(t.sub) + ' đ</p><p style="text-align:right;margin:2px 0;">Khấu trừ thuế TNCN: ' + vendorQty(t.vat) + ' đ</p>' +
      '<p style="text-align:right;margin:2px 0;font-weight:bold;">Thực nhận: ' + vendorQty(t.sub - t.vat) + ' đ</p>' +
      '<p style="margin:4px 0;font-style:italic;">Bằng chữ: ' + vndToVietnameseWords(t.sub - t.vat) + '</p>';
  }
  function freelancerDocHtml(o, person, d) {
    var article = function(t) { return '<p style="margin:10px 0 4px;font-weight:bold;">' + t + '</p>'; };
    var line = function(t) { return '<p style="margin:3px 0;text-align:justify;">' + t + '</p>'; };
    var party = freelancerParty(person) + docParty('BÊN B (BÊN SỬ DỤNG DỊCH VỤ)', KM_PARTY);
    var sign = docSign(['ĐẠI DIỆN BÊN A', 'ĐẠI DIỆN BÊN B']);
    if (activePreviewDocType === 'vendor_contract') {
      return docNation('HỢP ĐỒNG DỊCH VỤ', 'Số: ' + esc(o.code) + '/HĐDV') +
        line('<em>Căn cứ Bộ luật Dân sự và nhu cầu, khả năng của hai bên;</em>') + line('Hôm nay, ' + docDay(o.order_date) + ', chúng tôi gồm:') + party +
        article('Điều 1. Nội dung công việc và thù lao') +
        docTable(['STT', 'Công việc', 'ĐVT', 'Số lượng', 'Đơn giá', 'Thành tiền'], o.items.map(function(i, k) {
          return [k + 1, esc(i.name), esc(i.unit), i.quantity, i.unit_price, Math.round(i.quantity * i.unit_price)];
        })) + freelancerSums(orderTotals(o.items)) +
        article('Điều 2. Thời gian và địa điểm') + line('Hạn hoàn thành: ' + docBlank(viDate(o.delivery_date)) + '. Địa điểm làm việc / bàn giao: ' + docBlank(o.delivery_address) + '.') +
        article('Điều 3. Thanh toán và thuế') + line(o.payment_terms ? esc(o.payment_terms) : 'Bên B thanh toán bằng chuyển khoản sau khi nghiệm thu: ........................') +
        line('Bên B khấu trừ thuế thu nhập cá nhân theo quy định trước khi chi trả.') +
        article('Điều 4. Trách nhiệm của các bên') + line('Bên A thực hiện công việc đúng yêu cầu, đúng hạn, chỉnh sửa khi chưa đạt và giữ bí mật thông tin được cung cấp.') +
        line('Bên B cung cấp đủ thông tin, nghiệm thu và thanh toán đúng hạn.') +
        article('Điều 5. Quyền sở hữu sản phẩm') + line('Sản phẩm và quyền tài sản đối với sản phẩm thuộc Bên B sau khi Bên B thanh toán đủ.') +
        article('Điều 6. Điều khoản chung') + line('Mọi thay đổi phải lập thành văn bản. Tranh chấp được giải quyết bằng thương lượng; nếu không thành thì đưa ra Toà án có thẩm quyền.') +
        line('Hợp đồng lập thành 02 bản có giá trị như nhau, mỗi bên giữ 01 bản.') + sign;
    }
    var done = d.items.map(function(x) {
      var item = o.items.find(function(i) { return i.id === x.item_id; });
      return { name: item.name, unit: item.unit, quantity: x.quantity, unit_price: item.unit_price, vat_rate: item.vat_rate };
    });
    return docNation('BIÊN BẢN NGHIỆM THU', 'Đợt ' + (o.deliveries.indexOf(d) + 1) + ' — theo hợp đồng dịch vụ số ' + esc(o.code) + '/HĐDV') +
      '<p>Hôm nay, ' + docDay(d.delivery_date) + ', chúng tôi gồm:</p>' + party +
      docTable(['STT', 'Công việc', 'ĐVT', 'Số lượng', 'Đơn giá', 'Thành tiền'], done.map(function(i, k) {
        return [k + 1, esc(i.name), esc(i.unit), i.quantity, i.unit_price, Math.round(i.quantity * i.unit_price)];
      })) + freelancerSums(orderTotals(done)) +
      '<p>Bên B xác nhận Bên A đã hoàn thành khối lượng công việc trên, đạt yêu cầu. Biên bản lập thành 02 bản, mỗi bên giữ 01 bản.</p>' + sign;
  }

  function renderVendorDocSheet(sheet, titleEl) {
    var o = vendorDoc.order, seller = vendorDoc.vendor, d = vendorDoc.delivery, html = '', title = '';
    if (seller.partner_type === 'freelancer') {
      title = activePreviewDocType === 'vendor_contract' ? 'Hợp đồng dịch vụ' : 'Biên bản nghiệm thu';
      html = freelancerDocHtml(o, seller, d);
    } else if (activePreviewDocType === 'vendor_po') {
      title = 'Đơn đặt hàng';
      html = docNation('ĐƠN ĐẶT HÀNG', 'Số: ' + esc(o.code) + ' — ' + docDay(o.order_date)) +
        '<p><strong>Kính gửi:</strong> ' + esc(seller.name) + '</p>' + docParty('BÊN ĐẶT HÀNG', KM_PARTY) +
        '<p style="margin-top:10px;">Chúng tôi đề nghị Quý đơn vị cung cấp hàng hoá theo danh mục sau:</p>' + docMoneyTable(o.items) +
        '<p style="margin:2px 0;">Thời gian giao hàng: ' + docBlank(viDate(o.delivery_date)) + '</p><p style="margin:2px 0;">Địa điểm giao hàng: ' + docBlank(o.delivery_address) + '</p>' +
        '<p style="margin:2px 0;">Thanh toán: ' + docBlank(o.payment_terms) + '</p>' + docSign(['XÁC NHẬN CỦA BÊN BÁN', 'ĐẠI DIỆN BÊN ĐẶT HÀNG']);
    } else if (activePreviewDocType === 'vendor_contract') {
      title = 'Hợp đồng mua bán hàng hoá';
      var article = function(t) { return '<p style="margin:10px 0 4px;font-weight:bold;">' + t + '</p>'; };
      var line = function(t) { return '<p style="margin:3px 0;text-align:justify;">' + t + '</p>'; };
      html = docNation('HỢP ĐỒNG MUA BÁN HÀNG HOÁ', 'Số: ' + esc(o.code) + '/HĐMB') +
        line('<em>Căn cứ Bộ luật Dân sự, Luật Thương mại và nhu cầu, khả năng của hai bên;</em>') + line('Hôm nay, ' + docDay(o.order_date) + ', chúng tôi gồm:') +
        docParty('BÊN A (BÊN BÁN)', seller) + docParty('BÊN B (BÊN MUA)', KM_PARTY) +
        article('Điều 1. Hàng hoá và giá trị hợp đồng') + docMoneyTable(o.items) +
        article('Điều 2. Giao nhận hàng hoá') + line('Thời gian giao: ' + docBlank(viDate(o.delivery_date)) + '. Địa điểm giao: ' + docBlank(o.delivery_address) + '.') +
        line('Hàng có thể giao thành nhiều đợt. Mỗi đợt lập biên bản bàn giao và phiếu xuất kho; tổng số lượng các đợt đúng bằng số lượng tại Điều 1.') +
        article('Điều 3. Thanh toán') + line(o.payment_terms ? esc(o.payment_terms) : 'Bên B thanh toán bằng chuyển khoản theo thoả thuận của hai bên: ........................') +
        article('Điều 4. Trách nhiệm của các bên') + line('Bên A giao hàng đúng chủng loại, số lượng, chất lượng và thời hạn; đổi hàng lỗi và cung cấp hoá đơn hợp lệ.') + line('Bên B kiểm tra, nhận hàng và thanh toán đầy đủ, đúng hạn.') +
        article('Điều 5. Điều khoản chung') + line('Mọi thay đổi phải lập thành văn bản. Tranh chấp được giải quyết bằng thương lượng; nếu không thành thì đưa ra Toà án có thẩm quyền.') +
        line('Hợp đồng lập thành 02 bản có giá trị như nhau, mỗi bên giữ 01 bản.') + docSign(['ĐẠI DIỆN BÊN A', 'ĐẠI DIỆN BÊN B']);
    } else {
      var round = o.deliveries.indexOf(d) + 1;
      var rows = [], shipped = [];
      d.items.forEach(function(x) {
        var item = o.items.find(function(i) { return i.id === x.item_id; });
        var upTo = o.deliveries.slice(0, round).reduce(function(s, prev) {
          return s + prev.items.reduce(function(t, y) { return t + (y.item_id === item.id ? y.quantity : 0); }, 0);
        }, 0);
        shipped.push({ item: item, quantity: x.quantity, upTo: Math.round(upTo * 1000) / 1000 });
      });
      if (activePreviewDocType === 'vendor_delivery') {
        title = 'Biên bản bàn giao';
        rows = shipped.map(function(s, k) {
          return [k + 1, esc(s.item.name), esc(s.item.unit), s.item.quantity, s.quantity, s.upTo, Math.round((s.item.quantity - s.upTo) * 1000) / 1000];
        });
        html = docNation('BIÊN BẢN BÀN GIAO HÀNG HOÁ', 'Đợt ' + round + ' — theo đơn đặt hàng số ' + esc(o.code)) +
          '<p>Hôm nay, ' + docDay(d.delivery_date) + ', tại ' + docBlank(o.delivery_address) + ', chúng tôi gồm:</p>' +
          docParty('BÊN GIAO', seller) + docParty('BÊN NHẬN', KM_PARTY) +
          docTable(['STT', 'Tên hàng hoá', 'ĐVT', 'SL đặt', 'Giao đợt này', 'Luỹ kế', 'Còn lại'], rows) +
          '<p>Bên nhận đã kiểm đếm và nhận đủ số lượng giao đợt này. Biên bản lập thành 02 bản, mỗi bên giữ 01 bản.</p>' + docSign(['ĐẠI DIỆN BÊN GIAO', 'ĐẠI DIỆN BÊN NHẬN']);
      } else {
        title = 'Phiếu xuất kho';
        rows = shipped.map(function(s, k) {
          return [k + 1, esc(s.item.name), esc(s.item.unit), s.quantity, s.item.unit_price, Math.round(s.quantity * s.item.unit_price)];
        });
        var sums = orderTotals(shipped.map(function(s) { return { quantity: s.quantity, unit_price: s.item.unit_price, vat_rate: s.item.vat_rate }; }));
        html = '<p style="margin:0;font-weight:bold;">Đơn vị: ' + esc(seller.name) + '</p><p style="margin:0;">Địa chỉ: ' + docBlank(seller.address) + '</p>' +
          '<div style="text-align:center;font-weight:bold;font-size:16pt;margin-top:18px;">PHIẾU XUẤT KHO</div><div style="text-align:center;font-style:italic;">' + docDay(d.delivery_date) + '</div>' +
          '<div style="text-align:center;margin-bottom:12px;">Số: ' + esc(o.code) + '/XK' + round + '</div>' +
          '<p style="margin:3px 0;">Người nhận hàng / Đơn vị nhận: ' + esc(KM_PARTY.name) + '</p><p style="margin:3px 0;">Lý do xuất: Giao hàng đợt ' + round + ' theo đơn đặt hàng số ' + esc(o.code) + '</p>' +
          '<p style="margin:3px 0;">Địa điểm giao: ' + docBlank(o.delivery_address) + '</p>' +
          docTable(['STT', 'Tên hàng hoá', 'ĐVT', 'Số lượng', 'Đơn giá', 'Thành tiền'], rows) + docSums(sums) +
          docSign(['Người lập phiếu', 'Người nhận hàng', 'Thủ kho', 'Giám đốc']);
      }
    }
    if (titleEl) titleEl.textContent = 'Xem trước & Chỉnh sửa ' + title;
    sheet.style.maxWidth = '794px';
    sheet.style.padding = '57px 57px 57px 76px';
    sheet.innerHTML = '<div style="font-family:Times New Roman,Times,serif;font-size:12pt;line-height:1.3;color:#000;">' + html + '</div>';
  }
  </script>`;
