
(function () {
  const page = document.body.dataset.page || "";
  const nav = [
    { id: "home",     href: "index.html",       label: "Home" },
    { id: "submit",   href: "submit.html",      label: "Ask for clarification" },
    { id: "requests", href: "my-requests.html", label: "My requests" },
    { id: "reviewer", href: "reviewer.html",    label: "Reviewer" },
    { id: "operations", href: "operations.html", label: "Operations" },
    { id: "system",   href: "system.html",      label: "System & governance" },
  ];
  const navHtml = nav.map(n => `<a href="${n.href}"${n.id===page?' aria-current="page"':""}>${n.label}</a>`).join("");

  document.getElementById("chrome").innerHTML = `
  <a class="skip" href="#main">Skip to content</a>
  <header class="topbar">
    <div class="wrap">
      <a class="brand" href="index.html">
        <span class="mark" aria-hidden="true">C</span>
        <span><b>Clarify</b><small>Health clarification support</small></span>
      </a>
      <nav class="topnav" aria-label="Main navigation">${navHtml}</nav>
    </div>
  </header>
  <div class="a11y" role="region" aria-label="Accessibility settings">
    <div class="wrap">
      <span class="label">Text size</span>
      <span class="group" role="group" aria-label="Text size">
        <button data-scale="normal" aria-pressed="true">A Standard</button>
        <button data-scale="large" aria-pressed="false">A Large</button>
        <button data-scale="xlarge" aria-pressed="false">A Largest</button>
      </span>
      <span class="label">Contrast</span>
      <span class="group">
        <button data-contrast aria-pressed="false">High contrast</button>
      </span>
    </div>
  </div>`;
})();
