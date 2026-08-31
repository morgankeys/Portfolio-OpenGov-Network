import svgPaths from "../../imports/Header/svg-l0yf9svijy";
import { Municipality } from "../data/municipalities";

interface HeaderProps {
  selectedMunicipality?: Municipality | null;
}

function Logo() {
  return (
    <div className="relative shrink-0 size-[48px]">
      <svg className="absolute block inset-0 size-full" fill="none" viewBox="0 0 70 70" preserveAspectRatio="none">
        <rect fill="#2A91C9" height="70" width="70" />
        <path d={svgPaths.p1e82b700} fill="white" />
        <path clipRule="evenodd" d={svgPaths.p1c962c80} fill="white" fillRule="evenodd" />
      </svg>
    </div>
  );
}

function GlobeIcon() {
  return (
    <svg fill="none" height="16" viewBox="0 0 22 22" width="16">
      <path d={svgPaths.p2fce5480} stroke="#2A91C9" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
    </svg>
  );
}

export function Header({ selectedMunicipality }: HeaderProps) {
  return (
    <div className="flex items-center h-12 bg-white border-b border-slate-200 shrink-0 shadow-sm">
      <Logo />
      <div className="flex items-center gap-2 px-4">
        <GlobeIcon />
        <span className="font-semibold text-[#2A91C9] text-sm">Network</span>

        {selectedMunicipality && (
          <>
            <svg fill="none" height="10" viewBox="0 0 8 14" width="6" className="text-slate-300">
              <path d="M1 13L7 7L1 1" stroke="#D3D3D3" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
            </svg>
            <span className="font-semibold text-slate-600 text-sm">
              {selectedMunicipality.Jurisdiction}, {selectedMunicipality.State}
            </span>
          </>
        )}
      </div>
    </div>
  );
}
