/* AdMaven ads for javaplay.codelove.in (account 907803): a Popunder zone and a Floater zone, for this site only.
   Set ENABLED to true to switch both on; POP / FLOATER switch just one of them.
   Loads after the page has finished loading; never inside another site's frame or with ?ads=off.
   The Floater sits at the bottom of the screen on phones and computers (AdMaven's default is the top right).
   Only on the website itself, never in the desktop or Android app. */
(function () {
  var ENABLED = false;
  var POP = { on: true, zone: '1740410' };
  var FLOATER = { on: true, zone: '1740412' };

  if (!ENABLED || window.top !== window.self || /[?&]ads=off/.test(location.search) || location.hostname !== 'javaplay.codelove.in') return;
  function go() {
    var css = document.createElement('style');
    css.textContent = 'html>iframe[style*="position: fixed"][style*="Top;"]{translate:0 calc(100vh - 100% - 30px);translate:0 calc(100dvh - 100% - 30px)}';
    document.head.appendChild(css);
    [POP, FLOATER].forEach(function (z) {
      if (!z.on) return;
      var s = document.createElement('script');
      s.async = true;
      s.setAttribute('data-cfasync', 'false');
      s.src = 'https://d7oc8z3lu6svo.cloudfront.net/?lzcod=' + z.zone;
      document.head.appendChild(s);
    });
  }
  if (document.readyState === 'complete') go();
  else window.addEventListener('load', go, { once: true });
})();
