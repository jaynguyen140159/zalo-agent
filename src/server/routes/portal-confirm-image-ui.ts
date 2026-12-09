// Vẽ ảnh xác nhận chỉnh sửa/đơn hàng bằng canvas để gửi vào nhóm Zalo (tải về hoặc sao chép). Tránh dấu backslash trong script.
export const CONFIRM_IMAGE_SCRIPT = `<script>
  var confirmCanvas = null;

  function confirmWrap(ctx, text, maxWidth) {
    var words = String(text || '').split(' '), lines = [], line = '';
    words.forEach(function(word) {
      var test = line ? line + ' ' + word : word;
      if (line && ctx.measureText(test).width > maxWidth) { lines.push(line); line = word; } else { line = test; }
    });
    if (line) lines.push(line);
    return lines.length ? lines : [''];
  }

  // spec: { title, meta:[[nhãn, giá trị]], changes:[{name, fields:[{label, from, to}]}], tableTitle, rows:[{name, notes, unit, quantity, unit_price}], totals:[[nhãn, giá trị]], note }
  function drawConfirmImage(spec, ctx, W, dry) {
    var PAD = 48, y = 0, GOLD = '#C9A24B', INK = '#17150F', MUTED = '#7A7468';
    var font = function(size, weight) { ctx.font = (weight || 400) + ' ' + size + 'px Helvetica Neue, Arial, sans-serif'; };
    var text = function(t, x, yy, color, align) { ctx.fillStyle = color; ctx.textAlign = align || 'left'; if (!dry) ctx.fillText(t, x, yy); };
    var rect = function(x, yy, w, h, color) { ctx.fillStyle = color; if (!dry) ctx.fillRect(x, yy, w, h); };
    var vnd = function(n) { return Math.round(Number(n) || 0).toLocaleString('vi-VN'); };
    ctx.textBaseline = 'alphabetic';

    rect(0, 0, W, 132, INK);
    font(20, 700); text('KHỞI MINH', PAD, 46, GOLD);
    font(36, 700); text(spec.title, PAD, 98, '#FFFFFF');
    y = 132 + 40;

    (spec.meta || []).forEach(function(pair) {
      font(21, 400); text(pair[0], PAD, y, MUTED);
      font(22, 600);
      var lines = confirmWrap(ctx, pair[1], W - PAD * 2 - 230);
      lines.forEach(function(l, i) { text(l, PAD + 230, y + i * 30, INK); });
      y += Math.max(1, lines.length) * 30 + 6;
    });
    y += 14;

    if ((spec.changes || []).length) {
      rect(PAD, y, W - PAD * 2, 2, GOLD); y += 38;
      font(22, 700); text('NỘI DUNG CHỈNH SỬA', PAD, y, INK); y += 20;
      spec.changes.forEach(function(change) {
        y += 14;
        rect(PAD, y, 6, 34, GOLD);
        font(24, 700);
        confirmWrap(ctx, change.name, W - PAD * 2 - 24).forEach(function(l) { text(l, PAD + 20, y + 26, INK); y += 34; });
        change.fields.forEach(function(f) {
          y += 8;
          font(21, 400); text(f.label, PAD + 20, y + 22, MUTED);
          var x = PAD + 190, maxW = (W - PAD - x - 60) / 2;
          font(22, 400);
          var from = confirmWrap(ctx, f.from || '(trống)', maxW), to = confirmWrap(ctx, f.to || '(trống)', maxW);
          from.forEach(function(l, i) {
            text(l, x, y + 22 + i * 30, MUTED);
            if (!dry) { ctx.fillRect(x, y + 14 + i * 30, ctx.measureText(l).width, 1.5); }
          });
          text('→', x + maxW + 8, y + 22, GOLD);
          font(22, 700);
          to.forEach(function(l, i) { text(l, x + maxW + 50, y + 22 + i * 30, '#1F7A4D'); });
          y += Math.max(from.length, to.length) * 30;
        });
        y += 10;
      });
      y += 10;
    }

    if ((spec.rows || []).length) {
      rect(PAD, y, W - PAD * 2, 2, GOLD); y += 38;
      font(22, 700); text(spec.tableTitle || 'DANH MỤC', PAD, y, INK); y += 24;
      var cols = { idx: PAD + 10, name: PAD + 70, unit: W - PAD - 330, qty: W - PAD - 160, price: W - PAD - 10 };
      rect(PAD, y, W - PAD * 2, 44, '#F2EFE7');
      font(18, 700);
      text('STT', cols.idx, y + 29, MUTED); text('HẠNG MỤC / QUY CÁCH', cols.name, y + 29, MUTED);
      text('ĐVT', cols.unit, y + 29, MUTED); text('SL', cols.qty, y + 29, MUTED, 'right'); text('ĐƠN GIÁ', cols.price, y + 29, MUTED, 'right');
      y += 44;
      spec.rows.forEach(function(r, i) {
        font(22, 600);
        var nameLines = confirmWrap(ctx, r.name, cols.unit - cols.name - 20);
        font(19, 400);
        var noteLines = r.notes ? confirmWrap(ctx, r.notes, cols.unit - cols.name - 20) : [];
        var h = nameLines.length * 30 + noteLines.length * 26 + 22;
        font(22, 400); text(String(i + 1), cols.idx, y + 32, INK);
        font(22, 600); nameLines.forEach(function(l, k) { text(l, cols.name, y + 32 + k * 30, INK); });
        font(19, 400); noteLines.forEach(function(l, k) { text(l, cols.name, y + 32 + nameLines.length * 30 + k * 26 - 4, MUTED); });
        font(22, 400);
        text(r.unit || '', cols.unit, y + 32, INK);
        text(Number(r.quantity || 0).toLocaleString('vi-VN'), cols.qty, y + 32, INK, 'right');
        text(vnd(r.unit_price), cols.price, y + 32, INK, 'right');
        y += h;
        rect(PAD, y, W - PAD * 2, 1, '#E4E0D5');
      });
      y += 10;
    }

    (spec.totals || []).forEach(function(pair) {
      y += 34;
      font(22, 400); text(pair[0], W - PAD - 260, y, MUTED, 'right');
      font(24, 700); text(pair[1], W - PAD - 10, y, INK, 'right');
    });

    y += 44;
    font(20, 400);
    confirmWrap(ctx, spec.note || 'Vui lòng phản hồi xác nhận nội dung trên để Khởi Minh triển khai.', W - PAD * 2).forEach(function(l) {
      text(l, PAD, y, MUTED); y += 28;
    });
    y += 30;
    return y;
  }

  function makeConfirmCanvas(spec) {
    var W = 1080, scale = 2;
    var probe = document.createElement('canvas').getContext('2d');
    var H = drawConfirmImage(spec, probe, W, true);
    var canvas = document.createElement('canvas');
    canvas.width = W * scale; canvas.height = H * scale;
    var ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H);
    drawConfirmImage(spec, ctx, W, false);
    return canvas;
  }

  function showConfirmImage(spec, fileName) {
    confirmCanvas = makeConfirmCanvas(spec);
    window.__confirmFileName = fileName || 'xac-nhan';
    var box = document.getElementById('vendor-modal-box');
    box.style.maxWidth = '760px';
    box.innerHTML = '<div class="section-head"><div class="section-title">Ảnh xác nhận gửi nhóm Zalo</div></div>' +
      '<div style="border:1px solid var(--border); max-height:62vh; overflow:auto;"><img alt="Ảnh xác nhận" style="width:100%; display:block;" src="' + confirmCanvas.toDataURL('image/png') + '"></div>' +
      '<div style="display:flex; gap:8px; justify-content:flex-end; margin-top:12px;"><button class="btn" onclick="closeVendorModal()">Đóng</button>' +
      '<button class="btn btn-soft" onclick="copyConfirmImage()">Sao chép ảnh</button>' +
      '<button class="btn btn-primary" onclick="downloadConfirmImage()">Tải ảnh (.png)</button></div>' +
      '<div class="section-hint" style="margin-top:8px;">Sao chép rồi dán (Ctrl/Cmd + V) vào nhóm Zalo, hoặc tải ảnh về và gửi.</div>';
    document.getElementById('vendor-modal').style.display = 'flex';
  }
  function downloadConfirmImage() {
    var a = document.createElement('a');
    a.href = confirmCanvas.toDataURL('image/png');
    a.download = window.__confirmFileName + '.png';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  }
  function copyConfirmImage() {
    confirmCanvas.toBlob(function(blob) {
      if (!navigator.clipboard || !window.ClipboardItem) return showToast('Trình duyệt không cho sao chép ảnh, hãy dùng Tải ảnh', true);
      navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]).then(
        function() { showToast('Đã sao chép ảnh, dán vào nhóm Zalo'); },
        function() { showToast('Không sao chép được, hãy dùng Tải ảnh', true); }
      );
    }, 'image/png');
  }
  </script>`;
