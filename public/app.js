// Progressive enhancement only — the app works without JS.
(function () {
  var nav = document.getElementById('site-nav');
  var toggle = document.querySelector('.nav-toggle');

  if (nav && toggle) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('.nav-links a').forEach(function (a) {
      a.addEventListener('click', function () { nav.classList.remove('open'); });
    });
  }

  // Simple client-side filter for the student list.
  var search = document.getElementById('student-search');
  if (search) {
    search.addEventListener('input', function () {
      var q = search.value.trim().toLowerCase();
      document.querySelectorAll('[data-student-row]').forEach(function (row) {
        var haystack = row.getAttribute('data-search') || '';
        row.classList.toggle('hide', q.length > 0 && haystack.indexOf(q) === -1);
      });
    });
  }

  // Label table cells from their headers so small screens can turn each row
  // into a readable card (see .table-wrap.is-stacked in styles.css).
  document.querySelectorAll('.table-wrap table').forEach(function (table) {
    var headers = [];
    table.querySelectorAll('thead th').forEach(function (th) {
      headers.push(th.textContent.trim());
    });
    var rows = table.querySelectorAll('tbody tr');
    if (!rows.length) return;
    rows.forEach(function (row) {
      var cells = row.children;
      for (var i = 0; i < cells.length; i++) {
        var label = headers[i] || '';
        if (!label && i === cells.length - 1) label = 'Actions';
        if (label) cells[i].setAttribute('data-label', label);
      }
    });
    var wrap = table.closest('.table-wrap');
    if (wrap) wrap.classList.add('is-stacked');
  });
})();
