import { Link } from "react-router-dom";

const Landing = () => {
  return (
    <div className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-indigo-950 text-white">
      {/* Navigation */}
      <nav className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold tracking-tight">
          BlogSpace
        </Link>

        <div className="flex items-center gap-3">
          <Link
            to="/auth?mode=login"
            className="px-4 py-2 text-sm font-medium text-slate-200 hover:text-white transition"
          >
            Login
          </Link>

          <Link
            to="/auth?mode=register"
            className="px-4 py-2.5 bg-white text-slate-900 text-sm font-semibold rounded-xl hover:bg-slate-100 transition"
          >
            Register
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <main className="max-w-6xl mx-auto px-6 pt-20 pb-24">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold text-indigo-300 uppercase tracking-widest mb-5">
            Your ideas deserve a place
          </p>

          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight leading-tight">
            Write it.
            <br />
            Share it.
            <br />
            <span className="text-indigo-300">Let it be remembered.</span>
          </h1>

          <p className="mt-7 max-w-2xl text-lg text-slate-300 leading-relaxed">
            A simple space to turn your thoughts, experiences and knowledge into
            meaningful stories. Discover ideas from others, explore topics you
            care about, and create something worth reading.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              to="/auth?mode=register"
              className="px-6 py-3 bg-indigo-500 text-white font-semibold rounded-xl hover:bg-indigo-400 transition shadow-lg"
            >
              Start Writing
            </Link>

            <Link
              to="/"
              className="px-6 py-3 bg-white/10 text-white font-semibold rounded-xl ring-1 ring-white/20 hover:bg-white/15 transition"
            >
              Explore Posts
            </Link>
          </div>
        </div>

        {/* Features */}
        <section className="mt-28">
          <div className="mb-10">
            <p className="text-sm font-medium text-indigo-300">
              Everything you need
            </p>

            <h2 className="mt-2 text-3xl font-bold">
              More than just a place to write
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {/* Feature 1 */}
            <div className="p-6 rounded-2xl bg-white/5 ring-1 ring-white/10">
              <div className="text-2xl mb-4">✍️</div>

              <h3 className="text-lg font-semibold mb-2">Write freely</h3>

              <p className="text-sm text-slate-300 leading-relaxed">
                Create rich, expressive posts and turn your ideas into stories
                that are easy and enjoyable to read.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 rounded-2xl bg-white/5 ring-1 ring-white/10">
              <div className="text-2xl mb-4">🔎</div>

              <h3 className="text-lg font-semibold mb-2">Discover ideas</h3>

              <p className="text-sm text-slate-300 leading-relaxed">
                Explore posts through topics and tags instead of endlessly
                wandering through an ocean of content.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 rounded-2xl bg-white/5 ring-1 ring-white/10">
              <div className="text-2xl mb-4">💬</div>

              <h3 className="text-lg font-semibold mb-2">
                Join the conversation
              </h3>

              <p className="text-sm text-slate-300 leading-relaxed">
                Read different perspectives, leave comments and become part of a
                community built around ideas.
              </p>
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="mt-24 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold">
            Your next idea could be someone's next great read.
          </h2>

          <p className="mt-4 text-slate-300">
            Create an account and start building your corner of the blog.
          </p>

          <Link
            to="/auth?mode=register"
            className="inline-block mt-7 px-7 py-3 bg-white text-slate-900 font-semibold rounded-xl hover:bg-slate-100 transition"
          >
            Create Your Account
          </Link>
        </section>
      </main>
    </div>
  );
};

export default Landing;
