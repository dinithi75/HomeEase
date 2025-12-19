import React from "react";
import { Outlet } from "react-router-dom";
import NavBar from "../NavBar/NavBar";
import Footer from "../Footer/Footer";
// import BackButton from "../BackButton/BackButton";

const Layout = () => {
  return (
    <div>
      <NavBar />
      {/* <BackButton /> */}
      <main>
        <Outlet /> {/* Renders the child routes (pages) */}
      </main>
      <Footer />
    </div>
  );
};

export default Layout;