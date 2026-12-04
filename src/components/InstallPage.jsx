import { useEffect, useState } from "react";
import { Topbar } from "./Common";

// Installed app (Android, desktop, iPhone home screen) ke andar chal rahe hain ya browser tab mein
export const isInstalledApp = () =>
  window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;

// Ye event page load ke saath hi aa sakta hai, isliye component se bahar pakadte hain
let savedPrompt = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  savedPrompt = e;
  window.dispatchEvent(new Event("install-ready"));
});

const isIOS = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

export default function InstallPage() {
  const [help, setHelp] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const onReady = () => setHelp(false);
    const onInstalled = () => setInstalled(true);
    window.addEventListener("install-ready", onReady);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("install-ready", onReady);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function download() {
    // Browser seedha install na karne de (iPhone, Firefox, WhatsApp browser) to steps dikhate hain
    if (!savedPrompt) return setHelp(true);
    const prompt = savedPrompt;
    savedPrompt = null; // ek prompt sirf ek baar chalta hai
    await prompt.prompt();
  }

  return (
    <>
      <Topbar title="🏠 Girls Hostel Portal" />
      <div className="container narrow">
        <div className="card center">
          <img src="/icons/icon-192.png" alt="MANUU logo" width="120" height="120" />
          <h2>Girls Hostel App</h2>
          {installed ? (
            <p>App install ho gayi hai. Ab home screen se <b>Girls Hostel</b> kholein.</p>
          ) : (
            <>
              <p className="note">Login aur complaint ke liye app download karein.</p>
              <button className="btn" type="button" onClick={download}>Download App</button>
              {help && (
                <p className="note">
                  {isIOS() ? (
                    <>Safari mein <b>Share</b> button dabayein, phir <b>Add to Home Screen</b>.</>
                  ) : (
                    <>Chrome mein ⋮ menu kholein, phir <b>Install app</b> ya <b>Add to Home screen</b>.</>
                  )}{" "}
                  Pehle se install hai to home screen se kholein.
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
