/**
 * The first visit to the home page opens on black: a green line draws the
 * triangle, the black lifts, the name rises and the monster drops onto the X.
 * About two seconds, once each time the site is opened (per browser session);
 * moving around inside the site never replays it.
 *
 * Whether to play is decided before the page is drawn (INTRO_SCRIPT, in the
 * <head>), so returning visitors never see a flash of the black screen.
 * Everything else is CSS, keyed on <html data-intro>.
 */
export const INTRO_SCRIPT = `try{var s=sessionStorage;if(location.pathname==="/"&&!location.hash&&!s.getItem("sf-intro")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.setAttribute("data-intro","");s.setItem("sf-intro","1")}}catch(e){}`;

export function Intro() {
  return (
    <div className="intro" aria-hidden="true">
      <svg viewBox="-104 -64 208 188" className="w-[min(46vw,46dvh)]">
        <polygon points="-100,-58 100,-58 0,115" pathLength={1} />
      </svg>
    </div>
  );
}
