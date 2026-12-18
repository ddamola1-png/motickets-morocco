import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <div className="bg-[#04152d] min-h-screen flex items-center justify-center px-4 py-32">
      <div className="max-w-md text-center text-white">
        <p className="text-7xl font-extrabold text-[#25aae1]">404</p>
        <h1 className="mt-4 text-2xl sm:text-3xl font-bold">
          Page introuvable
        </h1>
        <p className="mt-3 text-gray-300">
          La page que vous cherchez n’existe pas ou a été déplacée. Vérifiez
          l’adresse ou revenez à l’accueil.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/"
            className="bg-[#25aae1] hover:bg-[#1e8fc5] text-white font-semibold px-6 py-2 rounded-md"
          >
            Retour à l’accueil
          </Link>
          <Link
            to="/events"
            className="border border-[#25aae1] text-[#25aae1] hover:bg-[#25aae1] hover:text-white font-semibold px-6 py-2 rounded-md"
          >
            Voir les événements
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
