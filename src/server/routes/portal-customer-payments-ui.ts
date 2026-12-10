// Các đợt thanh toán của khách và Biên bản thanh toán (một biên bản duy nhất sau nghiệm thu).
// Nạp sau CONTRACT_CHANGES_SCRIPT. Tránh dấu backslash, backtick và dấu đô la kèm ngoặc nhọn trong script.
export const CUSTOMER_PAYMENTS_SCRIPT = `<script>
  var custPay = { projectId: 0, totals: { sub: 0, vat: 0, total: 0 }, rows: [], accepted: false, doc: null };

  function cpApi(method, body) {
    var url = '/portal/api/customer-payments' + (method === 'GET' ? '?project_id=' + custPay.projectId : '');
    var options = method === 'GET' ? undefined : { method: method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) };
    return fetch(url, options).then(function(r) { return r.json(); }).then(function(d) {
      if (!d.ok) throw new Error(d.error || 'Có lỗi xảy ra');
      return d;
    }).catch(function(e) { showToast(e.message, true); throw e; });
  }
  // Cùng cách chia với máy chủ: đợt cuối nhận phần dư làm tròn; VAT chia theo tiền hàng của các đợt gồm VAT
  function cpCompute() {
    var rows = custPay.rows, sub = custPay.totals.sub, vat = custPay.totals.vat, used = 0, vatUsed = 0, vatBase = 0;
    rows.forEach(function(r, k) {
      r.base = k === rows.length - 1 ? sub - used : Math.round(sub * (Number(r.percent) || 0) / 100);
      used += r.base;
      if (r.with_vat) vatBase += r.base;
      r.vat = 0;
    });
    var vatRows = rows.filter(function(r) { return r.with_vat; });
    vatRows.forEach(function(r, n) {
      r.vat = n === vatRows.length - 1 ? vat - vatUsed : (vatBase > 0 ? Math.round(vat * r.base / vatBase) : Math.round(vat / vatRows.length));
      vatUsed += r.vat;
    });
    rows.forEach(function(r) { r.amount = r.base + r.vat; });
  }
  function cpPercentSum() {
    return Math.round(custPay.rows.reduce(function(s, r) { return s + (Number(r.percent) || 0); }, 0) * 100) / 100;
  }
  function cpCell(k, field, type, value, width) {
    var handler = 'cpEdit(' + k + ', ' + "'" + field + "'" + ', this)';
    return '<input class="input" type="' + type + '"' + (type === 'number' ? ' min="0" step="any"' : '') + ' style="width:' + width + ';" value="' + esc(value) + '" oninput="' + handler + '" onchange="' + handler + '">';
  }
  function cpRowHtml(r, k) {
    return '<tr>' +
      '<td>' + cpCell(k, 'label', 'text', r.label, '100px') + '</td>' +
      '<td>' + cpCell(k, 'percent', 'number', r.percent, '56px') + '</td>' +
      '<td style="text-align:center;"><input type="checkbox"' + (r.with_vat ? ' checked' : '') + ' onchange="cpEdit(' + k + ', ' + "'with_vat'" + ', this)"></td>' +
      '<td style="text-align:right;" id="cp-base-' + k + '"></td>' +
      '<td style="text-align:right;" id="cp-vat-' + k + '"></td>' +
      '<td style="text-align:right; font-weight:700;" id="cp-amt-' + k + '"></td>' +
      '<td>' + cpCell(k, 'paid_amount', 'number', r.paid_amount || '', '96px') + '</td>' +
      '<td>' + cpCell(k, 'paid_date', 'date', r.paid_date, '128px') + '</td>' +
      '<td style="text-align:right;" id="cp-rem-' + k + '"></td>' +
      '<td><button class="btn btn-sm btn-del" onclick="cpRemove(' + k + ')">Xoá</button></td></tr>';
  }
  function cpRefresh() {
    cpCompute();
    var set = function(id, value) { var el = document.getElementById(id); if (el) el.textContent = value; };
    var paid = 0, amount = 0;
    custPay.rows.forEach(function(r, k) {
      set('cp-base-' + k, vendorQty(r.base));
      set('cp-vat-' + k, r.with_vat ? vendorQty(r.vat) : '—');
      set('cp-amt-' + k, vendorQty(r.amount));
      set('cp-rem-' + k, vendorQty(r.amount - (Number(r.paid_amount) || 0)));
      paid += Number(r.paid_amount) || 0;
      amount += r.amount;
    });
    var pct = cpPercentSum(), anyVat = custPay.rows.some(function(r) { return r.with_vat; });
    var problems = [];
    if (pct !== 100) problems.push('Tổng tỷ lệ các đợt đang là ' + pct + '%, cần đúng 100%');
    if (custPay.totals.vat > 0 && !anyVat) problems.push('Chưa chọn đợt nào thu tiền VAT (' + vendorQty(custPay.totals.vat) + ' đ)');
    set('cp-total', vendorQty(amount));
    set('cp-paid', vendorQty(paid));
    set('cp-remain', vendorQty(amount - paid));
    var warn = document.getElementById('cp-warn');
    if (warn) { warn.textContent = problems.join('. '); warn.style.display = problems.length ? 'block' : 'none'; }
  }
  function cpRender() {
    var t = custPay.totals;
    openModal('<div class="section-head"><div class="section-title">Thanh toán với khách hàng</div></div>' +
      '<div class="section-hint" style="margin-bottom:10px;">Giá trị hợp đồng hiện tại: tiền hàng <strong>' + vendorQty(t.sub) + ' đ</strong> + VAT <strong>' + vendorQty(t.vat) + ' đ</strong> = <strong>' + vendorQty(t.total) + ' đ</strong>. ' +
      'Khách vẫn phải trả đủ VAT: tích "Gồm VAT" ở đợt nào thì tiền VAT được chia cho các đợt đó, theo tỷ lệ tiền hàng của từng đợt.</div>' +
      '<div class="table-scroll"><table class="grid-table cp-table" style="min-width:0;"><style>.cp-table td, .cp-table th { white-space: nowrap; } .cp-table input.input { box-sizing: border-box; max-width: none; } .cp-table { table-layout: auto !important; width: auto !important; } .cp-table td, .cp-table th { width: auto !important; max-width: none !important; padding: 8px 6px !important; font-size: 12.5px; }</style><thead><tr><th>Đợt</th><th>Tỷ lệ %</th><th>Gồm VAT</th><th>Tiền hàng</th><th>VAT</th><th>Phải thu</th><th>Đã thu</th><th>Ngày thu</th><th>Còn lại</th><th></th></tr></thead><tbody>' +
      custPay.rows.map(cpRowHtml).join('') + '</tbody>' +
      '<tfoot><tr><td colspan="5" style="text-align:right; font-weight:700;">Tổng</td><td style="text-align:right; font-weight:700;" id="cp-total"></td><td style="text-align:right;" id="cp-paid"></td><td style="text-align:right;">Còn phải thu</td><td style="text-align:right; font-weight:700;" id="cp-remain"></td><td></td></tr></tfoot></table></div>' +
      '<div id="cp-warn" class="section-hint" style="color:#B45309; margin-top:8px; display:none;"></div>' +
      '<div style="display:flex; gap:8px; justify-content:space-between; flex-wrap:wrap; margin-top:12px;"><button class="btn btn-sm" onclick="cpAdd()">+ Thêm đợt</button>' +
      '<div style="display:flex; gap:8px;"><button class="btn" onclick="closeVendorModal()">Đóng</button>' +
      '<button class="btn" onclick="cpSave(false)">Lưu</button>' +
      '<button class="btn btn-primary" onclick="cpSave(true)">Lưu &amp; xem Biên bản thanh toán</button></div></div>', 1100);
    cpRefresh();
  }
  function openCustomerPayments() {
    if (!activeProjectId) return;
    custPay.projectId = activeProjectId;
    return cpApi('GET').then(function(d) {
      custPay.totals = d.totals;
      custPay.rows = d.installments.map(function(i) {
        return { label: i.label, percent: i.percent, with_vat: i.with_vat, paid_amount: i.paid_amount, paid_date: i.paid_date };
      });
      cpRender();
    });
  }
  function cpEdit(k, field, input) {
    var r = custPay.rows[k];
    if (!r) return;
    r[field] = field === 'with_vat' ? input.checked : input.value;
    cpRefresh();
  }
  function cpAdd() {
    var left = Math.max(0, Math.round((100 - cpPercentSum()) * 100) / 100);
    custPay.rows.push({ label: 'Đợt ' + (custPay.rows.length + 1), percent: left, with_vat: false, paid_amount: 0, paid_date: '' });
    cpRender();
  }
  function cpRemove(k) {
    if (custPay.rows.length <= 1) { showToast('Cần ít nhất một đợt thanh toán', true); return; }
    custPay.rows.splice(k, 1);
    cpRender();
  }
  function cpSave(thenDoc) {
    var payload = custPay.rows.map(function(r) {
      return { label: r.label, percent: Number(r.percent) || 0, with_vat: Boolean(r.with_vat), paid_amount: Number(r.paid_amount) || 0, paid_date: r.paid_date };
    });
    return cpApi('PUT', { project_id: custPay.projectId, installments: payload }).then(function() {
      showToast('Đã lưu các đợt thanh toán');
      if (thenDoc) return cpOpenDoc();
      return openCustomerPayments();
    });
  }
  function cpOpenDoc() {
    if (!custPay.accepted && !confirm('Dự án chưa nghiệm thu xong. Vẫn lập Biên bản thanh toán?')) return;
    return Promise.all([cpApi('GET'), changeApi('/contracts?project_id=' + custPay.projectId)]).then(function(res) {
      var contract = res[1].contracts.find(function(c) { return c.key === 'p:' + custPay.projectId; });
      if (!contract) { showToast('Không tìm thấy hợp đồng của dự án', true); return; }
      custPay.doc = { schedule: res[0], contract: contract, party: contract.party || {} };
      closeVendorModal();
      activePreviewDocType = 'vendor_settlement';
      renderActivePreviewSheet();
      document.getElementById('doc-preview-modal').style.display = 'flex';
    });
  }

  function settlementMissing(s) {
    var p = s.party, missing = [];
    if (!p.name) missing.push('tên khách hàng');
    if (!p.address) missing.push('địa chỉ');
    if (!p.tax_code) missing.push('mã số thuế');
    if (!p.representative) missing.push('người đại diện');
    if (!s.contract.code) missing.push('mã hợp đồng');
    if (s.schedule.installments.some(function(i) { return i.paid_amount < i.amount; })) missing.push('còn đợt chưa thu đủ tiền (sẽ ghi số còn phải thanh toán)');
    return missing;
  }
  function settlementHtml(s) {
    var c = s.contract, sch = s.schedule, t = sch.totals, today = new Date().toISOString().slice(0, 10);
    var lastPaid = sch.installments.reduce(function(d, i) { return i.paid_date > d ? i.paid_date : d; }, '');
    var rows = sch.installments.map(function(i, k) {
      return [k + 1, esc(i.label) + (i.with_vat ? '' : ' <em>(chưa gồm VAT)</em>'), Math.round(i.base), Math.round(i.vat), Math.round(i.amount), Math.round(i.paid_amount), i.paid_date ? viDate(i.paid_date) : '', Math.round(i.amount - i.paid_amount)];
    });
    rows.push(['', '<strong>Cộng</strong>', t.sub, t.vat, t.total, Math.round(sch.paid), '', Math.round(sch.remaining)]);
    var basis = '<p style="margin:3px 0;"><em>- Căn cứ Hợp đồng số ' + esc(c.code) + (c.signed ? ' ký ngày ' + viDate(c.signed) : '') + ';</em></p>' +
      c.appendices.map(function(a) { return '<p style="margin:3px 0;"><em>- Căn cứ Phụ lục số ' + pad2(a.appendix_no) + ' ký ngày ' + viDate(a.sign_date) + ';</em></p>'; }).join('') +
      '<p style="margin:3px 0;"><em>- Căn cứ Biên bản nghiệm thu và bàn giao giữa hai bên.</em></p>';
    var article = function(x) { return '<p style="margin:10px 0 4px;font-weight:bold;">' + x + '</p>'; };
    var closing = sch.remaining > 0
      ? 'Số tiền còn phải thanh toán: <strong>' + vendorQty(Math.round(sch.remaining)) + ' đồng</strong> (Bằng chữ: ' + vndToVietnameseWords(Math.round(sch.remaining)) + '), bên mua thanh toán cho bên bán trong vòng ........ ngày kể từ ngày ký biên bản này.'
      : (sch.remaining < 0 ? 'Số tiền đã thanh toán vượt giá trị hợp đồng: <strong>' + vendorQty(Math.round(-sch.remaining)) + ' đồng</strong>, hai bên xử lý như sau: ........................'
        : 'Hai bên xác nhận bên mua đã thanh toán đủ, không còn khoản nào phải thanh toán.');
    return docNation('BIÊN BẢN THANH TOÁN', 'Số: ' + esc(c.code) + '/BBTT') + basis +
      '<p>Hôm nay, ' + docDay(lastPaid || today) + ', chúng tôi gồm:</p>' +
      docParty('BÊN A (BÊN MUA)', s.party) + docParty('BÊN B (BÊN BÁN)', KM_PARTY) +
      '<p>Hai bên cùng xác nhận việc thanh toán Hợp đồng số ' + esc(c.code) + ' như sau:</p>' +
      article('Điều 1. Giá trị hợp đồng') +
      '<p style="margin:3px 0;text-align:justify;">Tổng giá trị hợp đồng sau các điều chỉnh (nếu có): tiền hàng ' + vendorQty(t.sub) + ' đồng, thuế GTGT ' + vendorQty(t.vat) + ' đồng, tổng cộng <strong>' + vendorQty(t.total) + ' đồng</strong> (Bằng chữ: ' + vndToVietnameseWords(t.total) + ').</p>' +
      article('Điều 2. Các đợt thanh toán') +
      '<p style="margin:3px 0;text-align:justify;">Việc thanh toán được chia thành ' + sch.installments.length + ' đợt. Thuế GTGT được thu theo các đợt đã ghi, tổng thuế thu đủ ' + vendorQty(t.vat) + ' đồng.</p>' +
      docTable(['STT', 'Đợt thanh toán', 'Tiền hàng', 'Thuế GTGT', 'Phải thanh toán', 'Đã thanh toán', 'Ngày thanh toán', 'Còn lại'], rows) +
      article('Điều 3. Xác nhận') +
      '<p style="margin:3px 0;text-align:justify;">Bên mua đã thanh toán tổng số <strong>' + vendorQty(Math.round(sch.paid)) + ' đồng</strong>. ' + closing + '</p>' +
      article('Điều 4. Điều khoản chung') +
      '<p style="margin:3px 0;text-align:justify;">Biên bản được lập thành 02 bản có giá trị như nhau, mỗi bên giữ 01 bản.</p>' + docSign(['ĐẠI DIỆN BÊN A', 'ĐẠI DIỆN BÊN B']);
  }

  var prevSettleSheet = renderVendorDocSheet, prevSettleKey = vendorDocKey, prevSettleFile = vendorDocFileName;
  vendorDocKey = function() {
    return activePreviewDocType === 'vendor_settlement' ? 'settlement:p:' + custPay.projectId : prevSettleKey();
  };
  vendorDocFileName = function() {
    return activePreviewDocType === 'vendor_settlement' ? 'BienBanThanhToan_' + custPay.doc.contract.code : prevSettleFile();
  };
  renderVendorDocSheet = function(sheet, titleEl) {
    if (activePreviewDocType !== 'vendor_settlement') return prevSettleSheet(sheet, titleEl);
    var s = custPay.doc, missing = settlementMissing(s);
    if (titleEl) titleEl.textContent = 'Xem trước & Chỉnh sửa Biên bản thanh toán';
    var note = document.getElementById('doc-missing-note');
    note.textContent = 'Lưu ý: ' + missing.join(', ') + '. Các chỗ này sẽ in ra dấu chấm hoặc số còn lại, hãy bổ sung rồi mở lại.';
    note.style.display = missing.length ? 'block' : 'none';
    sheet.style.maxWidth = '794px';
    sheet.style.padding = '57px 57px 57px 76px';
    sheet.innerHTML = '<div style="font-family:Times New Roman,Times,serif;font-size:12pt;line-height:1.3;color:#000;">' + settlementHtml(s) + '</div>';
  };
  </script>`;
