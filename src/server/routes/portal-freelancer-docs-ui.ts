// Hợp đồng dịch vụ freelancer theo đúng mẫu công ty (file "HĐ KM x ... .docx") và biên bản nghiệm thu.
// Câu chữ giữ nguyên mẫu; chỉ thông tin hai bên, công việc và giá trị được điền từ hồ sơ. Tránh dấu backslash.
export const FREELANCER_DOCS_SCRIPT = `<script>
  function docP(t) { return '<p style="margin:3px 0;text-align:justify;">' + t + '</p>'; }
  function docArticle(t) { return '<p style="margin:10px 0 4px;font-weight:bold;">' + t + '</p>'; }
  // Đánh số khoản "6.1.", "6.2." như mẫu
  function docClauses(article, list) { return list.map(function(t, k) { return docP(article + '.' + (k + 1) + '. ' + t); }).join(''); }
  function docList(list) { return list.map(function(t) { return docP('- ' + t); }).join(''); }
  function docMoney(n) { return vendorQty(n) + ' VNĐ (Bằng chữ: ' + vndToVietnameseWords(n) + ')'; }

  function freelancerParties(p) {
    return '<p style="margin:10px 0 2px;font-weight:bold;">BÊN A: ' + esc(KM_PARTY.name) + '</p>' + docP('(Khoi Minh CST)') +
      docP('Đại diện: Ông ' + esc(KM_PARTY.representative) + ' &nbsp; Chức vụ: Tổng Giám đốc') +
      docP('Địa chỉ trụ sở chính: Tầng 6, Toà nhà ICON 4, số 243A Đê La Thành, Phường Láng, Thành phố Hà Nội, Việt Nam.') +
      docP('Điện Thoại: 0906.251.666 &nbsp; Mã số thuế: ' + KM_PARTY.tax_code) +
      docP('Số tài khoản: ' + KM_PARTY.bank_account) + docP('Tại: Ngân Hàng TMCP Quân Đội, Chi nhánh Hoàn Kiếm') +
      '<p style="margin:10px 0 2px;font-weight:bold;">BÊN B: ' + esc(String(p.name).toUpperCase()) + '</p>' +
      docP('Địa chỉ: ' + docBlank(p.address)) + docP('Mã số thuế cá nhân: ' + docBlank(p.tax_code)) +
      docP('Số CCCD: ' + docBlank(p.id_number) + ' &nbsp; Cấp ngày ' + docBlank(p.id_issued_date)) + docP('Tại ' + docBlank(p.id_issued_place)) +
      docP('Thông tin tài khoản:') + freelancerBank(p);
  }
  function freelancerBank(p) {
    return docP('Tên tài khoản: ' + docBlank(p.bank_holder)) + docP('Số tài khoản: ' + docBlank(p.bank_account)) + docP('Tại: ' + docBlank(p.bank_name));
  }
  function pitText(items) {
    var rates = items.map(function(i) { return i.vat_rate; }).filter(function(r, k, all) { return all.indexOf(r) === k; });
    return rates.length === 1 && rates[0] > 0 ? ' - đã bao gồm thuế thu nhập cá nhân ' + vendorQty(rates[0]) + '%' : ' - đã bao gồm thuế thu nhập cá nhân';
  }
  function workTable(items) {
    return docTable(['STT', 'MÔ TẢ CÔNG VIỆC', 'TIẾN ĐỘ DỰ KIẾN', 'SẢN PHẨM BÀN GIAO'], items.map(function(i, k) {
      return [k + 1, esc(i.name), docBlank(i.progress), docBlank(i.deliverable)];
    }));
  }

  function freelancerContractHtml(o, p) {
    var total = orderTotals(o.items).sub;
    var first = Math.round(total / 2);
    var service = docBlank(o.title);
    return '<div style="text-align:center;font-weight:bold;white-space:nowrap;">CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>' +
      '<div style="text-align:center;font-weight:bold;">Độc lập - Tự do - Hạnh phúc</div><div style="text-align:center;">-----o0o-----</div>' +
      '<div style="text-align:center;font-weight:bold;font-size:16pt;margin-top:14px;">HỢP ĐỒNG DỊCH VỤ</div>' +
      '<div style="text-align:center;font-weight:bold;">Cung cấp Dịch vụ ' + service + '</div>' +
      '<div style="text-align:center;font-weight:bold;margin-bottom:14px;">Số: ' + esc(o.code) + '</div>' +
      docP('<em>Căn cứ Luật Dân sự số 91/2015/QH13 được Quốc hội nước Cộng hòa xã hội chủ nghĩa Việt Nam khóa XIII, kỳ họp thứ 10 thông qua ngày 24/11/2015, có hiệu lực từ ngày 01/01/2017.</em>') +
      docP('<em>Căn cứ Luật Thương mại số 36/2005/QH11 được Quốc hội khóa 11 thông qua ngày 14/06/2005, có hiệu lực từ ngày 01/01/2006.</em>') +
      docP('<em>Căn cứ vào nhu cầu và khả năng đáp ứng nhu cầu của mỗi Bên.</em>') +
      docP('Hôm nay, ' + docDay(o.order_date) + ', tại ........................, chúng tôi gồm:') + freelancerParties(p) +
      docP('Bên A và Bên B sau đây được gọi riêng là “mỗi Bên” và gọi chung là “các Bên” hoặc “Hai bên”.') +
      docP('Sau khi trao đổi, bàn bạc hai Bên cùng thống nhất ký kết Hợp đồng Dịch vụ này (sau đây gọi là “Hợp đồng”) với các điều khoản cụ thể như sau:') +

      docArticle('Điều 1: Nội dung Hợp Đồng') +
      docP('Bên A đồng ý sử dụng dịch vụ, Bên B đồng ý nhận thực hiện dịch vụ “' + service + '”, triển khai công việc theo từng giai đoạn được quy định chi tiết tại Điều 2 của Hợp đồng.') +

      docArticle('Điều 2: Chi tiết dịch vụ, giá trị hợp đồng') +
      docP('2.1. Nội dung công việc cụ thể của từng Giai đoạn, Sản phẩm bàn giao kết quả công việc tương ứng và thời gian làm việc dự kiến được quy định chi tiết như sau:') +
      workTable(o.items) + docP('2.2. Tổng giá trị Hợp đồng:') +
      docP('<strong>Tổng giá trị Hợp đồng: ' + docMoney(total) + pitText(o.items) + '</strong>') +
      docP('Trong trường hợp này, Bên B là người kê khai và nộp thuế thu nhập cá nhân.') +

      docArticle('Điều 3: Giai đoạn và phương thức thanh toán') + docP('3.1. Giai đoạn thanh toán:') +
      docP('Giai đoạn 1: Bên A thanh toán cho Bên B 50% giá trị của Hợp đồng với giá trị tương đương là: ' + docMoney(first) + ' ngay khi hợp đồng được ký kết') +
      docP('Giai đoạn 2: Bên A thanh toán cho Bên B 50% giá trị còn lại của Hợp đồng tương đương: ' + docMoney(total - first) + ' trong vòng 05 (năm) ngày làm việc sau khi nghiệm thu sản phẩm.') +
      docP('3.2. Hồ sơ thanh toán:') + docP('+ Bộ sản phẩm của Hợp đồng được quy định tại Điều 5 của Hợp đồng này.') +
      docP('3.3. Hình thức thanh toán: Thanh toán bằng chuyển khoản vào tài khoản của Bên B') + freelancerBank(p) +

      docArticle('Điều 4: Thời gian thực hiện Dịch vụ') +
      docP('Bên B sẽ thực hiện các dịch vụ tại Điều 2.1 với chi tiết nội dung và tiến độ triển khai được quy định tại các Phụ lục Hợp đồng.') +

      docArticle('Điều 5. Sản Phẩm của Hợp Đồng') + docP('Bên B bàn giao cho Bên A các sản phẩm, cụ thể như sau:') +
      docList(o.items.map(function(i) { return esc(i.name) + ': ' + docBlank(i.deliverable); })) +

      docArticle('Điều 6: Quyền và nghĩa vụ của Bên A') + docClauses(6, [
        'Cung cấp đầy đủ tài liệu, yêu cầu có liên quan đến công việc được quy định trong hợp đồng cho Bên B.',
        'Hợp tác thường xuyên và chỉ định cán bộ chuyên trách trong việc giám sát, liên lạc, hướng dẫn, hỗ trợ giải quyết công việc và các vấn đề phát sinh (nếu có) cùng với Bên B trong quá trình thực hiện Hợp đồng.',
        'Kiểm tra sản phẩm trước khi ký nhận Biên bản bàn giao, nghiệm thu. Đồng thời kiểm duyệt toàn bộ các nội dung trước khi Bên B và các đối tác của Bên B đăng tải lên mạng xã hội.',
        'Thanh toán cho Bên B đầy đủ và đúng phương thức theo quy định tại Điều 3 của Hợp đồng này và các Phụ lục hợp đồng.',
        'Phúc đáp bằng văn bản các yêu cầu hoặc đề nghị của Bên B trong vòng 03 (ba) ngày làm việc kể từ khi nhận được yêu cầu bằng văn bản của Bên B.'
      ]) +
      docArticle('Điều 7: Quyền và nghĩa vụ của Bên B') + docClauses(7, [
        'Chịu trách nhiệm tư vấn, xây dựng, triển khai các hạng mục công việc theo đúng quy định của Hợp đồng.',
        'Bên B có trách nhiệm thông báo ngay lập tức cho Bên A trong trường hợp thông tin, tài liệu không đầy đủ, phương tiện không đảm bảo để hoàn thành việc cung ứng dịch vụ.',
        'Hoàn thành đúng tiến độ các dịch vụ và bàn giao sản phẩm theo quy định của Hợp đồng.',
        'Phúc đáp bằng văn bản các yêu cầu hoặc đề nghị của Bên A trong vòng 03 (ba) ngày làm việc kể từ khi nhận được yêu cầu của Bên A.'
      ]) +
      docArticle('Điều 8: Vi phạm và bồi thường thiệt hại Hợp đồng') + docClauses(8, [
        'Nếu Bên nào không thực hiện hoặc thực hiện không đúng, không đầy đủ bất kỳ nghĩa vụ nào của Hợp đồng thì được xem là vi phạm Hợp đồng.',
        'Nếu một Bên vi phạm Hợp đồng, Bên bị vi phạm sẽ gửi thông báo bằng văn bản đến Bên vi phạm mô tả tính chất và phạm vi của vi phạm và yêu cầu Bên vi phạm, bằng chi phí của Bên vi phạm sửa chữa vi phạm trong một khoảng thời gian hợp lý được xác định trong thông báo. Nếu Bên vi phạm không sửa chữa hoặc sửa chữa không đúng yêu cầu đối với các vi phạm trong thời gian đã được xác định trong thông báo, Bên còn lại có quyền yêu cầu Bên vi phạm chịu phạt 8% giá trị Hợp đồng/phần nghĩa vụ vi phạm và bồi thường thiệt hại xảy ra (nếu có) theo quy định tại Điều này.',
        'Bên vi phạm Hợp đồng có trách nhiệm bồi thường toàn bộ thiệt hại phát sinh từ việc vi phạm cho Bên còn lại.'
      ]) +
      docArticle('Điều 9: Sở hữu trí tuệ') +
      docP('Tất cả các Quyền Sở hữu trí tuệ đối với Tài liệu và Sản Phẩm được hình thành, tạo ra hoặc sáng tạo trong suốt thời hạn của Hợp đồng này, dù riêng rẽ hoặc kết hợp với các Bên khác sẽ thuộc quyền sở hữu độc quyền của Bên A trong mọi trường hợp (“Tài sản sở hữu trí tuệ”). Bên B cam kết không sử dụng Tài sản sở hữu trí tuệ ngoài phạm vi thực hiện Hợp đồng này, trường hợp vi phạm Bên B phải bồi thường mọi thiệt hại xảy ra cho Bên A.') +

      docArticle('Điều 10: Bảo mật thông tin') + docClauses(10, [
        'Bí mật kinh doanh và tài sản sở hữu trí tuệ: Được hiểu là các thông tin, tài liệu, ý tưởng thiết kế, kinh doanh,… thể hiện hoặc lưu trữ dưới các dạng như văn bản, file máy tính, thư điện tử, hình ảnh, mã code phần mềm tin học hoặc hình thức khác mà mỗi Bên có được và thuộc quyền sở hữu hợp pháp của mình.',
        'Thông tin bảo mật: Là những thông tin thuộc Bí mật kinh doanh và Tài sản sở hữu trí tuệ nêu tại Khoản 1 Điều này mà các Bên biết hoặc tiếp cận được trong quá trình thực hiện Hợp đồng. Các Bên có trách nhiệm và cam kết bảo mật, không cung cấp cho Bên thứ ba hoặc sử dụng thông tin bảo mật vì bất kỳ lý do gì, trừ trường hợp có được sự đồng ý bằng văn bản của Bên còn lại.',
        'Người được phép nắm giữ thông tin bảo mật: Là những người tham gia trực tiếp hay gián tiếp vào việc thực hiện Hợp đồng. Và các Bên thống nhất rằng thỏa thuận này còn được áp dụng cho tất cả các nhân viên của cả các Bên, không phải là “Người được phép nắm giữ thông tin bảo mật”, nhưng vì lý do nào đó có thể biết hoặc tiếp cận được “Thông tin bảo mật”.',
        'Trong quá trình hợp tác, các Bên cam kết thực hiện nghiêm túc những nội dung sau đây:'
      ]) + docList([
        'Bảo mật toàn bộ thông tin thuộc phạm vi hợp đồng này khi thực hiện Hợp đồng.',
        'Không tiết lộ các thông tin của Bên A cho bất kỳ Bên thứ ba nào.',
        'Không được phép sao chép, tạo mới các công việc hay sản phẩm dựa trên các thông tin có được thông qua quá trình hợp tác vì các mục đích cá nhân hoặc các mục đích khác ngoài phạm vi thực hiện Hợp đồng.',
        'Không được phép sao chép, cung cấp một phần hay toàn bộ thông tin bảo mật cho bất kỳ Bên thứ ba nào biết khi chưa có sự chấp thuận bằng văn bản của Bên A.',
        'Cam kết Người được phép nắm giữ thông tin bảo mật sẽ không tiết lộ thông tin bảo mật cho bất kỳ Bên thứ ba nào khác, trừ khi có yêu cầu của cơ quan chức năng hoặc được sự chấp thuận bằng văn bản của Bên A.',
        'Quyền sở hữu trí tuệ các sản phẩm là của Bên A cho dù đã đăng ký hoặc chưa đăng ký quyền sở hữu đều thuộc về Bên A. Nghiêm cấm mọi hành vi gây thất thoát, tổn thất hoặc sử dụng sai mục đích.',
        'Cam kết không vi phạm quyền sở hữu trí tuệ của nhau trong quá trình thực hiện Hợp đồng.'
      ]) +
      docArticle('Điều 11: Tạm đình chỉ Hợp Đồng') +
      docP('Đối với mỗi giai đoạn của Hợp Đồng, Bên A có quyền cho dừng công việc. Việc dừng tạm thời nhiệm vụ của Bên B có hiệu lực ngay khi Bên B nhận được thông báo bằng văn bản hoặc email và điện thoại của Bên A. Trong trường hợp đó, Bên A phải thanh toán cho Bên B giá trị các công việc mà Bên B đã thực hiện cho tới thời điểm đó.') +
      docP('Bên B sẽ chỉ thực hiện tiếp các nghĩa vụ của mình sau khi nhận được thông báo bằng văn bản hoặc email của Bên A về việc kết thúc thời kỳ tạm ngừng.') +

      docArticle('Điều 12: Chấm dứt Hợp Đồng trước hạn') + docP('12.1. Chấm dứt Hợp Đồng do vi phạm của một Bên:') +
      docP('Nếu một Bên trong các Bên không hoàn thành nghĩa vụ của mình, Bên kia có thể thông báo bằng văn bản hoặc email nêu rõ vi phạm đó và yêu cầu bên vi phạm hoàn thành nghĩa vụ đó.') +
      docP('Nếu trong vòng 07 (bảy) ngày sau khi nhận được thông báo, Bên vi phạm vẫn không tiến hành hoàn thành nghĩa vụ mà không có lý do xác đáng, Bên bị vi phạm có thể chấm dứt Hợp Đồng đồng thời thông báo cho Bên vi phạm bằng văn bản.') +
      docP('12.2. Chấm dứt Hợp Đồng do trường hợp bất khả kháng:') +
      docP('Trong trường hợp bất khả kháng xảy ra dẫn tới các Bên phải huỷ bỏ Hợp đồng này, phải có biên bản giữa các Bên xác nhận về các phần việc đã thực hiện.') +
      docP('Khi đó, Bên B sẽ được thanh toán cho toàn bộ phần việc trước khi bất khả kháng xảy ra. Trường hợp Bên A đã thanh toán nhưng công việc chưa được hoàn thành thì Bên B sẽ trả lại Bên A khoản tiền tương ứng những phần công việc đó.') +
      docP('12.3. Chấm dứt Hợp Đồng do hai Bên thỏa thuận:') +
      docP('Trường hợp hai Bên không đạt được sự thống nhất trong quá trình thực hiện Hợp Đồng, hai Bên sẽ cùng thỏa thuận để chấm dứt Hợp Đồng này.') +
      docP('12.4. Thanh toán khi chấm dứt Hợp Đồng:') +
      docP('Nếu xảy ra một trong những trường hợp phải chấm dứt Hợp đồng, một Bên có thể thông báo cho Bên kia về việc chấm dứt Hợp đồng trước 3 (ba) ngày.') +
      docP('Bên B phải chuyển các tài liệu mà mình đã thực hiện được tại thời điểm chấm dứt Hợp đồng cho Bên A.') +
      docP('Sớm nhất có thể sau khi thông báo chấm dứt Hợp đồng và không muộn hơn 7 (bảy) ngày sau đó, các Bên sẽ thảo luận và xác định giá trị của công việc và các tài liệu của Bên B đã thực hiện theo Hợp đồng. Trong vòng 7 (bảy) ngày sau khi xác định giá trị Hợp đồng tại thời điểm chấm dứt, Bên A sẽ thanh toán cho Bên B toàn bộ số tiền này hoặc Bên B sẽ trả lại Bên A giá trị tương ứng những phần công việc chưa thực hiện.') +

      docArticle('Điều 13: Bất khả kháng') + docClauses(13, [
        'Sự kiện bất khả kháng là sự kiện xảy ra mang tính khách quan và nằm ngoài tầm kiểm soát của các Bên như động đất, bão, lũ, lụt, lốc, sóng thần, lở đất, hoả hoạn, chiến tranh hoặc có nguy cơ xảy ra chiến tranh... và các thảm hoạ, dịch bệnh khác chưa lường hết được, sự thay đổi chính sách hoặc ngăn cấm của cơ quan có thẩm quyền của Việt Nam...',
        'Bên bị ảnh hưởng trực tiếp bởi các sự kiện bất khả kháng phải thông báo bằng văn bản hoặc email cho Bên kia trong vòng 07 (bảy) ngày kể từ ngày xảy ra sự kiện bất khả kháng. Các Bên có thể thỏa thuận để Bên bị ảnh hưởng bởi sự kiện bất khả kháng được quyền trì hoãn, kéo dài việc thực hiện nghĩa vụ trong một thời gian phù hợp hoặc áp dụng các biện pháp khắc phục khác phù hợp tình hình thực tế tại thời điểm đó.',
        'Các Bên được miễn trừ trách nhiệm trong việc không thực hiện nghĩa vụ hoặc chậm trễ thực hiện nghĩa vụ (trừ nghĩa vụ thanh toán) do các nguyên nhân bất khả kháng gây ra, trừ trường hợp Bên bị ảnh hưởng bởi sự kiện bất khả kháng vi phạm nghĩa vụ thông báo như quy định tại khoản 2 Điều này.',
        'Ngay sau khi kết thúc sự kiện bất khả kháng, các Bên có trách nhiệm tiếp tục thực hiện nghĩa vụ của mình theo thỏa thuận của Hợp Đồng nếu không có thỏa thuận khác.',
        'Trường hợp sự kiện bất khả kháng kéo dài từ 14 (mười bốn) ngày liên tiếp trở lên và dẫn đến việc Bên B chậm trễ hoặc không thể thực hiện nghĩa vụ bàn giao Sản Phẩm cho Bên A, thì Bên A có quyền chấm dứt Hợp Đồng mà không chịu phạt vi phạm và/hoặc bồi thường thiệt hại. Bên B sẽ hoàn trả cho Bên A tất cả những khoản thanh toán cho các Sản Phẩm chưa bàn giao.'
      ]) +
      docArticle('Điều 14: Hiệu lực Hợp Đồng') +
      docP('Hợp Đồng này có hiệu lực kể từ ngày hai Bên ký kết.') + docP('Bên B bắt đầu thực hiện công việc ngay khi Hợp Đồng có hiệu lực.') +
      docP('Hợp đồng này kết thúc trong các trường hợp sau:') + docList([
        'Khi hai Bên đã thực hiện đầy đủ các nghĩa vụ đã nêu trong Hợp đồng của mình và không còn tranh chấp gì giữa các Bên.',
        'Theo thoả thuận của các Bên.',
        'Chấm dứt Hợp đồng trước thời hạn theo Điều 12 của Hợp đồng này.'
      ]) +
      docArticle('Điều 15: Giải quyết tranh chấp') +
      docP('Trong trường hợp xảy ra tranh chấp Hợp Đồng thì các Bên cùng nhau thương lượng, giải quyết trên cơ sở bình đẳng và hợp tác lâu dài.') +
      docP('Trong trường hợp không đạt được thỏa thuận giữa các Bên, tranh chấp sẽ được giải quyết tại Tòa án có thẩm quyền theo quy định của pháp luật. Quyết định của Toà án là quyết định cuối cùng, các Bên phải nghiêm túc thực hiện.') +

      docArticle('Điều 16: Đầu mối liên lạc/ bàn giao hồ sơ và thông báo') +
      docP('Bên B có trách nhiệm báo cáo với Bên A trong quá trình thực hiện công việc được quy định tại Điều 1 và theo thời hạn được quy định tại Điều 4 của Hợp đồng này.') +
      docP('Trong trường hợp xảy ra tình huống khẩn cấp, Bên B báo cáo ngay với Bên A bằng điện thoại hoặc Email theo thông tin được quy định trong Hợp đồng để kịp thời xử lý.') +
      docP('Mọi thông báo hay thông tin được yêu cầu hay được phép chuyển tới bất kỳ Bên nào trong Hợp đồng này đều phải thảo bằng văn bản tiếng Việt và gửi tới địa chỉ Công ty hoặc bằng email của các Bên như đã nêu dưới đây:') +
      // File mẫu ghi đảo địa chỉ hai bên ở mục này; ở đây đặt đúng Bên A = Khởi Minh
      docArticle('Nếu gửi cho Bên A:') + docP('Địa chỉ VP giao dịch: Văn phòng Khởi Minh - Số 38 Hàng Bài, Q. Hoàn Kiếm, Hà Nội') +
      docP('Đầu mối liên lạc: ........................') + docP('Chức vụ: ........................') + docP('Điện thoại: ........................ &nbsp; Email: ........................') +
      docArticle('Nếu gửi cho Bên B:') + docP('Địa chỉ: ' + docBlank(p.address)) + docP('Đầu mối liên lạc: ' + esc(p.name)) +

      docArticle('Điều 17: Điều khoản chung') +
      docP('Hai Bên cam kết thực hiện nghiêm chỉnh các quy định tại Hợp Đồng này.') +
      docP('Các điều khoản và điều kiện của Hợp Đồng này tạo thành một thỏa thuận hoàn chỉnh giữa các Bên liên quan đến Hợp Đồng này và thay cho bất cứ thỏa thuận miệng hay văn bản nào trước đây giữa các Bên liên quan đến Hợp Đồng.') +
      docP('Trong quá trình thực hiện Hợp Đồng, bất kỳ sửa đổi hay bổ sung nào liên quan đến Hợp Đồng này sẽ chỉ có hiệu lực khi được lập thành văn bản và được sự đồng ý của hai Bên.') +
      docP('Hợp Đồng này được lập thành 04 (bốn) bản bằng Tiếng Việt có giá trị pháp lý như nhau, mỗi Bên giữ 02 (hai) bản.') +
      docSign(['ĐẠI DIỆN BÊN A', 'ĐẠI DIỆN BÊN B']);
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
