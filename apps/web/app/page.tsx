import { Hero } from "@/components/hero";
import { MenuInvitation } from "@/components/menu-invitation";
import { OrderCta } from "@/components/order-cta";
import { Process } from "@/components/process";
import { Story } from "@/components/story";
import { Testimonials } from "@/components/testimonials";

export default function Home() {
  return (
    <>
      <Hero />
      <MenuInvitation />
      <Story />
      <Process />
      <Testimonials />
      <OrderCta />
    </>
  );
}
