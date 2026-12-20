// Sends visitors from a URL of the previous site to its new address.
//
// GitHub Pages cannot answer with a 301, but it serves 404.html for every
// unknown URL, and postbuild.mjs adds this script to that page only. To keep
// another old URL working, add a line to REDIRECTS: the key is the old path
// and the value the new one, both relative to the site root (the folder that
// holds index.html: "/" locally, "/ZPP_Bobolice/" on GitHub Pages).
(function () {
  var REDIRECTS = {
    'index.htm': '',
    'example.htm': '#sprawozdania',
    sprawozdania: '#sprawozdania',
    'polityka-prywatnosci.html': 'polityka-prywatnosci/',
    'deklaracja-dostepnosci.html': 'deklaracja-dostepnosci/',
    'sprawozdania/2018_sprawozdanie_merytoryczne.pdf':
      'sprawozdania/2018-sprawozdanie-merytoryczne.pdf',
    'sprawozdania/Roczne_sprawozdanie_z_dzialalnosci_fundacji_za 2019.pdf':
      'sprawozdania/2019-sprawozdanie-z-dzialalnosci.pdf',
    'sprawozdania/2020_Roczne_sprawozdanie_z_dzialalnosci_fundacji.pdf':
      'sprawozdania/2020-sprawozdanie-z-dzialalnosci.pdf',
    'sprawozdania/2021_Roczne_sprawozdanie_z_dzialalnosci_fundacji.pdf':
      'sprawozdania/2021-sprawozdanie-z-dzialalnosci.pdf',
  };

  var base = new URL(document.baseURI).pathname;
  var path = decodeURIComponent(location.pathname);
  if (path.indexOf(base) !== 0) return;
  var target = REDIRECTS[path.slice(base.length).replace(/\/$/, '')];
  if (target !== undefined) location.replace(base + target);
})();
