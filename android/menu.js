// Injected only in the packaged WebView. No JS access to native objects.
// The native client handles one same-origin, user-initiated navigation.
(() => {
  if (document.getElementById('ediseu-updates')) return;
  const style=document.createElement('style');
  style.textContent =
    '#ediseu-updates{display:none}' +
    'body.title #ediseu-updates{position:fixed;display:flex;align-items:center;justify-content:center;' +
    'top:max(env(safe-area-inset-top),5px);right:max(env(safe-area-inset-right),12px);' +
    'min-height:44px;padding:0 14px;z-index:2147483646;pointer-events:auto;touch-action:manipulation;' +
    'text-decoration:none;text-shadow:0 1px 3px #100600;font:600 14px Georgia,serif;letter-spacing:.04em;' +
    'background:radial-gradient(ellipse,#1c0c04ba,transparent 74%);color:#edc892}' +
    '#ediseu-updates[data-new]{color:#ffe9af;text-shadow:0 1px 3px #150600,0 0 9px #da602b}';
  const link=document.createElement('a');
  link.id='ediseu-updates';
  link.href='/updates';
  link.tabIndex=-1;
  document.head.appendChild(style);
  document.body.appendChild(link);
  window.ediseuUpdateBadge=(current,latest)=>{
    const newer=latest>current;
    link.toggleAttribute('data-new',newer);
    const ka=typeof opts!=='undefined'&&opts.ka;
    link.textContent='v'+current+'  ·  '+(newer?(ka?'განახლება v':'Update to v')+latest
                                                :(ka?'განახლებები':'Updates'));
  };
})();
