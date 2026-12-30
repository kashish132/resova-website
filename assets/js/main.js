const WA = '918604519856'; // WhatsApp number, country code first, digits only
const EMAIL = 'contact.resovaclubandbanquet@gmail.com'; // enquiry copies (FormSubmit; first submission sends an activation email)

// Meta Pixel (dataset "Resova Club and Banquet")
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '26648838104805350');
fbq('track', 'PageView');
// Which page they looked at (weddings, venues, haldi...) for retargeting audiences
fbq('track', 'ViewContent', { content_name: document.title.split(/ [—|] /)[0], content_category: location.pathname.replace(/^\/|\.html$/g, '') || 'home' });
// WhatsApp / call taps count as Contact
document.addEventListener('click', e => {
  if (e.target.closest('a[href*="wa.me"], a[href^="tel:"]')) fbq('track', 'Contact');
});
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
    // Advanced matching: the pixel hashes these before sending, so Meta can tie the lead to a Facebook/Instagram profile
    const ph = (d.get('Phone') || '').replace(/\D/g, '');
    fbq('init', '26648838104805350', { ph: ph.length === 10 ? '91' + ph : ph, fn: (d.get('Name') || '').trim().split(/\s+/)[0].toLowerCase(), country: 'in' });
    fbq('track', 'Lead', { content_name: d.get('Event') || 'Enquiry', content_category: d.getAll('Venue').join(', ') || 'Any' });
    const text = `Hello Resova, I'd like to enquire.\n\n${lines.join('\n')}`;
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  });
}
