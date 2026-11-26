// Venox — shared behaviour: mobile nav and Formspree form submission.
(function () {
  "use strict";

  // Mobile navigation toggle
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // Submit forms to Formspree without leaving the page. Without JS the
  // form posts normally and Formspree shows its own thank-you page.
  var MESSAGES = {
    enquiry: "Thank you. Your enquiry has been sent, and a member of the team will be in touch.",
    carf: "Thank you. Your self-certification has been submitted. Our compliance team will check it against your onboarding records and contact you if anything is missing."
  };

  document.querySelectorAll("form.js-ajax-form").forEach(function (form) {
    var status = form.querySelector(".form-status");
    var button = form.querySelector('button[type="submit"]');

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;

      var label = button ? button.textContent : "";
      if (button) { button.disabled = true; button.textContent = "Sending…"; }
      status.hidden = true;
      status.className = "form-status";

      fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" }
      })
        .then(function (response) {
          if (!response.ok) throw new Error("HTTP " + response.status);
          var kind = (form.querySelector('input[name="form"]') || {}).value;
          Array.prototype.forEach.call(form.children, function (child) {
            if (child !== status) child.hidden = true;
          });
          status.textContent = MESSAGES[kind] || "Thank you. Your form has been sent.";
          status.classList.add("is-ok");
          status.hidden = false;
          status.scrollIntoView({ behavior: "smooth", block: "center" });
        })
        .catch(function () {
          status.textContent = "Sorry, something went wrong and your form wasn't sent. Please try again, or email compliance@inv.es.";
          status.classList.add("is-error");
          status.hidden = false;
          if (button) { button.disabled = false; button.textContent = label; }
        });
    });
  });
})();
