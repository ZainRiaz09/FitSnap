import type { ReactNode } from "react";
import { Outlet } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import FashionChatbot from "../components/FashionChatbot";
import { ScrollToTop } from "../components";

/** `children` is only passed when used as the router `errorElement`. */
const HomeLayout = ({ children }: { children?: ReactNode }) => {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <ScrollToTop />
      <Header />
      <main id="main-content" className="flex-1">
        {children ?? <Outlet />}
      </main>
      <Footer />
      <FashionChatbot />
    </div>
  );
};

export default HomeLayout;
