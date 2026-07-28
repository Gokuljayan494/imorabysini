export interface Banner {
  image: string;
  link: string;
}

// Shown until the admin configures their own banners.
export const DEFAULT_BANNERS: Banner[] = [
  {
    image:
      "https://res.cloudinary.com/ddvontprj/image/upload/f_auto,q_auto,w_1600/imora/vngqcjatyd6rczpazgvt",
    link: "/store",
  },
];
