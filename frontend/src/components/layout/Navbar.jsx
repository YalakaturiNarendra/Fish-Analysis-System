
import { Fish, Languages } from "lucide-react";

function Navbar({ language, onLanguageChange }) {
  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">

        <div className="flex items-center gap-3">
          <div className="bg-teal-100 p-2 rounded-xl">
            <Fish className="text-teal-700" size={26} />
          </div>

          <div>
            <h1 className="font-bold text-xl text-gray-800">
              AquaSense AI
            </h1>
            <p className="text-xs text-gray-500">
              Intelligent Fish Analysis
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Languages size={20} className="text-gray-600" />

          <select
            value={language}
            onChange={(e) => onLanguageChange(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none"
          >
            <option value="en">English</option>
            <option value="te">తెలుగు</option>
          </select>
        </div>

      </div>
    </nav>
  );
}

export default Navbar;
