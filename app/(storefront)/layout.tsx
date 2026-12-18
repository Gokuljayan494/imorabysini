import { CartProvider } from "@/components/CartProvider";
import CartDrawer from "@/components/CartDrawer";
import SiteHeader from "@/components/SiteHeader";
import AnnouncementBar from "@/components/AnnouncementBar";
import { getAnnouncements } from "@/lib/getAnnouncements";

export default async function StorefrontLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const announcements = await getAnnouncements();
  return (
    <CartProvider>
      <AnnouncementBar items={announcements} />
      <SiteHeader />
      <CartDrawer announcement={announcements[0]} />
      {children}
      <footer className="site-footer">
        <div className="site-footer__trust">
          <div className="trust__item">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M21 11.5a8.4 8.4 0 0 1-8.5 8.3 8.6 8.6 0 0 1-3.9-.9L3 20.5l1.7-4.6A8.3 8.3 0 0 1 4 11.5a8.5 8.5 0 0 1 17 0Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
            <div>
              <strong>Online Checkout</strong>
              <span>Pay with Razorpay</span>
            </div>
          </div>
          <div className="trust__item">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M9 14 4 9l5-5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M4 9h11a5 5 0 0 1 5 5v1"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div>
              <strong><a href="/returns">7-Day Returns</a></strong>
              <span>For damaged, defective, or colour-faded products</span>
            </div>
          </div>
          <div className="trust__item">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M5 13v-1a7 7 0 0 1 14 0v1"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <rect
                x="3"
                y="13"
                width="4"
                height="6"
                rx="1.6"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <rect
                x="17"
                y="13"
                width="4"
                height="6"
                rx="1.6"
                stroke="currentColor"
                strokeWidth="1.6"
              />
            </svg>
            <div>
              <strong>Customer Support</strong>
              <span>Here to help, always</span>
            </div>
          </div>
        </div>

        <div className="site-footer__cols">
          <div className="site-footer__brand">
            <span className="site-footer__logo">Imora by Sini</span>
            <p>
              Elegance isn't reserved for special occasions.
              <br />
              It's something you wear every day.
            </p>
          </div>
          <div className="site-footer__col">
            <h4>Shop</h4>
            <a href="/store">All Products</a>
            <a href="/store?category=clothes">Clothes</a>
            <a href="/store?category=accessories">Accessories</a>
            <a href="/store?category=jewellery">Jewellery</a>
          </div>
          <div className="site-footer__col">
            <h4>Help</h4>
            <a href="/cart">Your Cart</a>
            <a href="/track-order">Track an order</a>
            <a href="/account">My account</a>
            <a href="/returns">Returns</a>
          </div>
          <div className="site-footer__col">
            <h4>Order updates</h4>
            <p className="site-footer__note">
              Use your order ID to see delivery updates.
            </p>
          </div>
        </div>
      </footer>
      <div className="site-footer__bar">
        <small>
          © {new Date().getFullYear()} Imora by Sini. All rights reserved.
        </small>
      </div>
    </CartProvider>
  );
}
