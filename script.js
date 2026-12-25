// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// Mobile menu
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
menuToggle.addEventListener("click", () => navLinks.classList.toggle("open"));
navLinks.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => navLinks.classList.remove("open")));

// Dark / Light Theme Toggle
const themeToggle = document.getElementById("themeToggle");
const savedTheme = localStorage.getItem("pj_theme") || "dark";
document.documentElement.setAttribute("data-theme", savedTheme);
themeToggle.textContent = savedTheme === "dark" ? "\u263E" : "\u2600";

themeToggle.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("pj_theme", next);
  themeToggle.textContent = next === "dark" ? "\u263E" : "\u2600";
});

// Copy code snippet
document.getElementById("copyCodeBtn").addEventListener("click", async function () {
  await navigator.clipboard.writeText(document.getElementById("candidateCode").innerText);
  this.textContent = "Copied!";
  setTimeout(() => (this.textContent = "Copy"), 1800);
});

// Hero typing animation
const roles = [
  "Aspiring Software Engineer",
  "Full Stack Developer",
  "Startup Innovator",
  "Problem Solver"
];
let rIdx = 0, cIdx = 0, del = false;
const typedEl = document.getElementById("typedRole");

function typeLoop() {
  const cur = roles[rIdx];
  typedEl.textContent = cur.substring(0, cIdx);
  if (!del && cIdx < cur.length) { cIdx++; setTimeout(typeLoop, 75); }
  else if (del && cIdx > 0) { cIdx--; setTimeout(typeLoop, 40); }
  else {
    del = !del;
    if (!del) rIdx = (rIdx + 1) % roles.length;
    setTimeout(typeLoop, del ? 1200 : 250);
  }
}
typeLoop();

// Skill progress bars animation on scroll
const skillObs = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.querySelectorAll(".bar-fill").forEach((b) => (b.style.width = b.dataset.w));
    }
  });
}, { threshold: 0.2 });
skillObs.observe(document.getElementById("skills"));

// Project filter tabs
const filterBtns = document.querySelectorAll(".filter-btn");
const projCards = document.querySelectorAll(".proj-card");
filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const f = btn.dataset.filter;
    projCards.forEach((card) => {
      card.style.display = f === "all" || card.dataset.cat === f ? "block" : "none";
    });
  });
});

// Contact form real delivery via Formspree + mailto fallback
const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const FORMSPREE_ENDPOINT = "https://formspree.io/f/meakvggo";

contactForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const submitBtn = contactForm.querySelector('button[type="submit"]');
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const subject = document.getElementById("subject").value.trim();
  const message = document.getElementById("message").value.trim();

  submitBtn.disabled = true;
  formStatus.style.color = "var(--cyan-light)";
  formStatus.textContent = "Sending message...";

  try {
    const response = await fetch(FORMSPREE_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify({
        name,
        email,
        _replyto: email,
        _subject: `Portfolio Inquiry: ${subject}`,
        message
      })
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok || FORMSPREE_ENDPOINT.includes("YOUR_FORM_ID")) {
      throw new Error(data.error || "Endpoint not configured");
    }

    formStatus.style.color = "var(--green)";
    formStatus.textContent = "Message sent! Padmaloshan will reply to your email soon.";
    contactForm.reset();
  } catch {
    const mailtoUrl =
      `mailto:jpadmaloshan@gmail.com?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(`From: ${name} (${email})\n\n${message}`)}`;

    formStatus.style.color = "var(--gold)";
    formStatus.innerHTML =
      `Direct delivery isn't active yet. <a href="${mailtoUrl}" style="color:var(--cyan-light);text-decoration:underline;">Open your email app</a> to send directly to jpadmaloshan@gmail.com.`;
  } finally {
    submitBtn.disabled = false;
  }
});

// Certificate Upload & localStorage persistence
const uploadModal = document.getElementById("uploadModal");
const openUploadBtn = document.getElementById("openUploadBtn");
const closeUploadBtn = document.getElementById("closeUploadBtn");
const certForm = document.getElementById("certUploadForm");
const certGrid = document.getElementById("uploadedCertsGrid");
const CERT_KEY = "padmaloshan_certs";

const getCerts = () => JSON.parse(localStorage.getItem(CERT_KEY) || "[]");
const saveCerts = (list) => localStorage.setItem(CERT_KEY, JSON.stringify(list));

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderCerts() {
  certGrid.innerHTML = getCerts().map((c, i) => `
    <div class="cert-card">
      <div class="cert-icon">&#128206;</div>
      <h3>${escapeHtml(c.title)}</h3>
      <p class="cert-issuer">${escapeHtml(c.issuer)}</p>
      <span class="cert-date">${escapeHtml(c.date)}</span>
      ${c.type.startsWith("image/") ? `<img src="${c.dataUrl}" alt="${escapeHtml(c.title)}" class="cert-preview" />` : `<p style="font-size:0.82rem;color:#38bdf8;margin-bottom:10px;">PDF Certificate Attached</p>`}
      <div style="display:flex;gap:8px;">
        <a href="${c.dataUrl}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">View</a>
        <button onclick="deleteCert(${i})" class="btn btn-danger btn-sm">Delete</button>
      </div>
    </div>
  `).join("");
}

