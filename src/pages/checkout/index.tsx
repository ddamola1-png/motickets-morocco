import { useLocation } from "react-router-dom";
import CheckoutForm from "../../components/CheckoutForm";

type Props = {};

const Checkout = (props: Props) => {
  const location = useLocation();
  const tickets = location?.state?.tickets.filter((i: any) => i.qty > 0);
  const data = location?.state?.data;

  // Calculate the sum of the amounts
  const calculateTotalAmount = (prices: any) => {
    const price = prices?.reduce(
      (sum: any, item: any) => Number(sum) + Number(item.price * item.qty || 0),
      0
    );
    return price;
  };

  // Calculate the sum of BookingFee
  const calculateTotalBookingFee = (bookingfees: any) => {
    const bookingfee = bookingfees?.reduce(
      (sum: any, item: any) => Number(sum) + Number(item.booking_fee || 0),
      0
    );
    return bookingfee;
  };

  // console.log(tickets);
  const subtotal = calculateTotalAmount(tickets);
  const totalbookingFee = calculateTotalBookingFee(tickets);
  // console.log(totalbookingFee);
  // No VAT is charged: the buyer pays the ticket price plus the booking fee only.
  const vat = 0;
  const totalAmount = subtotal + totalbookingFee + vat;

  return (
    <CheckoutForm
      tickets={tickets}
      data={data}
      totalbookingFee={totalbookingFee}
      vat={vat}
      totalAmount={totalAmount}
      subTotal={subtotal}
    />
  );
};

export default Checkout;
