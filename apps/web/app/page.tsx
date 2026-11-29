import { Hero } from "@/components/hero";
import { MenuInvitation } from "@/components/menu-invitation";
import { OrderCta } from "@/components/order-cta";
import { Process } from "@/components/process";
import { Story } from "@/components/story";
import { Testimonials } from "@/components/testimonials";
import { getCategories, getProducts } from "@/lib/data";

export default async function Home() {
  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);
  const featured = products.find((product) => product.favorite) ?? products[0];

  return (
    <>
      <Hero featured={featured} />
      <MenuInvitation categories={categories} productCount={products.length} />
      <Story />
      <Process />
      <Testimonials />
      <OrderCta />
    </>
  );
}
