
import {
  FaPhoneAlt,
  FaMapMarkerAlt,
  FaFacebookF,
  FaInstagram,
  FaArrowRight,
  FaArrowUp,
} from "react-icons/fa";
import { callLink } from "../utils/contact";

const Footer = () => {
  const year = new Date().getFullYear();

  const links = [
    { label: "Home", href: "/" },
    { label: "Properties", href: "/property" },
    { label: "Blogs", href: "/blogpage" },
    { label: "Contact", href: "/connect" },
  ];

  const socialLinks = [
    {
      label: "Facebook",
      href: "https://www.facebook.com/profile.php?id=61590586316596",
      icon: FaFacebookF,
      style: "hover:bg-[#1877F2] hover:border-[#1877F2]",
    },
    {
      label: "Instagram",
      href: "https://www.instagram.com/akdevloper/",
      icon: FaInstagram,
      style:
        "hover:bg-gradient-to-br hover:from-purple-600 hover:via-pink-600 hover:to-orange-500 hover:border-pink-500",
    },
  ];

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <footer className="relative isolate mt-16 overflow-hidden rounded-t-[2rem] bg-[#102d26] text-white">

      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-40 -left-32 h-96 w-96 rounded-full bg-blue-600/20 blur-[120px]" />

        <div className="absolute -bottom-40 -right-24 h-96 w-96 rounded-full bg-indigo-600/20 blur-[120px]" />

        <div className="absolute inset-0 bg-gradient-to-br from-blue-950/20 via-transparent to-indigo-950/20" />
      </div>

      {/* Top gradient border */}
      <div className="h-[3px] w-full bg-gradient-to-r from-blue-600 via-cyan-400 to-indigo-600" />

      <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-12">

        {/* CTA Section */}
        <div className="flex flex-col items-start justify-between gap-6 border-b border-white/10 py-10 md:flex-row md:items-center lg:py-12">

          <div>
            <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-500/10 px-3 py-1.5 text-xs font-medium tracking-wide text-blue-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-blue-400 motion-reduce:animate-none" />
              Your Trusted Real Estate Partner
            </span>

            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
              Your future begins{" "}
              <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
                here.
              </span>
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-400 sm:text-base">
              Discover verified open plots and commercial properties
              in Hyderabad.
            </p>
          </div>

          <a
            href="/property"
            className="group inline-flex shrink-0 items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-blue-500/40 active:scale-95 motion-reduce:transform-none"
          >
            Explore Properties
            <FaArrowRight className="text-xs transition-transform duration-300 group-hover:translate-x-1" />
          </a>

        </div>

        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-12">

          {/* Brand Section */}
          <div className="sm:col-span-2 lg:col-span-5">

            <a href="/" className="inline-block">
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                Ak{" "}
                <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
                  Developer
                </span>
              </h2>
            </a>

            <p className="mt-4 max-w-md text-sm leading-7 text-slate-400 sm:text-base">
              Helping you find verified open plots and commercial
              properties in Hyderabad, with complete assistance from
              property selection to final registration.
            </p>

            {/* Social Media */}
            <div className="mt-7">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-slate-300">
                Follow Us
              </p>

              <div className="flex items-center gap-3">
                {socialLinks.map(
                  ({ label, href, icon: Icon, style }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Follow Ak Developer on ${label}`}
                      title={label}
                      className={`group flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-lg text-slate-300 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:scale-105 hover:text-white hover:shadow-lg active:scale-95 motion-reduce:transform-none ${style}`}
                    >
                      <Icon className="transition-transform duration-300 group-hover:scale-110" />
                    </a>
                  )
                )}
              </div>
            </div>

          </div>

          {/* Quick Links */}
          <nav
            aria-label="Footer navigation"
            className="lg:col-span-3"
          >
            <h3 className="mb-6 text-sm font-semibold uppercase tracking-[0.15em] text-white">
              Quick Links
            </h3>

            <ul className="space-y-4">
              {links.map(({ label, href }) => (
                <li key={href}>
                  <a
                    href={href}
                    className="group inline-flex items-center gap-3 text-sm text-slate-400 transition-all duration-300 hover:translate-x-1 hover:text-blue-400 motion-reduce:transform-none"
                  >
                    <FaArrowRight className="text-[9px] text-blue-500 transition-transform duration-300 group-hover:translate-x-0.5" />

                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact Section */}
          <div className="lg:col-span-4">

            <h3 className="mb-6 text-sm font-semibold uppercase tracking-[0.15em] text-white">
              Get In Touch
            </h3>

            <div className="space-y-5">

              {/* Location Card */}
              <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition-colors duration-300 hover:border-blue-500/30 hover:bg-white/[0.06]">

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                  <FaMapMarkerAlt className="text-lg" />
                </div>

                <div>
                  <p className="mb-1 text-xs text-slate-500">
                    Our Location
                  </p>

                  <address className="text-sm font-medium not-italic text-slate-200">
                    Hyderabad, Telangana
                  </address>
                </div>

              </div>

              {/* Call Button */}
              <a
                href={callLink()}
                className="group flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-blue-500/40 active:scale-95 motion-reduce:transform-none"
              >
                <FaPhoneAlt className="transition-transform duration-300 group-hover:rotate-12" />

                Call Now

                <FaArrowRight className="ml-auto text-xs transition-transform duration-300 group-hover:translate-x-1" />
              </a>

              <p className="text-center text-xs leading-relaxed text-slate-500">
                Have questions? We're here to help you.
              </p>

            </div>
          </div>

        </div>

        {/* Bottom Footer */}
        <div className="flex flex-col items-center justify-between gap-5 border-t border-white/10 py-6 sm:flex-row">

          <p className="text-center text-xs leading-relaxed text-slate-500 sm:text-left sm:text-sm">
            © {year}{" "}
            <span className="font-semibold text-slate-300">
              Ak Developer.
            </span>{" "}
            All rights reserved.
          </p>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Scroll back to top"
            className="group inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-medium text-slate-400 transition-all duration-300 hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-400"
          >
            Back to Top

            <FaArrowUp className="transition-transform duration-300 group-hover:-translate-y-1" />
          </button>

        </div>

      </div>
    </footer>
  );
};

export default Footer;
