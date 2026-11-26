// Venox — CARF self-certification form: conditional sections and repeatable rows.
(function () {
  "use strict";

  var form = document.getElementById("carf-form");
  if (!form) return;

  function checkedValue(name) {
    var input = form.querySelector('input[name="' + name + '"]:checked');
    return input ? input.value : "";
  }

  // An element with data-show-when="name=value" shows only when that radio is
  // checked; "name=*" shows once any option is checked. Hidden sections are
  // disabled so their required fields don't block submission.
  function isShown(el) {
    var rule = el.getAttribute("data-show-when").split("=");
    var value = checkedValue(rule[0]);
    var match = rule[1] === "*" ? value !== "" : value === rule[1];
    var parent = el.parentElement && el.parentElement.closest("[data-show-when]");
    return match && (!parent || isShown(parent));
  }

  function setEnabled(el, enabled) {
    el.querySelectorAll("input, select, textarea, button").forEach(function (field) {
      field.disabled = !enabled;
    });
  }

  function update() {
    form.querySelectorAll("[data-show-when]").forEach(function (el) {
      var shown = isShown(el);
      el.hidden = !shown;
      setEnabled(el, shown);
    });
    // Nested sections re-enable correctly once their parent is shown.
    form.querySelectorAll("[data-show-when]:not([hidden]) [data-show-when][hidden]").forEach(function (el) {
      setEnabled(el, false);
    });
    renumber();
  }

  // Number the visible sections 1, 2, 3… in order.
  function renumber() {
    var n = 0;
    form.querySelectorAll(":scope > fieldset").forEach(function (fs) {
      if (fs.hidden) return;
      n += 1;
      var legend = fs.querySelector("legend");
      legend.innerHTML = legend.innerHTML.replace(/^(<span[^>]*>)?\d+(<\/span>)?\./, n + ".");
    });
  }

  // Repeatable rows (tax residences, controlling persons).
  function renumberRepeat(container) {
    container.querySelectorAll(".repeat-item").forEach(function (item, i) {
      var h = item.querySelector("h4");
      h.textContent = h.textContent.replace(/\d+$/, String(i + 1));
    });
  }

  form.addEventListener("click", function (event) {
    var add = event.target.closest("[data-add]");
    if (add) {
      var key = add.getAttribute("data-add");
      var container = form.querySelector('[data-repeat="' + key + '"]');
      var template = form.querySelector('template[data-template="' + key + '"]');
      var counter = parseInt(container.getAttribute("data-next") || "2", 10);
      var html = template.innerHTML.replace(/__n__/g, String(counter));
      container.insertAdjacentHTML("beforeend", html);
      container.setAttribute("data-next", String(counter + 1));
      renumberRepeat(container);
      var last = container.lastElementChild.querySelector("input, select, textarea");
      if (last) last.focus();
      return;
    }
    var remove = event.target.closest("[data-remove]");
    if (remove) {
      var item = remove.closest(".repeat-item");
      var parent = item.parentElement;
      item.remove();
      renumberRepeat(parent);
    }
  });

  form.addEventListener("change", function (event) {
    if (event.target.type === "radio") update();
  });

  var dateField = document.getElementById("decl_date");
  if (dateField && !dateField.value) dateField.value = new Date().toISOString().slice(0, 10);

  update();
})();
