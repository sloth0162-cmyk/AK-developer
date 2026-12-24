
import { useState, useRef } from "react";
import {
  FaArrowRight,
  FaSearch,
  FaTimes,
  FaShieldAlt,
  FaMapMarkerAlt,
  FaHandshake,
  FaFileContract,
  FaPhoneAlt,

  FaExclamationCircle,
} from "react-icons/fa";

import { createClient } from "../lib/client";
import { whatsappLink, callLink } from "../utils/contact";

import PropertyCard from "../components/PropertyCard";
import ShowResults from "../components/ShowResults";
import Footer from "../components/Footer";
import { Hero } from "../components/Hero";
import Navbar from "../components/Navbar";
import SEO from "../components/SEO";

const supabase = createClient();

// Why choose us
const benefits = [
  {
    icon: FaShieldAlt,
    title: "Verified Properties",
    description:
      "Explore verified properties and make informed real estate decisions.",
    color: "bg-blue-50 text-blue-600",
  },
  {
    icon: FaMapMarkerAlt,
    title: "Prime Locations",
    description:
      "Discover properties in Hyderabad's growing real estate locations.",
    color: "bg-indigo-50 text-indigo-600",
  },
  {
    icon: FaHandshake,
    title: "Personalized Assistance",
    description:
      "Get dedicated support throughout your property buying journey.",
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    icon: FaFileContract,
    title: "Registration Support",
    description:
      "Receive assistance with documentation and property registration.",
    color: "bg-amber-50 text-amber-600",
  },
];

// Convert nested values into searchable text
const toSearchableText = (value) => {
  if (value === null || value === undefined) {
    return "";
  }

  if (Array.isArray(value)) {
    return value.map(toSearchableText).join(" ");
  }

  if (typeof value === "object") {
    return Object.values(value)
      .map(toSearchableText)
      .join(" ");
  }

  return String(value);
};

