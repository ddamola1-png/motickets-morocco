import { useEffect, useState } from "react";
import { LazyLoadImage } from "react-lazy-load-image-component";
import "react-lazy-load-image-component/src/effects/blur.css";
import PosterFallback from "../../assets/images/no-poster.png";

type Props = {
  src: string;
  className?: string;
  alt?: string;
};

// Shows a placeholder picture when the image file is missing on the server
// or fails to load, instead of leaving a blank box.
const Img = ({ src, className, alt }: Props) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed) {
    return (
      <img className={className || ""} alt={alt} src={PosterFallback} />
    );
  }

  return (
    <LazyLoadImage
      className={className || ""}
      alt={alt}
      effect="blur"
      src={src}
      onError={() => setFailed(true)}
    />
  );
};

export default Img;
