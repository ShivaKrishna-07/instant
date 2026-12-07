import React from "react";
import { Search, Sliders } from "lucide-react";
import { Input } from "@/components/ui/input";

function SearchBar({ placeholder, className, searchQuery, setSearchQuery }) {
  return (
    <div className="relative">
      <Search
        size={17}
        strokeWidth={2.4}
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        placeholder="Search"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="h-10 rounded-full pl-10"
      />
    </div>
  );
}

export default SearchBar;
