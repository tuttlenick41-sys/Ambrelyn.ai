/* Site settings. */
window.WAITLIST_CONFIG = {
  SITE_URL: "https://tuttlenick41-sys.github.io/Ambrelyn.ai",

  // Where the form is sent.
  // Formspree: "https://formspree.io/f/xxxxxxxx"
  // Google Form: "https://docs.google.com/forms/d/e/FORM_ID/formResponse"
  // Anything else: a URL that accepts a JSON POST { email, look, who }
  FORM_ENDPOINT: "https://formsubmit.co/ajax/797e3c40308d06f7ddf106753f68a3e7",

  // Not used.
  MAILTO: "",

  // Google Forms only. Each one looks like "entry.1234567890".
  // Leave blank for Formspree or a JSON endpoint.
  GOOGLE_ENTRY_EMAIL: "",
  GOOGLE_ENTRY_LOOK: "",
  GOOGLE_ENTRY_WHO: "",

  // Public count. Off until you set both.
  // COUNTER_ENDPOINT should return JSON { "count": 12 } or a plain number.
  SHOW_COUNTER: false,
  COUNTER_ENDPOINT: "",
};
