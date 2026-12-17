// Hợp đồng mua bán hàng hoá với nhà cung cấp, theo đúng mẫu công ty (file "KM x REFINED GLOBAL ... .docx").
// Câu chữ giữ nguyên mẫu; chỉ thông tin bên bán, hàng hoá, giá trị và ngày được điền. Tránh dấu backslash.
export const SUPPLIER_CONTRACT_SCRIPT = `<script>
  function sPara(css, t) { return '<p style="margin:0;' + css + '">' + t + '</p>'; }
  function sLine(t) { return sPara('margin-bottom:2pt;text-align:justify;', t); }
  function sInfo(t) { return sPara('margin-bottom:1pt;', t); }
  function sBullet(t) { return sPara('margin:0 0 2pt 17pt;text-align:justify;', '- ' + t); }
  function sBullets(list) { return list.map(sBullet).join(''); }
  function sLines(list) { return list.map(sLine).join(''); }
  function sArticle(t) { return sPara('margin:8pt 0 4pt;font-weight:bold;break-after:avoid;page-break-after:avoid;', t); }
  function sWords(n) { return vndToVietnameseWords(n).replace('./.', ''); }

  // Số hợp đồng theo mẫu 041226/HĐMB/KM-RG; đơn đã đặt mã riêng thì dùng mã đó
  function supplierContractNo(o, p) {
    var code = String(o.code || '');
    if (code && code.indexOf('DDH-') !== 0) return code;
    var d = String(o.order_date || '').split('-');
    var date = d.length === 3 ? d[2] + d[1] + d[0].slice(2) : '......';
    var skip = ['công', 'ty', 'tnhh', 'cổ', 'phần', 'cp', 'mtv', 'một', 'thành', 'viên', 'hộ', 'kinh', 'doanh', 'xưởng', 'thương', 'mại', 'dịch', 'vụ', 'và'];
    var initials = String(p.name || '').split(' ').filter(function(w) { return w && skip.indexOf(w.toLowerCase()) < 0; })
      .map(function(w) { return w.charAt(0).toUpperCase(); }).join('').slice(0, 4);
    return date + '/HĐMB/KM-' + (initials || 'NCC');
  }

  function supplierItemsTable(o) {
    var cell = function(css, t, attr) { return '<td ' + (attr || '') + ' style="border:1px solid #000;padding:2px 5px;vertical-align:middle;color:#000;font-size:inherit;line-height:1.4;' + css + '">' + t + '</td>'; };
    var head = function(t) { return cell('font-weight:bold;text-align:center;font-size:11pt;', t); };
    var mid = 'text-align:center;';
    var num = mid + 'white-space:nowrap;padding-left:2px;padding-right:2px;font-size:11pt;';
    var totals = orderTotals(o.items);
    var rates = o.items.map(function(i) { return i.vat_rate; }).filter(function(r, k, all) { return all.indexOf(r) === k; });
    var sumRow = function(label, value, bold) {
      return '<tr style="font-size:inherit;">' + cell('font-weight:bold;text-align:right;', label, 'colspan="5"') + cell(num + (bold ? 'font-weight:bold;' : ''), vendorQty(value)) + cell('', '') + '</tr>';
    };
    return '<table style="font-size:inherit;line-height:inherit;width:100%;margin:0 0 6pt;border-collapse:collapse;table-layout:fixed;">' +
      '<colgroup><col style="width:6.5%;"><col style="width:28.5%;"><col style="width:7.5%;"><col style="width:10%;"><col style="width:15%;"><col style="width:17%;"><col style="width:15.5%;"></colgroup><tbody style="font-size:inherit;">' +
      '<tr style="font-size:inherit;">' + ['STT', 'TÊN HÀNG HÓA', 'ĐVT', 'SỐ LƯỢNG', 'ĐƠN GIÁ (VNĐ)', 'THÀNH TIỀN (VNĐ)', 'GHI CHÚ'].map(head).join('') + '</tr>' +
      o.items.map(function(i, k) {
        return '<tr style="font-size:inherit;">' + cell(mid, k + 1) + cell('white-space:pre-line;', '<strong>' + esc(i.name) + '</strong>' + (i.spec ? '<br>' + esc(i.spec) : '')) +
          cell(mid, esc(i.unit)) + cell(mid, vendorQty(i.quantity)) + cell(num, vendorQty(i.unit_price)) + cell(num, vendorQty(Math.round(i.quantity * i.unit_price))) +
          cell('font-size:11pt;', esc(i.deliverable || '')) + '</tr>';
      }).join('') +
      sumRow('Tổng tiền hàng', totals.sub) + sumRow('Thuế GTGT' + (rates.length === 1 ? ' (' + vendorQty(rates[0]) + '%)' : ''), totals.vat) +
      sumRow('TỔNG GIÁ TRỊ THANH TOÁN', totals.total, true) + '</tbody></table>';
  }

  function supplierContractHtml(o, p) {
    var totals = orderTotals(o.items);
    var money = vendorQty(totals.total) + ' VNĐ';
    var rates = o.items.map(function(i) { return i.vat_rate; }).filter(function(r, k, all) { return all.indexOf(r) === k; });
    var center = function(css, t) { return sPara('text-align:center;' + css, t); };
    // Điều khoản về men gốm chỉ đúng khi hàng là gốm
    var ceramic = o.items.some(function(i) { var t = (i.name + ' ' + (i.spec || '')).toLowerCase(); return t.indexOf('gốm') >= 0 || t.indexOf('celadon') >= 0; });
    var sign = function(title, name) {
      return '<td style="border:none;width:50%;text-align:center;vertical-align:top;color:#000;font-size:inherit;font-weight:bold;">' + title + '<br><br><br><br><br>' + name + '</td>';
    };
    return center('font-weight:bold;', 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM') + center('font-weight:bold;', 'Độc lập – Tự do – Hạnh phúc') +
      center('margin-bottom:8pt;', '———————oOo———————') +
      center('margin-bottom:2pt;font-weight:bold;font-size:16pt;', 'HỢP ĐỒNG MUA BÁN HÀNG HÓA') +
      center('margin-bottom:8pt;font-style:italic;', 'Số: ' + esc(supplierContractNo(o, p))) +
      sPara('margin-bottom:1pt;font-style:italic;', 'Căn cứ Bộ luật Dân sự số 91/2015/QH13 ngày 24/11/2015;') +
      sPara('margin-bottom:1pt;font-style:italic;', 'Căn cứ Luật Thương mại số 36/2005/QH11 ngày 14/06/2005;') +
      sPara('margin-bottom:6pt;font-style:italic;', 'Căn cứ vào khả năng và nhu cầu của hai bên;') +
      sPara('margin-bottom:6pt;text-align:justify;', 'Hôm nay, ' + docDay(o.order_date) + ', tại ' + esc(p.name) + ', chúng tôi gồm có:') +

      sPara('margin-bottom:2pt;font-weight:bold;', 'BÊN BÁN (BÊN A): ' + esc(String(p.name).toUpperCase())) +
      sInfo('Địa chỉ: ' + docBlank(p.address)) + sInfo('Mã số thuế: ' + docBlank(p.tax_code) + ' &emsp;&emsp; Điện thoại: ' + docBlank(p.phone)) +
      sInfo('Số tài khoản: ' + docBlank(p.bank_account) + ' - ' + docBlank(p.bank_holder)) + sInfo('Mở tại: ' + docBlank(p.bank_name)) +
      sInfo('Đại diện: ' + docBlank(p.representative) + ' &emsp;&emsp; Chức vụ: ' + docBlank(p.position)) +
      (p.authorization_note ? sPara('margin-bottom:6pt;font-style:italic;', '(Căn cứ theo ' + esc(p.authorization_note) + ')') : '') +

      sPara('margin:6pt 0 2pt;font-weight:bold;', 'BÊN MUA (BÊN B): CÔNG TY CỔ PHẦN TƯ VẤN, DỊCH VỤ VÀ THƯƠNG MẠI KHỞI MINH (KHOI MINH CST)') +
      sInfo('Địa chỉ: Tầng 6, Tòa nhà Đa năng Icon 4, số 243A Đê La Thành, phường Láng, thành phố Hà Nội.') + sInfo('Mã số thuế: 0109185207') +
      sInfo('Đại diện: Ông Trần Quý Văn &emsp;&emsp; Chức vụ: Tổng Giám đốc') + sInfo('Đầu mối triển khai: Hà Trang Linh - Quản lý Dự án (SDT: 0936379372)') +
      sPara('margin-bottom:4pt;text-align:justify;', 'Sau khi bàn bạc, hai bên thống nhất ký kết hợp đồng mua bán hàng hóa với các điều khoản sau:') +

      sArticle('ĐIỀU 1: NỘI DUNG HỢP ĐỒNG') + sPara('margin-bottom:4pt;text-align:justify;', 'Bên A đồng ý bán và Bên B đồng ý mua các sản phẩm sau:') +
      supplierItemsTable(o) + sPara('margin-bottom:4pt;font-style:italic;', '(Số tiền bằng chữ: ' + sWords(totals.total) + ')') +
      sPara('margin-bottom:2pt;font-weight:bold;', 'Quy cách hàng hóa:') +
      sBullets([
        'Chất liệu, kích thước, trọng lượng, quy cách đóng gói: theo thông số hai bên đã thống nhất; dung sai trọng lượng cho phép +/- 5%.',
        'Màu sắc, hoàn thiện bề mặt, phần in/khắc logo và file thiết kế: theo phê duyệt của Bên B qua văn bản, email hoặc Zalo.'
      ].concat(ceramic ? ['Sản phẩm gốm thủ công men hoả biến (celadon): màu men và sắc độ logo có thể chênh lệch nhỏ giữa các sản phẩm do đặc tính nung; khác biệt trong phạm vi nhỏ không được coi là lỗi sản phẩm.'] : [],
        ['Đơn giá trên đã bao gồm chi phí làm logo và chi phí vận chuyển nội thành Hà Nội.'])) +

      sArticle('ĐIỀU 2: GIÁ TRỊ HỢP ĐỒNG VÀ THANH TOÁN') +
      sLine('1. Tổng giá trị hợp đồng: ' + money + ' (' + sWords(totals.total) + '), đã bao gồm thuế GTGT' + (rates.length === 1 ? ' ' + vendorQty(rates[0]) + '%' : '') + '.') +
      sLine('2. Phương thức thanh toán: Chuyển khoản vào tài khoản của Bên A nêu tại phần đầu Hợp đồng.') + sLine('3. Tiến độ thanh toán:') +
      // Có nhập "Điều khoản thanh toán" thì dùng đúng nội dung đó, để trống thì theo mẫu trả 100%
      sBullets(o.payment_terms ? o.payment_terms.split(';').map(function(t) { return esc(t.trim()); }).filter(Boolean)
        : ['Do đơn hàng ưu tiên, Bên B thanh toán 100% tổng giá trị hợp đồng, tương đương ' + money + ', ngay khi ký Hợp đồng (khi đặt hàng) để Bên A triển khai sản xuất đơn hàng theo đúng tiến độ.']) +
      sLines(['4. Bên A chỉ tiến hành sản xuất sau khi nhận đủ khoản thanh toán và Bên B đã phê duyệt thiết kế.', '5. Bên A xuất hóa đơn giá trị gia tăng cho Bên B theo quy định của pháp luật.']) +

      sArticle('ĐIỀU 3: GIAO NHẬN HÀNG HÓA') + sLines([
        '1. Thời gian sản xuất: 15 (mười lăm) ngày kể từ ngày Bên A nhận được thanh toán và Bên B phê duyệt thiết kế.',
        '2. Địa điểm giao hàng: ' + (o.delivery_address ? esc(o.delivery_address) : 'Tại địa chỉ do Bên B chỉ định trong nội thành Hà Nội') + '.',
        '3. Bên A thông báo cho Bên B trước ít nhất 01 (một) ngày về kế hoạch giao hàng. Khi giao nhận, hai bên lập Biên bản giao nhận hàng hóa hoặc Phiếu giao hàng xác nhận rõ số lượng, chất lượng, có chữ ký của hai bên; mỗi bên giữ 01 bản.',
        '4. Trong vòng 03 (ba) ngày kể từ ngày nhận hàng, Bên B có quyền kiểm tra và phản hồi bằng văn bản hoặc email về số lượng, chất lượng, quy cách hàng hóa. Quá thời hạn này, hàng hóa được coi là đã giao đúng và được Bên B chấp nhận toàn bộ.',
        '5. Rủi ro đối với hàng hóa chuyển từ Bên A sang Bên B kể từ thời điểm ký Biên bản giao nhận.'
      ]) +

      sArticle('ĐIỀU 4: QUYỀN VÀ NGHĨA VỤ CỦA HAI BÊN') + sPara('margin-bottom:2pt;font-weight:bold;', '1. Bên A (Bên bán):') + sBullets([
        'Được thanh toán đầy đủ, đúng hạn theo Điều 2.',
        'Giao hàng đúng số lượng, chất lượng, quy cách và thời hạn đã thỏa thuận.',
        'Được quyền tạm dừng sản xuất hoặc dừng giao hàng nếu Bên B chậm thanh toán hoặc chậm phê duyệt thiết kế; thời gian chậm trễ tương ứng được cộng thêm vào thời gian giao hàng và Bên A không chịu trách nhiệm về việc chậm giao hàng này.',
        'Đổi hoặc bù số hàng không đúng chất lượng, số lượng trong vòng 15 (mười lăm) ngày kể từ ngày Bên B thông báo hợp lệ theo khoản 4 Điều 3.',
        'Bảo mật thông tin thiết kế, logo và thông tin kinh doanh của Bên B.'
      ]) + sPara('margin:3pt 0 2pt;font-weight:bold;', '2. Bên B (Bên mua):') + sBullets([
        'Thanh toán đầy đủ, đúng hạn theo Điều 2.',
        'Phê duyệt file thiết kế và cung cấp file logo đạt chuẩn in ấn đúng thời hạn hai bên thống nhất.',
        'Được nhận hàng đúng số lượng, chất lượng đã thỏa thuận; có quyền từ chối nhận hàng nếu hàng hóa không đúng quy cách nêu tại Điều 1.',
        'Đảm bảo tính hợp pháp và chịu trách nhiệm hoàn toàn trước pháp luật về logo, nhãn hiệu, hình ảnh, nội dung mà Bên B yêu cầu in, khắc hoặc dán lên sản phẩm và bao bì.',
        'Cử người có thẩm quyền tiếp nhận và ký Biên bản giao nhận hàng hóa.'
      ]) +

      sArticle('ĐIỀU 5: QUYỀN SỞ HỮU TRÍ TUỆ') + sLines([
        '1. Kiểu dáng, thiết kế, khuôn mẫu và sản phẩm mang thương hiệu của Bên A thuộc quyền sở hữu trí tuệ của Bên A. Bên B không được sao chép, tái tạo, đăng ký bảo hộ hoặc đặt sản xuất sản phẩm tương tự tại đơn vị khác khi chưa có sự đồng ý bằng văn bản của Bên A.',
        '2. Logo, nhãn hiệu và thiết kế do Bên B cung cấp thuộc quyền sở hữu của Bên B; Bên A chỉ sử dụng cho mục đích sản xuất theo Hợp đồng này. Bên B cam kết các nội dung này không xâm phạm quyền sở hữu trí tuệ của bên thứ ba và chịu trách nhiệm giải quyết, bồi thường toàn bộ thiệt hại cho Bên A nếu phát sinh khiếu nại, tranh chấp.'
      ]) +
      sArticle('ĐIỀU 6: BẤT KHẢ KHÁNG') + sLines([
        '1. Không bên nào phải chịu trách nhiệm về việc không thực hiện nghĩa vụ nếu nguyên nhân xuất phát từ sự kiện bất khả kháng: thiên tai, dịch bệnh, chiến tranh, bạo loạn, khủng bố, cấm vận, đình công hoặc thay đổi chính sách pháp luật của Nhà nước.',
        '2. Bên viện dẫn bất khả kháng phải thông báo cho bên kia trong vòng 07 (bảy) ngày kể từ khi sự kiện xảy ra và chứng minh đã áp dụng mọi biện pháp hợp lý để hạn chế thiệt hại. Khi sự kiện chấm dứt, hai bên lập tức khôi phục việc thực hiện Hợp đồng.',
        '3. Nếu bất khả kháng kéo dài liên tục quá 01 (một) tháng, hai bên thỏa thuận lại các điều khoản; một bên có quyền yêu cầu chấm dứt Hợp đồng sau khi hoàn thành các nghĩa vụ đã phát sinh.'
      ]) +
      sArticle('ĐIỀU 7: PHẠT VI PHẠM VÀ GIẢI QUYẾT TRANH CHẤP') + sLines([
        '1. Bên nào đơn phương thay đổi, đình chỉ hoặc hủy bỏ Hợp đồng mà không có lý do chính đáng phải chịu phạt 10% giá trị phần Hợp đồng bị vi phạm và bồi thường thiệt hại thực tế phát sinh.',
        '2. Bên B chậm thanh toán quá 05 (năm) ngày so với thời hạn tại Điều 2 phải chịu lãi chậm trả trên số tiền chậm trả, tính theo lãi suất cho vay kỳ hạn 12 tháng của Ngân hàng TMCP Quân Đội (MB) tại thời điểm phát sinh.',
        '3. Mọi vấn đề phát sinh được ưu tiên giải quyết bằng thương lượng. Nếu thương lượng không đạt kết quả trong vòng 30 (ba mươi) ngày, tranh chấp được đưa ra Tòa án có thẩm quyền tại Thành phố Hà Nội giải quyết theo pháp luật Việt Nam; bên thua kiện chịu toàn bộ án phí và chi phí liên quan.'
      ]) +
      '<div style="break-inside:avoid;page-break-inside:avoid;">' + sArticle('ĐIỀU 8: HIỆU LỰC HỢP ĐỒNG') + sLines([
        '1. Hợp đồng có hiệu lực kể từ ngày ký và tự động thanh lý khi Bên B đã nhận đủ hàng và Bên A đã nhận đủ tiền.',
        '2. Hợp đồng này thay thế mọi thỏa thuận trước đó của hai bên về cùng nội dung. Mọi sửa đổi, bổ sung chỉ có giá trị khi lập thành văn bản có chữ ký của cả hai bên. Các phụ lục, báo giá và file thiết kế đã được hai bên xác nhận là bộ phận không tách rời của Hợp đồng.',
        '3. Hợp đồng được lập thành 02 (hai) bản có giá trị pháp lý như nhau, mỗi bên giữ 01 (một) bản.'
      ]) +
      '<table style="font-size:inherit;line-height:inherit;width:100%;margin-top:8pt;border:none;border-collapse:collapse;"><tbody style="font-size:inherit;"><tr style="font-size:inherit;">' +
      sign('ĐẠI DIỆN BÊN A', esc(String(p.representative || '').toUpperCase())) + sign('ĐẠI DIỆN BÊN B', 'ÔNG TRẦN QUÝ VĂN') + '</tr></tbody></table></div>';
  }

  function supplierMissing(p) {
    return [['address', 'địa chỉ'], ['tax_code', 'mã số thuế'], ['phone', 'điện thoại'], ['bank_account', 'số tài khoản'], ['bank_holder', 'tên tài khoản'], ['bank_name', 'ngân hàng'],
      ['representative', 'người đại diện'], ['position', 'chức vụ']].filter(function(f) { return !p[f[0]]; }).map(function(f) { return f[1]; });
  }
  </script>`;
