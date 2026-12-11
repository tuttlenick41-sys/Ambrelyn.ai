(function () {
  var config = window.WAITLIST_CONFIG || {};
  var form = document.getElementById("waitlist");
  var status = document.getElementById("status");
  var counter = document.getElementById("counter");
  var people = document.getElementById("people");
  var roster = [
    ["tmpl_mira", "Mira Ellison", "28"],
    ["tmpl_aoi", "Aoi Nakamura", "26"],
    ["tmpl_lena", "Lena Voss", "34"],
    ["tmpl_june", "June Calder", "31"],
    ["tmpl_kaede", "Kaede Mori", "29"],
    ["tmpl_yuna", "Yuna Shimizu", "27"],
    ["tmpl_elias", "Elias Ward", "33"],
    ["tmpl_haru", "Haru Ito", "28"],
    ["tmpl_nadine", "Nadine Pell", "30"],
    ["tmpl_sora", "Sora Hayashi", "26"],
    ["tmpl_jonah", "Jonah Hale", "32"],
    ["tmpl_ren", "Ren Okada", "27"],
    ["tmpl_avery", "Avery Quinn", "29"],
    ["tmpl_mio", "Mio Chen", "25"]
  ];

  function placeholder(name, index) {
    var letter = (name || "?").trim().charAt(0).toUpperCase();
    var hue = (index * 47 + 18) % 360;
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="240" viewBox="0 0 600 800">' +
      '<rect width="600" height="800" fill="hsl(' + hue + ' 28% 18%)"/>' +
      '<path d="M80 800 C140 560 180 520 300 520 C420 520 460 560 520 800 Z" fill="hsl(' + ((hue + 200) % 360) + ' 22% 32%)"/>' +
      '<circle cx="300" cy="300" r="118" fill="hsl(24 32% ' + (42 + (index % 5) * 4) + '%)"/>' +
      '<path d="M170 280 C180 150 240 120 300 120 C390 110 450 180 440 300 C400 240 360 210 300 214 C230 218 190 250 170 280 Z" fill="hsl(' + ((hue + 12) % 360) + ' 30% 16%)"/>' +
      '<text x="300" y="760" text-anchor="middle" fill="#f4efe8" font-family="Georgia, serif" font-size="28">' + letter + "</text></svg>";
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  roster.forEach(function (person, index) {
    var card = document.createElement("article");
    var img = document.createElement("img");
    var drawn = placeholder(person[1], index);
    var file = "companions/" + person[0] + ".webp";
    img.alt = "";
    img.width = 2;
    img.height = 3;
    img.decoding = "async";
    img.src = (window.PORTRAITS || {})[person[0]] || drawn;
    var name = document.createElement("strong");
    name.textContent = person[1];
    var age = document.createElement("span");
    age.className = "muted";
    age.textContent = person[2];
    card.appendChild(img);
    card.appendChild(name);
    card.appendChild(age);
    people.appendChild(card);
  });

  if (config.SITE_URL) {
    var root = String(config.SITE_URL).replace(/\/$/, "");
    var canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute("href", root + "/");
  }

  if (config.SHOW_COUNTER === true && config.COUNTER_ENDPOINT) {
    fetch(config.COUNTER_ENDPOINT)
      .then(function (response) { return response.json(); })
      .then(function (data) {
        var count = typeof data === "number" ? data : data && data.count;
        if (typeof count === "number") {
          counter.hidden = false;
          counter.textContent = count + " people on the list";
        }
      })
      .catch(function () {});
  }

  function selectedWho() {
    return Array.prototype.map
      .call(form.querySelectorAll('input[name="who"]:checked'), function (box) { return box.value; })
      .join(", ");
  }

  function selectedLook() {
    var picked = form.querySelector('input[name="look"]:checked');
    return picked ? picked.value : "";
  }

  function say(message) {
    status.textContent = message;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var email = document.getElementById("email").value.trim();
    if (!email || email.indexOf("@") < 1) {
      say("Enter an email address.");
      return;
    }
    var look = selectedLook();
    var who = selectedWho();
    var endpoint = (config.FORM_ENDPOINT || "").trim();

    if (!endpoint) {
      var mailto = (config.MAILTO || "").trim();
      if (!mailto) {
        say("Sign-ups are not open yet. Please check back soon.");
        return;
      }
      var body = "Email: " + email + "\nLook: " + (look || "not said") + "\nWho: " + (who || "not said");
      window.location.href =
        "mailto:" + encodeURIComponent(mailto) +
        "?subject=" + encodeURIComponent("Ambrelyn waitlist") +
        "&body=" + encodeURIComponent(body);
      say("Your email app should open. Send that note to join.");
      return;
    }

    if (endpoint.indexOf("docs.google.com/forms") !== -1) {
      if (!config.GOOGLE_ENTRY_EMAIL) {
        say("Add GOOGLE_ENTRY_EMAIL in config.js. It looks like entry.1234567890.");
        return;
      }
      var frame = document.getElementById("google-frame");
      if (!frame) {
        frame = document.createElement("iframe");
        frame.id = "google-frame";
        frame.name = "google-frame";
        frame.hidden = true;
        document.body.appendChild(frame);
      }
      var google = document.createElement("form");
      google.action = endpoint;
      google.method = "POST";
      google.target = "google-frame";
      google.acceptCharset = "UTF-8";
      function field(name, value) {
        var input = document.createElement("input");
        input.type = "hidden";
        input.name = name;
        input.value = value;
        google.appendChild(input);
      }
      field(config.GOOGLE_ENTRY_EMAIL, email);
      if (config.GOOGLE_ENTRY_LOOK) field(config.GOOGLE_ENTRY_LOOK, look);
      if (config.GOOGLE_ENTRY_WHO) field(config.GOOGLE_ENTRY_WHO, who);
      document.body.appendChild(google);
      google.submit();
      google.remove();
      say("You're on the list.");
      form.reset();
      return;
    }

    var payload = {
      email: email,
      look: look || "not said",
      who: who || "not said",
      _subject: "New Ambrelyn waitlist signup",
      _captcha: "false",
      _template: "table",
      _honey: ""
    };
    var isFormspree = endpoint.indexOf("formspree.io") !== -1;
    fetch(endpoint, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify(payload),
    })
      .then(function (response) {
        if (!response.ok && !isFormspree) throw new Error("bad status");
        if (!response.ok) throw new Error("bad status");
        say("You're on the list.");
        form.reset();
      })
      .catch(function () {
        say("That did not send. Please try again in a moment.");
      });
  });
})();
