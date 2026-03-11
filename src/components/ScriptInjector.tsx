import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { getDocument } from "@/lib/firestore";

interface ScriptInjection {
  headerScripts: string;
  bodyStartScripts: string;
  bodyEndScripts: string;
}

const ScriptInjector = () => {
  const [scripts, setScripts] = useState<ScriptInjection | null>(null);

  useEffect(() => {
    getDocument<ScriptInjection>("settings", "scripts").then((doc) => {
      if (doc) {
        const { id, ...rest } = doc;
        setScripts(rest as ScriptInjection);
      }
    }).catch(console.error);
  }, []);

  useEffect(() => {
    if (!scripts) return;

    // Inject body-start scripts
    if (scripts.bodyStartScripts) {
      const existingStart = document.getElementById("injected-body-start");
      if (existingStart) existingStart.remove();

      const container = document.createElement("div");
      container.id = "injected-body-start";
      container.innerHTML = scripts.bodyStartScripts;

      // Execute script tags
      const scriptEls = container.querySelectorAll("script");
      scriptEls.forEach((oldScript) => {
        const newScript = document.createElement("script");
        Array.from(oldScript.attributes).forEach((attr) =>
          newScript.setAttribute(attr.name, attr.value)
        );
        newScript.textContent = oldScript.textContent;
        oldScript.replaceWith(newScript);
      });

      document.body.insertBefore(container, document.body.firstChild);
    }

    // Inject body-end scripts
    if (scripts.bodyEndScripts) {
      const existingEnd = document.getElementById("injected-body-end");
      if (existingEnd) existingEnd.remove();

      const container = document.createElement("div");
      container.id = "injected-body-end";
      container.innerHTML = scripts.bodyEndScripts;

      const scriptEls = container.querySelectorAll("script");
      scriptEls.forEach((oldScript) => {
        const newScript = document.createElement("script");
        Array.from(oldScript.attributes).forEach((attr) =>
          newScript.setAttribute(attr.name, attr.value)
        );
        newScript.textContent = oldScript.textContent;
        oldScript.replaceWith(newScript);
      });

      document.body.appendChild(container);
    }

    return () => {
      document.getElementById("injected-body-start")?.remove();
      document.getElementById("injected-body-end")?.remove();
    };
  }, [scripts]);

  if (!scripts?.headerScripts) return null;

  return (
    <Helmet>
      {/* Inject raw header scripts via dangerouslySetInnerHTML workaround */}
      <script>{`
        (function() {
          if (window.__headerScriptsInjected) return;
          window.__headerScriptsInjected = true;
          var div = document.createElement('div');
          div.innerHTML = ${JSON.stringify(scripts.headerScripts)};
          var els = div.children;
          while (els.length > 0) {
            var el = els[0];
            if (el.tagName === 'SCRIPT') {
              var s = document.createElement('script');
              Array.from(el.attributes).forEach(function(a) { s.setAttribute(a.name, a.value); });
              s.textContent = el.textContent;
              document.head.appendChild(s);
            } else {
              document.head.appendChild(el);
            }
          }
        })();
      `}</script>
    </Helmet>
  );
};

export default ScriptInjector;
