// Minimal local whiteboard. Production: swap for Excalidraw/tldraw with realtime sync.
(function () {
  var canvas = document.getElementById('wb-canvas');
  if (!canvas) return;

  var ctx = canvas.getContext('2d');
  var color = document.getElementById('wb-color');
  var size = document.getElementById('wb-size');
  var clearBtn = document.getElementById('wb-clear');
  var saveBtn = document.getElementById('wb-save');
  var tool = 'pen';
  var drawing = false;
  var last = null;

  function resize() {
    var rect = canvas.getBoundingClientRect();
    var dpr = window.devicePixelRatio || 1;
    var snapshot = null;
    if (canvas.width && canvas.height) {
      snapshot = document.createElement('canvas');
      snapshot.width = canvas.width;
      snapshot.height = canvas.height;
      snapshot.getContext('2d').drawImage(canvas, 0, 0);
    }
    canvas.width = Math.floor(rect.width * dpr);
    canvas.height = Math.floor(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, rect.width, rect.height);
    if (snapshot) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(snapshot, 0, 0, canvas.width / dpr, canvas.height / dpr);
      ctx.restore();
    }
  }

  function pos(e) {
    var r = canvas.getBoundingClientRect();
    var p = e.touches ? e.touches[0] : e;
    return { x: p.clientX - r.left, y: p.clientY - r.top };
  }

  function start(e) {
    e.preventDefault();
    drawing = true;
    last = pos(e);
    draw(last, last);
  }

  function move(e) {
    if (!drawing) return;
    e.preventDefault();
    var p = pos(e);
    draw(last, p);
    last = p;
  }

  function end(e) {
    if (e) e.preventDefault();
    drawing = false;
    last = null;
  }

  function draw(from, to) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color.value;
    ctx.lineWidth = Number(size.value) * (tool === 'eraser' ? 2.5 : 1);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
  }

  document.querySelectorAll('[data-tool]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      tool = btn.getAttribute('data-tool');
      document.querySelectorAll('[data-tool]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
      btn.setAttribute('aria-pressed', 'true');
    });
  });

  clearBtn.addEventListener('click', function () {
    var r = canvas.getBoundingClientRect();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, r.width, r.height);
  });

  saveBtn.addEventListener('click', function () {
    var a = document.createElement('a');
    a.download = 'whiteboard.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  });

  canvas.addEventListener('mousedown', start);
  canvas.addEventListener('mousemove', move);
  window.addEventListener('mouseup', end);
  canvas.addEventListener('touchstart', start, { passive: false });
  canvas.addEventListener('touchmove', move, { passive: false });
  canvas.addEventListener('touchend', end);
  window.addEventListener('resize', resize);

  resize();
})();
