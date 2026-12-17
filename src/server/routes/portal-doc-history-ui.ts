// Ghi và xem nhật ký chứng từ đã in / đã tải. Tránh dấu backslash trong script.
export const DOC_HISTORY_SCRIPT = `<script>
  var DOC_HISTORY_TYPES = {
    quote: 'Báo giá', contract: 'Hợp đồng', advance_request: 'Đề nghị tạm ứng', payment_request: 'Đề nghị thanh toán', acceptance: 'Biên bản nghiệm thu',
    vendor_po: 'Đơn đặt hàng', vendor_contract: 'Hợp đồng NCC / Freelancer', vendor_delivery: 'Biên bản bàn giao', vendor_stock_out: 'Phiếu xuất kho',
    vendor_acceptance: 'Biên bản nghiệm thu', vendor_appendix: 'Phụ lục hợp đồng', vendor_liquidation: 'Biên bản thanh lý', vendor_settlement: 'Biên bản thanh toán'
  };
  var DOC_HISTORY_ACTIONS = { print: 'In', pdf: 'Lưu PDF', word: 'Tải Word', excel: 'Tải Excel' };

  // Chứng từ đang xem thuộc dự án hay đối tác nào
  function docHistoryOwner() {
    if (!isVendorDocType()) return { project_id: activeProjectId };
    if (activePreviewDocType === 'vendor_settlement') return { project_id: custPay.projectId };
    if (activePreviewDocType === 'vendor_appendix' || activePreviewDocType === 'vendor_liquidation') {
      var s = appendixState.current;
      return s.isOrder ? { vendor_id: vendorDetail.vendor.id } : { project_id: Number(s.contract.key.slice(2)) };
    }
    return { vendor_id: vendorDoc.vendor.id, project_id: vendorDoc.order.project_id };
  }
  function logDocHistory(action, extension) {
    var body = docHistoryOwner();
    body.doc_type = activePreviewDocType;
    body.action = action;
    body.file_name = getPreviewExportPrefix() + extension;
    fetch('/portal/api/doc-history', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
      .then(function(r) { if (!r.ok) throw new Error(); })
      .catch(function() { showToast('Chưa ghi được lịch sử chứng từ', true); });
  }
  function openDocHistory(query) {
    fetch('/portal/api/doc-history?' + query).then(function(r) { return r.json(); }).then(function(d) {
      if (!d.ok) throw new Error();
      var rows = d.rows.map(function(x) {
        var time = new Date(x.created_at).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
        return '<tr><td>' + time + '</td><td>' + esc(DOC_HISTORY_TYPES[x.doc_type] || x.doc_type) + '</td><td>' + (DOC_HISTORY_ACTIONS[x.action] || esc(x.action)) +
          '</td><td style="word-break:break-all;">' + esc(x.file_name) + '</td><td>' + esc(x.user_name) + '</td></tr>';
      }).join('') || '<tr><td colspan="5" class="section-hint">Chưa in hoặc tải chứng từ nào.</td></tr>';
      openModal('<div class="section-head"><div class="section-title">Lịch sử chứng từ</div></div><div class="table-scroll"><table class="grid-table"><thead><tr><th>Thời gian</th><th>Chứng từ</th><th>Thao tác</th><th>Tên file</th><th>Người thực hiện</th></tr></thead><tbody>' +
        rows + '</tbody></table></div><div class="section-actions" style="margin-top:16px; justify-content:flex-end;"><button class="btn btn-sm" onclick="closeVendorModal()">Đóng</button></div>', 920);
    }).catch(function() { showToast('Không tải được lịch sử chứng từ', true); });
  }
  </script>`;
