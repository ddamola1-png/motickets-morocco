// @ts-nocheck
import {
  ChangeEvent,
  FocusEvent,
  FormEvent,
  FormEventHandler,
  useEffect,
  useRef,
  useState,
} from "react";

import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";
import { CountryCode, E164Number } from "libphonenumber-js";
import ContentWrapper from "../../components/ContentWrapper";

import { NumericFormat } from "react-number-format";
import { Link, useNavigate } from "react-router-dom";
import { getCurrency, getCurrencyName } from "../../utils/functions";

import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

type Props = {
  tickets: Array<any>;
  ticketData: any; // changed here
  data: any;
  stripeData: any;
  totalAmount?: any; // optional because you're not sending it
};

interface ICheckoutForm {
  firstName: string;
  lastName: string;
  email: string;
  phoneNo: string;

  userConsent: boolean;
  [key: string]: string | boolean;
}

interface IBoolean {
  [key: string]: boolean;
}

const SuccessComponent = (props: Props) => {
 
  const { stripeData, data, totalAmount, ticketDatas } = props;
  const defaultCountryCode = process.env.REACT_APP_COUNTRYCODE;
  const taxPercent = Number(process.env.REACT_APP_TAXPERCENT);
  const baseUrl = process.env.REACT_APP_BASEURL;
  
  const [tickets, setTickets] = useState(ticketDatas);
  const [stripe, setStripe] = useState(null);
  const [userData, setUserData] = useState(data);
  const [ticketData, setTicketData] = useState(null);
  const [validatePay, setValidatePay] = useState(false);
  const [loading, setLoading] = useState(true);
  const [paidNotConfirmed, setPaidNotConfirmed] = useState(false);
  const dispatched = useRef(false);
 
  const currency = tickets && getCurrency(tickets.currency);
  const navigate = useNavigate();

  const currencyName = tickets && getCurrencyName(tickets.currency);
  const query = new URLSearchParams(window.location.search);

  // const location = useLocation();
  // //in Cart.jsx I sent data and cart. Please check that page for the changes.(in video it's only data)
  // const data = location.state.stripeData;
  // const cart = location.state.cart;
  // const currentUser = useSelector((state) => state.user.currentUser);
  // const [orderId, setOrderId] = useState(null);

  // useEffect(() => {
  //   const createOrder = async () => {
  //     try {
  //       const res = await userRequest.post("/orders", {
  //         userId: currentUser._id,
  //         products: cart.products.map((item) => ({
  //           productId: item._id,
  //           quantity: item._quantity,
  //         })),
  //         amount: cart.total,
  //         address: data.billing_details.address,
  //       });
  //       setOrderId(res.data._id);
  //     } catch {}
  //   };
  //   data && createOrder();
  // }, [cart, data, currentUser]);
  //

  //  const { data, loading } =  usePost(`/dispense/ticket`, {
  //             tickets : tickets,
  //             userdata: data,
  //             currency: currencycode
  //        });

  // const { tickdata, loading } =  usePost(`/dispense/ticket`, {
  //   tickets : tickets,
  //   userdata: data,
  //   currency: currencycode
  // });



  useEffect(() => {
    // Check to see if this is a redirect back from Checkout
    const customId = "toastid";
    const GetSession = async (sessionid) => {
      try {
        const session = await axios.post(`${baseUrl}/retrieve/stripe_session`, {
          sessionid: sessionid,
        });

        const user = session.data.session.metadata;
        setUserData(user);
        //console.log(userData);

        const stripeSession = session.data.session;
        setStripe(stripeSession);
        //console.log(stripeSession);

        // This session was already processed (page refreshed or link reopened):
        // do not dispatch the tickets again, just confirm the earlier success.
        let alreadyDone = false;
        try {
          alreadyDone = !!localStorage.getItem("motickets_done_" + sessionid);
        } catch (e) {}
        if (alreadyDone) {
          dispatched.current = true;
          setValidatePay(true);
          setLoading(false);
          return;
        }

        const tacks = session.data.lineitem;
        setTickets(tacks);
      } catch (error) {
        setLoading(false);
        toast.error("Impossible de vérifier votre paiement. Si vous avez été débité, vérifiez votre e-mail ou contactez-nous.", {
          toastId: customId,
        });
      }
    };
    if (query.get("session_id")) {
      const sessionid = query.get("session_id");

      sessionid && GetSession(sessionid);
    }

    if (query.get("canceled")) {
      toast.error(
        "Order canceled -- continue to shop around and checkout when you're ready."
      );
    }
  }, []);

  const resetState = () => {
    //setTickets({});
    setStripe({});
    setUserData({});
    //setTickData({});
    
  };

  // setTickets(ticketDatas);
  useEffect(() => {
    const MakeRequest = async () => {
      // Stripe is the source of truth for whether money was taken.
      const paid =
        stripe?.payment_status === "paid" ||
        stripe?.payment_status === "no_payment_required" ||
        tickets?.totalAmount == 0;
      const sessionid = query.get("session_id");
      try {
        const url =
          tickets.totalAmount == 0
            ? `${baseUrl}/freeticket_dispense/internationalticket`
            : `${baseUrl}/dispense/internationalticket-stripenew`;
        const res = await axios.post(url, {
          userdata: userData,
          stripeData: stripe,
          ticketData: tickets,
        });
        if (res?.data?.error === false) {
          setValidatePay(true);
          try {
            sessionid && localStorage.setItem("motickets_done_" + sessionid, "1");
          } catch (e) {}
        } else if (paid) {
          setPaidNotConfirmed(true);
        }
      } catch (error) {
        if (paid) {
          setPaidNotConfirmed(true);
        }
      } finally {
        setLoading(false);
        resetState();
      }
    };

    if (tickets && !dispatched.current) {
      dispatched.current = true;
      MakeRequest();
    }
  }, [tickets]);

  // console.log(data);

  return (
    <div className="detailsBanner">
      {!loading ? (
        <div
          style={{
            height: "100vh",

            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
          }}
        >
          {!validatePay ? (
            <>
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "white",
                  textAlign: "center",
                  maxWidth: 520,
                  padding: "0 16px",
                }}
              >
                {paidNotConfirmed
                  ? "Votre paiement a bien été reçu. Vos billets vous seront envoyés par e-mail. Si vous ne les avez pas reçus dans quelques minutes, veuillez nous contacter."
                  : "Le paiement n'a pas pu être confirmé. Si vous avez été débité, veuillez contacter l'administrateur."}
              </span>
              <button
                onClick={() => navigate("/")}
                style={{
                  padding: 10,
                  marginTop: 20,
                  alignItems: "center",
                  justifyContent: "center",
                  color: "white",
                }}
                className="flex w-full items-center justify-center rounded-md border border-transparent bg-red-600 px-6 py-3 text-base font-medium text-white shadow-sm hover:bg-red-700"
              >
                Aller à la page d'accueil
              </button>
            </>
          ) : (
            <>
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "white",
                }}
              >
                Les billets ont été achetés avec succès.
              </span>
              <button
                onClick={() => navigate("/")}
                style={{
                  marginTop: 20,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "white",
                }}
                className="flex w-full items-center justify-center rounded-md border border-transparent bg-red-600 px-6 py-3 text-base font-medium text-white shadow-sm hover:bg-red-700"
              >
                Aller à la page d'accueil
              </button>
            </>
          )}
        </div>
      ) : (
        <div className="detailsBannerSkeleton">
          <ContentWrapper>
            <div className="left skeleton"></div>
            <div className="right">
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "white",
                }}
              >
                Chargement en cours... ne rafraîchissez pas la page.<br></br>
              </span>
              {[1, 2, 3, 4, 5, 6, 7].map((item, i) => (
                <div key={i} className="row skeleton"></div>
              ))}
            </div>
          </ContentWrapper>
        </div>
      )}
    </div>
  );
};

export default SuccessComponent;
