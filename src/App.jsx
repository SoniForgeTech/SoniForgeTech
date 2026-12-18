import { useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import AmbientBackground from "./components/layout/AmbientBackground";
import TreeSpine, { TreeNode } from "./components/layout/TreeSpine";
import Hero from "./components/sections/Hero";
import About from "./components/sections/About";
import HowWeWork from "./components/sections/HowWeWork";
import Services from "./components/sections/Services";
import HireDevelopers from "./components/sections/HireDevelopers";
import Reviews from "./components/sections/Reviews";
import Contact from "./components/sections/Contact";
import RegistrationModal from "./components/ui/RegistrationModal";
import TrackModal from "./components/ui/TrackModal";
import SplashScreen from "./components/ui/SplashScreen";
import ToastStack from "./components/ui/ToastStack";
import LoadingOverlay from "./components/ui/LoadingOverlay";
import AdminDashboard from "./components/admin/AdminDashboard";
import { FeedbackProvider } from "./context/FeedbackContext";
import { siteContent } from "./data/siteContent";

/**
 * Private SuperAdmin route. Matches `#admin` / `#/admin` (hash routing works on
 * any static host, including Vercel previews) and the `/admin` path. No link to
 * it is rendered anywhere — visitors only reach it by typing the URL.
 */
function isAdminRoute() {
  if (typeof window === "undefined") return false;
  const hash = window.location.hash.replace(/^#\/?/, "").toLowerCase();
  const path = window.location.pathname.replace(/\/+$/, "").toLowerCase();
  return hash === "admin" || path.endsWith("/admin");
}

/** The splash runs on every main-app entry, never on the console (unless ?splash). */
function shouldShowSplash(isAdmin) {
  if (typeof window === "undefined") return false;
  if (!isAdmin) return true;
  return new URLSearchParams(window.location.search).has("splash");
}

/**
 * App.jsx — single-page flow (PROJECT_BIBLE.md §6).
 * Owns shared UI state and hosts the global FeedbackProvider (loading overlay +
 * toast stack), which every interactive surface talks to.
 */
export default function App() {
  const [isAdmin, setIsAdmin] = useState(isAdminRoute);
  const [modalRole, setModalRole] = useState(null);
  const [trackState, setTrackState] = useState({ open: false, ref: "" });

  /* React to in-app hash changes and browser navigation. */
  useEffect(() => {
    const sync = () => setIsAdmin(isAdminRoute());
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);

  const openModal = (role) => setModalRole(role);
  const closeModal = () => setModalRole(null);

  const openTrack = (ref = "") => setTrackState({ open: true, ref });
  const closeTrack = () => setTrackState({ open: false, ref: "" });

  /* From the confirmation screen: close the drawer, open tracking pre-filled. */
  const trackFromModal = (ref) => {
    closeModal();
    setTrackState({ open: true, ref });
  };

  const { about, process, services, hireDevelopers, reviews, contact } = siteContent;

  return (
    <FeedbackProvider>
      {shouldShowSplash(isAdmin) && <SplashScreen />}

      {isAdmin ? (
        <AdminDashboard />
      ) : (
        <>
          {/* Soft ambient backdrop — behind everything, never blocks clicks. */}
          <AmbientBackground
            className="ambient--fixed ambient--site"
            scanOpacity={0.28}
          />

          <Header onCta={() => openModal("client")} onTrack={() => openTrack()} />

          <Hero
            onStartProject={() => openModal("client")}
            onJoinDev={() => openModal("developer")}
          />

          <TreeSpine>
            <TreeNode index={about.index} label={about.eyebrow}>
              <About />
            </TreeNode>
            <TreeNode index={process.index} label={process.eyebrow}>
              <HowWeWork />
            </TreeNode>
            <TreeNode index={services.index} label={services.eyebrow}>
              <Services onCta={openModal} />
            </TreeNode>
            <TreeNode index={hireDevelopers.index} label={hireDevelopers.eyebrow}>
              <HireDevelopers onJoin={() => openModal("developer")} />
            </TreeNode>
            <TreeNode index={reviews.index} label={reviews.eyebrow}>
              <Reviews />
            </TreeNode>
            <TreeNode index={contact.index} label={contact.eyebrow}>
              <Contact onCta={openModal} onTrack={openTrack} />
            </TreeNode>
          </TreeSpine>

          <Footer />

          {/* Kept mounted so each overlay can run its own enter/exit animation. */}
          <AnimatePresence>
            <RegistrationModal
              role={modalRole}
              onClose={closeModal}
              onTrack={trackFromModal}
            />
          </AnimatePresence>

          <AnimatePresence>
            <TrackModal
              open={trackState.open}
              initialRef={trackState.ref}
              onClose={closeTrack}
            />
          </AnimatePresence>
        </>
      )}

      <LoadingOverlay />
      <ToastStack />
    </FeedbackProvider>
  );
}
