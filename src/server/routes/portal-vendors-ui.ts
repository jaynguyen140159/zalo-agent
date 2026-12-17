// Giao diện tab "NCC & Freelancer" của Portal. Script nằm trong template literal: tránh dấu backslash.
export const VENDOR_PANEL_HTML = `<section class="panel" id="panel-vendors">
          <div id="vendor-list-view">
            <div class="section">
              <div class="section-head">
                <div>
                  <div class="section-title">Hồ sơ Nhà cung cấp &amp; Freelancer</div>
                  <div class="section-hint">Bấm vào một dòng để xem thông tin, giấy tờ và các khoản chi phí.</div>
                </div>
                <div class="section-actions">
                  <div class="segmented-tabs" id="vendor-filter">
                    <button class="btn btn-sm btn-soft" data-type="" onclick="setVendorFilter(this)">Tất cả</button>
                    <button class="btn btn-sm" data-type="supplier" onclick="setVendorFilter(this)">Nhà cung cấp</button>
                    <button class="btn btn-sm" data-type="freelancer" onclick="setVendorFilter(this)">Freelancer</button>
                  </div>
                  <button class="btn btn-primary btn-sm" onclick="openVendorForm(0)">+ Thêm đối tác</button>
                </div>
              </div>
              <div class="table-scroll"><table class="grid-table">
                <colgroup><col style="width:25%"><col style="width:13%"><col style="width:13%"><col style="width:18%"><col style="width:9%"><col style="width:10%"><col style="width:12%"></colgroup>
                <thead><tr><th>Tên</th><th>Loại</th><th>MST / CCCD</th><th>Liên hệ</th><th class="mid">Giấy tờ</th><th class="mid">Khoản chi</th><th class="num">Tổng chi phí</th></tr></thead>
                <tbody id="vendor-rows"></tbody>
              </table></div>
            </div>
            <div class="section" id="vendor-unlinked" style="display:none;">
              <div class="section-head"><div>
                <div class="section-title">Tên trong chi phí chưa có hồ sơ</div>
                <div class="section-hint">Tạo hồ sơ mới, hoặc gộp vào hồ sơ đã có nếu chỉ là cách viết khác.</div>
              </div></div>
              <div class="table-scroll"><table class="grid-table">
                <colgroup><col style="width:51%"><col style="width:27%"><col style="width:10%"><col style="width:12%"></colgroup>
                <thead><tr><th>Tên đang ghi</th><th>Thao tác</th><th class="mid">Khoản chi</th><th class="num">Tổng chi phí</th></tr></thead>
                <tbody id="vendor-unlinked-rows"></tbody>
              </table></div>
            </div>
          </div>
          <div id="vendor-detail-view" style="display:none;"></div>
          <div id="vendor-modal" style="display:none; position:fixed; inset:0; background:rgba(43,40,35,0.45); backdrop-filter:blur(3px); z-index:999; align-items:center; justify-content:center; padding:20px;">
            <div id="vendor-modal-box" role="dialog" aria-modal="true" style="background:var(--bg-surface); border:1px solid var(--border); width:100%; max-width:680px; max-height:92vh; overflow:auto; padding:24px; box-shadow:0 24px 60px rgba(43,40,35,0.2);"></div>
          </div>
        </section>`;

