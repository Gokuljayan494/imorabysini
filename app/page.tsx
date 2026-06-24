import Image from "next/image";

const images = {
  heroLeft:
    "https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?auto=format&fit=crop&w=900&q=85",
  heroCenter:
    "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=85",
  heroRight:
    "https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=900&q=85",
  cluster:
    "https://images.unsplash.com/photo-1600721391776-b5cd0e0048f9?auto=format&fit=crop&w=700&q=85",
  bands:
    "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=700&q=85",
  engagement:
    "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=700&q=85",
  necklace:
    "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=700&q=85",
  explore:
    "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1100&q=85",
  wedding:
    "https://images.unsplash.com/photo-1589128777073-263566ae5e4d?auto=format&fit=crop&w=1100&q=85",
  custom:
    "https://images.unsplash.com/photo-1511253819057-5408d4d70465?auto=format&fit=crop&w=1400&q=85",
  bride:
    "https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?auto=format&fit=crop&w=900&q=85",
  testimonial:
    "https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=700&q=85",
  newsletter:
    "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1400&q=85"
};

const categories = [
  { title: "Cluster Rings", image: images.cluster },
  { title: "Bands", image: images.bands },
  { title: "Engagement Rings", image: images.engagement },
  { title: "Necklace", image: images.necklace }
];

const bestSellers = [
  { title: "Phoenix Wedding Ring Set", price: "Rs 80,000.00", image: images.bands },
  { title: "Princess Diamond Ring Set", price: "Rs 40,000.00", image: images.heroCenter },
  { title: "Gold Bracelet", price: "Rs 18,000.00", image: images.explore },
  { title: "Fancy Ring", price: "Rs 13,000.00", image: images.necklace },
  { title: "Floral Stone Ring", price: "Rs 14,500.00", image: images.heroLeft }
];

const services = [
  {
    icon: "↩",
    title: "Safe Return Process",
    text: "Secure and hassle-free return process."
  },
  {
    icon: "⇥",
    title: "Fast Delivery",
    text: "Receive your order faster than ever before."
  },
  {
    icon: "◇",
    title: "Quality Products",
    text: "Presented in elegant jewelry boxes for gifting."
  }
];

