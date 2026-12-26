import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-5">
      <h1 className="text-8xl font-bold">404</h1>

      <p>Page Not Found</p>

      <Link
        to="/"
        className="px-6 py-3 rounded-xl bg-black text-white"
      >
        Back Home
      </Link>
    </div>
  );
}