export const VENDOR_SCRIPT = `<script>
  var vendorData = { vendors: [], unlinked: [] };
  var vendorFilter = '';
  var vendorDetail = null;
  var vendorReturn = null; // khác null khi mở hồ sơ từ bảng chi phí của một dự án
  // Popup dùng được từ mọi tab (kể cả bảng chi phí dự án)
  document.body.appendChild(document.getElementById('vendor-modal'));
  var VENDOR_DOC_TYPES = {
    purchase_order: 'Đơn đặt hàng', contract: 'Hợp đồng', delivery: 'Biên bản bàn giao', stock_out: 'Phiếu xuất kho',
    acceptance: 'Biên bản nghiệm thu', invoice: 'Hoá đơn / Chứng từ thanh toán', legal: 'Hồ sơ pháp lý', cccd_front: 'CCCD mặt trước', cccd_back: 'CCCD mặt sau', other: 'Khác'
  };
  var VENDOR_STATUSES = { draft: 'Nháp', sent: 'Đã gửi', signed: 'Đã ký' };
  var VENDOR_FIELDS = [
    ['name', 'Tên nhà cung cấp / Freelancer *'], ['tax_code', 'Mã số thuế'], ['id_number', 'Số CCCD (freelancer)'], ['id_issued_date', 'Ngày cấp CCCD'], ['id_issued_place', 'Nơi cấp CCCD'],
    ['address', 'Địa chỉ'], ['representative', 'Người đại diện'], ['position', 'Chức vụ'], ['authorization_note', 'Giấy uỷ quyền (nếu người ký được uỷ quyền)'], ['phone', 'Điện thoại'],
    ['email', 'Email'], ['bank_account', 'Số tài khoản'], ['bank_name', 'Ngân hàng'], ['bank_holder', 'Chủ tài khoản'], ['notes', 'Ghi chú']
  ];

  function vendorMoney(n) { return Number(n || 0).toLocaleString('vi-VN') + ' ₫'; }
  function vendorTypeLabel(t) { return t === 'freelancer' ? 'Freelancer' : 'Nhà cung cấp'; }
  function vendorOptions(map, selected) {
    return Object.keys(map).map(function(k) {
      return '<option value="' + k + '"' + (k === selected ? ' selected' : '') + '>' + esc(map[k]) + '</option>';
    }).join('');
  }
  function vendorShow(view) {
    closeVendorModal();
    ['list', 'detail'].forEach(function(v) {
      document.getElementById('vendor-' + v + '-view').style.display = v === view ? '' : 'none';
    });
  }
  function closeVendorModal() { document.getElementById('vendor-modal').style.display = 'none'; }
  document.addEventListener('keydown', function(e) { if (e.key === 'Escape') closeVendorModal(); });
  // Bấm ra ngoài hộp thoại (nền mờ) thì đóng; phải nhấn và thả đều trên nền để không đóng nhầm khi bôi đen chữ
  var overlayDown = null;
  document.addEventListener('mousedown', function(e) { overlayDown = e.target; });
  document.addEventListener('click', function(e) {
    var el = e.target;
    if (!el || el !== overlayDown || !el.id) return;
    var closers = {
      'vendor-modal': closeVendorModal,
      'stage-creator-modal': function() { closeStageCreatorModal(); },
      'task-creator-modal': function() { closeTaskCreatorModal(); },
      'cost-creator-box': function() { el.style.display = 'none'; },
      'portal-users-modal': function() { el.style.display = 'none'; }
    };
    if (closers[el.id] && el.style.display !== 'none') closers[el.id]();
  });
  function vendorApi(url, options) {
    return fetch('/portal/api/vendors' + url, options).then(function(r) { return r.json(); }).then(function(d) {
      if (!d.ok) throw new Error(d.error || 'Có lỗi xảy ra');
      return d;
    }).catch(function(e) { showToast(e.message, true); throw e; });
  }
  function vendorSend(url, method, body) {
    return vendorApi(url, { method: method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) });
  }

  // Gợi ý cho mọi ô chọn NCC / Freelancer (SLA sản phẩm, SLA dự án, chi phí)
  function refreshPartnerOptions() {
    var dl = document.getElementById('vendor-datalist');
    if (!dl) return;
    fetch('/portal/api/vendors').then(function(r) { return r.ok ? r.json() : null; }).then(function(d) {
      if (!d || !d.vendors) return;
      var seen = {};
      function option(name, group) {
        if (seen[name]) return '';
        seen[name] = true;
        return '<option value="' + esc(name) + '" data-group="' + group + '"></option>';
      }
      var html = '';
      ['supplier', 'freelancer'].forEach(function(type) {
        d.vendors.forEach(function(v) {
          if (v.partner_type === type) html += option(v.name, type === 'supplier' ? 'Nhà cung cấp' : 'Freelancer');
        });
      });
      var others = d.unlinked.map(function(u) { return u.name; });
      if (typeof projectCostsData !== 'undefined' && projectCostsData) others = others.concat(projectCostsData.knownVendors || []);
      others.forEach(function(n) { html += option(n, 'Chưa có hồ sơ'); });
      dl.innerHTML = html;
    }).catch(function() {});
  }

  function loadVendorsTab() {
    vendorShow('list');
    return vendorApi('').then(function(d) { vendorData = d; renderVendorList(); });
  }
  function setVendorFilter(btn) {
    vendorFilter = btn.getAttribute('data-type');
    document.querySelectorAll('#vendor-filter .btn').forEach(function(b) { b.classList.toggle('btn-soft', b === btn); });
    renderVendorList();
  }
  function renderVendorList() {
    var rows = vendorData.vendors.filter(function(v) { return !vendorFilter || v.partner_type === vendorFilter; });
    document.getElementById('vendor-rows').innerHTML = rows.map(function(v) {
      return '<tr style="cursor:pointer;" onclick="openVendor(' + v.id + ')"><td><strong>' + esc(v.name) + '</strong></td><td>' +
        vendorTypeLabel(v.partner_type) + '</td><td>' + esc(v.tax_code || v.id_number || '—') + '</td><td>' +
        esc([v.representative, v.phone].filter(Boolean).join(' - ') || '—') + '</td><td class="mid">' + v.file_count + '</td><td class="mid">' +
        v.cost_count + '</td><td class="num">' + vendorMoney(v.cost_total) + '</td></tr>';
    }).join('') || '<tr><td colspan="7">Chưa có hồ sơ nào. Bấm "+ Thêm đối tác" để tạo.</td></tr>';

    document.getElementById('vendor-unlinked').style.display = vendorData.unlinked.length ? '' : 'none';
    var choices = vendorData.vendors.map(function(v) { return '<option value="' + v.id + '">' + esc(v.name) + '</option>'; }).join('');
    document.getElementById('vendor-unlinked-rows').innerHTML = vendorData.unlinked.map(function(u, i) {
      return '<tr><td>' + esc(u.name) + '</td><td><div class="row-actions">' +
        '<button class="btn btn-sm" onclick="openVendorForm(0, ' + i + ')">Tạo hồ sơ</button> ' +
        (choices ? '<select class="select" style="height:30px;" onchange="linkVendorName(' + i + ', this.value)"><option value="">Gộp vào…</option>' + choices + '</select>' : '') +
        '</div></td><td class="mid">' + u.cost_count + '</td><td class="num">' + vendorMoney(u.cost_total) + '</td></tr>';
    }).join('');
  }
  function linkVendorName(index, vendorId) {
    var item = vendorData.unlinked[index];
    var target = vendorData.vendors.find(function(v) { return String(v.id) === vendorId; });
    if (!item || !target) return;
    if (!confirm('Đổi ' + item.cost_count + ' khoản chi đang ghi "' + item.name + '" thành "' + target.name + '"?')) { renderVendorList(); return; }
    vendorSend('/' + target.id + '/link-name', 'POST', { name: item.name }).then(loadVendorsTab);
  }

  // Form chia 3 nhóm; ô nào không dùng cho loại đối tác thì ẩn (vẫn giữ giá trị khi lưu). span tính trên lưới 6 cột.
  var VENDOR_FORM = [
    ['Thông tin chung', [['name', 4], ['tax_code', 2], ['id_number', 2, 'freelancer'], ['id_issued_date', 2, 'freelancer'], ['id_issued_place', 2, 'freelancer'], ['address', 6]]],
    ['Liên hệ', [['representative', 3, 'supplier'], ['position', 3, 'supplier'], ['authorization_note', 6, 'supplier'], ['phone', 3], ['email', 3]]],
    ['Thanh toán', [['bank_account', 2], ['bank_name', 2], ['bank_holder', 2], ['notes', 6]]]
  ];
  function setVendorFormType(type) {
    document.getElementById('vf-partner_type').value = type;
    var free = type === 'freelancer';
    document.querySelectorAll('#vendor-form [data-only]').forEach(function(el) { el.style.display = el.getAttribute('data-only') === type ? '' : 'none'; });
    document.querySelectorAll('#vendor-form [data-type]').forEach(function(el) { el.classList.toggle('btn-primary', el.getAttribute('data-type') === type); });
    document.querySelector('label[for="vf-name"]').textContent = free ? 'Họ và tên *' : 'Tên nhà cung cấp *';
    document.querySelector('label[for="vf-tax_code"]').textContent = free ? 'Mã số thuế cá nhân' : 'Mã số thuế';
    document.querySelector('label[for="vf-id_number"]').textContent = 'Số CCCD';
  }
  function openVendorForm(id, unlinkedIndex) {
    var source = id ? vendorDetail.vendor : { partner_type: 'supplier' };
    if (unlinkedIndex !== undefined) {
      var raw = vendorData.unlinked[unlinkedIndex].name;
      source = { name: raw, partner_type: raw.toLowerCase().indexOf('freelance') >= 0 ? 'freelancer' : 'supplier' };
    }
    var labels = {};
    VENDOR_FIELDS.forEach(function(f) { labels[f[0]] = f[1]; });
    var groups = VENDOR_FORM.map(function(group) {
      return '<div class="vf-group">' + group[0] + '</div><div class="vf-grid">' + group[1].map(function(f) {
        return '<div class="field" style="grid-column:span ' + f[1] + ';"' + (f[2] ? ' data-only="' + f[2] + '"' : '') + '><label for="vf-' + f[0] + '">' + labels[f[0]] + '</label>' +
          '<input class="input" id="vf-' + f[0] + '" value="' + esc(source[f[0]] || '') + '"' + (f[0] === 'id_issued_date' ? ' placeholder="ngày/tháng/năm"' : '') + '></div>';
      }).join('') + '</div>';
    }).join('');
    var typeButton = function(type, label) { return '<button type="button" class="btn btn-sm" data-type="' + type + '">' + label + '</button>'; };
    document.getElementById('vendor-modal-box').style.maxWidth = '680px';
    document.getElementById('vendor-modal-box').innerHTML =
      '<style>.vf-group{margin:18px 0 8px;padding-bottom:6px;border-bottom:1px solid var(--border);font-size:11.5px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;color:var(--text-muted);}' +
      '.vf-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px 12px;align-items:end;}@media (max-width:640px){.vf-grid > .field{grid-column:1 / -1 !important;}}</style>' +
      '<div id="vendor-form"><div style="display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap;"><div class="section-title">' + (id ? 'Sửa hồ sơ' : 'Thêm đối tác mới') + '</div>' +
      '<div class="segmented-tabs">' + typeButton('supplier', 'Nhà cung cấp') + typeButton('freelancer', 'Freelancer') + '</div><input type="hidden" id="vf-partner_type"></div>' + groups +
      '<div class="section-actions" style="margin-top:18px; justify-content:flex-end;"><button class="btn btn-sm" onclick="closeVendorModal()">Huỷ</button><button class="btn btn-primary btn-sm" onclick="saveVendor(' + id + ', ' +
      (unlinkedIndex === undefined ? -1 : unlinkedIndex) + ')">Lưu hồ sơ</button></div></div>';
    document.querySelectorAll('#vendor-form [data-type]').forEach(function(el) { el.onclick = function() { setVendorFormType(el.getAttribute('data-type')); }; });
    setVendorFormType(source.partner_type);
    document.getElementById('vendor-modal').style.display = 'flex';
    document.getElementById('vf-name').focus();
  }
  function saveVendor(id, unlinkedIndex) {
    var body = { partner_type: document.getElementById('vf-partner_type').value };
    VENDOR_FIELDS.forEach(function(f) { body[f[0]] = document.getElementById('vf-' + f[0]).value; });
    var alias = unlinkedIndex >= 0 ? vendorData.unlinked[unlinkedIndex].name : '';
    vendorSend(id ? '/' + id : '', id ? 'PATCH' : 'POST', body).then(function(d) {
      var vendorId = id || d.id;
      var linked = alias && alias !== body.name.trim() ? vendorSend('/' + vendorId + '/link-name', 'POST', { name: alias }) : Promise.resolve();
      return linked.then(function() { showToast('Đã lưu hồ sơ'); return openVendor(vendorId); });
    });
  }

  function openVendor(id) {
    return vendorApi('/' + id).then(function(d) { vendorDetail = d; renderVendorDetail(); vendorShow('detail'); });
  }
  function renderVendorDetail() {
    var v = vendorDetail.vendor;
    var info = VENDOR_FIELDS.slice(1).filter(function(f) { return v[f[0]]; }).map(function(f) {
      return '<div class="vp-item' + (f[0] === 'address' || f[0] === 'notes' ? ' wide' : '') + '"><div class="section-hint">' + f[1].replace(' (freelancer)', '') + '</div><div class="vp-value">' + esc(v[f[0]]) + '</div></div>';
    }).join('') || '<div class="section-hint">Chưa có thông tin. Bấm "Sửa hồ sơ" để bổ sung.</div>';
    var STEP_LIST = ['Báo giá', 'Đang chỉnh sửa', 'Đã ký hợp đồng', 'Nghiệm thu', 'Đã thanh lý'];
    // Gộp theo dự án: mỗi dự án có khoản chi và giấy tờ của nó, kèm bước của giấy tờ
    var groups = {}, order = [];
    function groupOf(pid, name) {
      var key = pid ? String(pid) : '0';
      if (!groups[key]) { groups[key] = { pid: pid || 0, name: name || '', costs: [], files: [] }; order.push(key); }
      if (name && !groups[key].name) groups[key].name = name;
      return groups[key];
    }
    vendorDetail.costs.forEach(function(x) { groupOf(x.project_id, x.project_name).costs.push(x); });
    vendorDetail.files.forEach(function(f) { groupOf(f.project_id, '').files.push(f); });
    vendorGroupProjects = order.filter(function(k) { return groups[k].pid; }).map(function(k) { return { pid: groups[k].pid, name: groups[k].name || ('Dự án ' + groups[k].pid) }; });
    // Mỗi khoản chi và mỗi giấy tờ là một dòng thẻ, xuống hàng gọn trên màn hình hẹp
    function fileRow(f) {
      var stepOpts = '<option value="">Chưa chọn bước</option>' + STEP_LIST.map(function(st) { return '<option' + (st === f.step ? ' selected' : '') + '>' + st + '</option>'; }).join('');
      var ext = String(f.file_name).split('.').pop().slice(0, 4).toUpperCase();
      return '<div class="vg-row"><div class="vg-ext">' + esc(ext) + '</div><div class="vg-main"><a class="vg-name" href="/portal/api/vendors/' + v.id + '/files/' + f.id + '" target="_blank" rel="noopener">' + esc(f.file_name) + '</a>' +
        '<div class="section-hint">' + esc(VENDOR_DOC_TYPES[f.doc_type] || 'Khác') + ' · ' + Math.max(1, Math.round(f.file_size / 1024)) + ' KB · tải ngày ' + String(f.created_at).slice(0, 10).split('-').reverse().join('/') + '</div></div>' +
        '<div class="vg-side"><select class="select" aria-label="Bước" onchange="setVendorFileStep(' + f.id + ', this.value)">' + stepOpts + '</select>' +
        '<select class="select" aria-label="Trạng thái" onchange="setVendorFileStatus(' + f.id + ', this.value)">' + vendorOptions(VENDOR_STATUSES, f.status) + '</select>' +
        '<button class="btn btn-sm btn-del" onclick="deleteVendorFile(' + f.id + ')">Xoá</button></div></div>';
    }
    function costRow(x) {
      var paid = costPaidAmount(x.cost_amount, x.paid_percent, x.paid_amount), remain = x.cost_amount - paid;
      var field = function(label, body) { return '<div><div class="section-hint">' + label + '</div>' + body + '</div>'; };
      return '<div class="vg-row vg-cost"><div class="vg-main"><div class="vg-name">' + esc(x.item_name) + '</div><div class="section-hint">' + x.quantity + ' ' + esc(x.unit || '') + '</div></div>' +
        field('Chi phí (đ)', '<input type="text" inputmode="numeric" class="wt-cell-input" style="width:130px; text-align:right;" value="' + Number(x.cost_amount || 0).toLocaleString('vi-VN') +
          '" oninput="formatVndInputLive(this)" onchange="setCostAmount(' + x.id + ', parseVndNumber(this.value))">') +
        field('Đã thanh toán', '<div class="vg-pay">' + payInputsHtml(x.cost_amount, x.paid_percent, x.paid_amount, 'setCostPaidPercent(' + x.id + ', this.value)', 'setCostPaidAmount(' + x.id + ', parseVndNumber(this.value))') + '</div>') +
        '<div class="vg-remain">' + field('Còn lại', '<div class="vg-pill' + (remain > 0 ? ' due' : '') + '">' + (remain > 0 ? vendorMoney(remain) : 'Đã đủ') + '</div>') + '</div></div>';
    }
    var projectsHtml = order.map(function(k) {
      var g = groups[k];
      var title = g.pid
        ? '<a href="#" style="color:var(--primary); font-weight:700; text-decoration:underline;" title="Mở dự án này" onclick="gotoProject(' + g.pid + '); return false;">' + esc(g.name || 'Dự án') + '</a>'
        : '<span style="font-weight:700;">Giấy tờ chung (chưa gắn dự án)</span>';
      var costs = g.costs.length ? '<div class="vg-label">Khoản chi</div><div class="vg-list">' + g.costs.map(costRow).join('') + '</div>' : '';
      var files = '<div class="vg-label">Giấy tờ</div>' + (g.files.length ? '<div class="vg-list">' + g.files.map(fileRow).join('') + '</div>' : '<div class="vg-empty">Chưa có giấy tờ nào.</div>');
      return '<div class="section"><div class="section-head"><div class="section-title">' + title + '</div><div class="section-actions"><button class="btn btn-sm" onclick="openUploadForm(' + g.pid + ')">+ Tải giấy tờ</button></div></div>' + costs + files + '</div>';
    }).join('') || '<div class="section"><div class="section-hint">Chưa có khoản chi hay giấy tờ nào của đối tác này.</div></div>';
    var groupCss = '<style>.vg-label{margin:14px 0 6px;font-size:11.5px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;color:var(--text-muted);}' +
      '.vg-list{border:1px solid var(--border);border-radius:12px;overflow:hidden;}.vg-row{display:flex;flex-wrap:wrap;align-items:center;gap:12px 24px;padding:12px 14px;}.vg-row+.vg-row{border-top:1px solid var(--border);}' +
      '.vg-main{flex:1 1 220px;min-width:0;}.vg-name{font-weight:600;overflow-wrap:anywhere;}a.vg-name{color:var(--text-main);text-decoration:none;}a.vg-name:hover{color:var(--primary);text-decoration:underline;}' +
      '.vg-pay{display:flex;align-items:center;gap:6px;min-width:240px;}.vg-remain{width:150px;text-align:right;}@media (max-width:760px){.vg-remain{text-align:left;}}.vg-pill{display:inline-block;padding:4px 10px;border-radius:999px;font-weight:700;background:#e8f2e9;color:#2E7D32;white-space:nowrap;}.vg-pill.due{background:#fbeceb;color:#b3261e;}' +
      '.vg-ext{flex:none;width:40px;height:40px;border-radius:10px;background:var(--aux-muted);display:flex;align-items:center;justify-content:center;font-size:10.5px;font-weight:700;color:var(--text-muted);}' +
      '.vg-side{display:flex;flex-wrap:wrap;align-items:center;gap:8px;}.vg-side .select{width:auto;min-width:130px;height:30px;}' +
      '.vg-empty{padding:12px 14px;border:1px dashed var(--border-input);border-radius:12px;color:var(--text-muted);font-size:12.5px;}</style>';
    document.getElementById('vendor-detail-view').innerHTML =
      '<div class="section-actions" style="margin-bottom:12px;">' + (vendorReturn ? '<button class="btn btn-primary btn-sm" onclick="backToProject()">← Quay lại dự án</button>' : '') +
      '<button class="btn btn-sm" onclick="loadVendorsTab()">' + (vendorReturn ? 'Danh sách đối tác' : '← Danh sách') + '</button></div>' +
      '<div class="section"><div class="section-head"><div><div class="section-title">' + esc(v.name) + '</div><div class="section-hint">' +
      vendorTypeLabel(v.partner_type) + '</div></div><div class="section-actions"><button class="btn btn-sm" onclick="openVendorForm(' + v.id +
      ')">Sửa hồ sơ</button><button class="btn btn-sm" onclick="openDocHistory(vendorHistoryQuery())">Lịch sử chứng từ</button><button class="btn btn-sm btn-del" onclick="deleteVendor()">Xoá hồ sơ</button></div></div>' +
      '<style>.vp-body{display:flex;flex-wrap:wrap;gap:20px 32px;margin-top:14px;padding-top:16px;border-top:1px solid var(--border);}' +
      '.vp-info{flex:1 1 320px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 20px;align-content:start;}.vp-item.wide{grid-column:1 / -1;}.vp-value{margin-top:2px;font-weight:600;word-break:break-word;}' +
      '.vp-cccd{flex:1 1 420px;min-width:0;max-width:520px;display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;align-content:start;}' +
      '.vp-cccd>div{min-width:0;}.vp-card{position:relative;aspect-ratio:1.586;border-radius:12px;overflow:hidden;background:var(--aux-muted);border:1px dashed var(--border-input);display:flex;align-items:center;justify-content:center;}' +
      '.vp-card.filled{border-style:solid;border-color:var(--border);}.vp-card img{width:100%;height:100%;object-fit:cover;display:block;}' +
      '.vp-add{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;background:var(--aux-muted);border:0;border-radius:12px;cursor:pointer;font:inherit;font-size:12.5px;font-weight:600;color:var(--text-muted);}' +
      '.vp-add span{font-size:22px;line-height:1;}.vp-add:hover,.vp-add:focus-visible{color:var(--primary);}' +
      '.vp-caption{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:6px;min-height:30px;}</style>' +
      '<div class="vp-body"><div class="vp-info">' + info + '</div>' + (v.partner_type === 'freelancer' ? cccdHtml(v.id) : '') + '</div></div>' +
      '<div class="section" id="vendor-orders"></div>' +
      '<div class="section"><div class="section-head"><div><div class="section-title">Dự án &amp; giấy tờ lưu trữ</div>' +
      '<div class="section-hint">Khoản chi và giấy tờ (hợp đồng đã ký, CCCD, hoá đơn…) được gộp theo từng dự án, mỗi giấy tờ ghi rõ ở bước nào.</div></div><div class="section-actions">' +
      '<button class="btn btn-primary btn-sm" onclick="openUploadForm(0)">+ Tải giấy tờ lên</button></div></div></div>' +
      groupCss + projectsHtml;
    loadVendorOrders(v.id);
  }
  // Hai ô ảnh CCCD của freelancer: hiện ảnh mới nhất, ảnh cũ vẫn nằm trong bảng giấy tờ
  function cccdHtml(vendorId) {
    var slot = function(type) {
      var f = vendorDetail.files.find(function(x) { return x.doc_type === type; });
      var url = f ? '/portal/api/vendors/' + vendorId + '/files/' + f.id : '';
      var label = VENDOR_DOC_TYPES[type];
      var pick = 'onclick="pickCccdImage(document.getElementById(this.getAttribute(' + "'data-for'" + ')))" data-for="up-' + type + '"';
      return '<div><div class="vp-card' + (f ? ' filled' : '') + '">' +
        (f ? '<a href="' + url + '" target="_blank" rel="noopener" style="display:block; width:100%; height:100%;"><img src="' + url + '" alt="' + label + '"></a>'
          : '<div class="section-hint">Chưa có ảnh</div><button type="button" class="vp-add" ' + pick + '><span>+</span>Tải ảnh lên</button>') +
        '</div><div class="vp-caption"><div class="section-hint">' + label + '</div>' + (f ? '<button type="button" class="btn btn-sm" ' + pick + '>Đổi ảnh</button>' : '') + '</div>' +
        '<input type="file" id="up-' + type + '" accept=".jpg,.jpeg,.png,.webp" style="display:none;" data-cccd="' + type + '" onchange="uploadCccdImage(this)"></div>';
    };
    return '<div class="vp-cccd">' + slot('cccd_front') + slot('cccd_back') + '</div>';
  }
  function vendorHistoryQuery() { return 'vendor_id=' + vendorDetail.vendor.id; }
  function pickCccdImage(input) { input.click(); }
  function uploadCccdImage(input) {
    if (!input.files.length) return;
    var id = vendorDetail.vendor.id, form = new FormData();
    form.append('file', input.files[0]);
    form.append('doc_type', input.getAttribute('data-cccd'));
    vendorApi('/' + id + '/files', { method: 'POST', body: form }).then(function() { showToast('Đã tải ảnh CCCD lên'); return openVendor(id); });
  }
  function gotoProject(pid) {
    vendorReturn = null;
    switchTab('projects');
    setTimeout(function() { openProjectDetail(pid); }, 500);
  }
  function setCostAmount(costId, total) {
    if (!confirm('Cảnh báo: khoản chi này thuộc một dự án. Sửa chi phí ở đây sẽ đổi luôn chi phí, báo giá và lợi nhuận của dự án đó (báo giá tính theo hệ số). Bạn có chắc muốn đổi sang ' + vendorMoney(total) + '?')) {
      openVendor(vendorDetail.vendor.id);
      return;
    }
    fetch('/portal/api/vendors/' + vendorDetail.vendor.id + '/costs/' + costId + '/amount', { method: 'PATCH',
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ total: total }) })
      .then(function(r) { return r.json(); }).then(function(d) {
        if (!d.ok) { showToast(d.error || 'Không lưu được'); return; }
        showToast('Đã cập nhật chi phí');
        openVendor(vendorDetail.vendor.id);
      });
  }
  // Đã trả một khoản chi: nhập % hoặc nhập thẳng số tiền, ô kia tự theo. Hai chuỗi on* gọi hàm lưu, dùng this.value
  function costPaidAmount(line, percent, amount) {
    return amount !== null && amount !== undefined ? Number(amount) : Math.round(line * (Number(percent) || 0) / 100);
  }
  function payInputsHtml(line, percent, amount, pctOn, amtOn) {
    var paid = costPaidAmount(line, percent, amount);
    var pct = line > 0 ? Math.round(paid / line * 10000) / 100 : Number(percent) || 0;
    return '<div style="display:flex; gap:4px; align-items:center;"><input type="number" min="0" max="100" step="any" class="wt-cell-input" style="width:56px; text-align:right; border:1px solid var(--border-input);" value="' + pct + '" onchange="' + pctOn + '"><span>%</span>' +
      '<input type="text" inputmode="numeric" class="wt-cell-input" style="flex:1; min-width:84px; text-align:right; border:1px solid var(--border-input);" value="' + Number(paid).toLocaleString('vi-VN') + '" oninput="formatVndInputLive(this)" onchange="' + amtOn + '"><span>đ</span></div>' +
      '';
  }
  function setCostPaidAmount(costId, value) {
    fetch('/portal/api/vendors/' + vendorDetail.vendor.id + '/costs/' + costId + '/payment', { method: 'PATCH',
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ paid_amount: Number(value) }) })
      .then(function(r) { return r.json(); }).then(function(d) {
        if (!d.ok) { showToast(d.error || 'Không lưu được'); return; }
        showToast('Đã cập nhật thanh toán');
        openVendor(vendorDetail.vendor.id);
      });
  }
  function setCostPaidPercent(costId, value) {
    fetch('/portal/api/vendors/' + vendorDetail.vendor.id + '/costs/' + costId + '/payment', { method: 'PATCH',
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ paid_percent: Number(value) }) })
      .then(function(r) { return r.json(); }).then(function(d) {
        if (!d.ok) { showToast(d.error || 'Không lưu được'); return; }
        showToast('Đã cập nhật thanh toán');
        openVendor(vendorDetail.vendor.id);
      });
  }
  // Hỏi rõ từng thứ trong một hộp thoại: giấy gì, tình trạng nào, file nào
  var vendorGroupProjects = [];
  function openUploadForm(presetProject) {
    var projectOptions = '<option value="">Chưa gắn dự án (giấy tờ chung)</option>' + vendorGroupProjects.map(function(p) { return '<option value="' + p.pid + '"' + (Number(presetProject) === p.pid ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('');
    openModal('<style>.up-zone{display:flex;flex-direction:column;align-items:center;gap:4px;margin-top:14px;padding:26px 16px;border:1px dashed var(--border-input);background:var(--aux-muted);text-align:center;cursor:pointer;}' +
      '.up-zone:hover,.up-zone:focus-visible,.up-zone.over{border-color:var(--primary);}.up-zone.has-file{border-style:solid;border-color:var(--primary);background:var(--bg-surface);}' +
      '.up-zone strong{font-size:13.5px;word-break:break-all;}</style>' +
      '<div class="section-head"><div class="section-title">Tải giấy tờ lên</div></div>' +
      '<div class="form-grid"><div class="field"><label>Thuộc dự án</label><select class="select" id="vendor-doc-project">' + projectOptions + '</select></div>' +
      '<div class="field"><label>Bước</label><select class="select" id="vendor-doc-step"><option value="">Theo giai đoạn hiện tại của đơn</option>' + ['Báo giá', 'Đang chỉnh sửa', 'Đã ký hợp đồng', 'Nghiệm thu', 'Đã thanh lý'].map(function(st) { return '<option>' + st + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>Loại giấy tờ</label><select class="select" id="vendor-doc-type">' + vendorOptions(VENDOR_DOC_TYPES, 'contract') + '</select></div>' +
      '<div class="field"><label>Tình trạng</label><select class="select" id="vendor-doc-status">' + vendorOptions(VENDOR_STATUSES, 'signed') + '</select></div></div>' +
      '<label class="up-zone" id="up-zone" tabindex="0"><strong id="up-name">Bấm để chọn file hoặc kéo thả vào đây</strong><span class="section-hint" id="up-hint">PDF, ảnh, Word, Excel — tối đa 15MB</span>' +
      '<input type="file" id="vendor-doc-input" style="display:none;" accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx"></label>' +
      '<div class="section-actions" style="margin-top:16px; justify-content:flex-end;"><button class="btn btn-sm" onclick="closeVendorModal()">Huỷ</button><button class="btn btn-primary btn-sm" id="up-send" style="opacity:0.45;" disabled onclick="uploadVendorFile()">Tải lên</button></div>', 480);
    var zone = document.getElementById('up-zone'), input = document.getElementById('vendor-doc-input');
    input.onchange = showPickedFile;
    zone.onkeydown = function(e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } };
    zone.ondragover = function(e) { e.preventDefault(); zone.classList.add('over'); };
    zone.ondragleave = function() { zone.classList.remove('over'); };
    zone.ondrop = function(e) {
      e.preventDefault();
      zone.classList.remove('over');
      if (e.dataTransfer.files.length) { input.files = e.dataTransfer.files; showPickedFile(); }
    };
  }
  function showPickedFile() {
    var file = document.getElementById('vendor-doc-input').files[0];
    document.getElementById('up-zone').classList.toggle('has-file', Boolean(file));
    document.getElementById('up-name').textContent = file ? file.name : 'Bấm để chọn file hoặc kéo thả vào đây';
    document.getElementById('up-hint').textContent = file ? Math.max(1, Math.round(file.size / 1024)).toLocaleString('vi-VN') + ' KB • Bấm để chọn file khác' : 'PDF, ảnh, Word, Excel — tối đa 15MB';
    var send = document.getElementById('up-send');
    send.disabled = !file;
    send.style.opacity = file ? '1' : '0.45';
  }
  function uploadVendorFile() {
    var input = document.getElementById('vendor-doc-input');
    if (!input.files.length) { showToast('Chưa chọn file', true); return; }
    var id = vendorDetail.vendor.id;
    var form = new FormData();
    form.append('file', input.files[0]);
    form.append('doc_type', document.getElementById('vendor-doc-type').value);
    form.append('status', document.getElementById('vendor-doc-status').value);
    form.append('project_id', document.getElementById('vendor-doc-project').value);
    form.append('step', document.getElementById('vendor-doc-step').value);
    vendorApi('/' + id + '/files', { method: 'POST', body: form }).then(function() { closeVendorModal(); showToast('Đã tải giấy tờ lên'); return openVendor(id); });
  }
  function setVendorFileStatus(fileId, status) {
    vendorSend('/' + vendorDetail.vendor.id + '/files/' + fileId, 'PATCH', { status: status }).then(function() { showToast('Đã cập nhật trạng thái'); });
  }
  function setVendorFileStep(fileId, step) {
    vendorSend('/' + vendorDetail.vendor.id + '/files/' + fileId, 'PATCH', { step: step }).then(function() { showToast('Đã cập nhật bước của giấy tờ'); });
  }
  function deleteVendorFile(fileId) {
    var id = vendorDetail.vendor.id;
    if (!confirm('Xoá hẳn giấy tờ này? Không khôi phục được.')) return;
    vendorApi('/' + id + '/files/' + fileId, { method: 'DELETE' }).then(function() { return openVendor(id); });
  }
  function deleteVendor() {
    var v = vendorDetail.vendor;
    if (!confirm('Xoá hồ sơ "' + v.name + '" cùng ' + vendorDetail.files.length + ' giấy tờ? Không khôi phục được. Các khoản chi vẫn giữ nguyên.')) return;
    vendorApi('/' + v.id, { method: 'DELETE' }).then(loadVendorsTab);
  }
  </script>`;
