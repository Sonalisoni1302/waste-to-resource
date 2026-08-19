import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const Home = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="min-h-screen bg-green-20 text-ink font-sans">
      <Navbar />

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[calc(100vh-72px)] grid grid-cols-1 lg:grid-cols-2 gap-14 items-center py-8 lg:py-12">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-primary-700 bg-primary-50 px-3 py-1.5 rounded-full mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-primary-500 animate-pulse"></span>
            matching you to the nearest center
          </div>

          <h1 className="font-display text-4xl md:text-5xl font-bold leading-tight mb-6">
            Turn waste into <span className="text-primary-600">a resource</span>
            , not landfill
          </h1>

          <p className="text-lg text-ink-soft max-w-md mb-8 leading-relaxed">
            List what you no longer need or find materials nearby. We connect
            sellers and buyers so waste gets a second life instead of ending up
            in a landfill.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 mb-10">
            {isAuthenticated ? (
              <>
                <Link
                  to={
                    user?.role === "seller"
                      ? "/seller-dashboard"
                      : "/buyer-dashboard"
                  }
                  className="bg-green-700 text-white hover:bg-green-700 px-7 py-3.5 rounded-lg text-base font-semibold transition-colors duration-200 text-center"
                >
                  Go to dashboard
                </Link>
                <Link
                  to="/marketplace"
                  className="bg-transparent text-ink hover:bg-white border border-ink/60 px-7 py-3.5 rounded-lg text-base font-semibold transition-colors duration-200 text-center"
                >
                  Explore marketplace
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/register"
                  className="bg-green-700 text-white hover:bg-green-700 px-7 py-3.5 rounded-lg text-base font-semibold transition-colors duration-200 text-center"
                >
                  Get started
                </Link>
                <Link
                  to="/marketplace"
                  className="bg-transparent text-ink hover:bg-white border border-ink/60 px-7 py-3.5 rounded-lg text-base font-semibold transition-colors duration-200 text-center"
                >
                  Explore marketplace
                </Link>
              </>
            )}
          </div>

          <div className="flex gap-8">
            <div>
              <div className="font-display text-2xl font-bold">10,000+</div>
              <div className="font-mono text-xs text-ink-soft">
                active users
              </div>
            </div>
            <div>
              <div className="font-display text-2xl font-bold">50,000+</div>
              <div className="font-mono text-xs text-ink-soft">
                tons recycled
              </div>
            </div>
            <div>
              <div className="font-display text-2xl font-bold">25,000+</div>
              <div className="font-mono text-xs text-ink-soft">
                transactions
              </div>
            </div>
          </div>
        </div>

        {/* Radar / matching visual */}
        <div className="bg-white border border-ink/10 rounded-2xl p-8">
          <div
            className="relative h-64 rounded-xl flex items-center justify-center overflow-hidden"
            style={{
              backgroundImage:
                "linear-gradient(rgba(22,101,52,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(22,101,52,0.08) 1px, transparent 1px)",
              backgroundSize: "28px 28px",
              backgroundColor: "#F0FDF4",
            }}
          >
            <span
              className="radar-ring"
              style={{ animationDelay: "0s" }}
            ></span>
            <span
              className="radar-ring"
              style={{ animationDelay: "0.65s" }}
            ></span>
            <span
              className="radar-ring"
              style={{ animationDelay: "1.3s" }}
            ></span>
            <span className="w-4 h-4 rounded-full bg-green-600 border-2 border-white shadow-[0_0_0_1.5px_#15803D] z-10"></span>

            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between bg-white/90 border border-ink/10 rounded-lg px-3 py-2 font-mono text-xs font-semibold text-slate">
              <span>searching nearby</span>
              <span>2.1 km</span>
            </div>
          </div>
          <div className="flex items-baseline justify-between mt-4">
            <h3 className="text-base font-semibold text-ink">
              Greenline Recycling Co-op
            </h3>
            <span className="font-mono text-xs text-slate">
              e-waste · metal
            </span>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-white border-y border-ink/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl mb-12">
            <span className="font-mono text-xs text-ink-soft block mb-2">
              // how it works
            </span>
            <h2 className="font-display text-3xl font-bold">
              Three steps from clutter to reuse
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-paper border border-ink/10 rounded-2xl p-7">
              <div className="w-8 h-8 rounded-full bg-primary-50 text-primary-700 font-mono text-xs font-semibold flex items-center justify-center mb-5">
                1
              </div>
              <h3 className="text-lg font-semibold mb-2">
                List your materials
              </h3>
              <p className="text-sm text-ink-soft leading-relaxed mb-4">
                Post what you're getting rid of, with photos and a fair price,
                in a couple of minutes.
              </p>
              <Link
                to="/signup"
                className="text-primary-600 hover:text-primary-700 font-medium text-sm inline-flex items-center gap-1"
              >
                Start selling
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </Link>
            </div>

            <div className="bg-paper border border-ink/10 rounded-2xl p-7">
              <div className="w-8 h-8 rounded-full bg-slate-tint text-slate font-mono text-xs font-semibold flex items-center justify-center mb-5">
                2
              </div>
              <h3 className="text-lg font-semibold mb-2">Get matched</h3>
              <p className="text-sm text-ink-soft leading-relaxed mb-4">
                Buyers nearby who need that exact material find your listing
                through our search.
              </p>
              <Link
                to="/marketplace"
                className="text-primary-600 hover:text-primary-700 font-medium text-sm inline-flex items-center gap-1"
              >
                Browse marketplace
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </Link>
            </div>

            <div className="bg-paper border border-ink/10 rounded-2xl p-7">
              <div className="w-8 h-8 rounded-full bg-primary-50 text-primary-700 font-mono text-xs font-semibold flex items-center justify-center mb-5">
                3
              </div>
              <h3 className="text-lg font-semibold mb-2">Close the loop</h3>
              <p className="text-sm text-ink-soft leading-relaxed mb-4">
                Chat, agree on a price, and hand off the material. Less
                landfill, more reuse.
              </p>
              <Link
                to="/about"
                className="text-primary-600 hover:text-primary-700 font-medium text-sm inline-flex items-center gap-1"
              >
                Learn more
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-4">
            {isAuthenticated
              ? `Welcome back, ${user?.name || "User"}!`
              : "Ready to join the circular economy?"}
          </h2>
          <p className="text-lg text-primary-50 mb-8">
            {isAuthenticated
              ? "Continue turning waste into valuable resources. Manage your listings and connect with buyers."
              : "Start turning waste into valuable resources today, alongside thousands of others already doing it."}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            {isAuthenticated ? (
              <>
                <Link
                  to={
                    user?.role === "seller"
                      ? "/seller-dashboard"
                      : "/buyer-dashboard"
                  }
                  className="bg-white text-primary-700 hover:bg-primary-50 px-7 py-3.5 rounded-lg text-base font-semibold transition-colors duration-200"
                >
                  Go to dashboard
                </Link>
                <Link
                  to="/marketplace"
                  className="bg-transparent text-white hover:bg-primary-700 border border-white px-7 py-3.5 rounded-lg text-base font-semibold transition-colors duration-200"
                >
                  Explore marketplace
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/register"
                  className="bg-white text-primary-700 hover:bg-primary-50 px-7 py-3.5 rounded-lg text-base font-semibold transition-colors duration-200"
                >
                  Sign up now
                </Link>
                <Link
                  to="/marketplace"
                  className="bg-transparent text-white hover:bg-primary-700 border border-white px-7 py-3.5 rounded-lg text-base font-semibold transition-colors duration-200"
                >
                  Explore marketplace
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;
