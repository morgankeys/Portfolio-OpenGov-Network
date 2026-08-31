import svgPaths from "./svg-l0yf9svijy";

function Logo() {
  return (
    <div className="relative shrink-0 size-[70px]" data-name="logo">
      <svg className="absolute block inset-0 size-full" fill="none" height="70" preserveAspectRatio="none" viewBox="0 0 70 70" width="70">
        <g id="logo">
          <rect fill="#2A91C9" height="70" width="70" />
          <path d={svgPaths.p1e82b700} fill="white" id="Oval 1" />
          <path clipRule="evenodd" d={svgPaths.p1c962c80} fill="white" fillRule="evenodd" id="Path 1" />
        </g>
      </svg>
    </div>
  );
}

function App() {
  return (
    <div className="content-stretch flex gap-[4px] items-center relative shrink-0" data-name="app">
      <div className="overflow-clip relative shrink-0 size-[24px]" data-name="Globe">
        <div className="absolute inset-[8.33%]" data-name="Icon">
          <div className="absolute inset-[-5%]">
            <svg className="block size-full" fill="none" height="22" preserveAspectRatio="none" viewBox="0 0 22 22" width="22">
              <path d={svgPaths.p2fce5480} id="Icon" stroke="#2A91C9" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
            </svg>
          </div>
        </div>
      </div>
      <div className="[word-break:break-word] flex flex-col font-['Proxima_Nova:Bold',sans-serif] justify-end leading-[0] not-italic relative shrink-0 text-[#2a91c9] text-[20px] whitespace-nowrap">
        <p className="leading-[normal]">Network</p>
      </div>
    </div>
  );
}

function Breadcrumbs() {
  return (
    <div className="absolute content-stretch flex gap-[8px] items-center left-[24px] top-[24px]" data-name="breadcrumbs">
      <App />
      <div className="overflow-clip relative shrink-0 size-[24px]" data-name="Chevron right">
        <div className="absolute bottom-1/4 left-[37.5%] right-[37.5%] top-1/4" data-name="Icon">
          <div className="absolute inset-[-8.33%_-16.67%]">
            <svg className="block size-full" fill="none" height="14" preserveAspectRatio="none" viewBox="0 0 8 14" width="8">
              <path d="M1 13L7 7L1 1" id="Icon" stroke="#D3D3D3" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
            </svg>
          </div>
        </div>
      </div>
      <div className="[word-break:break-word] flex flex-col font-['Proxima_Nova:Bold',sans-serif] justify-end leading-[0] not-italic relative shrink-0 text-[#444] text-[20px] whitespace-nowrap">
        <p className="leading-[normal]">Addison, Texas, US</p>
      </div>
    </div>
  );
}

function Header1() {
  return (
    <div className="bg-white border-[#979797] border-b border-solid h-[70px] overflow-clip relative shrink-0 w-[1210px]" data-name="header">
      <Breadcrumbs />
    </div>
  );
}

export default function Header() {
  return (
    <div className="content-stretch flex items-center justify-between relative size-full" data-name="header">
      <Logo />
      <Header1 />
    </div>
  );
}