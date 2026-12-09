// Giao diện Cập nhật sản phẩm và Phụ lục hợp đồng. Nạp sau VENDOR_ORDER_SCRIPT. Tránh dấu backslash trong script.
export const CONTRACT_CHANGES_SCRIPT = `<script>
  var SPEC_LABELS = ['Kích thước', 'Màu sắc', 'Chất liệu'];
  var productEdit = { kind: 'project', id: 0, rows: [] };
  var appendixState = { query: '', contracts: [], current: null };

  function changeApi(url, method, body) {
    var options = method ? { method: method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) } : undefined;
    return fetch('/portal/api/contract-changes' + url, options).then(function(r) { return r.json(); }).then(function(d) {
      if (!d.ok) throw new Error(d.error || 'Có lỗi xảy ra');
      return d;
    }).catch(function(e) { showToast(e.message, true); throw e; });
  }

  function parseSpecs(notes) {
    var specs = ['', '', ''], other = [];
    String(notes || '').split(';').forEach(function(part) {
      var p = part.trim(), k = -1;
      SPEC_LABELS.forEach(function(label, i) { if (p.indexOf(label + ':') === 0) k = i; });
      if (k >= 0) specs[k] = p.slice(SPEC_LABELS[k].length + 1).trim();
      else if (p) other.push(p);
    });
    return { specs: specs, other: other.join('; ') };
  }
  function peInput(key, value, type) {
    return '<input class="input" data-k="' + key + '" type="' + (type || 'text') + '"' + (type === 'number' ? ' step="any"' : '') + ' value="' + esc(value) + '" oninput="peSync(this)">';
  }
  function peField(label, html, span) {
    return '<div class="field" style="grid-column:span ' + span + ';"><label>' + label + '</label>' + html + '</div>';
  }

  // Đơn giá, chiết khấu và đơn giá sau chiết khấu liên thông hai chiều
  function peValues(row) {
    var out = {};
    Array.prototype.forEach.call(row.querySelectorAll('[data-k]'), function(el) {
      var k = el.getAttribute('data-k');
      if (k !== 'after') out[k] = el.value.trim();
    });
    return out;
  }
  function peSync(input) {
    var row = input.closest('.pe-row'), k = input.getAttribute('data-k');
    var price = row.querySelector('[data-k="price"]'), ck = row.querySelector('[data-k="discount"]'), after = row.querySelector('[data-k="after"]');
    if (ck && after) {
      if (k === 'after') {
        if (Number(price.value) > 0) ck.value = Math.min(100, Math.max(0, Math.round((1 - Number(after.value) / Number(price.value)) * 1000000) / 10000));
      } else if (k === 'price' || k === 'discount') {
        after.value = Math.round(Number(price.value) * (1 - (Number(ck.value) || 0) / 100));
      }
    }
    peRecalc();
  }
  // Thành tiền từng dòng, tổng cộng và đánh dấu dòng đã sửa so với lúc mở
  function peRecalc() {
    var total = 0, changed = 0;
    Array.prototype.forEach.call(document.querySelectorAll('.pe-row'), function(row) {
      var qty = Number(row.querySelector('[data-k="quantity"]').value) || 0;
      var ck = row.querySelector('[data-k="discount"]');
      var unit = Number(row.querySelector('[data-k="price"]').value) || 0;
      var line = Math.round(qty * unit * (1 - (ck ? Number(ck.value) || 0 : 0) / 100));
      row.querySelector('.pe-line').textContent = vendorQty(line);
      total += line;
      var dirty = JSON.stringify(peValues(row)) !== row.dataset.orig;
      row.classList.toggle('pe-changed', dirty);
      if (dirty) changed++;
    });
    document.getElementById('pe-total').textContent = vendorQty(total);
    document.getElementById('pe-count').textContent = changed ? '· ' + changed + ' dòng đã sửa' : '· chưa sửa dòng nào';
  }
  function peLockedHint() { showToast('Sửa ở nút Cập nhật sản phẩm để lưu lại lịch sử thay đổi'); }

  function peQuery() { return (productEdit.kind === 'order' ? 'order_id=' : 'project_id=') + productEdit.id; }
  function peRefresh() {
    if (productEdit.kind === 'order') return loadVendorOrders(vendorDetail.vendor.id);
    loadProjectCosts();
    return loadProjectsData(productEdit.id);
  }

  function openProductUpdate() {
    if (!activeProjectId) return;
    var rows = ((projectCostsData && projectCostsData.revenues) || []).map(function(r) {
      return { id: r.id, name: r.set_name, unit: r.unit, quantity: r.quantity, price: r.unit_price_excl_vat, discount: Number(r.discount_percent) || 0, notes: r.notes };
    });
    startProductUpdate({ kind: 'project', id: activeProjectId, rows: rows, who: 'khách', priceLabel: 'Đơn giá chưa VAT' }, 'Dự án chưa có dòng sản phẩm nào để cập nhật');
  }
  function openOrderUpdate(orderId) {
    var order = findOrder(orderId);
    var rows = order.items.map(function(i) { return { id: i.id, name: i.name, unit: i.unit, quantity: i.quantity, price: i.unit_price, notes: i.spec || '' }; });
    startProductUpdate({ kind: 'order', id: orderId, rows: rows, who: isFreelancer() ? 'freelancer' : 'nhà cung cấp', priceLabel: 'Đơn giá chưa VAT', orderCode: order.code }, 'Đơn chưa có mặt hàng nào để cập nhật');
  }

  function startProductUpdate(state, emptyMessage) {
    productEdit = state;
    if (!productEdit.rows.length) return showToast(emptyMessage, true);
    changeApi('/revisions?' + peQuery()).then(function(d) {
      productEdit.revisions = d.revisions;
      var isProject = productEdit.kind === 'project';
      var cards = productEdit.rows.map(function(r, idx) {
        var s = parseSpecs(r.notes);
        var money = isProject
          ? peField(productEdit.priceLabel, peInput('price', r.price, 'number'), 2) +
            peField('Chiết khấu (%)', peInput('discount', r.discount, 'number'), 1) +
            peField('Giá sau chiết khấu', peInput('after', Math.round(r.price * (1 - r.discount / 100)), 'number'), 2)
          : peField(productEdit.priceLabel, peInput('price', r.price, 'number'), 5);
        return '<div class="pe-row" data-id="' + r.id + '">' +
          '<div class="pe-head"><span class="pe-no">' + (idx + 1) + '</span>' + peInput('name', r.name) + '<span class="pe-tag">Đã sửa</span></div>' +
          '<div class="pe-grid">' + peField('Số lượng', peInput('quantity', r.quantity, 'number'), 1) + peField('ĐVT', peInput('unit', r.unit), 1) + money +
            '<div class="field" style="grid-column:span 1;"><label>Thành tiền</label><div class="pe-line">0</div></div></div>' +
          '<div class="pe-sub">Quy cách</div>' +
          '<div class="pe-grid3">' + SPEC_LABELS.map(function(label, i) { return peField(label, peInput('spec' + i, s.specs[i]), 1); }).join('') + '</div>' +
          '<div class="pe-grid3" style="grid-template-columns:1fr;">' + peField('Ghi chú khác', peInput('other', s.other), 1) + '</div></div>';
      }).join('');
      var history = d.revisions.map(function(v) {
        return '<div style="margin-bottom:8px; font-size:12.5px;"><strong>Lần ' + v.revision_no + '</strong> — ' + viDate(v.created_at.slice(0, 10)) +
          (v.user_name ? ' — ' + esc(v.user_name) : '') + (v.reason ? ' — ' + esc(v.reason) : '') +
          ' <button class="btn btn-sm" onclick="showRevisionImage(' + v.revision_no + ')">Tạo ảnh</button>' +
          v.changes.map(function(ch) {
            return '<div style="color:var(--text-muted);">' + esc(ch.name) + ' — ' + ch.fields.map(function(f) { return esc(f.label + ': ' + (f.from || '(trống)') + ' → ' + (f.to || '(trống)')); }).join('; ') + '</div>';
          }).join('') + '</div>';
      }).join('') || '<div class="section-hint">Chưa có lần cập nhật nào.</div>';
      var css = '<style>.pe-row{border:1px solid var(--border); border-left:3px solid var(--border-strong,#C9C3B8); padding:12px 14px; margin-bottom:12px; background:#fff;}' +
        '.pe-row.pe-changed{border-left-color:var(--accent,#C9951B); background:#FFFCF3;}' +
        '.pe-head{display:flex; gap:10px; align-items:center; margin-bottom:10px;}.pe-head .input{font-weight:700; flex:1;}' +
        '.pe-no{width:24px; height:24px; display:inline-flex; align-items:center; justify-content:center; background:var(--aux-muted,#EFEBE3); font-size:12px; font-weight:700; flex-shrink:0;}' +
        '.pe-tag{display:none; font-size:11px; font-weight:700; color:#8A5A00; background:var(--accent-soft,#FBF3DC); padding:2px 8px; white-space:nowrap;}.pe-changed .pe-tag{display:inline-block;}' +
        '.pe-grid{display:grid; grid-template-columns:repeat(8, 1fr); gap:8px;}.pe-grid3{display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; margin-top:6px;}' +
        '.pe-sub{font-size:11px; font-weight:700; letter-spacing:.04em; text-transform:uppercase; color:var(--text-muted); margin:12px 0 0;}' +
        '.pe-line{height:36px; display:flex; align-items:center; justify-content:flex-end; font-weight:700; font-variant-numeric:tabular-nums;}' +
        '.pe-foot{display:flex; justify-content:space-between; align-items:center; gap:12px; padding:12px 0; border-top:1px solid var(--border); margin-top:4px;}' +
        '.pe-body{max-height:62vh; overflow-y:auto; padding-right:4px;}</style>';
      openModal(css + '<div class="section-head"><div><div class="section-title">Cập nhật sản phẩm' + (productEdit.orderCode ? ' — ' + esc(productEdit.orderCode) : '') + '</div>' +
        '<div class="section-hint">Mọi thay đổi số lượng, giá, quy cách đều sửa tại đây để có lịch sử và ảnh gửi ' + productEdit.who + '. Dòng đổi sẽ được đánh dấu "Đã sửa".</div></div></div>' +
        '<div class="pe-body">' + cards + '</div>' +
        '<div class="field" style="margin-top:8px;"><label>Lý do / yêu cầu của ' + productEdit.who + '</label><input class="input" id="pe-reason" placeholder="Ví dụ: khách đổi số lượng sau khi xem mẫu"></div>' +
        '<div class="pe-foot"><div>Tổng chưa VAT: <strong id="pe-total">0</strong> đ <span class="section-hint" id="pe-count"></span></div>' +
        '<div style="display:flex; gap:8px;"><button class="btn" onclick="closeVendorModal()">Đóng</button><button class="btn btn-primary" id="pe-save" onclick="saveProductUpdate()">Lưu cập nhật</button></div></div>' +
        '<details style="margin-top:6px;"><summary style="cursor:pointer; font-weight:700; padding:6px 0;">Lịch sử cập nhật (' + d.revisions.length + ')</summary><div style="margin-top:8px;">' + history + '</div></details>', 960);
      Array.prototype.forEach.call(document.querySelectorAll('.pe-row'), function(row) { row.dataset.orig = JSON.stringify(peValues(row)); });
      peRecalc();
    });
  }

  function saveProductUpdate() {
    var items = Array.prototype.map.call(document.querySelectorAll('.pe-row'), function(row) {
      var get = function(k) { return row.querySelector('[data-k="' + k + '"]').value.trim(); };
      var parts = [];
      SPEC_LABELS.forEach(function(label, i) { var v = get('spec' + i); if (v) parts.push(label + ': ' + v.split(';').join(',')); });
      if (get('other')) parts.push(get('other'));
      var id = Number(row.getAttribute('data-id'));
      var old = productEdit.rows.find(function(r) { return Number(r.id) === id; });
      var before = parseSpecs(old.notes), same = get('other') === before.other && SPEC_LABELS.every(function(l, i) { return get('spec' + i) === before.specs[i]; });
      return { id: id, name: get('name'), quantity: Number(get('quantity')), unit: get('unit'),
        price: Number(get('price')), discount: row.querySelector('[data-k="discount"]') ? Number(get('discount')) : 0, notes: same ? (old.notes || '') : parts.join('; ') };
    });
    var body = { reason: document.getElementById('pe-reason').value, items: items };
    body[productEdit.kind === 'order' ? 'order_id' : 'project_id'] = productEdit.id;
    changeApi('/products', 'POST', body).then(function() {
      showToast('Đã cập nhật sản phẩm và lưu lịch sử');
      peRefresh();
      changeApi('/revisions?' + peQuery()).then(function(d) {
        productEdit.revisions = d.revisions;
        showRevisionImage(d.revisions[0].revision_no);
      });
    });
  }

  function openLatestRevisionImage() {
    if (!activeProjectId) return;
    productEdit = { kind: 'project', id: activeProjectId };
    changeApi('/revisions?' + peQuery()).then(function(d) {
      if (!d.revisions.length) return showToast('Chưa có lần cập nhật sản phẩm nào để tạo ảnh', true);
      productEdit.revisions = d.revisions;
      showRevisionImage(d.revisions[0].revision_no);
    });
  }
  function showRevisionImage(no) {
    var v = productEdit.revisions.find(function(x) { return x.revision_no === no; });
    var meta, title;
    if (productEdit.kind === 'order') {
      var free = isFreelancer();
      meta = [[free ? 'Freelancer' : 'Nhà cung cấp', vendorDetail.vendor.name], [free ? 'Số hợp đồng' : 'Số đơn', productEdit.orderCode || '']];
      title = free ? 'XÁC NHẬN CHỈNH SỬA HỢP ĐỒNG' : 'XÁC NHẬN CHỈNH SỬA ĐƠN HÀNG';
    } else {
      var q = (projectCostsData && projectCostsData.quotation) || {};
      meta = [['Khách hàng', q.customer_name || ''], ['Mã hợp đồng', (projectCostsData && projectCostsData.contract_code) || ''],
        ['Dự án', (pmData.activeProject && pmData.activeProject.name) || '']];
      title = 'XÁC NHẬN CHỈNH SỬA SẢN PHẨM';
    }
    meta.push(['Lần chỉnh sửa', 'Lần ' + v.revision_no + ' — ' + viDate(v.created_at.slice(0, 10))]);
    if (v.reason) meta.push(['Lý do / yêu cầu', v.reason]);
    showConfirmImage({ title: title, meta: meta.filter(function(m) { return m[1]; }), changes: v.changes,
      tableTitle: 'DANH MỤC SAU CHỈNH SỬA', rows: v.items }, 'XacNhan_Lan' + v.revision_no);
  }

  function openAppendices(query, preselect) {
    appendixState.query = query;
    return changeApi('/contracts?' + query).then(function(d) {
      appendixState.contracts = d.contracts;
      var rows = d.contracts.map(function(c, ci) {
        var list = c.appendices.map(function(a, ai) {
          return '<div style="display:flex; gap:6px; align-items:center; margin:3px 0;"><button class="btn btn-sm" onclick="openAppendixDoc(' + ci + ', ' + ai + ')">PL' + pad2(a.appendix_no) + '</button>' +
            '<span style="font-size:12px; color:var(--text-muted); flex:1; min-width:0;">' + viDate(a.sign_date) + ' ' + esc(a.content) + '</span>' +
            '<button class="btn btn-sm btn-del" onclick="deleteAppendix(' + a.id + ')">Xoá</button></div>';
        }).join('') || '<span class="section-hint">Chưa có phụ lục</span>';
        var liq = c.liquidation
          ? '<div style="display:flex; gap:6px; align-items:center; margin-top:8px; padding-top:8px; border-top:1px solid var(--border);"><button class="btn btn-sm btn-primary" onclick="openLiquidationDoc(' + ci + ')">Biên bản thanh lý</button>' +
            '<span style="font-size:12px; color:var(--text-muted); flex:1;">' + viDate(c.liquidation.liquidation_date) + '</span>' +
            '<button class="btn btn-sm btn-del" onclick="cancelLiquidation(' + "'" + c.key + "'" + ')">Huỷ thanh lý</button></div>'
          : (c.code ? '<div style="margin-top:8px; padding-top:8px; border-top:1px solid var(--border);"><button class="btn btn-sm" onclick="openLiquidationForm(' + ci + ')">Thanh lý hợp đồng</button></div>' : '');
        return '<tr><td><strong>' + esc(c.code || 'Chưa có mã') + '</strong></td><td>' + esc(c.label) + '</td><td>' + list + liq + '</td></tr>';
      }).join('') || '<tr><td colspan="3">Chưa có hợp đồng nào.</td></tr>';
      var options = d.contracts.filter(function(c) { return c.code; }).map(function(c) {
        return '<option value="' + c.key + '"' + (c.key === preselect ? ' selected' : '') + '>' + esc(c.code + (c.label ? ' — ' + c.label : '')) + '</option>';
      }).join('');
      var form = options ? '<div class="section-title" style="margin:16px 0 8px;">Lập phụ lục mới</div>' +
        '<div class="field"><label>Đi theo mã hợp đồng</label><select class="select" id="pl-contract">' + options + '</select></div>' +
        field('Ngày ký phụ lục', 'pl-date', new Date().toISOString().slice(0, 10), 'date') +
        '<div class="field"><label>Nội dung thay đổi</label><textarea class="textarea" id="pl-content" rows="4"></textarea></div>' +
        '<div class="section-hint">Phụ lục lấy danh mục sản phẩm hiện tại của hợp đồng đã chọn. Nội dung thay đổi được điền sẵn từ các lần Cập nhật sản phẩm chưa vào phụ lục nào; bạn kiểm tra lại trước khi lập.</div>'
        : '<div class="section-hint" style="margin-top:12px;">Cần nhập mã hợp đồng trước khi lập phụ lục.</div>';
      openModal('<div class="section-head"><div class="section-title">Hợp đồng &amp; Phụ lục</div></div>' +
        '<div class="table-scroll"><table class="grid-table" style="min-width:0;"><colgroup><col style="width:24%"><col style="width:26%"><col style="width:50%"></colgroup>' +
        '<thead><tr><th>Mã hợp đồng</th><th>Dự án / Nội dung</th><th>Phụ lục &amp; Thanh lý</th></tr></thead><tbody>' + rows + '</tbody></table></div>' + form +
        '<div style="display:flex; gap:8px; justify-content:flex-end; margin-top:12px;"><button class="btn" onclick="closeVendorModal()">Đóng</button>' +
        (options ? '<button class="btn btn-primary" onclick="createAppendix()">Lập phụ lục</button>' : '') + '</div>', 760);
      if (options) {
        var select = document.getElementById('pl-contract');
        var fill = function() {
          var c = appendixState.contracts.find(function(x) { return x.key === select.value; });
          document.getElementById('pl-content').value = c ? c.pending : '';
        };
        select.onchange = fill;
        fill();
      }
    });
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function createAppendix() {
    var key = document.getElementById('pl-contract').value;
    changeApi('/appendices', 'POST', { contract_key: key, sign_date: document.getElementById('pl-date').value, content: document.getElementById('pl-content').value }).then(function() {
      showToast('Đã lập phụ lục');
      openAppendices(appendixState.query, key);
    });
  }
  function deleteAppendix(id) {
    if (!confirm('Xoá phụ lục này?')) return;
    changeApi('/appendices/' + id, 'DELETE').then(function() { openAppendices(appendixState.query); });
  }

  function appendixBuyer(contract) { return contract.party || {}; }
  function appendixMissing(s, items) {
    var p = s.party || {}, missing = [];
    if (!p.name) missing.push('tên bên ký');
    if (!p.address) missing.push('địa chỉ');
    if (!p.tax_code) missing.push('mã số thuế');
    if (!p.representative) missing.push('người đại diện');
    if (!s.contract.signed) missing.push('ngày ký hợp đồng');
    if (items.some(function(i) { return !(i.unit_price > 0); })) missing.push('đơn giá của một số sản phẩm đang bằng 0');
    return missing;
  }
  function afterContractChange(key) {
    if (key.indexOf('o:') === 0) { if (typeof loadVendorOrders === 'function') loadVendorOrders(vendorDetail.vendor.id); }
    else if (activeProjectId) loadProjectsData(activeProjectId);
  }
  function contractParty(contract) {
    return contract.key.indexOf('o:') === 0 ? vendorDetail.vendor : appendixBuyer(contract);
  }
  function openLiquidationForm(ci) {
    var c = appendixState.contracts[ci], total = orderTotals(c.items).total;
    openModal('<div class="section-head"><div class="section-title">Thanh lý hợp đồng ' + esc(c.code) + '</div></div>' +
      '<div class="section-hint" style="margin-bottom:10px;">Tổng giá trị hiện tại (gồm VAT, sau mọi lần cập nhật và phụ lục): <strong>' + vendorQty(total) + ' đ</strong></div>' +
      field('Ngày thanh lý', 'tl-date', new Date().toISOString().slice(0, 10), 'date') +
      field('Số tiền đã thanh toán (đ)', 'tl-paid', total, 'number') +
      '<div class="field"><label>Ghi chú thêm (nếu có)</label><textarea class="textarea" id="tl-notes" rows="3"></textarea></div>' +
      '<div class="section-hint">Lưu xong, tình trạng đơn chuyển sang "Đã thanh lý". Có thể huỷ thanh lý để quay lại "Nghiệm thu".</div>' +
      '<div style="display:flex; gap:8px; justify-content:flex-end; margin-top:12px;"><button class="btn" onclick="openAppendices(appendixState.query)">Quay lại</button>' +
      '<button class="btn btn-primary" onclick="saveLiquidation(' + "'" + c.key + "'" + ')">Lưu &amp; xem biên bản</button></div>', 560);
  }
  function saveLiquidation(key) {
    changeApi('/liquidations', 'POST', { contract_key: key, liquidation_date: document.getElementById('tl-date').value,
      paid_amount: Number(document.getElementById('tl-paid').value), notes: document.getElementById('tl-notes').value }).then(function() {
      showToast('Đã thanh lý hợp đồng');
      afterContractChange(key);
      openAppendices(appendixState.query, key).then(function() {
        openLiquidationDoc(appendixState.contracts.findIndex(function(c) { return c.key === key; }));
      });
    });
  }
  function cancelLiquidation(key) {
    if (!confirm('Huỷ thanh lý hợp đồng này? Tình trạng đơn quay về "Nghiệm thu".')) return;
    changeApi('/liquidations?contract_key=' + encodeURIComponent(key), 'DELETE').then(function() {
      afterContractChange(key);
      openAppendices(appendixState.query, key);
    });
  }
  function openLiquidationDoc(ci) {
    var contract = appendixState.contracts[ci];
    appendixState.current = { contract: contract, party: contractParty(contract), isOrder: contract.key.indexOf('o:') === 0 };
    activePreviewDocType = 'vendor_liquidation';
    renderActivePreviewSheet();
    document.getElementById('doc-preview-modal').style.display = 'flex';
  }

  function openAppendixDoc(ci, ai) {
    var contract = appendixState.contracts[ci];
    var isOrder = contract.key.indexOf('o:') === 0;
    appendixState.current = { contract: contract, appendix: contract.appendices[ai],
      party: isOrder ? vendorDetail.vendor : appendixBuyer(contract), isOrder: isOrder };
    activePreviewDocType = 'vendor_appendix';
    renderActivePreviewSheet();
    document.getElementById('doc-preview-modal').style.display = 'flex';
  }

  var baseVendorDocSheet = renderVendorDocSheet, baseVendorDocKey = vendorDocKey, baseVendorDocFileName = vendorDocFileName;
  function isChangeDoc() { return activePreviewDocType === 'vendor_appendix' || activePreviewDocType === 'vendor_liquidation'; }
  vendorDocKey = function() {
    if (!isChangeDoc()) return baseVendorDocKey();
    var s = appendixState.current;
    return activePreviewDocType === 'vendor_appendix' ? 'appendix:' + s.appendix.id : 'liquidation:' + s.contract.key;
  };
  vendorDocFileName = function() {
    if (!isChangeDoc()) return baseVendorDocFileName();
    var s = appendixState.current;
    return (activePreviewDocType === 'vendor_appendix' ? 'PhuLuc' + pad2(s.appendix.appendix_no) : 'ThanhLy') + '_' + s.contract.code;
  };
  function changePartiesHtml(s) {
    return s.isOrder ? docParty('BÊN A (BÊN BÁN)', s.party) + docParty('BÊN B (BÊN MUA)', KM_PARTY)
      : docParty('BÊN A (BÊN MUA)', s.party) + docParty('BÊN B (BÊN BÁN)', KM_PARTY);
  }
  function appendixHtml(s) {
    var a = s.appendix;
    var rows = a.items.map(function(i, k) {
      return [k + 1, esc(i.name) + (i.notes ? '<br><em>' + esc(i.notes) + '</em>' : ''), esc(i.unit), vendorQty(i.quantity), vendorQty(Math.round(i.unit_price)), vendorQty(Math.round(i.quantity * i.unit_price))];
    });
    return docNation('PHỤ LỤC HỢP ĐỒNG SỐ ' + pad2(a.appendix_no), 'Kèm theo Hợp đồng số ' + esc(s.contract.code) + (s.contract.signed ? ' ký ngày ' + viDate(s.contract.signed) : '')) +
      '<p>Hôm nay, ' + docDay(a.sign_date) + ', chúng tôi gồm:</p>' + changePartiesHtml(s) +
      '<p>Hai bên thống nhất ký phụ lục để điều chỉnh, bổ sung Hợp đồng số ' + esc(s.contract.code) + ' như sau:</p>' +
      '<p style="font-weight:bold;">Điều 1. Nội dung thay đổi</p><p style="text-align:justify;white-space:pre-wrap;">' + esc(a.content) + '</p>' +
      '<p style="font-weight:bold;">Điều 2. Danh mục và giá trị sau điều chỉnh</p>' +
      docTable(['STT', 'Tên hàng hoá, quy cách', 'ĐVT', 'Số lượng', 'Đơn giá', 'Thành tiền'], rows) +
      docSums(orderTotals(a.items)) +
      '<p style="font-weight:bold;">Điều 3. Hiệu lực</p><p style="text-align:justify;">Phụ lục là bộ phận không tách rời của Hợp đồng. Các điều khoản khác của Hợp đồng không thay đổi. Phụ lục lập thành 02 bản có giá trị như nhau, mỗi bên giữ 01 bản.</p>' +
      docSign(['ĐẠI DIỆN BÊN A', 'ĐẠI DIỆN BÊN B']);
  }
  function liquidationRemaining(c) { return orderTotals(c.items).total - Number(c.liquidation.paid_amount || 0); }
  function liquidationHtml(s) {
    var c = s.contract, l = c.liquidation, t = orderTotals(c.items), remain = liquidationRemaining(c);
    var rows = c.items.map(function(i, k) {
      return [k + 1, esc(i.name) + (i.notes ? '<br><em>' + esc(i.notes) + '</em>' : ''), esc(i.unit), vendorQty(i.quantity), vendorQty(Math.round(i.unit_price)), vendorQty(Math.round(i.quantity * i.unit_price))];
    });
    var basis = '<p style="margin:3px 0;"><em>- Căn cứ Hợp đồng số ' + esc(c.code) + (c.signed ? ' ký ngày ' + viDate(c.signed) : '') + ';</em></p>' +
      c.appendices.map(function(a) { return '<p style="margin:3px 0;"><em>- Căn cứ Phụ lục số ' + pad2(a.appendix_no) + ' ký ngày ' + viDate(a.sign_date) + ';</em></p>'; }).join('') +
      '<p style="margin:3px 0;"><em>- Căn cứ kết quả thực hiện hợp đồng của hai bên.</em></p>';
    var paid = '<p style="margin:3px 0;text-align:justify;">Tổng giá trị thực hiện (đã gồm thuế GTGT, sau điều chỉnh bởi các phụ lục): <strong>' + vendorQty(t.total) + ' đồng</strong> (Bằng chữ: ' + vndToVietnameseWords(t.total) + ').</p>' +
      '<p style="margin:3px 0;text-align:justify;">Số tiền đã thanh toán: <strong>' + vendorQty(l.paid_amount) + ' đồng</strong>.</p>' +
      '<p style="margin:3px 0;text-align:justify;">' + (remain > 0 ? 'Số tiền còn phải thanh toán: <strong>' + vendorQty(remain) + ' đồng</strong>, bên mua thanh toán cho bên bán trong vòng ........ ngày kể từ ngày ký biên bản này.'
        : (remain < 0 ? 'Số tiền đã thanh toán vượt giá trị thực hiện: <strong>' + vendorQty(-remain) + ' đồng</strong>, hai bên xử lý như sau: ........................' : 'Hai bên xác nhận không còn khoản nào phải thanh toán.')) + '</p>' +
      (l.notes ? '<p style="margin:3px 0;text-align:justify;white-space:pre-wrap;">' + esc(l.notes) + '</p>' : '');
    var article = function(x) { return '<p style="margin:10px 0 4px;font-weight:bold;">' + x + '</p>'; };
    return docNation('BIÊN BẢN THANH LÝ HỢP ĐỒNG', 'Số: ' + esc(c.code) + '/TLHĐ') + basis +
      '<p>Hôm nay, ' + docDay(l.liquidation_date) + ', chúng tôi gồm:</p>' + changePartiesHtml(s) +
      '<p>Hai bên cùng thống nhất thanh lý Hợp đồng số ' + esc(c.code) + ' với các nội dung sau:</p>' +
      article('Điều 1. Kết quả thực hiện') +
      '<p style="margin:3px 0;text-align:justify;">Hai bên xác nhận bên bán đã cung cấp đủ hàng hoá, dịch vụ và bên mua đã nghiệm thu, tiếp nhận theo danh mục sau:</p>' +
      docTable(['STT', 'Tên hàng hoá, quy cách', 'ĐVT', 'Số lượng', 'Đơn giá', 'Thành tiền'], rows) +
      article('Điều 2. Giá trị và thanh toán') + paid +
      article('Điều 3. Chấm dứt hợp đồng') +
      '<p style="margin:3px 0;text-align:justify;">Hai bên xác nhận đã hoàn thành các nghĩa vụ theo hợp đồng, không còn tranh chấp, khiếu nại. Hợp đồng chấm dứt hiệu lực kể từ ngày ký biên bản này.</p>' +
      article('Điều 4. Điều khoản chung') +
      '<p style="margin:3px 0;text-align:justify;">Biên bản được lập thành 02 bản có giá trị như nhau, mỗi bên giữ 01 bản.</p>' + docSign(['ĐẠI DIỆN BÊN A', 'ĐẠI DIỆN BÊN B']);
  }
  renderVendorDocSheet = function(sheet, titleEl) {
    if (!isChangeDoc()) return baseVendorDocSheet(sheet, titleEl);
    var s = appendixState.current, isAppendix = activePreviewDocType === 'vendor_appendix';
    var html = isAppendix ? appendixHtml(s) : liquidationHtml(s);
    var missing = appendixMissing(s, isAppendix ? s.appendix.items : s.contract.items);
    if (!isAppendix && liquidationRemaining(s.contract) !== 0) missing.push('số tiền đã thanh toán chưa khớp tổng giá trị');
    if (titleEl) titleEl.textContent = 'Xem trước & Chỉnh sửa ' + (isAppendix ? 'Phụ lục hợp đồng' : 'Biên bản thanh lý hợp đồng');
    var note = document.getElementById('doc-missing-note');
    note.textContent = 'Còn thiếu: ' + missing.join(', ') + '. Các chỗ này sẽ in ra dấu chấm hoặc số chưa đúng, hãy bổ sung ở hồ sơ rồi mở lại.';
    note.style.display = missing.length ? 'block' : 'none';
    sheet.style.maxWidth = '794px';
    sheet.style.padding = '57px 57px 57px 76px';
    sheet.innerHTML = '<div style="font-family:Times New Roman,Times,serif;font-size:12pt;line-height:1.3;color:#000;">' + html + '</div>';
  };
  </script>`;
