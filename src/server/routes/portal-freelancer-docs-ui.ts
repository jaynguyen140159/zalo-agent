// Hợp đồng dịch vụ freelancer theo đúng mẫu công ty (file "HĐ KM x ... .docx") và biên bản nghiệm thu.
// Câu chữ giữ nguyên mẫu; chỉ thông tin hai bên, công việc và giá trị được điền từ hồ sơ. Tránh dấu backslash.
export const FREELANCER_DOCS_SCRIPT = `<script>
  function docP(t) { return '<p style="margin:0 0 3pt;text-align:justify;">' + t + '</p>'; }
  function docMoney(n) { return vendorQty(n) + ' VNĐ (Bằng chữ: ' + vndToVietnameseWords(n) + ')'; }
  function docColumns(left, right, percent) {
    var td = 'border:none;padding:0;vertical-align:top;color:#000;text-align:left;font-size:inherit;line-height:inherit;';
    return '<table style="font-size:inherit;line-height:inherit;width:100%;border:none;border-collapse:collapse;margin:0 0 3pt;"><tbody style="font-size:inherit;"><tr style="font-size:inherit;"><td style="' + td + 'width:' + percent + '%;">' + left + '</td><td style="' + td + '">' + right + '</td></tr></tbody></table>';
  }
  function docPartyName(t) { return docP('<strong>' + t + '</strong>'); }

  // Số đo lấy từ file Word mẫu: thụt đầu dòng 1cm, đầu mục treo tại 0,5cm, chữ xuống dòng thẳng mép 1cm
  function fPara(css, t) { return '<p style="text-align:justify;' + css + '">' + t + '</p>'; }
  function fCenter(css, t) { return '<p style="text-align:center;margin:0;' + css + '">' + t + '</p>'; }
  function fGap() { return '<p style="margin:0 0 2pt;line-height:1.15;">&nbsp;</p>'; }
  function fFirst(t, after) { return fPara('margin:0 0 ' + (after || 6) + 'pt;text-indent:28.35pt;', t); }
  function fHang(label, t, css) { return fPara('margin:0 0 4pt 28.35pt;text-indent:-14.15pt;' + (css || ''), label + ' ' + t); }
  function fDash(list, css) { return list.map(function(t) { return fHang('-', t, css); }).join(''); }
  // Mẫu có khoản ghi "6.1." và khoản ghi "11.1" (không chấm cuối)
  function fNum(article, list, dot, css) { return list.map(function(t, k) { return fHang(article + '.' + (k + 1) + (dot ? '.' : '') + '&nbsp;', t, css); }).join(''); }
  function fArticle(t) { return '<p style="margin:14pt 0 6pt;font-weight:bold;line-height:1.15;page-break-after:avoid;break-after:avoid;">' + t + '</p>'; }
  function fContact(label, value) { return fPara('margin:0 0 4pt 28.35pt;text-indent:-14.15pt;text-align:left;', '<span style="display:inline-block;width:166.5pt;text-indent:0;">- ' + label + '</span>: ' + value); }

  function freelancerParties(p) {
    return '<div>' + docPartyName('BÊN A: ' + esc(KM_PARTY.name)) + docPartyName('(Khoi Minh CST)') +
      docColumns('Đại diện: <strong>Ông ' + esc(KM_PARTY.representative) + '</strong>', 'Chức vụ: Tổng Giám đốc', 62) +
      docP('Địa chỉ trụ sở chính: Tầng 6, Toà nhà ICON 4, số 243A Đê La Thành, Phường Láng, Thành phố Hà Nội, Việt Nam.') +
      docP('Điện Thoại: ' + KM_PARTY.phone + ' Mã số thuế: ' + KM_PARTY.tax_code) +
      docP('Số tài khoản: ' + KM_PARTY.bank_account) + docP('Tại: Ngân Hàng TMCP Quân Đội, Chi nhánh Hoàn Kiếm') + '</div>' +
      '<div>' + fGap() + docPartyName('BÊN B: ' + esc(String(p.name).toUpperCase())) +
      docP('Địa chỉ: ' + docBlank(p.address)) + docP('Mã số thuế cá nhân: ' + docBlank(p.tax_code)) +
      docColumns('Số CCCD: ' + docBlank(p.id_number), 'Cấp ngày ' + docBlank(p.id_issued_date), 55) + docP('Tại ' + docBlank(p.id_issued_place)) +
      '<p style="margin:4pt 0 3pt;"><strong>Thông tin tài khoản:</strong></p>' + freelancerBank(p) + '</div>';
  }
  function freelancerBank(p) {
    return docP('Tên tài khoản: ' + docBlank(p.bank_holder)) + docP('Số tài khoản: ' + docBlank(p.bank_account)) + docP('Tại: ' + docBlank(p.bank_name));
  }
  function pitText(items) {
    var rates = items.map(function(i) { return i.vat_rate; }).filter(function(r, k, all) { return all.indexOf(r) === k; });
    return rates.length === 1 && rates[0] > 0 ? ' - đã bao gồm thuế thu nhập cá nhân ' + vendorQty(rates[0]) + '%' : ' - đã bao gồm thuế thu nhập cá nhân';
  }
  // Bảng công việc như mẫu: 5 cột (twips 960/510/4065/1365/3240), rộng hơn khổ chữ và lấn trái 0,71cm
  function workTable(title, items) {
    var cell = function(css, t, attr) { return '<td ' + (attr || '') + ' style="border:1pt solid #000;padding:5pt;vertical-align:top;color:#000;font-size:inherit;line-height:1.15;white-space:pre-line;' + css + '">' + t + '</td>'; };
    var head = function(t, attr) { return cell('font-weight:bold;text-align:center;', t, attr); };
    return '<table style="font-size:inherit;line-height:inherit;width:507pt;max-width:none;margin:4pt 0 4pt -20.25pt;border-collapse:collapse;table-layout:fixed;">' +
      '<colgroup><col style="width:48pt;"><col style="width:25.5pt;"><col style="width:203.25pt;"><col style="width:68.25pt;"><col style="width:162pt;"></colgroup><tbody style="font-size:inherit;">' +
      '<tr style="font-size:inherit;">' + cell('font-weight:bold;', 'STT') + head('MÔ TẢ CÔNG VIỆC', 'colspan="2"') + head('TIẾN ĐỘ DỰ KIẾN') + head('SẢN PHẨM BÀN GIAO') + '</tr>' +
      '<tr style="font-size:inherit;">' + cell('font-weight:bold;', '1.', 'rowspan="' + (items.length + 1) + '"') + cell('font-weight:bold;', title.toUpperCase(), 'colspan="4"') + '</tr>' +
      items.map(function(i, k) {
        return '<tr style="font-size:inherit;">' + cell('', '1.' + (k + 1)) + cell('', esc(i.name)) + cell('text-align:center;', docBlank(i.progress)) + cell('', docBlank(i.deliverable)) + '</tr>';
      }).join('') + '</tbody></table>';
  }
  function contractSign() {
    var td = 'border:none;padding:0;vertical-align:top;height:80pt;color:#000;font-size:inherit;font-weight:bold;text-align:left;';
    return '<table style="font-size:inherit;line-height:inherit;width:346pt;margin:14pt auto 0;border:none;border-collapse:collapse;page-break-inside:avoid;break-inside:avoid;"><tbody style="font-size:inherit;"><tr style="font-size:inherit;">' +
      '<td style="' + td + 'width:50%;">ĐẠI DIỆN BÊN A</td><td style="' + td + 'padding-left:68.6pt;white-space:nowrap;">ĐẠI DIỆN BÊN B</td></tr></tbody></table>';
  }

  function fMoney(n) { return '<strong>' + vendorQty(n) + ' VNĐ</strong> <em>(Bằng chữ: ' + vndToVietnameseWords(n) + ')</em>'; }

  function freelancerContractHtml(o, p) {
    var total = orderTotals(o.items).sub;
    var first = Math.round(total / 2);
    var service = docBlank(o.title);
    return fCenter('font-size:10pt;font-weight:bold;margin-bottom:2pt;white-space:nowrap;', 'CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM') +
      fCenter('font-size:10pt;font-weight:bold;margin-bottom:2pt;', 'Độc lập - Tự do - Hạnh phúc') +
      fCenter('font-size:10pt;margin-bottom:8pt;', '-----o0o-----') + fGap() +
      fCenter('font-size:14pt;font-weight:bold;margin:4pt 0 2pt;', 'HỢP ĐỒNG DỊCH VỤ') +
      fCenter('font-size:14pt;font-weight:bold;margin-bottom:3pt;', 'Cung cấp Dịch vụ ' + service) +
      fCenter('font-size:14pt;margin-bottom:10pt;', 'Số: ' + esc(o.code)) +
      fHang('-', '<em>Căn cứ Luật Dân sự số 91/2015/QH13 được Quốc hội nước Cộng hòa xã hội chủ nghĩa Việt Nam khóa XIII, kỳ họp thứ 10 thông qua ngày 24/11/2015, có hiệu lực từ ngày 01/01/2017.</em>') +
      fHang('-', '<em>Căn cứ Luật Thương mại số 36/2005/QH11 được Quốc hội khóa 11 thông qua ngày 14/06/2005, có hiệu lực từ ngày 01/01/2006.</em>') +
      fHang('-', '<em>Căn cứ vào nhu cầu và khả năng đáp ứng nhu cầu của mỗi Bên.</em>') +
      fGap() + fFirst('Hôm nay, ' + docDay(o.order_date) + ', tại Tp Hồ Chí Minh, chúng tôi gồm:', 3) + fGap() + freelancerParties(p) +
      fFirst('Bên A và Bên B sau đây được gọi riêng là “mỗi Bên” và gọi chung là “các Bên” hoặc “Hai bên”.') +
      fFirst('Sau khi trao đổi, bàn bạc hai Bên cùng thống nhất ký kết Hợp đồng Dịch vụ này (sau đây gọi là “Hợp đồng”) với các điều khoản cụ thể như sau:') +

      fArticle('Điều 1: Nội dung Hợp Đồng') +
      fFirst('Bên A đồng ý sử dụng dịch vụ, Bên B đồng ý nhận thực hiện dịch vụ “' + service + '”, triển khai công việc theo từng giai đoạn được quy định chi tiết tại Điều 2 của Hợp đồng.') +

      fArticle('Điều 2: Chi tiết dịch vụ, giá trị hợp đồng') +
      fHang('2.1.&nbsp;', 'Nội dung công việc cụ thể của từng Giai đoạn, Sản phẩm bàn giao kết quả công việc tương ứng và thời gian làm việc dự kiến được quy định chi tiết như sau:') +
      workTable(service, o.items) + fHang('2.2.&nbsp;', '<strong>Tổng giá trị Hợp đồng:</strong>') +
      fHang('a.', '<em>Tổng giá trị Hợp đồng <strong>: ' + vendorQty(total) + ' VNĐ</strong> (Bằng chữ: ' + vndToVietnameseWords(total) + ')' + pitText(o.items) + '</em>') +
      fHang('b.', '<em>Trong trường hợp này, Bên B là người kê khai và nộp thuế thu nhập cá nhân.</em>') +

      fArticle('Điều 3: Giai đoạn và phương thức thanh toán') + fHang('3.1&nbsp;', 'Giai đoạn thanh toán:') +
      // Có nhập "Điều khoản thanh toán" thì dùng đúng nội dung đó, để trống thì theo mẫu 50/50
      (o.payment_terms ? fDash(o.payment_terms.split(';').map(function(t) { return esc(t.trim()); }).filter(Boolean)) :
      fHang('-', 'Giai đoạn 1: Bên A thanh toán cho Bên B 50% giá trị của Hợp đồng với giá trị tương đương là:') + fFirst(fMoney(first) + ' ngay khi hợp đồng được ký kết', 4) +
      fHang('-', 'Giai đoạn 2: Bên A thanh toán cho Bên B 50% giá trị còn lại của Hợp đồng tương đương: ' + fMoney(total - first) + ' trong vòng 05 (năm) ngày làm việc sau khi nghiệm thu sản phẩm.')) +
      fGap() + fHang('3.2&nbsp;', 'Hồ sơ thanh toán:') + fPara('margin:0 0 4pt 19.85pt;', '+ Bộ sản phẩm của Hợp đồng được quy định tại Điều 5 của Hợp đồng này.') +
      fHang('3.3&nbsp;', 'Hình thức thanh toán: Thanh toán bằng chuyển khoản vào tài khoản của Bên B') + fDash(['Tên tài khoản: ' + docBlank(p.bank_holder) + '.', 'Số tài khoản: ' + docBlank(p.bank_account) + '.', 'Tại: ' + docBlank(p.bank_name) + '.']) +

      fArticle('Điều 4: Thời gian thực hiện Dịch vụ') +
      fFirst('Bên B sẽ thực hiện các dịch vụ tại Điều 2.1 với chi tiết nội dung và tiến độ triển khai được quy định tại các Phụ lục Hợp đồng.') +
      (o.delivery_date ? fFirst('Hạn hoàn thành: ' + viDate(o.delivery_date) + '.') : '') +
      (o.delivery_address ? fFirst('Địa điểm làm việc / bàn giao: ' + esc(o.delivery_address) + '.') : '') +

      fPara('margin:14pt 0 6pt;break-after:avoid;', 'Điều 5. Sản Phẩm của Hợp Đồng') + fFirst('Bên B bàn giao cho Bên A các sản phẩm, cụ thể như sau:') +
      fPara('margin:0 0 6pt 19.85pt;', '- Hạng mục ' + service + ', bao gồm:') +
      o.items.map(function(i) { return fPara('margin:0 0 0 36pt;text-indent:-18pt;', '<span style="display:inline-block;width:18pt;text-indent:0;">●</span>' + esc(i.name) + ': ' + docBlank(i.deliverable)); }).join('') + fGap() +

      fArticle('Điều 6: Quyền và nghĩa vụ của Bên A') + fNum(6, [
        'Cung cấp đầy đủ tài liệu, yêu cầu có liên quan đến công việc được quy định trong hợp đồng cho Bên B.',
        'Hợp tác thường xuyên và chỉ định cán bộ chuyên trách trong việc giám sát, liên lạc, hướng dẫn, hỗ trợ giải quyết công việc và các vấn đề phát sinh (nếu có) cùng với Bên B trong quá trình thực hiện Hợp đồng.',
        'Kiểm tra sản phẩm trước khi ký nhận Biên bản bàn giao, nghiệm thu. Đồng thời kiểm duyệt toàn bộ các nội dung trước khi Bên B và các đối tác của Bên B đăng tải lên mạng xã hội.',
        'Thanh toán cho Bên B đầy đủ và đúng phương thức theo quy định tại Điều 3 của Hợp đồng này và các Phụ lục hợp đồng.',
        'Phúc đáp bằng văn bản các yêu cầu hoặc đề nghị của Bên B trong vòng 03 (ba) ngày làm việc kể từ khi nhận được yêu cầu bằng văn bản của Bên B.'
      ], true) +
      fArticle('Điều 7: Quyền và nghĩa vụ của Bên B') + fHang('7.1.&nbsp;', 'Chịu trách nhiệm tư vấn, xây dựng, triển khai các hạng mục công việc theo đúng quy định của Hợp đồng.') + fPara('margin:0 0 4pt 14.15pt;', '7.2.&nbsp; ' + 'Bên B có trách nhiệm thông báo ngay lập tức cho Bên A trong trường hợp thông tin, tài liệu không đầy đủ, phương tiện không đảm bảo để hoàn thành việc cung ứng dịch vụ.') +
      fHang('7.3.&nbsp;', 'Hoàn thành đúng tiến độ các dịch vụ và bàn giao sản phẩm theo quy định của Hợp đồng.') + fHang('7.4.&nbsp;', 'Phúc đáp bằng văn bản các yêu cầu hoặc đề nghị của Bên A trong vòng 03 (ba) ngày làm việc kể từ khi nhận được yêu cầu của Bên A.') +
      fArticle('Điều 8: Vi phạm và bồi thường thiệt hại Hợp đồng') + fNum(8, [
        'Nếu Bên nào không thực hiện hoặc thực hiện không đúng, không đầy đủ bất kỳ nghĩa vụ nào của Hợp đồng thì được xem là vi phạm Hợp đồng.',
        'Nếu một Bên vi phạm Hợp đồng, Bên bị vi phạm sẽ gửi thông báo bằng văn bản đến Bên vi phạm mô tả tính chất và phạm vi của vi phạm và yêu cầu Bên vi phạm, bằng chi phí của Bên vi phạm sửa chữa vi phạm trong một khoảng thời gian hợp lý được xác định trong thông báo. Nếu Bên vi phạm không sửa chữa hoặc sửa chữa không đúng yêu cầu đối với các vi phạm trong thời gian đã được xác định trong thông báo, Bên còn lại có quyền yêu cầu Bên vi phạm chịu phạt 8% giá trị Hợp đồng/phần nghĩa vụ vi phạm và bồi thường thiệt hại xảy ra (nếu có) theo quy định tại Điều này.',
        'Bên vi phạm Hợp đồng có trách nhiệm bồi thường toàn bộ thiệt hại phát sinh từ việc vi phạm cho Bên còn lại.'
      ], true) +
      fArticle('Điều 9: Sở hữu trí tuệ') +
      fFirst('Tất cả các Quyền Sở hữu trí tuệ đối với Tài liệu và Sản Phẩm được hình thành, tạo ra hoặc sáng tạo trong suốt thời hạn của Hợp đồng này, dù riêng rẽ hoặc kết hợp với các Bên khác sẽ thuộc quyền sở hữu độc quyền của Bên A trong mọi trường hợp (“Tài sản sở hữu trí tuệ”). Bên B cam kết không sử dụng Tài sản sở hữu trí tuệ ngoài phạm vi thực hiện Hợp đồng này, trường hợp vi phạm Bên B phải bồi thường mọi thiệt hại xảy ra cho Bên A.') +

      fArticle('Điều 10: Bảo mật thông tin') + fPara('margin:0 0 4pt;', '10.1.&nbsp; ' + 'Bí mật kinh doanh và tài sản sở hữu trí tuệ: Được hiểu là các thông tin, tài liệu, ý tưởng thiết kế, kinh doanh,… thể hiện hoặc lưu trữ dưới các dạng như văn bản, file máy tính, thư điện tử, hình ảnh, mã code phần mềm tin học hoặc hình thức khác mà mỗi Bên có được và thuộc quyền sở hữu hợp pháp của mình.') + fPara('margin:0 0 4pt;', '10.2.&nbsp; ' + 'Thông tin bảo mật: Là những thông tin thuộc Bí mật kinh doanh và Tài sản sở hữu trí tuệ nêu tại Khoản 1 Điều này mà các Bên biết hoặc tiếp cận được trong quá trình thực hiện Hợp đồng. Các Bên có trách nhiệm và cam kết bảo mật, không cung cấp cho Bên thứ ba hoặc sử dụng thông tin bảo mật vì bất kỳ lý do gì, trừ trường hợp có được sự đồng ý bằng văn bản của Bên còn lại.') + fPara('margin:0 0 4pt;', '10.3.&nbsp; ' + 'Người được phép nắm giữ thông tin bảo mật: Là những người tham gia trực tiếp hay gián tiếp vào việc thực hiện Hợp đồng. Và các Bên thống nhất rằng thỏa thuận này còn được áp dụng cho tất cả các nhân viên của cả các Bên, không phải là “Người được phép nắm giữ thông tin bảo mật”, nhưng vì lý do nào đó có thể biết hoặc tiếp cận được “Thông tin bảo mật”.') + fPara('margin:0 0 4pt;', '10.4.&nbsp; ' + 'Trong quá trình hợp tác, các Bên cam kết thực hiện nghiêm túc những nội dung sau đây:') +
      [
        'Bảo mật toàn bộ thông tin thuộc phạm vi hợp đồng này khi thực hiện Hợp đồng.',
        'Không tiết lộ các thông tin của Bên A cho bất kỳ Bên thứ ba nào.',
        'Không được phép sao chép, tạo mới các công việc hay sản phẩm dựa trên các thông tin có được thông qua quá trình hợp tác vì các mục đích cá nhân hoặc các mục đích khác ngoài phạm vi thực hiện Hợp đồng.',
        'Không được phép sao chép, cung cấp một phần hay toàn bộ thông tin bảo mật cho bất kỳ Bên thứ ba nào biết khi chưa có sự chấp thuận bằng văn bản của Bên A.',
        'Cam kết Người được phép nắm giữ thông tin bảo mật sẽ không tiết lộ thông tin bảo mật cho bất kỳ Bên thứ ba nào khác, trừ khi có yêu cầu của cơ quan chức năng hoặc được sự chấp thuận bằng văn bản của Bên A.',
        'Quyền sở hữu trí tuệ các sản phẩm là của Bên A cho dù đã đăng ký hoặc chưa đăng ký quyền sở hữu đều thuộc về Bên A. Nghiêm cấm mọi hành vi gây thất thoát, tổn thất hoặc sử dụng sai mục đích.',
        'Cam kết không vi phạm quyền sở hữu trí tuệ của nhau trong quá trình thực hiện Hợp đồng.'
      ].map(function(t, n) { return fHang('abcdefg'.charAt(n) + '.', t); }).join('') +
      fArticle('Điều 11: Tạm đình chỉ Hợp Đồng') +
      fNum(11, ['Đối với mỗi giai đoạn của Hợp Đồng, Bên A có quyền cho dừng công việc. Việc dừng tạm thời nhiệm vụ của Bên B có hiệu lực ngay khi Bên B nhận được thông báo bằng văn bản hoặc email và điện thoại của Bên A. Trong trường hợp đó, Bên A phải thanh toán cho Bên B giá trị các công việc mà Bên B đã thực hiện cho tới thời điểm đó.', 'Bên B sẽ chỉ thực hiện tiếp các nghĩa vụ của mình sau khi nhận được thông báo bằng văn bản hoặc email của Bên A về việc kết thúc thời kỳ tạm ngừng.'], false) +

      fArticle('Điều 12: Chấm dứt Hợp Đồng trước hạn') +
      fHang('12.1&nbsp;', 'Chấm dứt Hợp Đồng do vi phạm của một Bên:') + fDash(['Nếu một Bên trong các Bên không hoàn thành nghĩa vụ của mình, Bên kia có thể thông báo bằng văn bản hoặc email nêu rõ vi phạm đó và yêu cầu bên vi phạm hoàn thành nghĩa vụ đó.', 'Nếu trong vòng 07 (bảy) ngày sau khi nhận được thông báo, Bên vi phạm vẫn không tiến hành hoàn thành nghĩa vụ mà không có lý do xác đáng, Bên bị vi phạm có thể chấm dứt Hợp Đồng đồng thời thông báo cho Bên vi phạm bằng văn bản.']) + fHang('12.2&nbsp;', 'Chấm dứt Hợp Đồng do trường hợp bất khả kháng:') + fDash(['Trong trường hợp bất khả kháng xảy ra dẫn tới các Bên phải huỷ bỏ Hợp đồng này, phải có biên bản giữa các Bên xác nhận về các phần việc đã thực hiện.', 'Khi đó, Bên B sẽ được thanh toán cho toàn bộ phần việc trước khi bất khả kháng xảy ra. Trường hợp Bên A đã thanh toán nhưng công việc chưa được hoàn thành thì Bên B sẽ trả lại Bên A khoản tiền tương ứng những phần công việc đó.']) + fGap() + fHang('12.3&nbsp;', 'Chấm dứt Hợp Đồng do hai Bên thỏa thuận:') + fFirst('Trường hợp hai Bên không đạt được sự thống nhất trong quá trình thực hiện Hợp Đồng, hai Bên sẽ cùng thỏa thuận để chấm dứt Hợp Đồng này.') + fHang('12.4&nbsp;', 'Thanh toán khi chấm dứt Hợp Đồng:') + fDash(['Nếu xảy ra một trong những trường hợp phải chấm dứt Hợp đồng, một Bên có thể thông báo cho Bên kia về việc chấm dứt Hợp đồng trước 3 (ba) ngày.', 'Bên B phải chuyển các tài liệu mà mình đã thực hiện được tại thời điểm chấm dứt Hợp đồng cho Bên A.', 'Sớm nhất có thể sau khi thông báo chấm dứt Hợp đồng và không muộn hơn 7 (bảy) ngày sau đó, các Bên sẽ thảo luận và xác định giá trị của công việc và các tài liệu của Bên B đã thực hiện theo Hợp đồng. Trong vòng 7 (bảy) ngày sau khi xác định giá trị Hợp đồng tại thời điểm chấm dứt, Bên A sẽ thanh toán cho Bên B toàn bộ số tiền này hoặc Bên B sẽ trả lại Bên A giá trị tương ứng những phần công việc chưa thực hiện.']) +

      fArticle('Điều 13: Bất khả kháng') + fNum(13, [
        'Sự kiện bất khả kháng là sự kiện xảy ra mang tính khách quan và nằm ngoài tầm kiểm soát của các Bên như động đất, bão, lũ, lụt, lốc, sóng thần, lở đất, hoả hoạn, chiến tranh hoặc có nguy cơ xảy ra chiến tranh... và các thảm hoạ, dịch bệnh khác chưa lường hết được, sự thay đổi chính sách hoặc ngăn cấm của cơ quan có thẩm quyền của Việt Nam...',
        'Bên bị ảnh hưởng trực tiếp bởi các sự kiện bất khả kháng phải thông báo bằng văn bản hoặc email cho Bên kia trong vòng 07 (bảy) ngày kể từ ngày xảy ra sự kiện bất khả kháng. Các Bên có thể thỏa thuận để Bên bị ảnh hưởng bởi sự kiện bất khả kháng được quyền trì hoãn, kéo dài việc thực hiện nghĩa vụ trong một thời gian phù hợp hoặc áp dụng các biện pháp khắc phục khác phù hợp tình hình thực tế tại thời điểm đó.',
        'Các Bên được miễn trừ trách nhiệm trong việc không thực hiện nghĩa vụ hoặc chậm trễ thực hiện nghĩa vụ (trừ nghĩa vụ thanh toán) do các nguyên nhân bất khả kháng gây ra, trừ trường hợp Bên bị ảnh hưởng bởi sự kiện bất khả kháng vi phạm nghĩa vụ thông báo như quy định tại khoản 2 Điều này.',
        'Ngay sau khi kết thúc sự kiện bất khả kháng, các Bên có trách nhiệm tiếp tục thực hiện nghĩa vụ của mình theo thỏa thuận của Hợp Đồng nếu không có thỏa thuận khác.',
        'Trường hợp sự kiện bất khả kháng kéo dài từ 14 (mười bốn) ngày liên tiếp trở lên và dẫn đến việc Bên B chậm trễ hoặc không thể thực hiện nghĩa vụ bàn giao Sản Phẩm cho Bên A, thì Bên A có quyền chấm dứt Hợp Đồng mà không chịu phạt vi phạm và/hoặc bồi thường thiệt hại. Bên B sẽ hoàn trả cho Bên A tất cả những khoản thanh toán cho các Sản Phẩm chưa bàn giao.'
      ], true) +
      fArticle('Điều 14: Hiệu lực Hợp Đồng') +
      fNum(14, ['Hợp Đồng này có hiệu lực kể từ ngày hai Bên ký kết.', 'Bên B bắt đầu thực hiện công việc ngay khi Hợp Đồng có hiệu lực.', 'Hợp đồng này kết thúc trong các trường hợp sau:'], false) +
      fDash([
        'Khi hai Bên đã thực hiện đầy đủ các nghĩa vụ đã nêu trong Hợp đồng của mình và không còn tranh chấp gì giữa các Bên.',
        'Theo thoả thuận của các Bên.',
        'Chấm dứt Hợp đồng trước thời hạn theo Điều 12 của Hợp đồng này.'
      ]) +
      fArticle('Điều 15: Giải quyết tranh chấp') +
      fNum(15, ['Trong trường hợp xảy ra tranh chấp Hợp Đồng thì các Bên cùng nhau thương lượng, giải quyết trên cơ sở bình đẳng và hợp tác lâu dài.', 'Trong trường hợp không đạt được thỏa thuận giữa các Bên, tranh chấp sẽ được giải quyết tại Tòa án có thẩm quyền theo quy định của pháp luật. Quyết định của Toà án là quyết định cuối cùng, các Bên phải nghiêm túc thực hiện.'], false) +

      fArticle('Điều 16: Đầu mối liên lạc/ bàn giao hồ sơ và thông báo') +
      fDash(['Bên B có trách nhiệm báo cáo với Bên A trong quá trình thực hiện công việc được quy định tại Điều 1 và theo thời hạn được quy định tại Điều 4 của Hợp đồng này.', 'Trong trường hợp xảy ra tình huống khẩn cấp, Bên B báo cáo ngay với Bên A bằng điện thoại hoặc Email theo thông tin được quy định trong Hợp đồng để kịp thời xử lý.', 'Mọi thông báo hay thông tin được yêu cầu hay được phép chuyển tới bất kỳ Bên nào trong Hợp đồng này đều phải thảo bằng văn bản tiếng Việt và gửi tới địa chỉ Công ty hoặc bằng email của các Bên như đã nêu dưới đây:']) +
      // File mẫu ghi đảo địa chỉ hai bên ở mục này; ở đây đặt đúng Bên A = Khởi Minh
      fFirst('Nếu gửi cho Bên A:') + fContact('Địa chỉ VP giao dịch', 'Văn phòng Khởi Minh - Số 38 Hàng Bài, Q. Hoàn Kiếm, Hà Nội') +
      fContact('Đầu mối liên lạc', '........................') + fContact('Chức vụ', '........................') +
      fContact('Điện thoại', '........................') + fContact('Email', '........................') +
      fFirst('Nếu gửi cho Bên B:') + fContact('Địa chỉ', docBlank(p.address)) + fContact('Đầu mối liên lạc', esc(p.name)) + fGap() +

      fArticle('Điều 17: Điều khoản chung') +
      fNum(17, ['Hai Bên cam kết thực hiện nghiêm chỉnh các quy định tại Hợp Đồng này.', 'Các điều khoản và điều kiện của Hợp Đồng này tạo thành một thỏa thuận hoàn chỉnh giữa các Bên liên quan đến Hợp Đồng này và thay cho bất cứ thỏa thuận miệng hay văn bản nào trước đây giữa các Bên liên quan đến Hợp Đồng.', 'Trong quá trình thực hiện Hợp Đồng, bất kỳ sửa đổi hay bổ sung nào liên quan đến Hợp Đồng này sẽ chỉ có hiệu lực khi được lập thành văn bản và được sự đồng ý của hai Bên.'], false) +
      fFirst('Hợp Đồng này được lập thành 04 (bốn) bản bằng Tiếng Việt có giá trị pháp lý như nhau, mỗi Bên giữ 02 (hai) bản.') +
      contractSign();
  }

  // Những chỗ sẽ in ra dấu chấm vì hồ sơ hoặc hợp đồng chưa có
  function freelancerMissing(o, p) {
    var list = [['address', 'địa chỉ'], ['tax_code', 'mã số thuế cá nhân'], ['id_number', 'số CCCD'], ['id_issued_date', 'ngày cấp CCCD'], ['id_issued_place', 'nơi cấp CCCD'],
      ['bank_holder', 'tên tài khoản'], ['bank_account', 'số tài khoản'], ['bank_name', 'ngân hàng']].filter(function(f) { return !p[f[0]]; }).map(function(f) { return f[1]; });
    if (!o.title) list.push('tên dịch vụ');
    if (o.items.some(function(i) { return !i.progress; })) list.push('tiến độ dự kiến');
    if (o.items.some(function(i) { return !i.deliverable; })) list.push('sản phẩm bàn giao');
    return list;
  }

  // Biên bản nghiệm thu: chưa có mẫu công ty, đang là bản tạm
  function freelancerDocHtml(o, p, d) {
    if (activePreviewDocType === 'vendor_contract') return freelancerContractHtml(o, p);
    var done = d.items.map(function(x) {
      var item = o.items.find(function(i) { return i.id === x.item_id; });
      return { name: item.name, unit: item.unit, quantity: x.quantity, unit_price: item.unit_price, vat_rate: item.vat_rate };
    });
    var total = orderTotals(done).sub;
    return docNation('BIÊN BẢN NGHIỆM THU', 'Đợt ' + (o.deliveries.indexOf(d) + 1) + ' — theo hợp đồng dịch vụ số ' + esc(o.code)) +
      docP('Hôm nay, ' + docDay(d.delivery_date) + ', chúng tôi gồm:') + freelancerParties(p) +
      docTable(['STT', 'Công việc', 'ĐVT', 'Số lượng', 'Đơn giá', 'Thành tiền'], done.map(function(i, k) {
        return [k + 1, esc(i.name), esc(i.unit), i.quantity, i.unit_price, Math.round(i.quantity * i.unit_price)];
      })) + docP('<strong>Giá trị nghiệm thu: ' + docMoney(total) + pitText(done) + '</strong>') +
      docP('Bên A xác nhận Bên B đã hoàn thành khối lượng công việc trên, đạt yêu cầu. Biên bản lập thành 02 bản, mỗi Bên giữ 01 bản.') +
      docSign(['ĐẠI DIỆN BÊN A', 'ĐẠI DIỆN BÊN B']);
  }
  </script>`;