export default function Home() {
  return (
    <main className="page" id="top">
      <div className="utility">
        <span>Free domestic order</span>
        <span>Book a virtual appointment</span>
        <span>Customizable order</span>
        <span>Easy payment</span>
      </div>

      <header className="header">
        <a className="logo" href="#top" aria-label="Imora by Sini">
          Imora
          <span>by sini</span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#new">New In</a>
          <a href="#rings">Rings</a>
          <a href="#necklace">Necklace</a>
          <a href="#earrings">Earrings</a>
          <a href="#gift">Gift</a>
          <a href="#about">About</a>
        </nav>
        <div className="header-actions" aria-label="Shop actions">
          <a className="login" href="#contact">Login</a>
          <a href="#search" aria-label="Search">
            Search
          </a>
          <a href="#cart" aria-label="Cart">
            Cart
          </a>
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <h1>It&apos;s all About New Year</h1>
          <p>
            Discover your iconic style. Ethically sourced, consciously crafted,
            and made for celebrations that stay with you.
          </p>
          <div className="hero-actions">
            <a className="button button-dark" href="#best">
              Shop Now
            </a>
            <a className="button button-light" href="#about">
              About Us
            </a>
          </div>
        </div>
        <div className="hero-gallery" aria-label="Featured Imora jewelry">
          <div className="hero-card hero-card-fade">
            <Image src={images.heroLeft} alt="Gold pendant jewelry" fill priority sizes="28vw" />
          </div>
          <div className="hero-card">
            <Image src={images.heroCenter} alt="Emerald ring detail" fill priority sizes="28vw" />
          </div>
          <div className="hero-card hero-card-fade">
            <Image src={images.heroRight} alt="Diamond pendant close up" fill priority sizes="28vw" />
          </div>
        </div>
      </section>

      <section className="category-grid" id="new" aria-label="Shop by category">
        {categories.map((category) => (
          <a className="category" href="#best" key={category.title}>
            <Image src={category.image} alt={category.title} fill sizes="25vw" />
            <span>{category.title}</span>
          </a>
        ))}
      </section>

      <section className="split-banners" id="rings">
        <article>
          <Image src={images.explore} alt="Exquisite Imora jewelry" fill sizes="50vw" />
          <div>
            <h2>Unveil the Essence of Exploration Through Exquisite Jewelry</h2>
            <a className="button button-white" href="#best">
              Discover Our Popular Jewelry
            </a>
          </div>
        </article>
        <article>
          <Image src={images.wedding} alt="Wedding jewelry elegance" fill sizes="50vw" />
          <div>
            <h2>Revel in Love&apos;s Splendor with Timeless Elegance</h2>
            <a className="button button-white" href="#best">
              Discover Our Wedding Jewelry
            </a>
          </div>
        </article>
      </section>

      <section className="best" id="best">
        <div className="section-head">
          <h2>Best Sellers</h2>
          <a href="#best">All Products</a>
        </div>
        <div className="product-strip">
          {bestSellers.map((product) => (
            <article className="product" key={product.title}>
              <div className="product-image">
                <Image src={product.image} alt={product.title} fill sizes="20vw" />
              </div>
              <h3>{product.title}</h3>
              <p>{product.price}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="custom" id="necklace">
        <Image src={images.custom} alt="Custom jewelry design" fill sizes="100vw" />
        <div>
          <h2>Custom Your Jewelry Now</h2>
          <p>
            Create jewelry as unique as you are with Imora by Sini. Choose your
            stones, silhouette, and finish with personal guidance.
          </p>
          <a className="button button-white" href="#contact">
            Shop Now
          </a>
        </div>
      </section>

      <section className="occasion" id="earrings">
        <article>
          <Image src={images.bride} alt="Engagement jewelry styling" fill sizes="50vw" />
          <div>
            <h2>Engagement</h2>
            <a className="button button-white" href="#best">
              View Products
            </a>
          </div>
        </article>
        <article>
          <Image src={images.wedding} alt="Wedding jewelry styling" fill sizes="50vw" />
          <div>
            <h2>Wedding</h2>
            <a className="button button-white" href="#best">
              View Products
            </a>
          </div>
        </article>
      </section>

      <section className="service-row" id="gift">
        {services.map((service) => (
          <article key={service.title}>
            <span>{service.icon}</span>
            <h3>{service.title}</h3>
            <p>{service.text}</p>
          </article>
        ))}
      </section>

      <section className="about" id="about">
        <div className="about-copy">
          <h2>From our Customers</h2>
          <p>
            Explore refined accounts of satisfaction, inspiration, and the impact
            of our offerings straight from the voices of those we serve.
          </p>
        </div>
        <div className="about-image">
          <Image src={images.testimonial} alt="Customer wearing Imora jewelry" fill sizes="28vw" />
        </div>
        <blockquote>
          <p>
            Outstanding customer support. They went above and beyond to help me
            receive my bridal set exactly on time.
          </p>
          <cite>Sumaiya Mita</cite>
          <div aria-hidden="true">
            <span>‹</span>
            <span>›</span>
          </div>
        </blockquote>
      </section>

      <section className="newsletter" id="contact">
        <Image src={images.newsletter} alt="Imora newsletter jewelry styling" fill sizes="100vw" />
        <div>
          <h2>Subscribe to our Newsletter</h2>
          <p>Be the first to know about new collections and exclusive offers.</p>
          <form>
            <label htmlFor="email">Email Address</label>
            <input id="email" type="email" placeholder="Email Address" />
            <button type="submit">Subscribe</button>
          </form>
        </div>
      </section>
    </main>
  );
}
