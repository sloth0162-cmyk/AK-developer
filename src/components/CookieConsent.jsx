import { useEffect, useState } from "react";

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("analytics_consent");

    if (!consent) {
      setVisible(true);
      return;
    }

    // Restore previously selected consent
    if (consent === "granted") {
      window.gtag?.("consent", "update", {
        analytics_storage: "granted",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
    }

    if (consent === "denied") {
      window.gtag?.("consent", "update", {
        analytics_storage: "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
    }
  }, []);

  const acceptAnalytics = () => {
    localStorage.setItem("analytics_consent", "granted");

    window.gtag?.("consent", "update", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });

    setVisible(false);
  };

  const declineAnalytics = () => {
    localStorage.setItem("analytics_consent", "denied");

    window.gtag?.("consent", "update", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });

    setVisible(false);
  };

  if (!visible) {
    return null;
  }

  return (
    <aside className="consent" aria-label="Analytics cookies">
      <p>Allow Google Analytics cookies to help us improve this site?</p>
      <button onClick={declineAnalytics}>Decline</button>
      <button onClick={acceptAnalytics}>Accept</button>
    </aside>
  );
}
