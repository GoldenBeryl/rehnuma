import { useEffect, useState } from "react";
import { App } from "../App";
import { mascotImages } from "../components/Mascot";
import { Presentation } from "../presentation/Presentation";
import "./site.css";

type View = "app" | "presentation";

const viewFromHash = (): View => {
  const h = window.location.hash.replace("#", "");
  return h === "presentation" ? h : "app";
};

/**
 * The website around the prototype: a header with App and Presentation, and
 * the presentation. The view lives in the URL hash so each can be linked.
 */
export function Site() {
  const [view, setView] = useState<View>(viewFromHash);
  useEffect(() => {
    const onHash = () => setView(viewFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  return (
    <div className="site" data-view={view}>
      <header className="site-header">
        <a className="site-header__brand" href="#app">
          <span className="site-header__mark" aria-hidden="true">
            <img src={mascotImages.spark} alt="" />
          </span>
          Rehnuma
        </a>
        <nav className="site-header__tabs" aria-label="Site">
          <a href="#app" aria-current={view === "app" ? "page" : undefined}>
            App
          </a>
          <a href="#presentation" aria-current={view === "presentation" ? "page" : undefined}>
            Presentation
          </a>
        </nav>
      </header>
      <div className="site-body">{view === "app" ? <App /> : <Presentation />}</div>
    </div>
  );
}
