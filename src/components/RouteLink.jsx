import React from "react";

export function Link({ href, className, children }) {
  function handleClick(event) {
    if (href.startsWith("/") && event.currentTarget.origin === window.location.origin) {
      event.preventDefault();
      window.history.pushState({}, "", href);
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
  }

  return <a href={href} className={className} onClick={handleClick}>{children}</a>;
}
