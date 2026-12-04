import { useEffect, useState } from "react";

// Browser jab install allow kare (Android Chrome, desktop Chrome/Edge) tabhi button dikhta hai
export default function InstallButton() {
  const [prompt, setPrompt] = useState(null);

  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault();
      setPrompt(e);
    };
    const onInstalled = () => setPrompt(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!prompt) return null;

  const install = async () => {
    setPrompt(null);
    await prompt.prompt();
  };

  return (
    <button type="button" className="install-btn" onClick={install}>
      Install App
    </button>
  );
}
