import CartClient from '@/components/CartClient';
import SiteFooter from '@/components/SiteFooter';
export const metadata = { title: 'Cart' };
export default function CartPage() {
  return (
    <>
      <h1 className="page-h">Cart</h1>
      <CartClient />
      <SiteFooter />
    </>
  );
}
