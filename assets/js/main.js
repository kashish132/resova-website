const WA = '918604519856'; // WhatsApp number, country code first, digits only
const EMAIL = 'resovaclubandbanquet@gmail.com'; // enquiry copies (FormSubmit; first submission sends an activation email)

// Fade sections in as they scroll into view
const io = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: 0.12 });
document.querySelectorAll('.rv').forEach(el => io.observe(el));

// Enquiry form -> pre-filled WhatsApp message. Field names are the labels in the message.
const form = document.getElementById('enquiry-form');
if (form) {
  const event = new URLSearchParams(location.search).get('event');
  if (event) form.elements.Event.value = event; // "Check this date" buttons pass ?event=...
  form.elements.Date.min = new Date().toISOString().slice(0, 10);

  form.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(form);
    const pairs = [...new Set(d.keys())]
      .map(k => [k, d.getAll(k).join(', ').trim()])
      .filter(([, v]) => v);
    const lines = pairs.map(([k, v]) => `${k}: ${v}`);
    // Email copy of every enquiry, even if they never press Send in WhatsApp. Fire-and-forget so the popup isn't blocked.
    fetch(`https://formsubmit.co/ajax/${EMAIL}`, {
      method: 'POST', keepalive: true,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ _subject: 'New website enquiry — Resova', _template: 'table', ...Object.fromEntries(pairs) })
    }).catch(() => {});
    const text = `Hello Resova, I'd like to enquire.\n\n${lines.join('\n')}`;
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  });
}
