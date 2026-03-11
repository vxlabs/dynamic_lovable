import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getCollection, orderBy } from "@/lib/firestore";
import type { Redirect } from "@/types";

const RedirectHandler = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [redirects, setRedirects] = useState<Redirect[]>([]);

  useEffect(() => {
    getCollection<Redirect>("redirects", orderBy("fromPath")).then(setRedirects);
  }, []);

  useEffect(() => {
    const match = redirects.find((r) => r.fromPath === location.pathname);
    if (match) {
      navigate(match.toPath, { replace: true });
    }
  }, [location.pathname, redirects, navigate]);

  return null;
};

export default RedirectHandler;
