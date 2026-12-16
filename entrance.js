// Preserve links shared before the public edition moved to book.html.
function openChapter() {
  if (location.hash) location.replace('./book.html' + location.search + location.hash);
}
openChapter();
addEventListener('hashchange', openChapter);

const key = 'reenchanted.entrance';
const paths = ['quick.html', 'book.html'];
try {
  const saved = localStorage.getItem(key);
  if (new URLSearchParams(location.search).has('choose')) localStorage.removeItem(key);
  else if (!location.hash && paths.includes(saved)) location.replace('./' + saved + location.search);
  addEventListener('DOMContentLoaded', () => {
    const remember = document.querySelector('#remember');
    remember.parentElement.hidden = false;
    document.querySelectorAll('.doors a').forEach(link => {
      link.addEventListener('click', () => {
        if (remember.checked) localStorage.setItem(key, link.getAttribute('href').slice(2));
      });
    });
  });
} catch {
  // Both paths are ordinary links, even if storage is blocked.
}
