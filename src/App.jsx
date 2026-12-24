import { lazy, Suspense } from "react";
import LoadingAnimation from "./components/LoadingAnimation";
import { Route, Routes } from 'react-router-dom'
import { Home } from './pages/Home'
const About = lazy(() => import("./pages/About"));
const BlogPage = lazy(() => import("./pages/Blogpage"));
const Blogs = lazy(() => import("./pages/blogs"));
const Property = lazy(() => import("./pages/Property"));
const SiteVisit = lazy(() => import("./pages/Sitevisit"));
const News = lazy(() => import("./pages/News"));
const NewsArticle = lazy(() => import("./pages/NewsArticle"));
const PropertyDetails = lazy(() => import("./pages/PropertyDetails"));

const Profile = lazy(() => import("./pages/Profile"));

export default function App() {
  return (
    <Suspense fallback={<LoadingAnimation />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/about" element={<About />} />
        <Route path="/blogpage" element={<BlogPage />} />
        <Route path="/blogs/:area" element={<Blogs />} />
        <Route path="/blog/:id" element={<Blogs />} />
        <Route path="/property" element={<Property />} />
        <Route path="/connect" element={<SiteVisit />} />
        <Route path="/news" element={<News />} />
        <Route path="/news/:id" element={<NewsArticle />} />
        <Route path="/property/:id" element={<PropertyDetails />} />
      </Routes>
    </Suspense>
  );
}