export const Home = () => {
  const [searchResults, setSearchResults] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");

  const searchRequestRef = useRef(0);
  const resultsRef = useRef(null);

  // Smooth scroll to search results
  const scrollToResults = () => {
    requestAnimationFrame(() => {
      resultsRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  // Clear search
  const clearSearch = () => {
    searchRequestRef.current += 1;

    setSearchQuery("");
    setSearchResults([]);
    setSearchError("");
    setSearching(false);
  };

  // Global Search
  const handleSearch = async (query) => {
    const value = String(query || "")
      .trim()
      .toLowerCase();

    const requestId = ++searchRequestRef.current;

    setSearchQuery(query || "");
    setSearchError("");
    setSearchResults([]);

    if (!value) {
      setSearching(false);
      return;
    }

    setSearching(true);

    scrollToResults();

    try {
      const apiUrl = import.meta.env.VITE_API_URL?.replace(
        /\/+$/,
        ""
      );

      // Fetch news from Flask API
      const newsPromise = apiUrl
        ? fetch(`${apiUrl}/api/news?limit=50`)
            .then(async (response) => {
              if (!response.ok) {
                throw new Error(
                  `News API failed: ${response.status}`
                );
              }

              const payload = await response.json();

              if (Array.isArray(payload)) {
                return payload;
              }

              return Array.isArray(payload?.data)
                ? payload.data
                : [];
            })
            .then((data) => ({
              data,
              error: null,
            }))
            .catch((error) => {
              console.error("News search error:", error);

              return {
                data: [],
                error,
              };
            })
        : Promise.resolve({
            data: [],
            error: null,
          });

      // Fetch all sources in parallel
      const [
        { data: properties, error: propertyError },
        { data: blogs, error: blogError },
        { data: news, error: newsError },
      ] = await Promise.all([
        supabase.from("data").select("*"),

        supabase
          .from("blog")
          .select("*")
          .eq("published", true),

        newsPromise,
      ]);

      // Ignore outdated search requests
      if (requestId !== searchRequestRef.current) {
        return;
      }

      if (propertyError) {
        console.error(
          "Property search error:",
          propertyError
        );
      }

      if (blogError) {
        console.error("Blog search error:", blogError);
      }

      if (propertyError || blogError || newsError) {
        setSearchError(
          "Some search sources are temporarily unavailable. Available results are shown below."
        );
      }

      // Property Search
      const propertyResults = (properties || [])
        .filter((property) =>
          toSearchableText(property)
            .toLowerCase()
            .includes(value)
        )
        .map((property) => ({
          ...property,
          type: "property",
        }));

      // Blog Search
      const blogResults = (blogs || [])
        .filter((blog) => {
          const searchableText = [
            blog.title,
            blog.area,
            blog.content,
          ]
            .map(toSearchableText)
            .join(" ")
            .toLowerCase();

          return searchableText.includes(value);
        })
        .map((blog) => ({
          ...blog,
          type: "blog",
        }));

      // News Search
      const newsResults = (news || [])
        .filter((article) => {
          const searchableText = [
            article.title,
            article.classifier,
          ]
            .map(toSearchableText)
            .join(" ")
            .toLowerCase();

          return searchableText.includes(value);
        })
        .map((article) => ({
          ...article,
          type: "news",
        }));

      // Combine all search results
      setSearchResults([
        ...propertyResults,
        ...newsResults,
        ...blogResults,
      ]);
    } catch (error) {
      if (requestId !== searchRequestRef.current) {
        return;
      }

      console.error("Global search error:", error);

      setSearchResults([]);
      setSearchError(
        "Unable to complete your search. Please try again."
      );
    } finally {
      if (requestId === searchRequestRef.current) {
        setSearching(false);
      }
    }
  };

  return (
    <>
      {/* SEO */}
      <SEO
        title="AK Developer | Open Plots in Shadnagar, Hyderabad"
        description="Discover residential plots and real estate investment opportunities in Shadnagar, Hyderabad. Explore properties and schedule a site visit with AK Developer."
        url="https://ak-developer.com/"
      />

      <div className="min-h-screen overflow-x-clip bg-[#fafaf6] text-slate-900">

        {/* Navigation */}
        <Navbar />

        <main>

          {/* Hero Section */}
          <Hero onSearch={handleSearch} />

          {/* Search Results */}
          <div
            id="search-results"
            ref={resultsRef}
            className="scroll-mt-28"
            aria-busy={searching}
          >
            {searchQuery.trim() && (
              <section className="border-b border-slate-200/70 bg-white py-10 sm:py-14">

                <div className="mx-auto max-w-7xl px-5 sm:px-8">

                  {/* Search Header */}
                  <div className="mb-8 flex flex-wrap items-center justify-between gap-5">

                    <div>
                      <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600">
                        <FaSearch />
                        Global Search
                      </div>

                      <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                        Search Results
                      </h2>

                      <p
                        className="mt-2 text-sm text-slate-500"
                        aria-live="polite"
                      >
                        {searching
                          ? "Finding matching results..."
                          : `${searchResults.length} results for "${searchQuery}"`}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={clearSearch}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition-all duration-300 hover:border-red-200 hover:bg-red-50 hover:text-red-600 active:scale-95"
                    >
                      <FaTimes />
                      Clear Search
                    </button>

                  </div>

                  {/* Search Error */}
                  {searchError && (
                    <div
                      role="alert"
                      className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
                    >
                      <FaExclamationCircle className="mt-0.5 shrink-0" />
                      <p>{searchError}</p>
                    </div>
                  )}

                  {/* Loading State */}
                  {searching ? (
                    <div
                      role="status"
                      className="flex min-h-[240px] flex-col items-center justify-center rounded-3xl border border-slate-100 bg-slate-50/80"
                    >
                      <div className="relative flex h-16 w-16 items-center justify-center">

                        <div className="absolute inset-0 rounded-full border-[3px] border-blue-100" />

                        <div className="absolute inset-0 animate-spin rounded-full border-[3px] border-transparent border-t-blue-600 motion-reduce:animate-none" />

                        <FaSearch className="text-lg text-blue-600" />

                      </div>

                      <h3 className="mt-5 font-semibold text-slate-800">
                        Finding the best matches
                      </h3>

                      <p className="mt-2 px-5 text-center text-sm text-slate-500">
                        Searching properties, blogs and real estate news...
                      </p>
                    </div>
                  ) : searchResults.length > 0 ? (
                    <ShowResults
                      results={searchResults}
                      searchQuery={searchQuery}
                    />
                  ) : (
                    <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-14 text-center">

                      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
                        <FaSearch className="text-xl" />
                      </div>

                      <h3 className="text-xl font-bold">
                        {searchError
                          ? "No available results"
                          : "No results found"}
                      </h3>

                      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-500">
                        Try another location, property name,
                        or keyword such as Shadnagar or Hyderabad.
                      </p>

                      <button
                        type="button"
                        onClick={clearSearch}
                        className="mt-6 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                      >
                        Browse Properties
                      </button>

                    </div>
                  )}

                </div>

              </section>
            )}
          </div>

          <section id="featured-properties" className="showcase">
            <div className="eyebrow"><span/> Explore listings</div>
            <div className="flex items-center justify-between gap-3 mb-7">
              <h2>Featured properties</h2>
              <a href="/property" className="flex items-center gap-2 font-bold text-sm">View all <FaArrowRight/></a>
            </div>
            <PropertyCard />
          </section>

          <div className="flex flex-wrap items-center justify-center gap-5 bg-blue-50 py-6 px-5 text-sm font-semibold">
            <span>Have a question about a plot?</span>
            <a className="underline underline-offset-4" href={whatsappLink("Hi, I am interested in properties from AK Developer")}>WhatsApp</a>
            <a className="underline underline-offset-4" href={callLink()}>Call now</a>
          </div>
          {/* Why Choose Us */}
          <section className="border-y border-slate-200/60 bg-white py-16 lg:py-24">

            <div className="mx-auto max-w-7xl px-5 sm:px-8">

              {/* Section Heading */}
              <div className="mx-auto mb-12 max-w-2xl text-center">

                <span className="inline-block rounded-full bg-blue-50 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-blue-600">
                  The AK Advantage
                </span>

                <h2 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
                  Why Choose{" "}
                  <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    AK Developer?
                  </span>
                </h2>

                <p className="mt-4 text-base leading-relaxed text-slate-500">
                  Making your real estate journey simpler,
                  more transparent and more convenient.
                </p>

              </div>

              {/* Benefits Grid */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

                {benefits.map(
                  ({ icon: Icon, title, description, color }) => (
                    <article
                      key={title}
                      className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/5 motion-reduce:transform-none"
                    >

                      <div className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-blue-500 to-indigo-500 transition-transform duration-300 group-hover:scale-x-100" />

                      <div
                        className={`mb-6 flex h-14 w-14 items-center justify-center rounded-2xl text-xl transition-transform duration-300 group-hover:scale-110 ${color}`}
                      >
                        <Icon />
                      </div>

                      <h3 className="mb-3 text-lg font-bold text-slate-900">
                        {title}
                      </h3>

                      <p className="text-sm leading-7 text-slate-500">
                        {description}
                      </p>

                    </article>
                  )
                )}

              </div>

            </div>

          </section>

          {/* Site Visit CTA */}
          <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-20">

            <div className="relative isolate overflow-hidden rounded-[2rem] bg-[#102d26] px-6 py-12 text-center text-white shadow-2xl shadow-blue-950/10 sm:px-12 sm:py-16">

              {/* Decorative Glows */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-20 -top-40 -z-10 h-96 w-96 rounded-full bg-blue-600/30 blur-[100px]"
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-40 -right-20 -z-10 h-96 w-96 rounded-full bg-indigo-600/30 blur-[100px]"
              />

              <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-500/10 px-4 py-2 text-xs font-semibold text-blue-300">
                <FaMapMarkerAlt />
                Discover Your Next Property
              </span>

              <h2 className="mx-auto mt-6 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                Ready to Find Your{" "}
                <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
                  Perfect Property?
                </span>
              </h2>

              <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
                Take the next step toward your real estate goals.
                Connect with our team to explore available
                properties and arrange a site visit.
              </p>

              {/* CTA Buttons */}
              <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">

                <a
                  href="/connect"
                  className="group inline-flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-all duration-300 hover:-translate-y-1 hover:shadow-blue-500/40 active:scale-95 motion-reduce:transform-none sm:w-auto"
                >
                  Schedule a Site Visit

                  <FaArrowRight className="text-xs transition-transform duration-300 group-hover:translate-x-1" />
                </a>

                <a
                  href={callLink()}
                  className="inline-flex w-full items-center justify-center gap-3 rounded-xl border border-white/20 bg-white/5 px-7 py-4 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-300 hover:border-blue-400/50 hover:bg-white/10 active:scale-95 sm:w-auto"
                >
                  <FaPhoneAlt />
                  Talk to Our Team
                </a>

              </div>

            </div>

          </section>

        </main>

        {/* Footer */}
        <Footer />

      </div>
    </>
  );
};
