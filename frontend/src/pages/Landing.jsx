import { Link } from "react-router-dom";
import { RobotAvatar, RobotHero } from "../components/Robot";

export default function Landing() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-black-gradient text-[#f2f2f3]">
      <header className="relative flex items-center justify-between px-6 py-5 md:px-10">
        <div className="flex items-center gap-2.5">
          <RobotAvatar size={30} />
          <span className="font-display text-xl font-semibold">SamPedia</span>
        </div>
        <a
          href="/Samarth_Mishra_Resume.pdf"
          download
          className="hidden h-11 items-center rounded-full border border-white/40 px-5 text-sm font-semibold sm:flex"
        >
          Download resume
        </a>
      </header>

      <main className="relative flex flex-1 flex-col items-center justify-center px-6 pb-8 text-center">
        <RobotHero size={144} />
        <p className="mt-2 rounded-full border border-white/[0.14] bg-black/40 px-3 py-1 text-[13px] text-[#A0A3AA]">
          AI portfolio assistant
        </p>
        <h1 className="mt-5 font-display text-4xl font-semibold tracking-tight md:text-6xl">
          Hi, I'm SamPedia.
        </h1>
        <p className="mt-4 max-w-xl text-base text-[#A0A3AA] md:text-lg">
          I know Samarth Mishra's projects, skills, education and experience.
          Ask me anything a recruiter would want to know.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            to="/chat"
            className="inline-flex h-12 items-center justify-center rounded-full bg-gradient-to-br from-white to-[#c9ccd3] px-7 text-[15px] font-semibold text-black transition hover:scale-[1.02]"
          >
            Chat with SamPedia →
          </Link>
          <a
            href="/Samarth_Mishra_Resume.pdf"
            download
            className="inline-flex h-12 items-center justify-center rounded-full border border-white/40 bg-black/40 px-7 text-[15px] font-semibold sm:hidden"
          >
            Download resume
          </a>
        </div>
      </main>

      <footer className="relative px-6 pb-6 text-center text-[13px] text-[#A0A3AA]">
        Built with React, FastAPI and Groq.
      </footer>
    </div>
  );
}
