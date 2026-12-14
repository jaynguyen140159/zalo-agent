// Bảng chi phí dự án dạng gọn + popup chi tiết khoản chi + tạo đơn đặt hàng từ khoản chi. Tránh dấu backslash.
export const PROJECT_COSTS_SCRIPT = `<script>
  var costLinks = {};
  var costPendingImage = null;

  function costById(id) { return (projectCostsData.costs || []).find(function(x) { return x.id === id; }); }
  function costVatLabel(c) { return c.vat_rate === 'none' ? 'Không VAT' : (c.vat_rate ? 'VAT ' + c.vat_rate + '%' : 'Chưa chọn VAT'); }
  function costOptions(map, selected) {
    return Object.keys(map).map(function(k) {
      return '<option value="' + esc(k) + '"' + (k === String(selected || '') ? ' selected' : '') + '>' + esc(map[k]) + '</option>';
    }).join('');
  }
  var COST_PAYMENT_PCT = [0, 30, 40, 50, 70, 100];

  function costPaidOptions(current) {
    var list = COST_PAYMENT_PCT.slice(), cur = Number(current || 0);
    if (list.indexOf(cur) < 0) list.push(cur);
    list.sort(function(a, b) { return a - b; });
    return list.map(function(p) { return '<option value="' + p + '"' + (p === cur ? ' selected' : '') + '>' + (p === 0 ? 'Chưa thanh toán' : p === 100 ? 'Đã TT 100%' : 'Đã TT ' + p + '%') + '</option>'; }).join('');
  }
  // Chi phí lưu ở dạng đã gồm VAT; bảng hiển thị và nhập đơn giá CHƯA VAT, VAT chọn ngay trên dòng
  function costRate(vat) { return Number(vat) > 0 ? Number(vat) / 100 : 0; }
  function costNetPrice(c) { return Math.round(Number(c.cost_amount || 0) / (1 + costRate(String(c.vat_rate || '')))); }
  function setCostPrice(id, input) {
    var c = (projectCostsData.costs || []).find(function(x) { return x.id === id; });
    if (!c) return;
    updateCostRow(id, { cost_amount: Math.round(parseVndNumber(input.value) * (1 + costRate(String(c.vat_rate || '')))) });
  }
  function costVatOptions(current) {
    var cur = String(current || '');
    var custom = cur && cur !== 'none' && cur !== '8' && cur !== '10' ? '<option value="' + esc(cur) + '" selected>VAT ' + esc(cur) + '%</option>' : '';
    return '<option value=""' + (cur === '' ? ' selected' : '') + '>Chưa chọn VAT</option>' +
      '<option value="none"' + (cur === 'none' ? ' selected' : '') + '>Không VAT</option>' +
      '<option value="8"' + (cur === '8' ? ' selected' : '') + '>VAT 8%</option>' +
      '<option value="10"' + (cur === '10' ? ' selected' : '') + '>VAT 10%</option>' + custom +
      '<option value="other">VAT khác…</option>';
  }
  function setCostVat(id, select) {
    var c = (projectCostsData.costs || []).find(function(x) { return x.id === id; });
    if (!c) return;
    var vat = select.value;
    if (vat === 'other') {
      var typed = window.prompt('Nhập % VAT (ví dụ 5 hoặc 6.5):', '');
      var n = Number(String(typed || '').replace(',', '.'));
      if (!typed || !(n > 0) || n > 100) { loadProjectCosts(); return; }
      vat = String(Math.round(n * 100) / 100);
    }
    updateCostRow(id, { vat_rate: vat, cost_amount: Math.round(costNetPrice(c) * (1 + costRate(vat))) });
  }
  function costRowHtml(c) {
    var remain = Math.max(0, Number(c.line_cost || 0) - costPaidAmount(Number(c.line_cost || 0), c.paid_percent, c.paid_amount));
    var meta = [vendorQtyText(c), c.duration_days ? 'SLA ' + c.duration_days + ' ngày' : ''].filter(Boolean).join(' · ');
    return '<tr>' +
      '<td><div role="button" tabindex="0" style="cursor:pointer;" title="Bấm để xem và sửa chi tiết" onclick="openCostDetail(' + c.id + ')">' +
      '<div><div style="font-weight:600; white-space:pre-wrap;">' + esc(c.item_name || '(chưa đặt tên)') + '</div><div class="section-hint">' + esc(meta) + '</div></div></div></td>' +
      '<td><input class="wt-cell-input" style="width:100%;" list="vendor-datalist" value="' + esc(c.vendor_name) + '" onchange="updateCostRow(' + c.id + ', {vendor_name: this.value})"><div id="cost-vendor-' + c.id + '"></div></td>' +
      '<td class="num"><input type="text" inputmode="numeric" class="wt-cell-input" style="width:100%; text-align:right;" title="Đơn giá chưa VAT" value="' + costNetPrice(c).toLocaleString('vi-VN') + '" oninput="formatVndInputLive(this)" onchange="setCostPrice(' + c.id + ', this)">' +
        '<select class="select" style="height:26px; font-size:11.5px; width:100%; margin-top:4px; display:block;" title="VAT chi phí" onchange="setCostVat(' + c.id + ', this)">' +
        costVatOptions(c.vat_rate) + '</select></td>' +
      '<td class="num" style="font-weight:700; white-space:nowrap;">' + fmtVnd(c.line_cost) + '</td>' +
      '<td id="cost-docs-' + c.id + '"></td>' +
      '<td>' + payInputsHtml(Number(c.line_cost || 0), c.paid_percent, c.paid_amount, 'updateCostRow(' + c.id + ', {paid_percent: Number(this.value), paid_amount: null})', 'updateCostRow(' + c.id + ', {paid_amount: parseVndNumber(this.value)})') + '</td>' +
      '<td class="num" style="font-weight:700;' + (remain > 0 ? '' : ' color:#2E7D32;') + '">' + (remain > 0 ? fmtVnd(remain) : 'Đã đủ') + '</td></tr>';
  }
  var COST_STAGES = ['Báo giá', 'Đang chỉnh sửa', 'Đã ký hợp đồng', 'Nghiệm thu', 'Đã thanh lý'];
  function costStageSelect(orderId, stage) {
    var cur = stage || 'Báo giá';
    return '<select class="select" style="height:26px; font-size:11.5px; width:100%; margin:3px 0;" title="Giai đoạn của đơn NCC" onchange="setCostOrderStage(' + orderId + ', this.value)">' +
      COST_STAGES.map(function(s) { return '<option' + (s === cur ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select>';
  }
  function setCostOrderStage(orderId, stage) {
    orderApi('/' + orderId + '/stage', 'PATCH', { order_stage: stage }).then(function() {
      showToast('Đã chuyển giai đoạn đơn NCC: ' + stage);
      loadCostLinks();
    });
  }
  // Dòng tổng hợp: bao nhiêu khoản chi đang ở giai đoạn nào, bao nhiêu chưa lập đơn
  function renderCostStageSummary() {
    var el = document.getElementById('cost-stage-summary');
    if (!el) return;
    var counts = {}, noOrder = 0;
    (projectCostsData.costs || []).forEach(function(c) {
      var l = costLinks[c.id] || {};
      if (l.order_id) counts[l.order_stage || 'Báo giá'] = (counts[l.order_stage || 'Báo giá'] || 0) + 1;
      else if (String(c.vendor_name || '').trim()) noOrder++;
    });
    var parts = COST_STAGES.filter(function(s) { return counts[s]; }).map(function(s) { return counts[s] + ' ' + s.toLowerCase(); });
    if (noOrder) parts.push(noOrder + ' chưa lập đơn');
    el.textContent = parts.length ? 'Đơn NCC: ' + parts.join(' · ') : '';
  }
  function vendorQtyText(c) { return (c.quantity || 1) + ' ' + (c.unit || ''); }

  function loadCostLinks() {
    if (!activeProjectId) return Promise.resolve();
    return orderApi('/cost-links?project_id=' + activeProjectId).then(function(d) {
      costLinks = {};
      d.links.forEach(function(l) { costLinks[l.cost_id] = l; });
      (projectCostsData.costs || []).forEach(function(c) {
        var l = costLinks[c.id] || {};
        var vendorCell = document.getElementById('cost-vendor-' + c.id);
        if (vendorCell) {
          vendorCell.innerHTML = l.vendor_id
            ? '<a href="#" class="section-hint" onclick="openVendorFromCost(' + l.vendor_id + '); return false;">Mở hồ sơ</a>'
            : (String(c.vendor_name || '').trim() ? '<a href="#" class="section-hint" onclick="createVendorFromCost(' + c.id + '); return false;">+ Tạo hồ sơ</a>' : '');
        }
        var docs = document.getElementById('cost-docs-' + c.id);
        if (!docs) return;
        var parts = [];
        if (l.order_id) {
          parts.push('<div><strong>' + esc(l.order_code) + '</strong></div>' + costStageSelect(l.order_id, l.order_stage) +
            '<div class="section-hint">Giao ' + vendorQty(l.delivered) + '/' + vendorQty(l.ordered) + '</div>');
        } else if (String(c.vendor_name || '').trim()) {
          parts.push('<div class="section-hint" style="color:#B45309;">Chưa lập đơn</div>');
        }
        docs.innerHTML = parts.join('') + '<button class="btn btn-sm" style="height:28px; margin-top:4px;" onclick="openCostDetail(' + c.id + ')">Mở</button>';
      });
      renderCostStageSummary();
    });
  }

  function openVendorFromCost(vendorId) {
    var from = { scrollY: window.scrollY };
    switchTab('vendors');
    vendorReturn = from;
    openVendor(vendorId);
  }
  function backToProject() {
    var scrollY = vendorReturn.scrollY;
    switchTab('projects');
    // chờ bảng dự án tải xong rồi trả về đúng vị trí đang xem
    setTimeout(function() { window.scrollTo(0, scrollY); }, 600);
  }
  function createVendorFromCost(costId) {
    var name = String(costById(costId).vendor_name).trim();
    var type = name.toLowerCase().indexOf('freelance') >= 0 ? 'freelancer' : 'supplier';
    if (!confirm('Tạo hồ sơ ' + (type === 'freelancer' ? 'Freelancer' : 'Nhà cung cấp') + ' tên "' + name + '"? Bổ sung MST, địa chỉ... trong mục NCC & Freelancer.')) return;
    vendorSend('', 'POST', { name: name, partner_type: type }).then(function() { showToast('Đã tạo hồ sơ'); loadCostLinks(); });
  }

  /* Nạp hồ sơ + đơn của NCC để dùng lại form đơn hàng, giao hàng và xem văn bản ngay tại dự án */
  function useVendor(vendorId) {
    return vendorApi('/' + vendorId).then(function(d) { vendorDetail = d; return loadVendorOrders(vendorId); });
  }
  function costOrderDoc(costId, type) {
    var l = costLinks[costId];
    useVendor(l.vendor_id).then(function() {
      if (type === 'deliveries') openDeliveries(l.order_id);
      else { closeVendorModal(); openVendorDoc(l.order_id, 0, type); }
    });
  }

  function openCostDetail(id) {
    var c = costById(id), l = costLinks[id] || {};
    costPendingImage = null;
    var products = { '': '-- Chọn sản phẩm --' };
    (pmData.products || []).forEach(function(p) { products[p.id] = p.name; });
    function input(label, key, value, type, wide) {
      return '<div class="field"' + (wide ? ' style="grid-column:1 / -1;"' : '') + '><label>' + label + '</label><input class="input" type="' + type + '" id="cd-' + key + '" value="' + esc(value) + '"></div>';
    }
    function select(label, key, options) { return '<div class="field"><label>' + label + '</label><select class="select" id="cd-' + key + '">' + options + '</select></div>'; }
    var orderBox = l.order_id
      ? '<div style="margin-bottom:10px;">Đơn <strong>' + esc(l.order_code) + '</strong> · đã giao ' + vendorQty(l.delivered) + '/' + vendorQty(l.ordered) + '</div><div class="section-actions">' +
        '<button class="btn btn-sm" onclick="costOrderDoc(' + id + ', ' + "'vendor_po'" + ')">Đơn đặt hàng</button><button class="btn btn-sm" onclick="costOrderDoc(' + id + ', ' + "'vendor_contract'" + ')">Hợp đồng</button>' +
        '<button class="btn btn-sm" onclick="costOrderDoc(' + id + ', ' + "'deliveries'" + ')">Giao hàng &amp; Phiếu xuất kho</button></div>'
      : '<div class="section-hint">Chưa có đơn đặt hàng. Dùng nút "Tạo đơn đặt hàng" phía trên bảng chi phí.</div>';
    var legacy = c.has_attachment
      ? '<div style="margin-bottom:8px;"><a href="/portal/api/projects/costs/' + id + '/attachment" download="' + esc(c.attachment_name || 'chung-tu') + '">' + esc(c.attachment_name || 'Chứng từ đã đính kèm') + '</a> <span class="section-hint">(đính kèm trước đây)</span></div>'
      : '';
    var upload = l.vendor_id
      ? '<div class="section-actions" style="margin-top:8px;"><button class="btn btn-sm" onclick="closeVendorModal(); openVendorFromCost(' + l.vendor_id + ')">Xem giấy tờ của dự án này trong hồ sơ NCC</button></div>'
      : '<div class="section-hint">Tạo hồ sơ cho NCC / Freelancer (ngay dưới tên trong bảng) để lưu giấy tờ.</div>';

    openModal('<div class="section-head"><div class="section-title">Chi tiết khoản chi</div></div>' +
      '<div class="form-grid"><div class="field" style="grid-column:1 / -1;"><label>Hạng mục &amp; Quy cách</label><textarea class="textarea" id="cd-item_name" rows="3">' + esc(c.item_name) + '</textarea></div>' +
      input('Freelancer / NCC', 'vendor_name', c.vendor_name || '', 'text') + select('Sản phẩm', 'product_id', costOptions(products, c.product_id)) +
      input('Số lượng', 'quantity', c.quantity || 1, 'number') + input('Đơn vị tính', 'unit', c.unit || '', 'text') +
      input('Đơn giá chưa VAT', 'cost_amount', costNetPrice(c).toLocaleString('vi-VN'), 'text') +
      select('VAT chi phí', 'vat_rate', costOptions(Object.assign({ '': '-- Chọn --', none: 'Không VAT', 8: '8%', 10: '10%' }, c.vat_rate && !{ none: 1, 8: 1, 10: 1 }[c.vat_rate] ? (function() { var m = {}; m[c.vat_rate] = c.vat_rate + '%'; return m; })() : {}), c.vat_rate)) +
      input('Hệ số báo giá', 'markup_factor', c.markup_factor || 0, 'number') + input('SLA (ngày)', 'duration_days', c.duration_days || 0, 'number') +
      input('Số HĐ / Hoá đơn', 'contract_ref', c.contract_ref || '', 'text', true) +
      '<div class="field" style="grid-column:1 / -1;"><label>Ảnh sản phẩm (hiện trên báo giá)</label><div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">' +
      '<img id="cd-image" src="' + esc(c.product_image || '') + '" alt="" style="width:56px; height:56px; object-fit:cover; border:1px solid var(--border);' + (c.product_image ? '' : ' display:none;') + '">' +
      '<input class="input" id="cd-image-url" placeholder="Dán link ảnh..." style="flex:1; min-width:160px;" onchange="setCostImage(this.value.trim())">' +
      '<input type="file" accept="image/*" id="cd-image-file" style="display:none;" onchange="pickCostImage(this)"><button class="btn btn-sm" onclick="chooseCostImage()">Tải ảnh</button><button class="btn btn-sm btn-del" onclick="setCostImage(' + "''" + ')">Xoá ảnh</button></div></div></div>' +
      '<div class="section" style="margin-top:16px;"><div class="section-title" style="margin-bottom:8px;">Đơn đặt hàng &amp; Giao hàng</div>' + orderBox + '</div>' +
      '<div class="section"><div class="section-title" style="margin-bottom:8px;">Giấy tờ của khoản này</div>' + legacy + '<div id="cd-files"></div>' + upload + '</div>' +
      '<div style="display:flex; justify-content:space-between; gap:8px;"><button class="btn btn-sm" style="color:#DC2626;" onclick="removeCost(' + id + ')">Xoá khoản chi</button>' +
      '<div class="section-actions"><button class="btn btn-sm" onclick="closeVendorModal()">Đóng</button><button class="btn btn-primary btn-sm" onclick="saveCostDetail(' + id + ')">Lưu thay đổi</button></div></div>', 820);
    if (l.vendor_id) loadCostFiles(id);
  }
  function setCostImage(value) {
    costPendingImage = value;
    var img = document.getElementById('cd-image');
    img.src = value;
    img.style.display = value ? '' : 'none';
  }
  function chooseCostImage() { document.getElementById('cd-image-file').click(); }
  function pickCostImage(input) {
    var file = input.files[0];
    if (!file) return;
    if (file.size > 6 * 1024 * 1024) { showToast('Ảnh sản phẩm tối đa 6MB', true); return; }
    readProductImageAsDataUrl(file, 640).then(setCostImage);
  }
  function loadCostFiles(costId) {
    var vendorId = costLinks[costId].vendor_id;
    vendorApi('/' + vendorId).then(function(d) {
      var box = document.getElementById('cd-files');
      if (!box) return;
      box.innerHTML = d.files.filter(function(f) { return f.cost_id === costId; }).map(function(f) {
        return '<div style="margin-bottom:6px;"><a href="/portal/api/vendors/' + vendorId + '/files/' + f.id + '" target="_blank" rel="noopener">' + esc(f.file_name) + '</a> <span class="section-hint">' +
          esc(VENDOR_DOC_TYPES[f.doc_type] || 'Khác') + ' · ' + esc(VENDOR_STATUSES[f.status] || '') + (f.step ? ' · Bước: ' + esc(f.step) : '') + '</span></div>';
      }).join('') || '<div class="section-hint">Chưa có file nào.</div>';
    });
  }
  function pickCostFile() { document.getElementById('cd-doc-file').click(); }
  function uploadCostFile(costId, input) {
    if (!input.files.length) return;
    var form = new FormData();
    form.append('file', input.files[0]);
    form.append('cost_id', costId);
    form.append('doc_type', document.getElementById('cd-doc-type').value);
    form.append('status', document.getElementById('cd-doc-status').value);
    input.value = '';
    vendorApi('/' + costLinks[costId].vendor_id + '/files', { method: 'POST', body: form }).then(function() {
      showToast('Đã tải file lên');
      loadCostFiles(costId);
      loadCostLinks();
    });
  }
  function saveCostDetail(id) {
    function v(k) { return document.getElementById('cd-' + k).value; }
    var patch = {
      item_name: v('item_name'), vendor_name: v('vendor_name'), quantity: Math.max(1, Number(v('quantity')) || 1), unit: v('unit'),
      cost_amount: Math.round(parseVndNumber(v('cost_amount')) * (1 + costRate(v('vat_rate')))), vat_rate: v('vat_rate'), markup_factor: Math.max(0, Number(v('markup_factor')) || 0),
      duration_days: Number(v('duration_days')) || 0, contract_ref: v('contract_ref')
    };
    if (costPendingImage !== null) patch.product_image = costPendingImage;
    var productId = Number(v('product_id')) || null;
    var changedProduct = productId !== (Number(costById(id).product_id) || null);
    closeVendorModal();
    updateCostRow(id, patch).then(function() { if (changedProduct) onCostRowProductChange(id, productId); });
  }
  function removeCost(id) { closeVendorModal(); deleteCostItem(id); }

  /* Chọn các khoản chi cùng một NCC để lập đơn, không phải nhập lại */
  function openOrderFromCosts() {
    var groups = {}, pending = {}, done = [];
    (projectCostsData.costs || []).forEach(function(c) {
      var l = costLinks[c.id] || {}, name = String(c.vendor_name || '').trim();
      if (l.vendor_id && !l.order_id) (groups[l.vendor_id] = groups[l.vendor_id] || []).push(c);
      else if (l.vendor_id && l.order_id) done.push(c.item_name + ' (' + name + ') — đã có đơn ' + l.order_code);
      else if (!l.vendor_id && name) (pending[name] = pending[name] || []).push(c);
    });
    var ids = Object.keys(groups), pendingNames = Object.keys(pending);
    var doneHtml = done.length ? '<div class="section-hint" style="margin-bottom:10px;">Đã lập đơn rồi, không hiện lại: ' + done.map(esc).join('; ') + '</div>' : '';
    if (!ids.length && !pendingNames.length && !done.length) { showToast('Chưa có khoản chi nào ghi tên nhà cung cấp. Điền tên NCC ở cột Nhà cung cấp trước.', true); return; }
    // Đơn lưu theo hồ sơ NCC; NCC chưa có hồ sơ thì tạo ngay tại đây rồi lập đơn
    var pendingHtml = pendingNames.map(function(name) {
      return '<div class="section"><div class="section-title" style="margin-bottom:4px;">' + esc(name) + '</div>' +
        '<div class="section-hint" style="margin-bottom:8px;">Chưa có hồ sơ: ' + pending[name].map(function(c) { return esc(c.item_name); }).join(', ') + '</div>' +
        '<div class="section-actions" style="justify-content:flex-end;"><button class="btn btn-sm" onclick="createVendorThenOrder(' + pending[name][0].id + ')">Tạo hồ sơ rồi lập đơn</button></div></div>';
    }).join('');
    var html = doneHtml + pendingHtml + ids.map(function(vendorId) {
      return '<div class="section"><div class="section-title" style="margin-bottom:8px;">' + esc(groups[vendorId][0].vendor_name) + '</div>' + groups[vendorId].map(function(c) {
        return '<label style="display:flex; gap:8px; margin-bottom:6px; cursor:pointer;"><input type="checkbox" class="oc-check" data-vendor="' + vendorId + '" value="' + c.id + '" checked><span>' +
          esc(c.item_name) + ' — ' + esc(vendorQtyText(c)) + ' × ' + fmtVnd(c.cost_amount) + '</span></label>';
      }).join('') + '<div class="section-actions" style="justify-content:flex-end;"><button class="btn btn-primary btn-sm" onclick="startOrderFromCosts(' + vendorId + ')">Lập đơn cho NCC này</button></div></div>';
    }).join('');
    openModal('<div class="section-head"><div class="section-title">Tạo đơn đặt hàng từ khoản chi</div></div>' + html +
      '<div class="section-actions" style="justify-content:flex-end;"><button class="btn btn-sm" onclick="closeVendorModal()">Đóng</button></div>', 720);
  }
  function createVendorThenOrder(costId) {
    var name = String(costById(costId).vendor_name).trim();
    vendorSend('', 'POST', { name: name, partner_type: 'supplier' }).then(function() {
      showToast('Đã tạo hồ sơ ' + name + ', bổ sung MST và địa chỉ sau trong NCC & Freelancer');
      return loadCostLinks();
    }).then(function() { openOrderFromCosts(); });
  }
  function startOrderFromCosts(vendorId) {
    var costIds = Array.prototype.filter.call(document.querySelectorAll('.oc-check'), function(x) {
      return x.checked && x.getAttribute('data-vendor') === String(vendorId);
    }).map(function(x) { return Number(x.value); });
    if (!costIds.length) { showToast('Chọn ít nhất một khoản chi', true); return; }
    var projectId = activeProjectId;
    useVendor(vendorId).then(function() {
      orderCostIds = costIds;
      openOrderForm(0, {
        project_id: projectId,
        items: costIds.map(function(id) {
          var c = costById(id);
          var rate = Number(c.vat_rate) || 0;
          // Chi phí trong bảng đã gồm VAT, đơn hàng tách đơn giá trước thuế
          return { name: c.item_name, unit: c.unit || 'cái', quantity: c.quantity || 1, unit_price: Math.round((c.cost_amount || 0) / (1 + rate / 100)), vat_rate: rate };
        })
      });
    });
  }
  </script>`;
