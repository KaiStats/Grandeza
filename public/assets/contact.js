/* Grandeza contact form. Maya's server stores the request and the texting consent.
   The form appears only once that server has sent the consent wording; until then
   the page shows the email address. */
(function () {
  "use strict";
  var URL_ = "https://maya.grandeza.io/contact/grandeza";
  var form = document.getElementById("contact"), said = form.querySelector(".said"), send = form.querySelector("button");
  var phone = form.elements.phone, email = form.elements.email, texts = form.elements.texts;

  fetch(URL_).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    if (!d || !d.textsLabel) return;
    document.getElementById("c-texts-label").textContent = d.textsLabel; // saved word for word as the consent
    form.hidden = false;
  }).catch(function () {});

  function check() {
    phone.setCustomValidity(texts.checked && !phone.value.trim() ? "Add your mobile number, or untick the box about texts." : "");
    email.setCustomValidity(!email.value.trim() && !phone.value.trim() ? "Add an email or a mobile number so we can reply." : "");
  }
  form.addEventListener("input", check);
  send.addEventListener("click", check);

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    send.disabled = true; said.textContent = "Sending…";
    fetch(URL_, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: form.elements.name.value.trim(), phone: phone.value.trim(), email: email.value.trim(), message: form.elements.message.value.trim(), texts: texts.checked, page: location.href })
    }).then(function (r) {
      return r.json().then(function (d) {
        said.textContent = d.message || "That didn’t send. Please email Kai@grandeza.io.";
        if (r.ok) form.reset();
      });
    }).catch(function () {
      said.textContent = "That didn’t send. Please email Kai@grandeza.io.";
    }).then(function () { send.disabled = false; });
  });
})();
