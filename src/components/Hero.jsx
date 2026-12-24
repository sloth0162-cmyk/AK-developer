import { useState } from "react";
import { ArrowLeft, ArrowRight, MapPin, Search } from "lucide-react";
import { Button } from "./ui/button";

const slides = [
  "/residence.jpg",
  "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1920&q=85",
  "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1920&q=85"
];

export function Hero({ onSearch }) {
  const [query, setQuery] = useState("");
  const [slide, setSlide] = useState(0);
  return (
    <section className="landscape">
      <img key={slide} src={slides[slide]} alt="" fetchPriority="high" onError={() => setSlide(0)}/>
      <div className="relative">
        <div className="eyebrow"><span/> Hyderabad, Telangana</div>
        <h1>Find your plot<br/>in <em>Hyderabad.</em></h1>
        <p>Explore verified open plots in Hyderabad’s growing neighbourhoods.</p>
        <form role="search" onSubmit={event => { event.preventDefault(); onSearch(query.trim()); }}>
          <MapPin size={21} className="shrink-0"/>
          <input type="search" aria-label="Search locations, properties, blogs and news" placeholder="Search by location or property" required pattern=".*\S.*" value={query} onChange={e => setQuery(e.target.value)}/>
          <Button type="submit" aria-label="Search"><Search/><span className="hidden sm:inline">Search</span></Button>
        </form>
        <div className="popular">Popular
          {["Shadnagar","Shamshabad","Tukkuguda"].map(area => <button key={area} onClick={() => { setQuery(area); onSearch(area); }}>{area}</button>)}
        </div>
      </div>
      <div className="slides">
        <span aria-live="polite">0{slide+1} &nbsp; / &nbsp; 03</span>
        <button aria-label="Previous image" onClick={() => setSlide((slide+2)%3)}><ArrowLeft size={19}/></button>
        <button aria-label="Next image" onClick={() => setSlide((slide+1)%3)}><ArrowRight size={19}/></button>
      </div>
      <small>Representative imagery · Unsplash</small>
    </section>
  );
}
