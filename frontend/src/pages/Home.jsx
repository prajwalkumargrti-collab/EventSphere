
import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="min-h-screen bg-[#080f1e] text-white overflow-hidden">

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-16 md:py-24">

        <div className="grid md:grid-cols-2 gap-12 items-center">

          {/* Left Content */}
          <div>
            <p className="text-cyan-400 font-bold tracking-widest text-sm mb-5">
              DISCOVER. BOOK. EXPERIENCE.
            </p>

            <h1 className="text-5xl md:text-6xl font-extrabold leading-tight">
              Make Every
              <span className="block text-cyan-400">
                Moment
              </span>
              Memorable.
            </h1>

            <p className="text-gray-400 text-sm md:text-base mt-6 max-w-lg leading-7">
              Discover exciting events, book your tickets effortlessly,
              and create unforgettable memories with EventSphere.
            </p>

            <div className="flex flex-wrap gap-4 mt-8">
              <Link
                to="/events"
                className="px-7 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400
                text-[#07111f] font-semibold text-sm transition duration-300"
              >
                Explore Events
              </Link>

              <Link
                to="/register"
                className="px-7 py-3 rounded-xl border border-white/20
                hover:bg-white/10 font-semibold text-sm transition duration-300"
              >
                Get Started
              </Link>
            </div>

            {/* Highlights */}
            <div className="flex gap-8 mt-12">
              <div>
                <h3 className="text-2xl font-bold text-cyan-400">Easy</h3>
                <p className="text-xs text-gray-400 mt-1">Ticket Booking</p>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-cyan-400">Live</h3>
                <p className="text-xs text-gray-400 mt-1">Event Discovery</p>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-cyan-400">Secure</h3>
                <p className="text-xs text-gray-400 mt-1">Reservations</p>
              </div>
            </div>
          </div>

          {/* Right Visual */}
          <div className="relative flex justify-center items-center">

            <div className="absolute w-72 h-72 bg-cyan-500/20
            blur-[100px] rounded-full"></div>

            <div className="relative w-full max-w-md p-5 rounded-3xl
            bg-white/[0.07] border border-white/20 backdrop-blur-xl
            shadow-2xl">

              <div className="rounded-2xl bg-gradient-to-br
              from-cyan-500 to-blue-700 p-8 min-h-[350px]
              flex flex-col justify-between">

                <div>
                  <span className="inline-block px-4 py-2 rounded-full
                  bg-white/20 text-xs font-medium">
                    Featured Experience
                  </span>

                  <h2 className="text-4xl font-extrabold mt-12 leading-tight">
                    Live the
                    <br />
                    Experience.
                  </h2>

                  <p className="text-white/80 text-sm mt-4">
                    Find your next unforgettable event.
                  </p>
                </div>

                <Link
                  to="/events"
                  className="inline-flex w-fit px-5 py-3 rounded-xl
                  bg-white text-blue-900 font-semibold text-sm
                  hover:bg-gray-100 transition"
                >
                  Discover Now →
                </Link>

              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Bottom Section */}
      <section className="border-t border-white/10 py-6 px-6 text-center">
        <p className="text-xs text-gray-500">
          © {new Date().getFullYear()} EventSphere. All rights reserved.
        </p>
      </section>

    </div>
  );
}

export default Home;
