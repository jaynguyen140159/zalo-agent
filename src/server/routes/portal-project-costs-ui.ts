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
  var COST_PAYMENT = { 'Chưa thanh toán': 'Chưa TT', 'Đã tạm ứng 50%': 'Tạm ứng 50%', 'Đã TT 100%': 'Đã TT 100%' };

  function costRowHtml(c) {
    var inQuote = Number(c.show_in_quote !== undefined ? c.show_in_quote : 1) !== 0;
    var factor = c.markup_factor === null || c.markup_factor === undefined || c.markup_factor === '' ? 0 : Number(c.markup_factor);
    var meta = [vendorQtyText(c), c.duration_days ? 'SLA ' + c.duration_days + ' ngày' : '', costVatLabel(c)].filter(Boolean).join(' · ');
    var img = c.product_image ? '<img src="' + esc(c.product_image) + '" alt="" style="width:44px; height:44px; object-fit:cover; flex-shrink:0; border:1px solid var(--border);">' : '';
    return '<tr' + (inQuote ? '' : ' style="background:#FAF9F6;"') + '>' +
      '<td class="mid"><input type="checkbox" style="width:16px; height:16px; cursor:pointer; accent-color:var(--primary);" title="Đưa vào Báo giá" ' + (inQuote ? 'checked' : '') + ' onchange="toggleCostInQuote(' + c.id + ', this.checked)"></td>' +
      '<td><div role="button" tabindex="0" style="display:flex; gap:10px; cursor:pointer;" title="Bấm để xem và sửa chi tiết" onclick="openCostDetail(' + c.id + ')">' + img +
      '<div><div style="font-weight:600; white-space:pre-wrap;">' + esc(c.item_name || '(chưa đặt tên)') + '</div><div class="section-hint">' + esc(meta) + '</div></div></div></td>' +
      '<td><input class="wt-cell-input" style="width:100%;" list="vendor-datalist" value="' + esc(c.vendor_name) + '" onchange="updateCostRow(' + c.id + ', {vendor_name: this.value})"><div id="cost-vendor-' + c.id + '"></div></td>' +
      '<td class="num"><input type="text" inputmode="numeric" class="wt-cell-input" style="width:100%; text-align:right;" value="' + Number(c.cost_amount || 0).toLocaleString('vi-VN') + '" oninput="formatVndInputLive(this)" onchange="updateCostRow(' + c.id + ', {cost_amount: parseVndNumber(this.value)})"><div class="section-hint">Tổng ' + fmtVnd(c.line_cost) + '</div></td>' +
      '<td class="num"><div style="font-weight:700;">' + fmtVnd(c.quote_line_total) + '</div><div class="section-hint">Hệ số <input type="number" min="0" step="0.05" class="wt-cell-input" style="width:56px; text-align:right;" value="' + factor + '" onchange="updateCostRow(' + c.id + ', {markup_factor: Math.max(0, Number(this.value) || 0)})"></div></td>' +
      '<td id="cost-docs-' + c.id + '"></td>' +
      '<td><select class="select" style="width:100%; height:30px; font-size:12px;" onchange="updateCostRow(' + c.id + ', {payment_status: this.value})">' + costOptions(COST_PAYMENT, c.payment_status) + '</select></td></tr>';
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
        if (l.order_id) parts.push('<div><strong>' + esc(l.order_code) + '</strong></div><div class="section-hint">Giao ' + vendorQty(l.delivered) + '/' + vendorQty(l.ordered) + '</div>');
        var count = (l.file_count || 0) + (c.has_attachment ? 1 : 0);
        if (count) parts.push('<div class="section-hint">' + count + ' file</div>');
        docs.innerHTML = parts.join('') + '<button class="btn btn-sm" style="height:28px; margin-top:4px;" onclick="openCostDetail(' + c.id + ')">Mở</button>';
      });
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
      ? '<div class="section-actions" style="margin-top:8px;"><select class="select" id="cd-doc-type">' + vendorOptions(VENDOR_DOC_TYPES, 'contract') + '</select><select class="select" id="cd-doc-status">' + vendorOptions(VENDOR_STATUSES, 'signed') + '</select>' +
        '<input type="file" id="cd-doc-file" style="display:none;" accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx" onchange="uploadCostFile(' + id + ', this)"><button class="btn btn-sm" onclick="pickCostFile()">+ Tải file lên</button></div>'
      : '<div class="section-hint">Tạo hồ sơ cho NCC / Freelancer (ngay dưới tên trong bảng) để tải thêm file.</div>';

    openModal('<div class="section-head"><div class="section-title">Chi tiết khoản chi</div></div>' +
      '<div class="form-grid"><div class="field" style="grid-column:1 / -1;"><label>Hạng mục &amp; Quy cách</label><textarea class="textarea" id="cd-item_name" rows="3">' + esc(c.item_name) + '</textarea></div>' +
      input('Freelancer / NCC', 'vendor_name', c.vendor_name || '', 'text') + select('Sản phẩm', 'product_id', costOptions(products, c.product_id)) +
      input('Số lượng', 'quantity', c.quantity || 1, 'number') + input('Đơn vị tính', 'unit', c.unit || '', 'text') +
      input('Chi phí / đơn vị (gồm VAT/TNCN)', 'cost_amount', Number(c.cost_amount || 0).toLocaleString('vi-VN'), 'text') +
      select('VAT chi phí', 'vat_rate', costOptions({ '': '-- Chọn --', none: 'Không VAT', 8: '8%', 10: '10%' }, c.vat_rate)) +
      input('Hệ số báo giá', 'markup_factor', c.markup_factor || 0, 'number') + input('SLA (ngày)', 'duration_days', c.duration_days || 0, 'number') +
      input('Số HĐ / Hoá đơn', 'contract_ref', c.contract_ref || '', 'text', true) +
      '<div class="field" style="grid-column:1 / -1;"><label>Ảnh sản phẩm (hiện trên báo giá)</label><div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">' +
      '<img id="cd-image" src="' + esc(c.product_image || '') + '" alt="" style="width:56px; height:56px; object-fit:cover; border:1px solid var(--border);' + (c.product_image ? '' : ' display:none;') + '">' +
      '<input class="input" id="cd-image-url" placeholder="Dán link ảnh..." style="flex:1; min-width:160px;" onchange="setCostImage(this.value.trim())">' +
      '<input type="file" accept="image/*" id="cd-image-file" style="display:none;" onchange="pickCostImage(this)"><button class="btn btn-sm" onclick="chooseCostImage()">Tải ảnh</button><button class="btn btn-sm btn-del" onclick="setCostImage(' + "''" + ')">Xoá ảnh</button></div></div></div>' +
      '<div class="section" style="margin-top:16px;"><div class="section-title" style="margin-bottom:8px;">Đơn đặt hàng &amp; Giao hàng</div>' + orderBox + '</div>' +
      '<div class="section"><div class="section-title" style="margin-bottom:8px;">File chứng từ của khoản này</div>' + legacy + '<div id="cd-files"></div>' + upload + '</div>' +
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
          esc(VENDOR_DOC_TYPES[f.doc_type] || 'Khác') + ' · ' + esc(VENDOR_STATUSES[f.status] || '') + '</span></div>';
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
      cost_amount: parseVndNumber(v('cost_amount')), vat_rate: v('vat_rate'), markup_factor: Math.max(0, Number(v('markup_factor')) || 0),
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
    var groups = {};
    (projectCostsData.costs || []).forEach(function(c) {
      var l = costLinks[c.id] || {};
      if (l.vendor_id && l.partner_type === 'supplier' && !l.order_id) (groups[l.vendor_id] = groups[l.vendor_id] || []).push(c);
    });
    var ids = Object.keys(groups);
    if (!ids.length) { showToast('Chưa có khoản chi nào của nhà cung cấp (đã có hồ sơ) cần lập đơn. Bấm "+ Tạo hồ sơ" dưới tên NCC trước.', true); return; }
    var html = ids.map(function(vendorId) {
      return '<div class="section"><div class="section-title" style="margin-bottom:8px;">' + esc(groups[vendorId][0].vendor_name) + '</div>' + groups[vendorId].map(function(c) {
        return '<label style="display:flex; gap:8px; margin-bottom:6px; cursor:pointer;"><input type="checkbox" class="oc-check" data-vendor="' + vendorId + '" value="' + c.id + '" checked><span>' +
          esc(c.item_name) + ' — ' + esc(vendorQtyText(c)) + ' × ' + fmtVnd(c.cost_amount) + '</span></label>';
      }).join('') + '<div class="section-actions" style="justify-content:flex-end;"><button class="btn btn-primary btn-sm" onclick="startOrderFromCosts(' + vendorId + ')">Lập đơn cho NCC này</button></div></div>';
    }).join('');
    openModal('<div class="section-head"><div class="section-title">Tạo đơn đặt hàng từ khoản chi</div></div>' + html +
      '<div class="section-actions" style="justify-content:flex-end;"><button class="btn btn-sm" onclick="closeVendorModal()">Đóng</button></div>', 720);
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
