import Hero from "../Hero/Hero";
import Services from "../Services/Services";
import Banner from "../Banner/Banner";
import Subscribe from "../Subscribe/Subscribe";
import Banner2 from "../Banner/Banner2";
import Footer from "../Footer/Footer";
import ScrollToTop from "./ScrollToTop";

const Home = () => {
  
  return (
    <main className="overflow-x-hidden bg-white text-dark">
   
      <section id="hero">
        <Hero />
      </section>
      <section id="services">
        <Services />
      </section>
      <section id="about">
        <Banner />
      </section>
      <section id="team">
        <Subscribe />
      </section>
      <section id="contact">
        <Banner2 />
      </section>
      <Footer />
      <ScrollToTop />
    </main>
  );
};

export default Home;
