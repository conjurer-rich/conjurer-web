// Engineering capacity calculator (homepage).
// Illustrative only: shows potential capacity, never a guaranteed saving.
(function () {
  var form = document.querySelector('[data-calc]');
  if (!form) return;

  var HOURS_PER_DAY = 7.5;
  var HOURS_PER_WEEK = 37.5;

  var fmt = function (n) { return Math.round(n).toLocaleString('en-GB'); };
  var val = function (name) { return Number(form.elements[name].value); };
  var show = function (key, text) {
    document.querySelectorAll('[data-calc-out="' + key + '"]').forEach(function (el) { el.textContent = text; });
  };

  function update() {
    var engineers = val('engineers');
    var hours = val('hours');
    var cost = val('cost');
    var weeks = val('weeks');
    var share = val('share');

    var recovered = engineers * hours * weeks;
    var hourlyCost = cost / (weeks * HOURS_PER_WEEK);
    var value = recovered * (share / 100) * hourlyCost;

    show('engineers', engineers);
    show('hours', hours + ' h');
    show('cost', '£' + fmt(cost));
    show('weeks', weeks);
    show('share', share + '%');
    show('recovered', fmt(recovered));
    show('days', fmt(recovered / HOURS_PER_DAY));
    show('value', '£' + fmt(value));
  }

  form.addEventListener('input', update);
  update();
})();