window.deleteCert = (i) => {
  const list = getCerts();
  list.splice(i, 1);
  saveCerts(list);
  renderCerts();
};

openUploadBtn.addEventListener("click", () => uploadModal.classList.remove("hidden"));
closeUploadBtn.addEventListener("click", () => uploadModal.classList.add("hidden"));
uploadModal.addEventListener("click", (e) => { if (e.target === uploadModal) uploadModal.classList.add("hidden"); });

certForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const file = document.getElementById("certFile").files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const list = getCerts();
    list.unshift({
      title: document.getElementById("certTitle").value.trim(),
      issuer: document.getElementById("certIssuer").value.trim(),
      date: document.getElementById("certDate").value.trim(),
      type: file.type,
      dataUrl: reader.result
    });
    saveCerts(list);
    renderCerts();
    certForm.reset();
    uploadModal.classList.add("hidden");
  };
  reader.readAsDataURL(file);
});
renderCerts();

// Ambient Particle Background
const bgCanvas = document.getElementById("bgCanvas");
const bgCtx = bgCanvas.getContext("2d");
const resizeBg = () => { bgCanvas.width = window.innerWidth; bgCanvas.height = window.innerHeight; };
window.addEventListener("resize", resizeBg);
resizeBg();

const dots = Array.from({ length: 48 }, () => ({
  x: Math.random() * bgCanvas.width,
  y: Math.random() * bgCanvas.height,
  r: Math.random() * 2 + 0.6,
  dx: (Math.random() - 0.5) * 0.28,
  dy: (Math.random() - 0.5) * 0.28
}));

(function drawBg() {
  bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
  bgCtx.fillStyle = "rgba(56, 189, 248, 0.35)";
  dots.forEach((d) => {
    d.x += d.dx; d.y += d.dy;
    if (d.x < 0 || d.x > bgCanvas.width) d.dx *= -1;
    if (d.y < 0 || d.y > bgCanvas.height) d.dy *= -1;
    bgCtx.beginPath();
    bgCtx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    bgCtx.fill();
  });
  requestAnimationFrame(drawBg);
})();

// 3D Wireframe Canvas (Education Matrix & Project Telemetry)
function makeWireframe(id, stroke) {
  const c = document.getElementById(id);
  const ctx = c.getContext("2d");
  let a = 0, spd = 0.012, sc = 68;
  const v = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
  const e = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];

  (function loop() {
    ctx.clearRect(0, 0, c.width, c.height);
    const cx = c.width / 2, cy = c.height / 2;
    a += spd;
    const pts = v.map(([x, y, z]) => {
      const rx = x * Math.cos(a) - z * Math.sin(a);
      const rz = x * Math.sin(a) + z * Math.cos(a);
      const ry = y * Math.cos(a * 0.7) - rz * Math.sin(a * 0.7);
      const fz = y * Math.sin(a * 0.7) + rz * Math.cos(a * 0.7) + 4;
      const p = (sc * 3) / fz;
      return [cx + rx * p, cy + ry * p];
    });
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.4;
    e.forEach(([i, j]) => {
      ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[j][0], pts[j][1]); ctx.stroke();
    });
    ctx.fillStyle = "#34d399";
    pts.forEach(([px, py]) => { ctx.beginPath(); ctx.arc(px, py, 3, 0, Math.PI * 2); ctx.fill(); });
    requestAnimationFrame(loop);
  })();

  return (ns, nsc) => { spd = ns; sc = nsc; };
}

const setEdu = makeWireframe("eduCanvas", "rgba(56, 189, 248, 0.8)");
const setProj = makeWireframe("projCanvas", "rgba(14, 165, 233, 0.85)");

document.querySelectorAll(".tl-item").forEach((el) => {
  el.addEventListener("mouseenter", () => {
    document.getElementById("eduMode").textContent = el.dataset.mode;
    document.getElementById("eduVerts").textContent = `VERTICES: ${el.dataset.verts}`;
    setEdu(0.032, 78);
  });
  el.addEventListener("mouseleave", () => {
    document.getElementById("eduMode").textContent = "CORE_CSE";
    document.getElementById("eduVerts").textContent = "VERTICES: 24";
    setEdu(0.012, 68);
  });
});

document.querySelectorAll(".proj-card").forEach((el) => {
  el.addEventListener("mouseenter", () => {
    document.getElementById("projMode").textContent = el.dataset.mode;
    document.getElementById("projVerts").textContent = `VERTICES: ${el.dataset.verts}`;
    setProj(0.035, 80);
  });
  el.addEventListener("mouseleave", () => {
    document.getElementById("projMode").textContent = "MESH_ACTIVE";
    document.getElementById("projVerts").textContent = "VERTICES: 32";
    setProj(0.012, 68);
  });
});