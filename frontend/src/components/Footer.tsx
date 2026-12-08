import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BrandMark } from './Navbar';

export function Footer() {
  const { user } = useAuth();

  return (
    <footer className="bg-zinc-50 mt-20">
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-10">
        <section className="grid gap-8 sm:grid-cols-2 lg:grid-cols-12">
          <article className="lg:col-span-5 space-y-3">
            <Link to="/" className="inline-flex items-center gap-3">
              <BrandMark size={32} />
              <span className="leading-tight">
                <strong className="block text-sm font-bold text-zinc-900">
                  OCAI Awards 2026
                </strong>
                <small className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
                  IdiaOne Events
                </small>
              </span>
            </Link>
            <p className="text-xs leading-relaxed text-zinc-500 max-w-sm">
              Official nomination and evaluation portal recognizing excellence across
              technology, youth innovation, leadership, and community impact.
            </p>
          </article>

          <nav aria-label="Explore" className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900">
              Program
            </h3>
            <ul className="space-y-2 text-xs text-zinc-600">
              <li>
                <Link to="/#categories" className="hover:text-[#4E122C]">
                  Award Categories
                </Link>
              </li>
              <li>
                <Link to="/#how-it-works" className="hover:text-[#4E122C]">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/#faq" className="hover:text-[#4E122C]">
                  Common Questions
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="Portal" className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900">
              Portal
            </h3>
            <ul className="space-y-2 text-xs text-zinc-600">
              {user ? (
                user.role === 'admin' ? (
                  <>
                    <li>
                      <Link to="/admin" className="hover:text-[#4E122C]">
                        Admin Console
                      </Link>
                    </li>
                    <li>
                      <Link to="/admin/nominations" className="hover:text-[#4E122C]">
                        Review Queue
                      </Link>
                    </li>
                    <li>
                      <Link to="/admin/awards" className="hover:text-[#4E122C]">
                        Manage Awards
                      </Link>
                    </li>
                  </>
                ) : (
                  <>
                    <li>
                      <Link to="/dashboard" className="hover:text-[#4E122C]">
                        Applicant Dashboard
                      </Link>
                    </li>
                    <li>
                      <Link to="/nominate" className="hover:text-[#4E122C]">
                        Submit Nomination
                      </Link>
                    </li>
                    <li>
                      <Link to="/my-nominations" className="hover:text-[#4E122C]">
                        My Nominations
                      </Link>
                    </li>
                  </>
                )
              ) : (
                <>
                  <li>
                    <Link to="/register" className="hover:text-[#4E122C]">
                      Create Account
                    </Link>
                  </li>
                  <li>
                    <Link to="/login" className="hover:text-[#4E122C]">
                      Sign in
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </nav>

          <aside className="lg:col-span-3 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900">
              Guidelines
            </h3>
            <ul className="space-y-2 text-xs text-zinc-500">
              <li>Up to 2 distinct award categories per user</li>
              <li>Guardian details required for ages 8–17</li>
              <li>Unique OCAI-2026 tracking ID per entry</li>
            </ul>
          </aside>
        </section>

        <p className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-500">
          <span>OCAI Awards 2026 — Nomination &amp; Management System</span>
          <span>&copy; 2026 IdiaOne Events. All rights reserved.</span>
        </p>
      </section>
    </footer>
  );
}
