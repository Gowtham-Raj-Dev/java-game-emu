/* AdMaven ads for javaplay.codelove.in (account 907803): a Popunder zone and a Floater zone, for this site only.
   ENABLED / POP.on / FLOATER.on are the defaults. The admin (admin.codelove.in → Ads → AdMaven) switches each zone on or off
   without a deploy: the page loads admin.codelove.in/am.js, which reads those switches and makes the Floater's X close it.
   Loads after the page has finished loading; never inside another site's frame or with ?ads=off.
   The Floater sits at the bottom of the screen on phones and computers (AdMaven's default is the top right).
   Only on the website itself, never in the desktop or Android app. */
(function () {
  var ENABLED = false;
  var POP = { on: true, zone: '1740410' };
  var FLOATER = { on: true, zone: '1740412' };

  if (window.top !== window.self || /[?&]ads=off/.test(location.search) || location.hostname !== 'javaplay.codelove.in') return;
  // the defaults; admin.codelove.in/am.js applies the admin's on/off switches on top (Ads → AdMaven)
  var ZONES = [['pop', POP.zone, ENABLED && POP.on ? 1 : 0], ['floater', FLOATER.zone, ENABLED && FLOATER.on ? 1 : 0]];
  function go() {
    var css = document.createElement('style');
    css.textContent = 'html>iframe[style*="position: fixed"][style*="Top;"]{translate:0 calc(100vh - 100% - 30px);translate:0 calc(100dvh - 100% - 30px)}';
    document.head.appendChild(css);
    // load admin.codelove.in/am.js with the zones; if it can't load, run the default zones here
    (function(Z){if(window.CL_AM)return;var d=document;window.CL_AM={zones:Z,fallback:function(){if(window.__clAmF)return;window.__clAmF=1;Z.forEach(function(z){if(!z[2])return;var s=d.createElement("script");s.async=true;s.setAttribute("data-cfasync","false");s.src=z[3]==="w"?"https://dcbbwymp1bhlf.cloudfront.net/?wbbcd="+z[1]:"https://d7oc8z3lu6svo.cloudfront.net/?lzcod="+z[1];d.head.appendChild(s);});}};var a=d.createElement("script");a.async=true;a.src="https://admin.codelove.in/am.js";a.onerror=function(){window.CL_AM.fallback();};d.head.appendChild(a);})(ZONES);
  }
  if (document.readyState === 'complete') go();
  else { window.addEventListener('load', go, { once: true }); setTimeout(go, 4000); } // slow pages: don't wait past 4 s
})();
