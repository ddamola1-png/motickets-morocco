import React, { useEffect, useState, FormEvent } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../../../../redux/store";
import { useUpdateProfileMutation } from "../../../../redux/api/userApi";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import HostLayer from "../../../../components/HostLayout";
import { useAvatar } from "../../../../context/AvatarContext";
import { Link } from "react-router-dom";

interface User {
  id: string;
  email: string;
  image: string | null;
  submerchantId: string | null;
  fullname: string | null;
  lastname: string | null;
  branchId: string;
  accountNo: string;
  city: string;
  state: string;
  accountName: string;
  dateOfBirth: string;
  gender: string;
  bank: string;
  bankcode: string;
  bvn: string;
  message: string;
}

const Profile = () => {
  const user = useSelector(
    (state: RootState) => state.auth.user
  ) as User | null;

  const [email, setEmail] = useState<string>("");
  const { avatarUrl } = useAvatar();

  const [fullname, setFullname] = useState<string>("");
  const navigate = useNavigate();

  const [updateProfile, { error, isSuccess }] = useUpdateProfileMutation();

  useEffect(() => {
    if (user) {
      setFullname(user?.fullname || "");
      setEmail(user?.email || "");
    }
    if (error) {
      toast.error((error as any)?.data?.message); // Type assertion may be needed based on error structure
    }
    if (isSuccess) {
      toast.success("Utilisateur mis à jour");
      navigate(0);
    }
  }, [user, error, isSuccess, navigate]);

  const submitHandler = (e: FormEvent) => {
    e.preventDefault();

    const userData = {
      fullname,
      email,
    };
    updateProfile(userData);
  };
 
  const handlePasswordChange = () => {
    navigate("/profile_change");
  };

  const handleAvatarUpload = () => {
    // navigate("/upload-avatar");
    navigate("/host");
  };

  return (
    <div className="h-full  bg-[#0A0D36] p-8">
      <div className="bg-white rounded-lg shadow-xl mt-16 pb-8">
        <div className="w-full h-[250px]">
          <img
            alt="bluz"
            src="https://vojislavd.com/ta-template-demo/assets/img/profile-background.jpg"
            className="w-full h-full rounded-tl-lg rounded-tr-lg"
          />
        </div>
        <div className="flex flex-col items-center -mt-20">
          <img
            alt="avatarUrl"
            src={avatarUrl}
            className="w-40 border-4 border-white rounded-full"
          />
          <div className="flex items-center space-x-2 mt-2">
            <p className="text-2xl">{user?.fullname}</p>
            <span className="bg-blue-500 rounded-full p-1" title="Vérifié">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="text-gray-100 h-2.5 w-2.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={4}
                  d="M5 13l4 4L19 7"
                ></path>
              </svg>
            </span>
          </div>
        </div>
        <div className="flex-1 flex flex-col items-center lg:items-center justify-center px-8 mt-2">
          <div className="flex items-center space-x-4 mt-2">
            <button
              onClick={handlePasswordChange}
              className="flex items-center bg-blue-600 hover:bg-blue-700 text-gray-100 px-4 py-2 rounded text-sm space-x-2 transition duration-100"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z"></path>
              </svg>
              <span>Modifier le mot de passe</span>
            </button>
            <button
              onClick={handleAvatarUpload}
              className="flex items-center bg-blue-600 hover:bg-blue-700 text-gray-100 px-4 py-2 rounded text-sm space-x-2 transition duration-100"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M12 2a3.5 3.5 0 0 0-3.5 3.5h-1A2.5 2.5 0 0 0 5 8v10a4 4 0 0 0 4 4h6a4 4 0 0 0 4-4V8a2.5 2.5 0 0 0-2.5-2.5h-1A3.5 3.5 0 0 0 12 2zm0 2a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm-1 10.5v1h2v-1h-2zm-1-2.5h4v-5h-4v5z" />
              </svg>
              <span>Modifier l'image</span>
            </button>

            <button className="flex items-center bg-blue-600 hover:bg-blue-700 text-gray-100 px-4 py-2 rounded text-sm space-x-2 transition duration-100">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M18 5v8a2 2 0 01-2 2h-5l-5 4v-4H4a2 2 0 01-2-2V5a2 2 0 012-2h12a2 2 0 012 2zM7 8H5v2h2V8zm2 0h2v2H9V8zm6 0h-2v2h2V8z"
                  clipRule="evenodd"
                ></path>
              </svg>
              <span>Passer au tableau de bord</span>
            </button>
          </div>
        </div>
      </div>

      <div className="my-4 flex flex-col lg:flex-row space-y-4 lg:space-y-0 lg:space-x-4 bg-[#0A0D36]">
        <div className="w-full flex flex-col lg:w-1/3 ">
          <div className="flex-1 bg-gray-300 rounded-lg shadow-xl p-8">
            <h4 className="text-xl text-gray-900 font-bold">Informations personnelles</h4>
            <ul className="mt-2 text-gray-700">
              <ul className="mt-2 text-gray-700">
                <li className="flex border-y py-2">
                  <span className="font-bold w-24">Nom complet :</span>
                  <span className="text-gray-700">{user?.fullname}</span>
                </li>
                {/* <li className="flex border-b py-2">
                  <span className="font-bold w-24">Birthday:</span>
                  <span className="text-gray-700">24 Jul, 1991</span>
                </li> */}
                <li className="flex border-b py-2">
                  <span className="font-bold w-24">E-mail :</span>
                  <span className="text-gray-700">{user?.email}</span>
                </li>
                {/* <li className="flex border-b py-2">
                  <span className="font-bold w-24">Languages:</span>
                  <span className="text-gray-700">English, Spanish</span>
                </li> */}
              </ul>
            </ul>
          </div>
        </div>
        <div className="flex flex-col w-full lg:w-2/3">
          <HostLayer />
          {/* <div className="flex-1 bg-white rounded-lg shadow-xl p-8">
            <div className="flex flex-col items-center justify-center px-6 py-8 mx-auto  lg:py-0">
              <div className="w-full bg-white rounded-lg shadow dark:border md:mt-0 sm:max-w-md xl:p-0 dark:bg-gray-800 dark:border-gray-700">
                <div className="p-6 space-y-4 md:space-y-6 sm:p-8 ">
                  <h1 className="text-xl font-bold leading-tight tracking-tight text-gray-900 md:text-2xl dark:text-white">
                    Modifier votre compte
                  </h1>
                  <form
                    className="space-y-4 md:space-y-6"
                    onSubmit={submitHandler}
                  >
                    <div>
                      <label
                        htmlFor="email"
                        className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                      >
                        Nom complet
                      </label>
                      <input
                        type="name"
                        name="firstname"
                        value={fullname}
                        onChange={(e) => setFullname(e.target.value)}
                        className="bg-gray-50 border border-gray-300 text-gray-900 sm:text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                        placeholder="Nom complet"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="password"
                        className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                      >
                        Email
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        id="email"
                        placeholder="Chizoba@gmail.com"
                        className="bg-gray-50 border border-gray-300 text-gray-900 sm:text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-start">
                        <div className="flex items-center h-5">
                          <input
                            id="remember"
                            aria-describedby="remember"
                            type="checkbox"
                            className="w-4 h-4 border border-gray-300 rounded bg-gray-50 focus:ring-3 focus:ring-primary-300 dark:bg-gray-700 dark:border-gray-600 dark:focus:ring-primary-600 dark:ring-offset-gray-800"
                          />
                        </div>
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="w-full text-white bg-primary-600 hover:bg-primary-700 focus:ring-4 focus:outline-none focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
                    >
                      Update
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div> */}
        </div>
      </div>
    </div>
  );
};

export default Profile;
