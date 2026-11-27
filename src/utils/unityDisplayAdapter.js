// Opt-in DOM presentation contract for our same-origin Unity default template.
// No build files or Unity runtime/instance APIs are changed.
export function attachUnityDisplayAdapter(iframe) {
  if (
    new URL(iframe.src, window.location.href).origin !== window.location.origin
  )
    return null;
  const doc = iframe.contentDocument;
  if (
    !doc?.querySelector("#unity-container") ||
    !doc.querySelector("#unity-canvas")
  )
    return null;
  const style = doc.createElement("style");
  style.dataset.portalDisplay = "unity-template-v1";
  style.textContent = `
    html, body { margin:0!important; padding:0!important; width:100%!important; height:100%!important; overflow:hidden!important; }
    #unity-container.unity-desktop, #unity-container.unity-mobile {
      position:relative!important; left:0!important; top:0!important; transform:none!important;
      width:100%!important; height:100%!important; display:grid!important;
      grid-template-rows:minmax(0,1fr) 38px!important;
    }
    #unity-canvas, #unity-canvas.unity-mobile {
      display:block!important; width:100%!important; height:100%!important;
      min-width:0!important; min-height:0!important; grid-row:1!important;
    }
    #unity-footer { display:flex!important; height:38px!important; min-width:0!important; align-items:center!important; grid-row:2!important; overflow:hidden!important; }
    #unity-webgl-logo { flex:0 1 204px; max-width:40%; height:38px; background-size:contain; }
    #unity-build-title { order:2; margin-left:auto; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; }
    #unity-fullscreen-button { order:3; flex:0 0 38px; }
  `;
  doc.head.appendChild(style);
  return () => style.remove();
}
