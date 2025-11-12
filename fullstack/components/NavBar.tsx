// components/NavBar.tsx
"use client";

export default function NavBar() {
  return (
    <header className="w-full border-b border-neutral-800">
      {/* Mobile-first container: full width with responsive max-width and padding */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-row justify-between items-center">
          {/* LEFT: Logo and App Name */}
          <div className="flex flex-row items-center gap-3 sm:gap-4">
            {/* Responsive logo - scales with screen size */}
            <img 
              src="/Testify-logo.png" 
              alt="Testify Logo" 
              className="h-6 w-6 sm:h-7 sm:w-7 lg:h-8 lg:w-8 rounded"
            />
            <p className="text-lg sm:text-xl font-semibold text-white">
              Testify
            </p>
          </div>

          {/* RIGHT: Navigation (empty now, but ready for mobile menu) */}
          <nav className="hidden sm:flex flex-row items-center gap-6">
            {/* Future navigation links can go here */}
          </nav>
        </div>
      </div>
    </header>
  );
}